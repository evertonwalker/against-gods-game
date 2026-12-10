import Phaser from "phaser";
import { pickAim } from "../combat/aim";
import { FOREARM_LEN, HERO, HERO_SCALE, HIP_Y, ROOM_SIZE, UPPER_ARM_LEN } from "../config";
import { iso, screenDirToWorld, type Vec } from "../core/iso";
import type { Effects } from "../fx/Effects";
import type { FrameInput } from "../input/Controls";
import type { Room } from "../world/Room";
import { HeroRig, rotate, type BodyPose, type Offset } from "./HeroRig";
import { Sword, type SwordTargets } from "./Sword";

const ARM_REACH = UPPER_ARM_LEN + FOREARM_LEN;

/**
 * O herói: estado (vida, mana, dash), movimento e a coordenação entre o boneco
 * (HeroRig) e a espada (Sword). A cena chama as fases na ordem:
 * `move` → `animateBody` → `attack` → `endFrame`.
 */
export class Hero {
  readonly rig: HeroRig;
  readonly sword: Sword;

  /** Posição no mundo. */
  readonly pos: Vec = { x: ROOM_SIZE / 2, y: ROOM_SIZE / 2 + 50 };
  hp: number = HERO.maxHp;
  mana: number = HERO.maxMana;
  dashes: number = HERO.maxDashes;
  /** Tempo restante de invulnerabilidade. */
  invulnerable = 0;
  /** Lado para onde o boneco está virado: 1 (direita) ou -1 (esquerda). */
  face = 1;

  // Calculados em `move` e válidos até o fim do quadro.
  /** Posição dos pés na tela. */
  screen: Vec;
  /** Profundidade de desenho do corpo. */
  depth = 0;
  /** Ponto do peito na tela, de onde saem a mira e o alcance dos golpes. */
  chest: Vec = { x: 0, y: 0 };
  dashing = false;
  moving = false;

  private dashTimer = 0;
  private moveAmount = 0;
  /** Última direção de movimento, na tela e no mundo. */
  private dirScreen: Vec = { x: 1, y: 0 };
  private dirWorld: Vec = screenDirToWorld(1, 0);
  /** Fase do ciclo de corrida. */
  private stride = 0;
  /** Inclinação do tronco, em graus, suavizada entre quadros. */
  private lean = 0;

  // Resultado de `animateBody`, usado por `attack` para posicionar o braço da espada.
  private bob = 0;
  private shoulderOffset: Offset = [0, 0];
  private footBack: Offset = [0, 0];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly effects: Effects,
  ) {
    this.screen = iso(this.pos.x, this.pos.y);
    this.rig = new HeroRig(scene, this.screen);
    this.sword = new Sword(scene);
  }

  /** Fase 1: direção, dash e deslocamento, com colisão na sala. */
  move(dt: number, input: FrameInput, room: Room): void {
    const p = this.pos;
    const { moveX, moveY } = input;

    this.moveAmount = Math.min(1, Math.hypot(moveX, moveY));
    this.moving = this.moveAmount > 0.1;
    if (this.moving) {
      const l = Math.hypot(moveX, moveY);
      this.dirScreen = { x: moveX / l, y: moveY / l };
      this.dirWorld = screenDirToWorld(moveX, moveY);
      // Durante um golpe o herói continua encarando o alvo.
      if (!this.sword.swinging && Math.abs(moveX) > 0.15) this.face = moveX > 0 ? 1 : -1;
    }

    this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (input.dash && this.dashes > 0 && this.dashTimer <= 0) this.startDash();

    this.dashing = this.dashTimer > 0;
    const speed = this.dashing
      ? HERO.dashSpeed
      : HERO.walkSpeed * (this.moving ? this.moveAmount : 0) * (this.sword.swingingHeavy ? HERO.heavySwingSlow : 1);
    if (this.dashing || this.moving) {
      p.x += this.dirWorld.x * speed * dt;
      p.y += this.dirWorld.y * speed * dt;
    }
    room.clampToWalls(p, HERO.wallMargin);
    room.pushOutOfPillars(p);

    this.screen = iso(p.x, p.y);
    this.depth = 100 + this.screen.y;
    this.chest = { x: this.screen.x, y: this.screen.y + HIP_Y - 18 };
  }

  private startDash(): void {
    this.dashes--;
    this.dashTimer = HERO.dashTime;
    this.invulnerable = Math.max(this.invulnerable, HERO.dashInvulnerability);
    this.scene.time.delayedCall(HERO.dashRechargeMs, () => {
      this.dashes = Math.min(HERO.maxDashes, this.dashes + 1);
    });

    // Poeira no ponto de partida.
    const sp = iso(this.pos.x, this.pos.y);
    for (let i = 0; i < 6; i++) {
      const puff = this.scene.add
        .ellipse(sp.x + (Math.random() - 0.5) * 30, sp.y + (Math.random() - 0.5) * 10, 18, 9, 0xcfe8ea, 0.55)
        .setDepth(8);
      this.effects.fade(
        puff,
        { scale: 2.6, alpha: 0, x: puff.x - this.dirScreen.x * 30, y: puff.y - this.dirScreen.y * 14 - 8 },
        420,
      );
    }
  }

  /** Fase 2: escolhe a pose do corpo (dash, corrida, parado ou golpe) e posiciona o boneco. */
  animateBody(now: number, dt: number): void {
    const { rig, dashing, moving, face } = this;
    const swinging = this.sword.swinging;
    if (dashing) this.spawnDashTrail();

    // Andando de costas para o lado que encara: o passo inverte.
    const backpedal = moving && this.dirScreen.x * face < -0.1 ? -1 : 1;

    let pose: BodyPose;
    if (dashing) {
      pose = { footFront: [17, 8], footBack: [-18, 3], hipDrop: 6, backHand: [-15, 12], capeAngle: 62 };
      rig.body.angle = face * 14;
    } else if (moving) {
      this.stride += dt * 11 * Math.max(0.5, this.moveAmount);
      const stepLength = 15 * (0.5 + 0.5 * Math.abs(this.dirScreen.x)) * backpedal;
      const footFront = footAt(this.stride, stepLength);
      pose = {
        footFront,
        footBack: footAt(this.stride + Math.PI, stepLength),
        hipDrop: 3 + Math.cos(this.stride * 2) * 1.8,
        backHand: [1 + footFront[0] * 0.9, 23 - Math.abs(footFront[0]) * 0.4],
        capeAngle: 14 + Math.sin(this.stride * 2) * 5,
      };
      rig.body.angle = 0;
    } else {
      pose = {
        footFront: [5, 0],
        footBack: [-5, 0],
        hipDrop: 0.7 + Math.sin(now / 500) * 0.6,
        backHand: [2, 26],
        capeAngle: 3 + Math.sin(now / 600) * 3,
      };
      rig.body.angle = 0;
    }

    const stance = this.sword.stance();
    if (stance && !dashing) Object.assign(pose, stance);

    const leanTarget = swinging ? 3 : dashing ? 6 : moving ? (backpedal < 0 ? -5 : 12) : 0;
    this.lean += (leanTarget - this.lean) * Math.min(1, dt * 10);
    const sway = moving && !dashing && !swinging ? Math.sin(this.stride * 2) * 1.5 : 0;
    const leanRad = ((this.lean + sway) * Math.PI) / 180;

    rig.poseBody(pose, leanRad);
    this.bob = pose.hipDrop;
    this.shoulderOffset = rotate(8, -24, leanRad);
    this.footBack = pose.footBack;
    rig.place(this.screen, this.bob, this.depth, face, dashing);
  }

  /** Riscos de velocidade e um "fantasma" do tronco durante o dash. */
  private spawnDashTrail(): void {
    const sp = this.screen;
    const dir = this.dirScreen;
    for (let i = 0; i < 3; i++) {
      const streak = this.scene.add
        .image(sp.x + (Math.random() - 0.5) * 26, sp.y - 8 - Math.random() * 54, "streak")
        .setRotation(Math.atan2(dir.y, dir.x))
        .setAlpha(0.75)
        .setDepth(this.depth - 2)
        .setScale(0.6 + Math.random() * 0.9, 1);
      this.effects.fade(streak, { x: streak.x - dir.x * 70, y: streak.y - dir.y * 36, alpha: 0 }, 240);
    }
    const ghost = this.scene.add
      .image(sp.x, sp.y + HIP_Y, "h_torso")
      .setOrigin(0.5, 0.675)
      .setScale(HERO_SCALE * this.face, HERO_SCALE)
      .setTint(0x7fe8f0)
      .setAlpha(0.4)
      .setDepth(this.depth - 3)
      .setAngle(this.face * 18);
    this.effects.fade(ghost, { alpha: 0 }, 230);
  }

  /** Fase 3: mira, combo da espada e pose do braço da espada. */
  attack(now: number, dt: number, input: FrameInput, targets: SwordTargets): void {
    const sp = this.screen;
    const aim = pickAim(this.pos, this.chest, this.dirScreen, this.dirWorld, targets.living, targets.vases.list);
    this.sword.updateCombo(dt, input.attack, input.heavy, aim, this);

    const face = this.face;
    const shoulder = {
      x: sp.x + face * this.shoulderOffset[0],
      y: sp.y + HIP_Y + this.shoulderOffset[1] + this.bob,
    };
    const arm = this.sword.animate(dt, this, shoulder, targets);

    let swordAngle = arm.swordAngle;
    let hand: Offset;
    if (arm.reach !== null) {
      hand = [Math.cos(arm.armAngle) * ARM_REACH * arm.reach, Math.sin(arm.armAngle) * ARM_REACH * arm.reach];
    } else if (this.dashing) {
      // Espada para trás durante o dash.
      swordAngle = face > 0 ? 2.5 : Math.PI - 2.5;
      hand = [-face * 11, 15];
    } else if (this.moving) {
      // O braço balança em oposição à perna de trás.
      swordAngle += Math.sin(this.stride) * 0.2 * face;
      hand = [face * (5 + this.footBack[0] * 0.85), 21 - Math.abs(this.footBack[0]) * 0.35];
    } else {
      hand = [face * 7, 22 + Math.sin(now / 500) * 0.5];
    }

    this.rig.poseSwordArm(shoulder, hand, swordAngle, arm.swordStretch, face, this.depth);
    this.sword.setTrailDepth(this.depth + 2);
  }

  /** Leva dano de um ataque vindo na direção `push` (unitária, no mundo). */
  takeHit(damage: number, push: Vec): void {
    this.hp = Math.max(0, this.hp - damage);
    this.invulnerable = HERO.hurtInvulnerability;
    this.rig.torso.setTintFill(0xff8a7a);
    this.scene.time.delayedCall(110, () => this.rig.torso.clearTint());
    this.pos.x += push.x * 16;
    this.pos.y += push.y * 16;
  }

  /** Fase 4: conta a invulnerabilidade e pisca o boneco enquanto ela dura. */
  endFrame(now: number, dt: number): void {
    this.invulnerable -= dt;
    const blink = this.invulnerable > 0 && !this.dashing;
    this.rig.setAlpha(blink ? (Math.floor(now / 70) % 2 ? 0.45 : 1) : 1);
  }

  die(): void {
    this.rig.collapse(this.face);
    this.sword.clearTrail();
  }
}

/**
 * Posição do pé no ciclo de corrida. Metade do ciclo o pé está no chão indo para trás;
 * na outra metade ele levanta e volta para a frente.
 */
function footAt(phase: number, stepLength: number): Offset {
  const c = (((phase / 6.2832) % 1) + 1) % 1;
  if (c < 0.5) return [stepLength * (1 - 4 * c), 0];
  const u = (c - 0.5) * 2;
  const s = u * u * (3 - 2 * u);
  return [stepLength * (-1 + 2 * s), Math.sin(Math.PI * u) * 13 + Math.sin(Math.PI * Math.min(1, u * 2)) * 3];
}
