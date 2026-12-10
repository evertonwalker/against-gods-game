import Phaser from "phaser";
import { ROOM_SIZE } from "../config";
import { iso, type Vec } from "../core/iso";
import type { Effects } from "../fx/Effects";
import type { Pickups } from "./Pickups";

const R = ROOM_SIZE;

const VASE_SPOTS: [number, number][] = [
  [30, 150], [R - 30, 320], [320, R - 30], [560, 28],
  [R - 60, R - 50], [300, 300], [604, 560], [120, 440],
];

/** Chances acumuladas do que sai de um vaso quebrado. O resto (55%) sai vazio. */
const LOOT = {
  bronze: 0.07,
  heal: 0.17,
  drachma: 0.45,
  /** Chance de uma segunda dracma quando sai dracma. */
  extraDrachma: 0.4,
};

export interface Vase {
  /** Posição no mundo. */
  world: Vec;
  /** Posição na tela (vasos não se movem). */
  screen: Vec;
  alive: boolean;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
}

/** Vasos quebráveis espalhados pela sala. */
export class Vases {
  readonly list: Vase[];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly effects: Effects,
    private readonly pickups: Pickups,
  ) {
    this.list = VASE_SPOTS.map(([x, y], i) => {
      const screen = iso(x, y);
      const shadow = scene.add.ellipse(screen.x + 4, screen.y + 2, 26, 10, 0x000000, 0.6).setDepth(99 + screen.y);
      const sprite = scene.add
        .image(screen.x, screen.y, "vase")
        .setOrigin(0.5, 0.95)
        .setScale(i % 2 ? 0.55 : 0.7)
        .setDepth(100 + screen.y);
      return { world: { x, y }, screen, alive: true, shadow, sprite };
    });
  }

  /** Quebra todos os vasos inteiros a menos de `radius` do ponto (em unidades de mundo). */
  breakWithin(center: Vec, radius: number): void {
    for (const vase of this.list) {
      if (vase.alive && Math.hypot(vase.world.x - center.x, vase.world.y - center.y) < radius) this.break(vase);
    }
  }

  break(vase: Vase): void {
    vase.alive = false;
    vase.sprite.destroy();
    vase.shadow.destroy();

    const q = vase.screen;
    for (let i = 0; i < 9; i++) {
      this.effects.shard(
        q.x,
        q.y - 14,
        (Math.random() - 0.5) * 90,
        10 - Math.random() * 40,
        4 + Math.random() * 4,
        i % 3 ? 0xb5673a : 0x5a2c14,
      );
    }
    const dust = this.scene.add.ellipse(q.x, q.y - 6, 30, 14, 0xd9c2a8, 0.5).setDepth(100 + q.y);
    this.effects.fade(dust, { scale: 2.4, alpha: 0 }, 420);

    const roll = Math.random();
    if (roll < LOOT.bronze) {
      this.pickups.spawn("bronze", vase.world);
    } else if (roll < LOOT.heal) {
      this.pickups.spawn("heal", vase.world);
    } else if (roll < LOOT.drachma) {
      this.pickups.spawn("drachma", vase.world);
      if (Math.random() < LOOT.extraDrachma) this.pickups.spawn("drachma", vase.world);
    }
  }
}
