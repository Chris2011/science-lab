import {
  AmbientLight,
  DirectionalLight,
  type Intersection,
  Mesh,
  type Object3D,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Sprite,
  Vector2,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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

/** Creates renderer, camera, light and controls on a canvas and lets `setup` fill the scene. Throws when WebGL is missing. */
export function startStage(canvas: HTMLCanvasElement, setup: SceneSetup): RunningStage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.05, 200);
  camera.position.set(0, 1.2, 8.5);
  const sun = new DirectionalLight(0xffffff, 2.6);
  sun.position.set(4, 7, 8);
  scene.add(new AmbientLight(0xffffff, 1.3), sun);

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
      listeners.abort();
      controls.dispose();
      disposeObject(scene);
      renderer.dispose();
    },
  };
}
