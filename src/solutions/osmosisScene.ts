import { type BufferAttribute, Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { copies, travellers } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { BURSTS, volumeAt } from './osmosis';

export interface OsmosisState {
  /** Salt around the cell in per cent. */
  percent: number;
  /** Written by the scene: volume in per cent of normal, and whether the cell has burst. */
  volume: number;
  burst: boolean;
  /** Counts up for a fresh cell. */
  round: number;
}

/** Distance of the surface from the middle in direction `way` for a cell of this volume; 1 = normal disc. */
function surface(way: Vector3, volume: number, bump: number): number {
  const flat = Math.hypot(way.x, way.z);
  // a disc with a dent in the middle: thick at the rim, thin at the axis
  const disc = 1.75 / Math.sqrt(flat * flat + (way.y * way.y) / (0.09 + 0.11 * flat * flat));
  const ball = 1.12 * Math.cbrt(volume);
  const swollen = Math.min(1, Math.max(0, (volume - 1) / (BURSTS - 1)));
  const dry = Math.min(1, Math.max(0, (1 - volume) / 0.35));
  return (disc + (ball - disc) * swollen) * (1 - 0.18 * dry) * (1 + dry * 0.3 * bump);
}

/** A red blood cell in salt water; the blue balls are water that passes its membrane. */
export function osmosisScene(state: OsmosisState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 2.6, 6.2);
    const model = new Group();
    scene.add(model);
    const shape = new SphereGeometry(1, 96, 64);
    const position = shape.getAttribute('position') as BufferAttribute;
    const ways = Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).normalize());
    const spikes = Array.from({ length: 34 }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / 34;
      return new Vector3(Math.cos(i * 2.4) * Math.sqrt(1 - y * y), y, Math.sin(i * 2.4) * Math.sqrt(1 - y * y));
    });
    const bumps = ways.map((way) => Math.max(...spikes.map((spike) => Math.max(0, (way.dot(spike) - 0.94) / 0.06))));
    const skin = plastic('#e0413a', 0.92);
    const cell = new Mesh(shape, skin);
    model.add(cell);
    const random = seededRandom(6);
    const paths = Array.from({ length: 80 }, () => new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize());
    let outwards = false;
    const water = travellers('#8fd8ff', 0.07, 80, (at, share, i) => {
      const reach = outwards ? 0.6 + share * 2.6 : 3.2 - share * 2.6;
      at.copy(paths[i]!).multiplyScalar(reach);
    });
    // salt around the cell, as many grains as the water is salty
    const SALT = 200;
    const salt = copies(new SphereGeometry(0.05, 8, 6), plastic('#ffffff'), SALT, (ball) => {
      const way = new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
      ball.position.copy(way.multiplyScalar(2.2 + random() * 2));
    });
    // the red pigment flows out when the cell has burst
    const cloud = travellers('#ff6a5c', 0.06, 80, (at, share, i) => at.copy(paths[i]!).multiplyScalar(0.8 + share * 3));
    model.add(water.mesh, salt, cloud.mesh);

    let volume = 1;
    let round = state.round;
    let time = 0;
    let drawn = 0;
    onFrame(({ motion }) => {
      if (round !== state.round) {
        round = state.round;
        volume = 1;
        state.burst = false;
      }
      time += motion;
      const goal = state.burst ? 0.8 : Math.min(volumeAt(state.percent), BURSTS + 0.3);
      volume += (goal - volume) * (1 - Math.exp(-motion * 0.9));
      if (volume >= BURSTS) {
        state.burst = true;
      }
      outwards = goal < volume;
      if (Math.abs(volume - drawn) > 0.0005) {
        drawn = volume;
        ways.forEach((way, i) => {
          const reach = surface(way, state.burst ? 1 : volume, bumps[i]!);
          position.setXYZ(i, way.x * reach, way.y * reach, way.z * reach);
        });
        position.needsUpdate = true;
        shape.computeVertexNormals();
      }
      skin.opacity += ((state.burst ? 0.25 : 0.92) - skin.opacity) * (1 - Math.exp(-motion * 2));
      water.update(time * 0.45, state.burst ? 0 : Math.min(1, Math.abs(goal - volume) * 5));
      cloud.update(time * 0.25, state.burst ? 1 : 0);
      salt.count = Math.round((state.percent / 5) * SALT);
      state.volume = Math.round(volume * 100);
      model.rotation.y = time * 0.15;
    });
  };
}
