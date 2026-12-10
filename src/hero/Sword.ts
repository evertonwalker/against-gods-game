import Phaser from "phaser";
import { COMBO, HEAVY_COMBO, LIGHT_COMBO, totalTime, type AttackDef, type SwingKind } from "../combat/attacks";
import type { Aim } from "../combat/aim";
import { iso, type Vec } from "../core/iso";
import type { Hound, Hounds } from "../entities/Hounds";
import type { Vases } from "../entities/Vases";
import type { Effects } from "../fx/Effects";
import type { Hero } from "./Hero";
import type { BodyPose } from "./HeroRig";

/** Um golpe em andamento. */
interface Swing {
  kind: SwingKind;
  heavy: boolean;
  def: AttackDef;
  /** Mira travada no início do golpe: ângulo na tela e direção no mundo. */
  aimAngle: number;
  aimWorld: Vec;
  /** Ângulos inicial e final do arco, no plano do chão (cortes e giro). */
  from: number;
  to: number;
  /** Sentido do arco: 1 ou -1. */
  dir: number;
  t: number;
  /** Quem já foi atingido por este golpe: cada inimigo só leva um acerto. */
  struck: Set<Hound>;
  shaken: boolean;
  /** Finalizador: o impacto no chão já aconteceu. */
  landed: boolean;
}

/** Como o braço da espada deve ficar neste quadro. */
export interface SwordArmPose {
  swordAngle: number;
  swordStretch: number;
  /** Ângulo e extensão (0 a 1) do braço; `reach` nulo significa "sem golpe, use a pose de descanso". */
  armAngle: number;
  reach: number | null;
}

export interface SwordTargets {
  /** Cães vivos no início do quadro. */
  living: Hound[];
  hounds: Hounds;
  vases: Vases;
}

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Achata um ângulo do plano do chão para a tela (o chão é visto com metade da altura). */
const flatten = (angle: number) => Math.atan2(Math.sin(angle) * 0.5, Math.cos(angle));
/** Comprimento aparente na tela de um raio unitário no chão, nesse ângulo. */
const foreshorten = (angle: number) => Math.hypot(Math.cos(angle), Math.sin(angle) * 0.5);
/** Vai de um ângulo a outro pelo caminho mais curto. */
const turn = (from: number, to: number, t: number) => from + Phaser.Math.Angle.Wrap(to - from) * t;

/** Combo da espada: fila de entrada, sequência de golpes, animação do corte e acerto. */
export class Sword {
  private cooldown = 0;
  private comboStep = 0;
  private comboTimer = 0;
  private buffer = 0;
  private bufferedHeavy = false;
  private lastHeavy = false;
  private swing: Swing | null = null;
  private readonly trail: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly effects: Effects,
  ) {
    this.trail = scene.add.graphics();
  }

  get swinging(): boolean {
    return this.swing !== null;
  }

  get swingingHeavy(): boolean {
    return this.swing !== null && this.swing.heavy;
  }

  /** Postura de pernas e braço de trás durante o golpe; nulo se não há golpe. */
  stance(): Partial<BodyPose> | null {
    const w = this.swing;
    if (!w) return null;
    const { windup, cut, crouch } = w.def;
    const f = clamp01(w.t / (windup + cut));

    if (w.kind === "slam") {
      // Sobe na preparação e desaba num passo à frente no impacto.
      const rise = clamp01(w.t / windup);
      const fall = smooth(clamp01((w.t - windup) / cut));
      return {
        footFront: [5 + 11 * fall, 0],
        footBack: [-6 - 5 * fall, 0],
        hipDrop: 1.5 - 1.2 * smooth(rise) * (1 - fall) + crouch * fall,
        backHand: [-10 + 6 * fall, 8 + 10 * fall],
      };
    }
    if (w.kind === "spin") {
      return { footFront: [4, Math.sin(Math.PI * f) * 5], footBack: [-5, 0], hipDrop: crouch, backHand: [-14, 6] };
    }
    const e = smooth(f);
    return {
      footFront: [6 + 7 * e, 0],
      footBack: [-8 - 3 * e, 0],
      hipDrop: crouch + 1.5 * Math.sin(Math.PI * f),
      backHand: [-6 - 8 * e, 20 - 8 * e],
    };
  }

  /** Conta os tempos do combo, guarda o botão apertado e inicia um golpe quando possível. */
  updateCombo(dt: number, wantLight: boolean, wantHeavy: boolean, aim: Aim, hero: Hero): void {
    this.cooldown -= dt;
    this.comboTimer -= dt;
    if (this.comboTimer <= 0) this.comboStep = 0;

    // Só cabe um golpe na fila: um novo aperto substitui o anterior.
    if (wantHeavy) {
      this.buffer = COMBO.bufferWindow;
      this.bufferedHeavy = true;
    } else if (wantLight) {
      this.buffer = COMBO.bufferWindow;
      this.bufferedHeavy = false;
    } else {
      this.buffer -= dt;
    }

    if (this.buffer > 0 && this.cooldown <= 0 && !hero.dashing) {
      this.buffer = 0;
      this.startSwing(this.bufferedHeavy, aim, hero);
    }
  }

  private startSwing(heavy: boolean, aim: Aim, hero: Hero): void {
    // Trocar de tipo de golpe recomeça a sequência.
    if (heavy !== this.lastHeavy) this.comboStep = 0;
    this.lastHeavy = heavy;

    const combo = heavy ? HEAVY_COMBO : LIGHT_COMBO;
    const step = this.comboStep;
    const def = combo.steps[step];
    const total = totalTime(def);
    this.comboStep = (step + 1) % 3;
    // O finalizador encerra a sequência; os outros dão um prazo para o próximo aperto.
    this.comboTimer = step === 2 ? 0 : total + COMBO.resetTime;
    this.cooldown = total;

    // O herói vira para a mira, não importa para onde estava andando.
    hero.faceToward(aim);

    // Ângulo da mira levado da tela para o plano do chão.
    const ground = Math.atan2(Math.sin(aim.angle) * 2, Math.cos(aim.angle));
    const swing: Swing = {
      kind: def.kind, heavy, def,
      aimAngle: aim.angle, aimWorld: aim.world,
      from: 0, to: 0, dir: 1, t: 0,
      struck: new Set(), shaken: false, landed: false,
    };
    if (def.kind === "slash") {
      // O segundo corte volta no sentido contrário do primeiro.
      swing.dir = step ? -1 : 1;
      swing.from = ground - swing.dir * def.span!;
      swing.to = ground + swing.dir * def.span!;
      // Passinho para a frente ao cortar.
      hero.pos.x += aim.world.x * 6;
      hero.pos.y += aim.world.y * 6;
    } else if (def.kind === "spin") {
      swing.from = ground - 0.6;
      swing.to = ground - 0.6 + Math.PI * 2;
    }
    this.swing = swing;
  }

  /**
   * Avança o golpe em andamento: desenha o rastro, inclina o corpo, aplica o acerto
   * e devolve a pose do braço. Move `shoulder` para acompanhar o movimento do tronco.
   */
  animate(dt: number, hero: Hero, shoulder: Vec, targets: SwordTargets): SwordArmPose {
    const pose: SwordArmPose = {
      swordAngle: hero.face > 0 ? 1.2 : Math.PI - 1.2,
      swordStretch: 1,
      armAngle: 0,
      reach: null,
    };
    this.trail.clear();

    const w = this.swing;
    if (!w) return pose;

    w.t += dt;
    const { windup, cut, followThrough } = w.def;
    // f: progresso da preparação + corte. after: progresso da continuação.
    const f = clamp01(w.t / (windup + cut));
    const after = followThrough > 0 ? clamp01((w.t - windup - cut) / followThrough) : 1;

    if (w.kind === "slam") this.animateSlam(w, dt, hero, shoulder, pose);
    else this.animateArc(w, f, after, hero, shoulder, pose);

    // A área de acerto só existe durante o corte.
    if (w.t >= windup && w.t <= windup + cut + dt) this.resolveHit(w, hero, targets);
    if (w.t > totalTime(w.def)) this.swing = null;
    return pose;
  }

  setTrailDepth(depth: number): void {
    this.trail.setDepth(depth);
  }

  clearTrail(): void {
    this.trail.clear();
  }

  /** Corte em arco e giro: a espada varre um arco no plano do chão em volta do ombro. */
  private animateArc(w: Swing, f: number, after: number, hero: Hero, shoulder: Vec, pose: SwordArmPose): void {
    const fx = this.trail;
    const { body, cape } = hero.rig;
    const spin = w.kind === "spin";
    const windup = w.def.windup / (w.def.windup + w.def.cut);
    const fade = 1 - after;

    // u: progresso da preparação; v: progresso do corte em si.
    const v = Math.max(0, (f - windup) / (1 - windup));
    const u = windup ? Math.min(1, f / windup) : 1;
    const e = spin ? smooth(f) : w.heavy ? smooth(v) : 1 - Math.pow(1 - v, 2);
    const uu = smooth(u);

    // armTheta: ângulo do braço no chão. A lâmina atrasa na preparação e passa do ponto no fim.
    const armTheta = spin
      ? w.from + (w.to - w.from) * e
      : w.from - w.dir * 0.3 * uu + (w.to - w.from + w.dir * 0.3) * e;
    const lag = spin ? 0 : w.dir * (-1 * uu * (1 - v) * (1 - v) + 0.55 * v * v);
    const theta = armTheta + lag;

    const centerY = shoulder.y + 10;
    // Corte diagonal: o arco começa mais alto e termina mais baixo.
    const descend = w.def.descend ?? 0;
    const sink = (t: number) => descend * ((t - w.from) / (w.to - w.from) - 0.5);
    const onArc = (t: number, r: number): Vec => ({
      x: shoulder.x + Math.cos(t) * r,
      y: centerY + Math.sin(t) * r * 0.5 + (descend ? sink(t) * (r / 92) : 0),
    });

    pose.swordAngle = flatten(theta);
    pose.swordStretch = Math.max(0.55, foreshorten(theta));
    shoulder.y = centerY + (descend ? sink(armTheta) * 0.3 : 0);
    if (!spin) {
      shoulder.x += Math.cos(armTheta) * 5;
      pose.armAngle = flatten(armTheta);
      const extension =
        f < windup
          ? 0.92 - 0.42 * uu
          : 0.5 + 0.5 * Math.sin(Math.PI * Math.pow(v, 0.75)) * (v < 0.5 ? 1 : 0.75) + 0.12 * (v > 0.5 ? (v - 0.5) * 2 : 0);
      pose.reach = extension * Math.max(0.6, foreshorten(armTheta));

      // Continuação: o braço relaxa e a ponta da espada cai para o chão.
      if (after > 0) {
        const drop = smooth(after) * 0.85;
        const down = hero.face > 0 ? 1.25 : Math.PI - 1.25;
        pose.swordAngle = turn(pose.swordAngle, down, drop);
        pose.armAngle = turn(pose.armAngle, down, drop * 0.6);
        pose.swordStretch += (1 - pose.swordStretch) * drop;
        pose.reach += (0.68 - pose.reach) * drop;
      }
    }

    // Rastro: um leque que vai da ponta atual para trás, mais claro perto da lâmina.
    if (f >= windup) {
      const start = spin ? w.from : w.from - w.dir * 1.3;
      const tail = theta - w.dir * Math.min(w.def.trailLength!, Math.abs(theta - start));
      const segments = spin ? 20 : 10;
      const outer = w.def.trailRadius! * 1.08;
      const color = w.heavy ? 0xffc46a : 0xffe08a;
      const alpha = (w.heavy ? 0.75 : 0.65) * (spin ? 1 : Math.min(1, v * 4));
      const edge: Vec[] = [];
      for (let i = 0; i < segments; i++) {
        const a = tail + ((theta - tail) * i) / segments;
        const b = tail + ((theta - tail) * (i + 1)) / segments;
        fx.fillStyle(color, ((i + 1) / segments) * alpha * fade);
        fx.fillPoints([onArc(a, outer), onArc(b, outer), onArc(b, 34), onArc(a, 34)], true);
        if (!i) edge.push(onArc(a, outer));
        edge.push(onArc(b, outer));
      }
      fx.lineStyle(w.heavy ? 5 : 3, 0xfff1c0, fade * Math.min(1, v * 4 + (spin ? 1 : 0)));
      fx.strokePoints(edge, false);
    }

    if (spin) {
      // O corpo inteiro gira: o espelhamento horizontal simula a volta.
      const c = Math.cos(e * Math.PI * 2);
      body.scaleX = hero.face * (Math.abs(c) < 0.18 ? (c < 0 ? -0.18 : 0.18) : c);
      body.angle = 0;
      body.y -= Math.sin(Math.PI * f) * 7;
      cape.angle = 48 * Math.sin(Math.PI * f);
      pose.armAngle = pose.swordAngle;
      pose.reach = 0.94 * pose.swordStretch;
    } else {
      // O tronco torce junto com o corte e o ombro acompanha.
      const twist = w.dir * (w.heavy ? -13 * uu + 27 * e : -9 * uu + 19 * e);
      body.angle = hero.face * twist;
      shoulder.x += hero.face * 60 * Math.sin((twist * Math.PI) / 180);
    }
  }

  /**
   * Finalizador: a espada sobe acima da cabeça, desce num arco vertical pelo lado
   * que o herói encara e crava no chão à frente dele.
   */
  private animateSlam(w: Swing, dt: number, hero: Hero, shoulder: Vec, pose: SwordArmPose): void {
    const fx = this.trail;
    const { windup, cut, followThrough, recovery } = w.def;
    const face = hero.face;

    // Ponto do chão onde a espada crava, na direção da mira.
    const feet = hero.screen;
    const hitPoint = { x: feet.x + Math.cos(w.aimAngle) * 54, y: feet.y + Math.sin(w.aimAngle) * 30 };

    const raise = smooth(clamp01(w.t / windup));
    const fallRaw = clamp01((w.t - windup) / cut);
    const fall = fallRaw * fallRaw; // acelera até o impacto
    const pull = smooth(clamp01((w.t - windup - cut - followThrough) / recovery));

    // O tronco arma para trás e desaba para a frente.
    const lean = -12 * raise * (1 - fall) + 20 * fall * (1 - pull * 0.8);
    hero.rig.body.angle = face * lean;
    shoulder.x += face * 62 * Math.sin((lean * Math.PI) / 180);
    shoulder.y += 7 * fall * (1 - pull * 0.7);

    const rest = face > 0 ? 1.2 : Math.PI - 1.2;
    const top = -Math.PI / 2 - face * 0.55; // acima da cabeça, um pouco para trás
    const down = Math.atan2(hitPoint.y - shoulder.y, hitPoint.x - shoulder.x);
    // A descida sempre passa pela frente do corpo.
    let sweep = Phaser.Math.Angle.Wrap(down - top);
    if (sweep * face < 0) sweep += face * Math.PI * 2;

    const angle = w.t < windup ? turn(rest, top, raise) : top + sweep * fall;
    pose.swordAngle = turn(angle, rest, pull * 0.7);
    pose.armAngle = pose.swordAngle;
    pose.reach = (w.t < windup ? 0.55 + 0.3 * raise : 0.85 + 0.15 * fall) * (1 - 0.35 * pull);

    if (w.t >= windup && w.t < windup + cut) {
      hero.pos.x += w.aimWorld.x * 70 * dt;
      hero.pos.y += w.aimWorld.y * 70 * dt;
    }

    // Rastro: leque vertical, da posição atual da lâmina para trás.
    if (w.t >= windup && pull < 1) {
      const fade = 1 - clamp01((w.t - windup - cut) / followThrough);
      const tail = top + sweep * Math.max(0, fall - 0.55);
      const outer = 74;
      const at = (t: number, r: number): Vec => ({ x: shoulder.x + Math.cos(t) * r, y: shoulder.y + Math.sin(t) * r });
      const segments = 9;
      const edge: Vec[] = [];
      for (let i = 0; i < segments; i++) {
        const a = tail + ((angle - tail) * i) / segments;
        const b = tail + ((angle - tail) * (i + 1)) / segments;
        fx.fillStyle(0xffe08a, ((i + 1) / segments) * 0.7 * fade);
        fx.fillPoints([at(a, outer), at(b, outer), at(b, 26), at(a, 26)], true);
        if (!i) edge.push(at(a, outer));
        edge.push(at(b, outer));
      }
      fx.lineStyle(3, 0xfff1c0, fade);
      fx.strokePoints(edge, false);
    }

    if (!w.landed && w.t >= windup + cut) {
      w.landed = true;
      this.effects.groundSlam(hitPoint.x, hitPoint.y);
      this.scene.cameras.main.shake(110, 0.0045);
    }
  }

  /** Aplica dano e empurrão em quem está dentro do arco do golpe, e quebra vasos. */
  private resolveHit(w: Swing, hero: Hero, targets: SwordTargets): void {
    const { range, halfArc, knockback, damage } = w.def;
    const chest = hero.chest;
    const p = hero.pos;
    // A distância vertical conta mais porque o chão é achatado na tela.
    const inArc = (screen: Vec, lift: number, maxRange: number, maxAngle: number) => {
      const dx = screen.x - chest.x;
      const dy = (screen.y - lift - chest.y) * 1.5;
      return Math.hypot(dx, dy) < maxRange && Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - w.aimAngle)) < maxAngle;
    };

    let hitAny = false;
    for (const hound of targets.living) {
      if (hound.hp <= 0 || w.struck.has(hound)) continue;
      if (!inArc(iso(hound.world.x, hound.world.y), 22, range, halfArc)) continue;
      w.struck.add(hound);
      hitAny = true;
      if (w.kind === "spin") {
        // O giro empurra para longe do herói; os outros golpes, na direção da mira.
        const d = Math.hypot(hound.world.x - p.x, hound.world.y - p.y) || 1;
        targets.hounds.hit(hound, ((hound.world.x - p.x) / d) * knockback, ((hound.world.y - p.y) / d) * knockback, damage, hero);
      } else {
        targets.hounds.hit(hound, w.aimWorld.x * knockback, w.aimWorld.y * knockback, damage, hero);
      }
    }
    if (hitAny && w.heavy && !w.shaken) {
      w.shaken = true;
      this.scene.cameras.main.shake(90, w.kind === "spin" ? 0.006 : 0.0035);
    }

    for (const vase of targets.vases.list) {
      if (vase.alive && inArc(vase.screen, 16, range - 6, halfArc + 0.1)) targets.vases.break(vase);
    }
  }
}
