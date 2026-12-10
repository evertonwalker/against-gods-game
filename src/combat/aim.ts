import { iso, type Vec } from "../core/iso";
import type { Hound } from "../entities/Hounds";
import type { Vase } from "../entities/Vases";

export interface Aim {
  /** Ângulo da mira na tela. */
  angle: number;
  /** Componente horizontal da mira na tela, para decidir o lado que o herói encara. */
  screenX: number;
  /** Direção da mira no mundo. */
  world: Vec;
}

const ENEMY_AIM_RANGE = 150;
const VASE_AIM_RANGE = 70;

/**
 * Mira assistida: aponta para o inimigo mais próximo; sem inimigo por perto,
 * para o vaso mais próximo; sem nenhum dos dois, para onde o herói anda.
 */
export function pickAim(
  pos: Vec,
  chest: Vec,
  moveDirScreen: Vec,
  moveDirWorld: Vec,
  hounds: Hound[],
  vases: Vase[],
): Aim {
  let ax = moveDirScreen.x;
  let ay = moveDirScreen.y;
  let world = moveDirWorld;

  let best = ENEMY_AIM_RANGE;
  for (const hound of hounds) {
    const d = Math.hypot(hound.world.x - pos.x, hound.world.y - pos.y);
    if (d < best) {
      best = d;
      const q = iso(hound.world.x, hound.world.y);
      const dx = q.x - chest.x;
      const dy = q.y - 22 - chest.y;
      const l = Math.hypot(dx, dy) || 1;
      ax = dx / l;
      ay = dy / l;
      world = { x: (hound.world.x - pos.x) / d, y: (hound.world.y - pos.y) / d };
    }
  }

  if (best === ENEMY_AIM_RANGE) {
    let bestVase = VASE_AIM_RANGE;
    for (const vase of vases) {
      if (!vase.alive) continue;
      const d = Math.hypot(vase.world.x - pos.x, vase.world.y - pos.y);
      if (d < bestVase && d > 0) {
        bestVase = d;
        const dx = vase.screen.x - chest.x;
        const dy = vase.screen.y - 16 - chest.y;
        const l = Math.hypot(dx, dy) || 1;
        ax = dx / l;
        ay = dy / l;
        world = { x: (vase.world.x - pos.x) / d, y: (vase.world.y - pos.y) / d };
      }
    }
  }

  return { angle: Math.atan2(ay, ax), screenX: ax, world };
}
