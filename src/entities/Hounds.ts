import Phaser from "phaser";
import { HERO, MAGIC, ROOM_SIZE } from "../config";
import { iso, type Vec } from "../core/iso";
import type { WaterMagic } from "../combat/WaterMagic";
import type { Effects } from "../fx/Effects";
import type { Hero } from "../hero/Hero";
import type { Room } from "../world/Room";
import { HoundRig } from "./HoundRig";

const R = ROOM_SIZE;

type Tier = 1 | 2 | 3;

/** Os três níveis de força do cão. `speed` multiplica a velocidade de perseguição. */
const TIERS: Record<Tier, { maxHp: number; damage: number; scale: number; speed: number }> = {
  1: { maxHp: 30, damage: 5, scale: 0.8, speed: 1.15 },
  2: { maxHp: 50, damage: 10, scale: 1, speed: 1 },
  3: { maxHp: 100, damage: 25, scale: 1.4, speed: 0.8 },
};

const SPAWNS: [x: number, y: number, tier: Tier][] = [
  [70, 70, 1], [R - 90, 90, 2], [90, R - 90, 1], [R - 90, R - 90, 3],
  [R / 2, 90, 2], [90, R / 2, 1], [R - 100, R / 2, 2],
];

const TIER_ICON_COLOR = [0, 0xd9d9d9, 0xf0c24a, 0xff5a3a];

/** Comportamento do bote. */
const AI = {
  chaseSpeed: 62,
  wetChaseSpeed: 34,
  /** Distância do herói em que o cão começa a preparar o bote. */
  lungeTriggerRange: 130,
  telegraphTime: 0.55,
  lungeTime: 0.44,
  landTime: 0.28,
  /** O bote passa um pouco do herói, até este limite. */
  lungeOvershoot: 30,
  lungeMaxLength: 210,
  wallMargin: 12,
};

/**
 * chase: persegue o herói. tele: avisa o bote com o círculo vermelho.
 * lunge: salta em linha reta. land: se recupera do salto.
 */
type HoundState = "chase" | "tele" | "lunge" | "land";

export interface Hound {
  /** Posição no mundo. */
  world: Vec;
  index: number;
  tier: Tier;
  maxHp: number;
  damage: number;
  scale: number;
  speed: number;
  hp: number;
  state: HoundState;
  /** Tempo restante do estado atual. */
  timer: number;
  /** Tempo restante de lentidão depois de sair da poça. */
  wet: number;
  /** Preso numa poça neste quadro. */
  stuck: boolean;
  /** Tempo até o próximo pulso de dano da poça. */
  poolTick: number;
  /** Tempo restante do clarão branco ao levar dano. */
  flash: number;
  /** Fase do ciclo de corrida. */
  stride: number;
  // Dados do bote em andamento.
  lungeFrom: Vec;
  lungeTo: Vec;
  lungeFacesLeft: boolean;
  lungeHitDone: boolean;
  shadow: Phaser.GameObjects.Ellipse;
  rig: HoundRig;
}

/** Os cães de sombra: IA, animação, barras de vida e o dano que sofrem. */
export class Hounds {
  readonly list: Hound[];
  private readonly telegraph: Phaser.GameObjects.Graphics;
  private readonly bars: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly effects: Effects,
    private readonly room: Room,
    spawns: [x: number, y: number, tier: Tier][] = SPAWNS,
  ) {
    this.telegraph = scene.add.graphics().setDepth(4);
    this.list = spawns.map(([x, y, tier], index) => {
      const shadow = scene.add.ellipse(0, 0, 56, 18, 0x000000, 0.62);
      const rig = new HoundRig(scene);
      return {
        world: { x, y }, index, tier, ...TIERS[tier],
        hp: TIERS[tier].maxHp,
        state: "chase" as HoundState,
        timer: 1 + Math.random() * 2,
        wet: 0, stuck: false, poolTick: 0, flash: 0, stride: index,
        lungeFrom: { x, y }, lungeTo: { x, y }, lungeFacesLeft: false, lungeHitDone: false,
        shadow, rig,
      };
    });
    this.bars = scene.add.graphics().setDepth(8400);
  }

  living(): Hound[] {
    return this.list.filter((hound) => hound.hp > 0);
  }

  /** Aplica dano e empurrão (direção no mundo). Se o cão morrer, devolve mana ao herói. */
  hit(hound: Hound, pushX: number, pushY: number, damage: number, hero: Hero): void {
    hound.hp -= damage;
    hound.world.x += (pushX * 26) / hound.scale;
    hound.world.y += (pushY * 26) / hound.scale;
    hound.flash = 0.09;

    const z = iso(hound.world.x, hound.world.y);
    this.effects.floatText(z.x + (Math.random() - 0.5) * 20, z.y - 70 * hound.scale, "-" + damage, "#ffe9a8");
    // Golpes de espada (os que empurram) estouram no corpo do cão; o dano da poça, não.
    if (pushX || pushY) this.effects.impact(z.x, z.y - 26 * hound.scale, 16 + damage * 0.6);
    if (hound.hp <= 0) this.die(hound, hero);
  }

  private die(hound: Hound, hero: Hero): void {
    const scene = this.scene;
    const q = iso(hound.world.x, hound.world.y);
    hound.shadow.destroy();

    if (hero.mana < HERO.maxMana) {
      hero.mana = Math.min(HERO.maxMana, hero.mana + MAGIC.manaPerKill);
      this.effects.floatText(q.x, q.y - 50, `+${MAGIC.manaPerKill} mana`, "#8fe6f5");
    }

    const body = hound.rig.container;
    scene.tweens.add({ targets: body, alpha: 0, scaleY: 0.15, duration: 300, onComplete: () => body.destroy() });
    // Fumaça de sombra e faíscas douradas.
    for (let i = 0; i < 6; i++) {
      const smoke = scene.add.circle(q.x + (Math.random() - 0.5) * 40, q.y - 20, 8 + Math.random() * 10, 0x221430, 0.7).setDepth(6000);
      this.effects.fade(smoke, { y: smoke.y - 50, alpha: 0, scale: 1.8 }, 600);
    }
    for (let i = 0; i < 3; i++) {
      this.effects.drop(q.x, q.y - 16, (Math.random() - 0.5) * 90, -30 - Math.random() * 30, 5, 0xe8c060);
    }
  }

  /** Atualiza os cães que estavam vivos no início do quadro. */
  update(now: number, dt: number, living: Hound[], hero: Hero, magic: WaterMagic): void {
    this.telegraph.clear();
    this.bars.clear();
    for (const hound of living) {
      if (hound.hp <= 0) continue;
      if (!this.soak(hound, dt, magic, hero)) continue;
      this.step(hound, now, dt, hero);
    }
  }

  /** Efeito da poça: prende, cancela o bote e dá dano em pulsos. Devolve false se o cão morreu. */
  private soak(e: Hound, dt: number, magic: WaterMagic, hero: Hero): boolean {
    if (e.wet > 0) e.wet -= dt;
    e.stuck = magic.covers(e.world);
    if (e.stuck && e.state !== "lunge") {
      e.wet = 0.6;
      if (e.state === "tele") {
        e.state = "chase";
        e.timer = 0.6;
      }
      e.poolTick -= dt;
      if (e.poolTick <= 0) {
        e.poolTick = MAGIC.tickInterval;
        this.hit(e, 0, 0, MAGIC.tickDamage, hero);
        if (e.hp <= 0) return false;
      }
    } else if (!e.stuck) {
      e.poolTick = 0.25;
    }
    return true;
  }

  private step(e: Hound, now: number, dt: number, hero: Hero): void {
    const p = hero.pos;
    const sp = hero.screen;
    const dx = p.x - e.world.x;
    const dy = p.y - e.world.y;
    const d = Math.hypot(dx, dy) || 1;
    e.timer -= dt;

    // Deformação do boneco: esticar/achatar, pulo, inclinação, sombra e tremor.
    let sx = 0.5;
    let sy = 0.5;
    let bob = 0;
    let tilt = 0;
    let shadowScale = 1;
    let shake = 0;

    if (e.state === "chase") {
      const speed = (e.wet > 0 ? AI.wetChaseSpeed : AI.chaseSpeed) * e.speed;
      if (e.stuck) {
        shake = Math.sin(now / 28 + e.index) * 2;
        sy = 0.5 - 0.03 * Math.abs(Math.sin(now / 90 + e.index));
        e.timer = Math.max(e.timer, 0.35);
      } else if (d > 26 * e.scale) {
        e.world.x += (dx / d) * speed * dt;
        e.world.y += (dy / d) * speed * dt;
      }
      bob = -Math.abs(Math.sin(now / 95 + e.index * 2)) * 4;
      if (d < AI.lungeTriggerRange && e.timer <= 0) {
        e.state = "tele";
        e.timer = AI.telegraphTime;
      }
    } else if (e.state === "tele") {
      const f = 1 - e.timer / AI.telegraphTime;
      sx = 0.5 + 0.1 * f;
      sy = 0.5 - 0.13 * f;
      tilt = 9 * f;
      shake = Math.sin(now / 20) * 1.8 * f;
      if (e.timer <= 0) this.startLunge(e, dx, dy, d);
    } else if (e.state === "lunge") {
      const f = 1 - Math.max(0, e.timer) / AI.lungeTime;
      const arc = Math.sin(Math.PI * f);
      e.world.x = e.lungeFrom.x + (e.lungeTo.x - e.lungeFrom.x) * f;
      e.world.y = e.lungeFrom.y + (e.lungeTo.y - e.lungeFrom.y) * f;
      bob = -arc * 56 * e.scale;
      tilt = -26 + 54 * f;
      sx = 0.62;
      sy = 0.45;
      shadowScale = 1 - 0.45 * arc;

      const reach = Math.hypot(p.x - e.world.x, p.y - e.world.y);
      if (!e.lungeHitDone && f > 0.3 && reach < 26 * e.scale && hero.invulnerable <= 0) this.bite(e, hero);
      if (e.timer <= 0) this.land(e);
    } else {
      const f = Math.max(0, e.timer) / AI.landTime;
      sx = 0.5 + 0.12 * f;
      sy = 0.5 - 0.16 * f;
      if (e.timer <= 0) {
        e.state = "chase";
        e.timer = 1.2 + Math.random();
      }
    }
    this.room.clampToWalls(e.world, AI.wallMargin);

    const q = iso(e.world.x, e.world.y);
    const facesLeft = e.state === "lunge" || e.state === "land" ? e.lungeFacesLeft : sp.x < q.x;
    sx *= e.scale;
    sy *= e.scale;

    // Pernas: [dianteira trás, traseira trás, dianteira frente, traseira frente], em graus.
    let legs = [0, 0, 0, 0];
    if (e.state === "chase" && e.stuck) {
      const s = Math.sin(now / 45 + e.index) * 9;
      legs = [s, -s, -s, s];
    } else if (e.state === "chase" && d > 26 * e.scale) {
      e.stride += dt * 12 * e.speed * (e.wet > 0 ? 0.6 : 1);
      const s = Math.sin(e.stride) * 30;
      legs = [s, -s, -s, s];
      bob = -Math.abs(Math.cos(e.stride)) * 3;
    } else if (e.state === "tele") {
      const f = 1 - e.timer / AI.telegraphTime;
      legs = [-24 * f, 28 * f, -24 * f, 28 * f];
    } else if (e.state === "lunge") {
      const f = 1 - Math.max(0, e.timer) / AI.lungeTime;
      const front = f < 0.7 ? -62 : -62 + (90 * (f - 0.7)) / 0.3;
      const back = f < 0.5 ? 58 : 58 - (70 * (f - 0.5)) / 0.5;
      legs = [front, back, front, back];
    } else if (e.state === "land") {
      legs = [14, -14, 14, -14];
    }
    e.rig.setLegAngles(legs);

    e.rig.container
      .setPosition(q.x + shake, q.y + bob)
      .setScale(facesLeft ? -sx : sx, sy)
      .setAngle(facesLeft ? -tilt : tilt)
      .setDepth(100 + q.y + (e.state === "lunge" ? 30 : 0));
    e.shadow.setPosition(q.x, q.y).setDepth(95 + q.y).setScale(e.scale * shadowScale);

    if (e.flash > 0) {
      e.flash -= dt;
      e.rig.setTintFill(0xffffff);
    } else if (e.state === "tele") e.rig.setTint(0xff9a7a);
    else if (e.wet > 0) e.rig.setTint(0x7fc8ff);
    else if (e.tier === 3) e.rig.setTint(0xffa590);
    else e.rig.clearTint();

    this.drawHealthBar(e, q, bob);
    if (e.state === "tele") this.drawTelegraph(e, q);
  }

  private startLunge(e: Hound, dx: number, dy: number, d: number): void {
    const length = Math.min(d + AI.lungeOvershoot, AI.lungeMaxLength);
    const m = AI.wallMargin;
    e.state = "lunge";
    e.timer = AI.lungeTime;
    e.lungeHitDone = false;
    e.lungeFrom = { x: e.world.x, y: e.world.y };
    e.lungeTo = {
      x: Phaser.Math.Clamp(e.world.x + (dx / d) * length, m, R - m),
      y: Phaser.Math.Clamp(e.world.y + (dy / d) * length, m, R - m),
    };
    e.lungeFacesLeft = iso(e.lungeTo.x, e.lungeTo.y).x < iso(e.lungeFrom.x, e.lungeFrom.y).x;
  }

  /** O bote acertou: dano, empurrão na direção do salto e o impacto na tela. */
  private bite(e: Hound, hero: Hero): void {
    const sp = hero.screen;
    e.lungeHitDone = true;
    this.effects.floatText(sp.x, sp.y - 100, "-" + e.damage, "#ff7a6a");
    this.scene.cameras.main.shake(140, 0.004 + e.damage * 0.0004);

    const lx = e.lungeTo.x - e.lungeFrom.x;
    const ly = e.lungeTo.y - e.lungeFrom.y;
    const l = Math.hypot(lx, ly) || 1;
    hero.takeHit(e.damage, { x: lx / l, y: ly / l });

    this.effects.impact(sp.x, sp.y - 40, 30, 0xff7a5a);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      this.effects.shard(sp.x, sp.y - 40, Math.cos(a) * 44, Math.sin(a) * 30, 4, 0xff5a4a);
    }
  }

  private land(e: Hound): void {
    e.state = "land";
    e.timer = AI.landTime;
    const z = iso(e.world.x, e.world.y);
    for (let i = 0; i < 5; i++) {
      const puff = this.scene.add
        .ellipse(z.x + (Math.random() - 0.5) * 40 * e.scale, z.y + (Math.random() - 0.5) * 12, 18, 9, 0xcfe8ea, 0.5)
        .setDepth(8);
      this.effects.fade(puff, { scale: 2.4, alpha: 0, y: puff.y - 8 }, 400);
    }
  }

  /** Barra de vida com uma espadinha por nível de força. */
  private drawHealthBar(e: Hound, q: Vec, bob: number): void {
    const b = this.bars;
    const width = 46 * e.scale;
    const y = q.y - 62 * e.scale + bob;
    const x = q.x - width / 2 + e.tier * 7;
    b.fillStyle(0x0b0808, 0.9);
    b.fillRoundedRect(x - 2, y - 2, width + 4, 10, 3);
    b.fillStyle(0x4a1a1a, 1);
    b.fillRect(x, y, width, 6);
    b.fillStyle(0xe0484a, 1);
    b.fillRect(x, y, (width * Math.max(0, e.hp)) / e.maxHp, 6);

    const color = TIER_ICON_COLOR[e.tier];
    for (let i = 0; i < e.tier; i++) this.drawSwordIcon(x - 10 - i * 13, y + 3, color);
  }

  private drawSwordIcon(x: number, y: number, color: number): void {
    const b = this.bars;
    b.lineStyle(5, 0x0b0808, 1);
    b.lineBetween(x - 4, y + 5, x + 5, y - 6);
    b.lineBetween(x - 5, y, x + 1, y + 6);
    b.lineStyle(2.5, color, 1);
    b.lineBetween(x - 4, y + 5, x + 5, y - 6);
    b.lineStyle(2, color, 1);
    b.lineBetween(x - 5, y, x + 1, y + 6);
  }

  /** Círculo vermelho no chão que avisa o bote. */
  private drawTelegraph(e: Hound, q: Vec): void {
    const f = 1 - e.timer / AI.telegraphTime;
    this.telegraph.lineStyle(3, 0xff4a3a, 0.9);
    this.telegraph.strokeEllipse(q.x, q.y, 50 + f * 60, 20 + f * 24);
    this.telegraph.fillStyle(0xff4a3a, 0.18);
    this.telegraph.fillEllipse(q.x, q.y, 50 + f * 60, 20 + f * 24);
  }
}
