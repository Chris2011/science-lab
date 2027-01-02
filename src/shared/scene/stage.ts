import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  DirectionalLight,
  type Intersection,
  Mesh,
  type Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Sprite,
  type Texture,
  Vector2,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** `delta`: seconds since the last frame. `motion`: the same, but 0 while the animation is paused – use it for the model's own movement. */
export interface Frame {
  delta: number;
  motion: number;
}

/** What a scene gets to build itself: it adds objects, reacts to frames and clicks, and never handles the renderer. */
export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
  canvas: HTMLCanvasElement;
  onFrame(update: (frame: Frame) => void): void;
  /** A click or tap (not a drag); `hits` are sorted near to far. */
  onPick(pick: (hits: Intersection[]) => void): void;
}

export type SceneSetup = (stage: Stage) => void;

export interface RunningStage {
  resize(width: number, height: number): void;
  render(delta: number, paused: boolean): void;
  dispose(): void;
}

const DRAG_PIXELS = 6;

/** Frees the GPU memory of an object and everything below it. */
export function disposeObject(root: Object3D) {
  root.traverse((object) => {
    if (!(object instanceof Mesh || object instanceof Sprite || 'geometry' in object)) {
      return;
    }
    const { geometry, material } = object as Mesh;
    geometry.dispose();
    for (const one of Array.isArray(material) ? material : [material]) {
      if ('map' in one && one.map) {
        (one.map as { dispose(): void }).dispose();
      }
      one.dispose();
    }
  });
}

/**
 * One shared environment map for every scene on the page: a small room, rendered once and kept.
 * Without it a physical material has nothing to reflect, so glass looks like grey plastic and metal
 * like paint.
 *
 * It is built after the first frames rather than before them. Generating it reads the GPU back, which
 * stalls the tab for as long as that takes — on a machine with no real graphics card, such as a test
 * runner, long enough that the page counts as unresponsive. Deferred, the scene appears at once and
 * gains its reflections a moment later.
 */
let environment: Texture | null | undefined;

function environmentFor(renderer: WebGLRenderer): Texture | null {
  if (environment === undefined) {
    try {
      const pmrem = new PMREMGenerator(renderer);
      environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch (error) {
      // A machine without a GPU, as a test runner usually is, cannot render the room. The lights
      // below still work, so the scene is plainer but whole; null is remembered, because retrying it
      // for every one of the scenes would leak a renderer each time.
      console.warn('[science-lab] no reflections in this browser', error);
      environment = null;
    }
  }
  return environment;
}

/** The colour the page paints behind the canvas, so a see-through material has something to refract. */
function backgroundOf(canvas: HTMLCanvasElement): Color | null {
  for (let element: HTMLElement | null = canvas; element; element = element.parentElement) {
    const painted = getComputedStyle(element).backgroundColor;
    if (painted && !painted.startsWith('rgba(0, 0, 0, 0)') && painted !== 'transparent') {
      return new Color(painted);
    }
  }
  return null;
}

/** Creates renderer, camera, light and controls on a canvas and lets `setup` fill the scene. Throws when WebGL is missing. */
export function startStage(canvas: HTMLCanvasElement, setup: SceneSetup): RunningStage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // real light falls off and clips; the filmic curve keeps a bright highlight from turning into a white blob
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  scene.environmentIntensity = 0.55;
  // Glass and water refract what is behind them, so the renderer has to know what that is. The page
  // paints the area behind the canvas with a CSS colour, which WebGL cannot see. Given to the scene as
  // `backgroundColor` it is refracted but never drawn, so the canvas stays transparent for the layout
  // while a see-through material has something real to bend.
  const behind = backgroundOf(canvas);
  if (behind) {
    scene.background = behind;
    // drawn only where a transmitting material samples it, not as a backdrop
    scene.backgroundIntensity = 1;
  }
  const camera = new PerspectiveCamera(42, 1, 0.05, 200);
  camera.position.set(0, 1.2, 8.5);
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(4, 7, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0015;
  sun.shadow.normalBias = 0.02;
  const { shadow } = sun;
  shadow.camera.near = 1;
  shadow.camera.far = 40;
  shadow.camera.left = shadow.camera.bottom = -12;
  shadow.camera.right = shadow.camera.top = 12;
  // Until the room arrives, and on a machine that never manages one, the ambient light alone has to
  // fill the shadows, or everything facing away from the sun is black.
  const ambient = new AmbientLight(0xffffff, 1.3);
  scene.add(ambient, sun);
  // Only once the browser has nothing else to do: generating the map stalls the GPU, and a stall in
  // the middle of a tap is felt as the page ignoring it. On a machine that stays busy the scene simply
  // keeps the plainer lighting, which is the right trade.
  const buildRoom = () => {
    const room = environmentFor(renderer);
    if (room) {
      scene.environment = room;
      ambient.intensity = 0.35;
    }
  };
  const roomLater = requestIdleCallback(buildRoom, { timeout: 4000 });

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 20;

  const updates: ((frame: Frame) => void)[] = [];
  const picks: ((hits: Intersection[]) => void)[] = [];
  const down = new Vector2();
  const listeners = new AbortController();
  canvas.addEventListener('pointerdown', (event) => down.set(event.clientX, event.clientY), { signal: listeners.signal });
  canvas.addEventListener(
    'pointerup',
    (event) => {
      if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > DRAG_PIXELS) {
        return;
      }
      const box = canvas.getBoundingClientRect();
      const point = new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
      const raycaster = new Raycaster();
      raycaster.setFromCamera(point, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const pick of picks) {
        pick(hits);
      }
    },
    { signal: listeners.signal },
  );

  setup({ scene, camera, controls, canvas, onFrame: (update) => updates.push(update), onPick: (pick) => picks.push(pick) });

  return {
    resize(width, height) {
      camera.aspect = width / height;
      // a narrow canvas (phone) sees the same width of the scene as a square one
      camera.fov = camera.aspect < 1 ? Math.min(75, 42 / camera.aspect) : 42;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    render(delta, paused) {
      for (const update of updates) {
        update({ delta, motion: paused ? 0 : delta });
      }
      controls.update();
      renderer.render(scene, camera);
    },
    dispose() {
      cancelIdleCallback(roomLater);
      listeners.abort();
      controls.dispose();
      disposeObject(scene);
      renderer.dispose();
    },
  };
}
