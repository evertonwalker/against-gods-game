import Phaser from "phaser";
import { HERO, PICKUP, ROOM_SIZE } from "../config";
import { iso, type Vec } from "../core/iso";
import type { Effects } from "../fx/Effects";
import type { Hero } from "../hero/Hero";

export type PickupType = "heal" | "bronze" | "drachma";

interface Pickup {
  world: Vec;
  type: PickupType;
  sprite: Phaser.GameObjects.Container | Phaser.GameObjects.Rectangle;
  /** Relógio da animação de flutuar. */
  t: number;
  /** Tempo até poder ser coletado, para o item não sumir no instante em que nasce. */
  spawnDelay: number;
}

/** Itens soltos no chão (vida, dracmas, bronze) e o que o herói já juntou na sala. */
export class Pickups {
  drachmas = 0;
  bronze = 0;

  private items: Pickup[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly effects: Effects,
  ) {}

  /** Solta um item perto de `origin` (ponto do mundo). */
  spawn(type: PickupType, origin: Vec): void {
    const add = this.scene.add;
    const angle = Math.random() * 6.283;
    const distance = 14 + Math.random() * 24;
    const world = {
      x: Phaser.Math.Clamp(origin.x + Math.cos(angle) * distance, 14, ROOM_SIZE - 14),
      y: Phaser.Math.Clamp(origin.y + Math.sin(angle) * distance, 14, ROOM_SIZE - 14),
    };

    let sprite: Pickup["sprite"];
    if (type === "heal") {
      sprite = add.container(0, 0, [
        add.circle(0, 0, 8, 0xe0484a).setStrokeStyle(2, 0x0b0808),
        add.circle(-2.5, -2.5, 2.5, 0xffc9c9),
      ]);
    } else if (type === "bronze") {
      sprite = add.rectangle(0, 0, 13, 13, 0xc9963a).setStrokeStyle(2, 0x0b0808).setAngle(45);
    } else {
      sprite = add.container(0, 0, [
        add.circle(0, 0, 6.5, 0xe8c060).setStrokeStyle(2, 0x0b0808),
        add.circle(0, 0, 3, 0xf6dc96),
      ]);
    }

    this.items.push({ world, type, sprite, t: Math.random() * 6, spawnDelay: 0.3 });
  }

  /** Atrai os itens próximos para o herói e aplica o efeito dos que ele alcança. */
  update(dt: number, hero: Hero): void {
    const p = hero.pos;
    const sp = hero.screen;

    this.items = this.items.filter((item) => {
      item.t += dt;
      item.spawnDelay -= dt;
      const dx = p.x - item.world.x;
      const dy = p.y - item.world.y;
      const d = Math.hypot(dx, dy) || 1;
      // Vida só é coletada se o herói estiver ferido.
      const collectable = item.spawnDelay <= 0 && (item.type !== "heal" || hero.hp < HERO.maxHp);

      if (collectable && d < PICKUP.magnetRadius) {
        item.world.x += (dx / d) * 300 * dt;
        item.world.y += (dy / d) * 300 * dt;
      }
      const q = iso(item.world.x, item.world.y);
      item.sprite.setPosition(q.x, q.y - 10 - Math.abs(Math.sin(item.t * 3)) * 5).setDepth(100 + q.y);

      if (collectable && d < PICKUP.collectRadius) {
        this.collect(item.type, hero, sp);
        item.sprite.destroy();
        return false;
      }
      return true;
    });
  }

  private collect(type: PickupType, hero: Hero, sp: Vec): void {
    if (type === "heal") {
      hero.hp = Math.min(HERO.maxHp, hero.hp + PICKUP.healAmount);
      this.effects.floatText(sp.x, sp.y - 96, `+${PICKUP.healAmount} vida`, "#ff9a9a");
    } else if (type === "bronze") {
      this.bronze++;
      this.effects.floatText(sp.x, sp.y - 96, "+1 bronze", "#e8b060");
    } else {
      this.drachmas += PICKUP.drachmaAmount;
      this.effects.floatText(sp.x + (Math.random() - 0.5) * 30, sp.y - 96, `+${PICKUP.drachmaAmount}`, "#f6dc96");
    }
  }
}
