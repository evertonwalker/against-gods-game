import Phaser from "phaser";
import { ISO_SCALE, MAGIC } from "../config";
import { iso, type Vec } from "../core/iso";
import type { Vases } from "../entities/Vases";
import type { Effects } from "../fx/Effects";
import type { Hero } from "../hero/Hero";

interface Pool {
  world: Vec;
  life: number;
  age: number;
  /** Raio atual em unidades de mundo (a poça cresce ao nascer). */
  radius: number;
  /** Tempo até a próxima gotinha decorativa. */
  dripTimer: number;
}

/** A magia do herói: alaga um círculo no chão que prende e fere os inimigos. */
export class WaterMagic {
  /** Tempo restante do aviso de "sem mana" no HUD. */
  deniedFlash = 0;

  private cooldown = 0;
  private pools: Pool[] = [];
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    private readonly effects: Effects,
  ) {
    this.graphics = scene.add.graphics().setDepth(4.5);
  }

  /** Um ponto do mundo está dentro de alguma poça? */
  covers(point: Vec): boolean {
    for (const pool of this.pools) {
      if (Math.hypot(point.x - pool.world.x, point.y - pool.world.y) < pool.radius) return true;
    }
    return false;
  }

  update(now: number, dt: number, wantCast: boolean, hero: Hero, vases: Vases): void {
    this.cooldown -= dt;
    this.deniedFlash = Math.max(0, this.deniedFlash - dt);
    if (wantCast && hero.mana < MAGIC.manaCost) this.deniedFlash = 0.45;
    if (wantCast && this.cooldown <= 0 && hero.mana >= MAGIC.manaCost) this.cast(hero, vases);

    this.graphics.clear();
    this.pools = this.pools.filter((pool) => this.updatePool(pool, now, dt));
  }

  private cast(hero: Hero, vases: Vases): void {
    hero.mana -= MAGIC.manaCost;
    this.cooldown = MAGIC.cooldown;
    this.pools.push({ world: { x: hero.pos.x, y: hero.pos.y }, life: MAGIC.poolLife, age: 0, radius: 0, dripTimer: 0 });
    this.effects.splash(hero.screen.x, hero.screen.y);
    vases.breakWithin(hero.pos, MAGIC.poolRadius);
  }

  /** Avança e desenha uma poça. Devolve false quando ela acabou. */
  private updatePool(pool: Pool, now: number, dt: number): boolean {
    pool.life -= dt;
    pool.age += dt;
    pool.dripTimer -= dt;
    if (pool.life <= 0) return false;

    const grow = Math.min(1, pool.age / 0.3);
    const eased = 1 - Math.pow(1 - grow, 3);
    const fade = Math.min(1, pool.life / 0.6);
    const q = iso(pool.world.x, pool.world.y);
    const rx = MAGIC.poolRadius * eased * ISO_SCALE * 1.414;
    const ry = rx / 2;
    const G = this.graphics;
    pool.radius = MAGIC.poolRadius * eased;

    // Três camadas de água, da mais escura para a mais clara.
    G.fillStyle(0x0d4a86, 0.42 * fade);
    G.fillEllipse(q.x, q.y, rx * 2, ry * 2);
    G.fillStyle(0x1f8fd0, 0.3 * fade);
    G.fillEllipse(q.x, q.y, rx * 1.7, ry * 1.7);
    G.fillStyle(0x5fd4ec, 0.16 * fade);
    G.fillEllipse(q.x - rx * 0.12, q.y - ry * 0.15, rx * 1.05, ry * 1.05);

    // Ondas que se abrem do centro.
    for (let i = 0; i < 4; i++) {
      const rr = (now / 1500 + i / 4) % 1;
      G.lineStyle(2.5, 0xcff3fb, (1 - rr) * 0.65 * fade);
      G.strokeEllipse(q.x, q.y, rx * 2 * rr, ry * 2 * rr);
    }

    // Borda ondulada.
    G.lineStyle(3, 0xa6f5f3, 0.8 * fade);
    G.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * 6.283;
      const wave = 1 + Math.sin(a * 7 + now / 260) * 0.025 + Math.sin(a * 3 - now / 400) * 0.02;
      const x = q.x + Math.cos(a) * rx * wave;
      const y = q.y + Math.sin(a) * ry * wave;
      if (i) G.lineTo(x, y);
      else G.moveTo(x, y);
    }
    G.strokePath();

    if (pool.dripTimer <= 0) {
      pool.dripTimer = 0.09;
      const a = Math.random() * 6.283;
      const rr = Math.sqrt(Math.random());
      this.effects.drop(
        q.x + Math.cos(a) * rx * rr,
        q.y + Math.sin(a) * ry * rr,
        (Math.random() - 0.5) * 8,
        -14 - Math.random() * 12,
        1.5 + Math.random() * 2,
      );
    }
    return true;
  }
}
