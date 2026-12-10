import Phaser from "phaser";
import { pickAim, type Aim } from "../combat/aim";
import { COMBO } from "../combat/attacks";
import { CHEST_Y, FOREARM_LEN, HERO, HERO_SCALE, HIP_Y, MOVE, ROOM_SIZE, UPPER_ARM_LEN } from "../config";
import { iso, screenDirToWorld, type Vec } from "../core/iso";
import type { Effects } from "../fx/Effects";
import type { FrameInput } from "../input/Controls";
import type { Room } from "../world/Room";
import { HeroRig, SHEATHED_ANGLE, rotate, type BodyPose, type Offset } from "./HeroRig";
import { Sword, type SwordTargets } from "./Sword";

const ARM_REACH = UPPER_ARM_LEN + FOREARM_LEN;

/** Velocidade de levar a espada às costas e de volta à mão (1 / segundos). */
const DRAW_SPEED = 8;
/** Rapidez com que o corpo passa de uma pose para outra (1 / segundos): a troca leva ~40 ms. */
const POSE_BLEND = 45;
/** Abaixo desta velocidade, sem comando de andar, o herói está parado. */
const REST_SPEED = 14;
/** Aproximação exponencial: fração do caminho percorrida em `dt` para chegar a 90% em `time`. */
const approach = (dt: number, time: number) => 1 - Math.exp((-2.3 * dt) / Math.max(0.001, time));
const turnAngle = (from: number, to: number, t: number) => from + Phaser.Math.Angle.Wrap(to - from) * t;

/** As 8 direções na tela, começando no leste e girando no sentido horário. */
type Compass = "E" | "SE" | "S" | "SW" | "W" | "NW" | "N" | "NE";
const COMPASS: Compass[] = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"];
const compassOf = (dx: number, dy: number): Compass => COMPASS[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];

/**
 * Como a espada é levada ao correr em cada direção. Ângulo e mão valem para o herói
 * virado para a direita (são espelhados quando ele encara a esquerda); `sway` é o quanto
 * o braço balança com a passada. `null` = espada nas costas.
 */
const CARRY: Record<Compass, { angle: number; hand: Offset; sway: number } | null> = {
  N: null, // diagonal nas costas
  NE: { angle: 2.5, hand: [-1, 19.5], sway: 1 }, // atrás, em diagonal
  E: { angle: 2.5, hand: [-1, 19.5], sway: 1 },
  SE: { angle: 0.55, hand: [11, 14], sway: 0.5 }, // à frente do corpo
  S: { angle: 0.55, hand: [11, 14], sway: 0.5 },
  SW: { angle: -2.45, hand: [7, -2], sway: 0.2 }, // deitada no ombro
  W: { angle: 2.92, hand: [-8, 24], sway: 0.6 }, // baixa, arrastando atrás
  NW: { angle: 1.57, hand: [4, 20], sway: 0.4 }, // vertical ao lado do corpo
};
/** Parado: espada em pé ao lado do corpo, ponta no chão. */
const IDLE_CARRY = { angle: 1.6, hand: [6, 17.5] as Offset };
/** Postura de combate depois de um golpe: arma baixa, em diagonal à frente. */
const GUARD_CARRY = { angle: 1.02, hand: [9, 19] as Offset };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpOffset = (a: Offset, b: Offset, t: number): Offset => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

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
  /** O jogador está mandando andar neste quadro. */
  moving = false;
  /** Em deslocamento de corrida: inclui os instantes de freada depois de soltar o comando. */
  running = false;

  private dashTimer = 0;
  private moveAmount = 0;
  /** Última direção de movimento, na tela e no mundo. */
  private dirScreen: Vec = { x: 1, y: 0 };
  private dirWorld: Vec = screenDirToWorld(1, 0);
  /** Velocidade atual no mundo: acelera rápido e freia mais devagar. */
  private readonly vel: Vec = { x: 0, y: 0 };
  private speed = 0;
  /** Fase do ciclo de corrida e o último quadro mostrado, para detectar cada pisada. */
  private stride = 0;
  private strideFrame = 0;
  /** Tempo restante da pose de virada brusca. */
  private turnTimer = 0;
  /** Achatamento do corpo (pisada, virada, assentar): intensidade e quanto falta para sumir. */
  private squash = 0;
  private squashLeft = 0;
  private squashTime = 1;
  private idleTime = 0;
  /** Braço da espada do quadro anterior (mão relativa ao ombro e ângulo), para a arma seguir com atraso. */
  private heldHand: Offset | null = null;
  private heldAngle = 0;
  /** Inclinação do tronco, em graus, suavizada entre quadros. */
  private lean = 0;

  /** Direção que o herói encara, entre as 8 possíveis. */
  private facing: Compass = "E";
  /** Tempo restante da postura de combate depois de um golpe. */
  private guardTimer = 0;
  /** O último ataque pedido veio do mouse: a mira segue o cursor. */
  private aimWithCursor = false;
  /** 0 = espada nas costas, 1 = na mão. Os valores do meio são o gesto de sacar ou guardar. */
  private drawn = 0;
  /** Pose atual do corpo, que persegue a pose desejada para não trocar de estado num estalo. */
  private pose: BodyPose | null = null;

  // Resultado de `animateBody`, usado por `attack` para posicionar o braço da espada.
  private bob = 0;
  private shoulderOffset: Offset = [0, 0];
  private footBack: Offset = [0, 0];
  private drawAt: Vec = { x: 0, y: 0 };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly effects: Effects,
  ) {
    this.screen = iso(this.pos.x, this.pos.y);
    this.rig = new HeroRig(scene, this.screen);
    this.sword = new Sword(scene, effects);
  }

  /** Fase 1: direção, dash e deslocamento, com colisão na sala. */
  move(dt: number, input: FrameInput, room: Room): void {
    const p = this.pos;
    const { moveX, moveY } = input;
    const wasRunning = this.running;

    this.moveAmount = Math.min(1, Math.hypot(moveX, moveY));
    this.moving = this.moveAmount > 0.1;
    if (this.moving) {
      const l = Math.hypot(moveX, moveY);
      this.dirScreen = { x: moveX / l, y: moveY / l };
      this.dirWorld = screenDirToWorld(moveX, moveY);
      // Durante um golpe o herói continua encarando o alvo.
      if (!this.sword.swinging) {
        this.facing = compassOf(moveX, moveY);
        if (Math.abs(moveX) > 0.15) this.face = moveX > 0 ? 1 : -1;
      }
      // Virada brusca: o comando aponta contra o movimento atual.
      const along = this.speed > 0 ? (this.vel.x * this.dirWorld.x + this.vel.y * this.dirWorld.y) / this.speed : 1;
      if (along < -0.5 && this.speed > MOVE.speed * 0.4 && this.turnTimer <= 0) this.startTurn();
    }
    this.turnTimer = Math.max(0, this.turnTimer - dt);

    this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (input.dash && this.dashes > 0 && this.dashTimer <= 0) this.startDash();
    this.dashing = this.dashTimer > 0;

    // A velocidade persegue o alvo: quase instantânea ao arrancar, mais lenta ao frear.
    const wanted = this.moving ? MOVE.speed * this.moveAmount * (this.sword.swingingHeavy ? HERO.heavySwingSlow : 1) : 0;
    const k = approach(dt, this.moving ? MOVE.accelTime : MOVE.decelTime);
    this.vel.x += (this.dirWorld.x * wanted - this.vel.x) * k;
    this.vel.y += (this.dirWorld.y * wanted - this.vel.y) * k;
    if (this.dashing) {
      this.vel.x = this.dirWorld.x * HERO.dashSpeed;
      this.vel.y = this.dirWorld.y * HERO.dashSpeed;
    }
    this.speed = Math.hypot(this.vel.x, this.vel.y);
    if (!this.moving && !this.dashing && this.speed < REST_SPEED) this.vel.x = this.vel.y = this.speed = 0;

    if (this.speed > 0) {
      // Bateu em parede ou pilar: para, em vez de deslizar ao longo do obstáculo.
      const next = { x: p.x + this.vel.x * dt, y: p.y + this.vel.y * dt };
      if (room.blocks(p, next, HERO.wallMargin)) {
        this.vel.x = this.vel.y = this.speed = 0;
      } else {
        p.x = next.x;
        p.y = next.y;
      }
    }
    // Ao sair do dash, a corrida continua na velocidade normal.
    if (this.dashing) {
      this.vel.x = this.dirWorld.x * MOVE.speed;
      this.vel.y = this.dirWorld.y * MOVE.speed;
    }
    // Rede de segurança para empurrões (mordida, avanço do golpe) que joguem o herói num obstáculo.
    room.clampToWalls(p, HERO.wallMargin);
    room.pushOutOfPillars(p);

    this.running = !this.dashing && (this.moving || this.speed > 0);
    if (this.running && !wasRunning) {
      // Arrancada: poeira para trás e o ciclo começa numa pisada.
      this.stride = 0;
      this.strideFrame = 0;
      this.kickDust(5, 1.3);
    } else if (!this.running && wasRunning && !this.dashing) {
      this.setSquash(MOVE.settleSquash, MOVE.settleTime);
    }
    this.idleTime = this.running || this.dashing || this.sword.swinging ? 0 : this.idleTime + dt;
    // Parado há um tempo: volta a olhar para a frente.
    if (this.idleTime > MOVE.faceFrontDelay) this.facing = "S";

    this.screen = iso(p.x, p.y);
    this.depth = 100 + this.screen.y;
    this.chest = { x: this.screen.x, y: this.screen.y + CHEST_Y };
  }

  private startTurn(): void {
    this.turnTimer = MOVE.turnTime;
    this.setSquash(MOVE.turnSquash, MOVE.turnTime + 0.06);
    this.kickDust(7, 1.6);
    // A corrida recomeça já na direção nova.
    this.stride = 0;
    this.strideFrame = 0;
  }

  private setSquash(amount: number, time: number): void {
    this.squash = amount;
    this.squashTime = this.squashLeft = time;
  }

  /** Poeira nos pés, soprada para trás do movimento. */
  private kickDust(count: number, size: number): void {
    const at = iso(this.pos.x, this.pos.y);
    this.effects.dust(at.x, at.y, count, size, { x: -this.dirScreen.x * 12 * size, y: -this.dirScreen.y * 6 * size });
  }
  /** Vira o herói para a mira do golpe. */
  faceToward(aim: Aim): void {
    this.facing = compassOf(Math.cos(aim.angle), Math.sin(aim.angle));
    if (Math.abs(aim.screenX) > 0.2) this.face = aim.screenX > 0 ? 1 : -1;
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
    const { rig, dashing, running, face } = this;
    const moving = running;
    const swinging = this.sword.swinging;
    const armed = this.guardTimer > 0;
    const breath = Math.sin(now / 500);
    if (dashing) this.spawnDashTrail();

    // Andando de costas para o lado que encara: o passo inverte.
    const backpedal = moving && this.dirScreen.x * face < -0.1 ? -1 : 1;

    let pose: BodyPose;
    /** 0 = corpo embaixo (pisada), 1 = no alto da passada. */
    let lift = 0;
    if (dashing) {
      pose = {
        footFront: [17, 8], footBack: [-18, 3], footPitchFront: -12, footPitchBack: 42,
        hipDrop: 6, backHand: [-15, 12], capeAngle: 62,
      };
      rig.body.angle = face * 14;
    } else if (this.turnTimer > 0) {
      // Virada brusca: um instante de frente, pés plantados, freando.
      pose = {
        footFront: [8, 0], footBack: [-7, 0], footPitchFront: 0, footPitchBack: 0,
        hipDrop: 6.5, backHand: [7, 17], capeAngle: 30,
      };
      rig.body.angle = 0;
    } else if (running) {
      // Passada proporcional à velocidade real, para os pés não patinarem; ao frear, as passadas encurtam e aceleram.
      const pace = Math.min(1, this.speed / MOVE.speed);
      const cadence = this.moving ? Math.max(0.75, pace) : MOVE.runCycleTime / Math.max(0.05, MOVE.stopTime);
      this.stride += ((dt * Math.PI * 2) / MOVE.runCycleTime) * cadence;
      // A pose anda em quadros, não em movimento contínuo.
      const frames = Math.max(2, Math.round(MOVE.runFps * MOVE.runCycleTime));
      const index = Math.floor((this.stride / (Math.PI * 2)) * frames);
      const frame = (index / frames) * Math.PI * 2;
      // Cada meio ciclo é uma pisada: o corpo achata e levanta poeira.
      const half = Math.max(1, Math.round(frames / 2));
      if (index !== this.strideFrame && index % half === 0) {
        this.setSquash(MOVE.squash, MOVE.squashTime);
        if (this.moving) this.kickDust(3, 0.8);
      }
      this.strideFrame = index;

      const stepLength = 17 * (0.5 + 0.5 * Math.abs(this.dirScreen.x)) * backpedal * Math.max(0.3, pace);
      const front = stepAt(frame, stepLength);
      const back = stepAt(frame + Math.PI, stepLength);
      // -1 (perna da frente toda atrás) a 1 (toda à frente): comanda o balanço dos braços.
      const reach = front.at[0] / 17;
      // Mais alto no meio da passada (pés no ar), mais baixo em cada pisada.
      const drop = Math.cos(frame * 2);
      lift = (1 - drop) / 2;
      pose = {
        footFront: front.at,
        footBack: back.at,
        footPitchFront: front.pitch,
        footPitchBack: back.pitch,
        hipDrop: 0.8 + MOVE.bobAmplitude * (1 + drop),
        // Braço livre dobrado, como numa corrida: sobe à frente do peito e desce atrás do quadril.
        backHand: [3 + reach * 13, 15.5 - reach * 4.5],
        capeAngle: 14 + Math.sin(this.stride * 2) * 5,
      };
      rig.body.angle = 0;    } else if (armed) {
      // Em guarda: pernas abertas e joelhos dobrados, pronto para o próximo golpe.
      pose = {
        footFront: [10, 0],
        footBack: [-9, 0],
        footPitchFront: 0,
        footPitchBack: 0,
        hipDrop: 4.6 + breath * 0.6,
        backHand: [-3, 22],
        capeAngle: 4 + Math.sin(now / 600) * 3,
      };
      rig.body.angle = 0;
    } else {
      // Descansando: peso solto, joelhos levemente dobrados, braços caídos.
      pose = {
        footFront: [6, 0],
        footBack: [-5, 0],
        footPitchFront: 0,
        footPitchBack: 0,
        hipDrop: 2.2 + breath * 0.7,
        backHand: [3, 25.5 + breath * 0.4],
        capeAngle: 3 + Math.sin(now / 600) * 3,
      };
      rig.body.angle = 0;
    }

    const stance = this.sword.stance();
    // No golpe os dois pés ficam plantados.
    if (stance && !dashing) Object.assign(pose, stance, { footPitchFront: 0, footPitchBack: 0 });

    // A pose exibida persegue a desejada: as trocas de estado viram um movimento contínuo.
    const blend = this.pose ? Math.min(1, dt * POSE_BLEND) : 1;
    const shown: BodyPose = this.pose
      ? {
          footFront: lerpOffset(this.pose.footFront, pose.footFront, blend),
          footBack: lerpOffset(this.pose.footBack, pose.footBack, blend),
          hipDrop: lerp(this.pose.hipDrop, pose.hipDrop, blend),
          backHand: lerpOffset(this.pose.backHand, pose.backHand, blend),
          capeAngle: lerp(this.pose.capeAngle, pose.capeAngle, blend),
          footPitchFront: lerp(this.pose.footPitchFront, pose.footPitchFront, blend),
          footPitchBack: lerp(this.pose.footPitchBack, pose.footPitchBack, blend),
        }
      : pose;
    this.pose = shown;

    // Inclinação na direção do movimento: entra rápido, sai mais devagar.
    const runLean = backpedal < 0 ? -5 : MOVE.leanAngle * (0.4 + 0.6 * Math.abs(this.dirScreen.x));
    const leanTarget = swinging ? 3 : dashing ? 6 : this.turnTimer > 0 ? -4 : this.moving ? runLean : armed ? 5 : 0;
    this.lean += (leanTarget - this.lean) * approach(dt, Math.abs(leanTarget) > Math.abs(this.lean) ? MOVE.leanInTime : MOVE.leanOutTime);
    const sway = moving && !dashing && !swinging ? Math.sin(this.stride * 2) * 2.2 : !moving && !dashing && !swinging ? Math.sin(now / 900) * 0.8 : 0;
    const leanRad = ((this.lean + sway) * Math.PI) / 180;

    // Achatar e esticar: some linearmente depois de cada pisada, virada ou parada.
    this.squashLeft = Math.max(0, this.squashLeft - dt);
    const press = this.squash * (this.squashLeft / this.squashTime);
    // Respiração: só parado, esticando de leve na vertical.
    const resting = !running && !dashing && !swinging;
    const breathe = resting ? MOVE.breathAmount * (0.5 - 0.5 * Math.cos((now / 1000 / MOVE.breathPeriod) * Math.PI * 2)) : 0;
    const stretch: Offset = [1 + press * 0.75, (1 - press) * (1 + breathe)];

    rig.poseBody(shown, leanRad);
    this.bob = shown.hipDrop;
    this.shoulderOffset = rotate(8, -24, leanRad);
    this.footBack = shown.footBack;
    // Posição final em pixels inteiros, para o boneco não tremer.
    this.drawAt = { x: Math.round(this.screen.x), y: Math.round(this.screen.y) };
    rig.place(this.drawAt, Math.round(this.bob), this.depth, face, stretch, dashing ? 1.3 : 1 - 0.1 * lift);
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
    const sp = this.drawAt;
    // Clique mira no cursor; teclado e toque usam a mira assistida.
    if (input.attack) this.aimWithCursor = input.attackFromMouse;
    if (input.heavy) this.aimWithCursor = false;
    const aim = this.aimWithCursor
      ? cursorAim(this.chest, input.cursor)
      : pickAim(this.pos, this.chest, this.dirScreen, this.dirWorld, targets.living, targets.vases.list);
    this.sword.updateCombo(dt, input.attack, input.heavy, aim, this);

    const face = this.face;
    const shoulder = {
      x: sp.x + face * this.shoulderOffset[0],
      y: sp.y + HIP_Y + this.shoulderOffset[1] + Math.round(this.bob),
    };
    const arm = this.sword.animate(dt, this, shoulder, targets);

    // Ângulos abaixo valem para o herói virado para a direita; `mirror` leva para o lado certo.
    const mirror = (angle: number) => (face > 0 ? angle : Math.PI - angle);
    const breath = Math.sin(now / 500);
    let swordAngle = arm.swordAngle;
    let hand: Offset;

    if (arm.reach !== null) {
      // Golpe em andamento: a espada está na mão e a postura de combate recomeça a contar.
      this.guardTimer = COMBO.combatStanceTime;
      this.drawn = 1;
      hand = [Math.cos(arm.armAngle) * ARM_REACH * arm.reach, Math.sin(arm.armAngle) * ARM_REACH * arm.reach];
    } else {
      // Como a espada é levada: dash, corrida (depende da direção), postura de combate ou parado.
      let carry: { angle: number; hand: Offset } | null;
      if (this.dashing) {
        carry = { angle: 2.5, hand: [-11, 15] };
      } else if (this.running) {
        this.guardTimer = 0;
        const base = CARRY[this.facing];
        const swing = this.footBack[0] * (base ? base.sway : 0);
        carry = base && {
          angle: base.angle + Math.sin(this.stride) * 0.1 * base.sway,
          hand: [base.hand[0] + swing * 0.5, base.hand[1] - swing * 0.16],
        };
      } else if (this.guardTimer > 0) {
        this.guardTimer -= dt;
        carry = { angle: GUARD_CARRY.angle, hand: [GUARD_CARRY.hand[0], GUARD_CARRY.hand[1] + breath * 0.5] };
      } else {
        carry = { angle: IDLE_CARRY.angle, hand: [IDLE_CARRY.hand[0], IDLE_CARRY.hand[1] + breath * 0.4] };
      }

      const target = carry ? 1 : 0;
      this.drawn = Phaser.Math.Clamp(this.drawn + Math.sign(target - this.drawn) * dt * DRAW_SPEED, 0, 1);

      // Levar às costas ou sacar: a mão sobe até o punho no ombro e só então a espada troca de lugar.
      const inHand = carry ?? IDLE_CARRY;
      const hang: Offset = [3, 27.5 + breath * 0.4];
      const grab: Offset = [-5, -9];
      const d = this.drawn;
      const local = d < 0.5 ? lerpOffset(hang, grab, d * 2) : lerpOffset(grab, inHand.hand, (d - 0.5) * 2);
      hand = [local[0] * face, local[1]];
      swordAngle = mirror(lerp(SHEATHED_ANGLE, inHand.angle, Math.max(0, (d - 0.5) * 2)));

      // A arma segue o corpo com atraso: chega à posição certa aos poucos e balança nas trocas.
      if (this.heldHand) {
        const follow = 1 - Math.pow(1 - Math.min(0.99, MOVE.weaponLerp), dt * 60);
        hand = lerpOffset(this.heldHand, hand, follow);
        swordAngle = turnAngle(this.heldAngle, swordAngle, follow);
      }
    }
    this.heldHand = hand;
    this.heldAngle = swordAngle;
    this.rig.setSheathed(this.drawn < 0.5);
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

/** Mira de um clique: do peito do herói até o cursor. */
function cursorAim(chest: Vec, cursor: Vec): Aim {
  const dx = cursor.x - chest.x;
  const dy = cursor.y - chest.y;
  const l = Math.hypot(dx, dy) || 1;
  return { angle: Math.atan2(dy, dx), screenX: dx / l, world: screenDirToWorld(dx, dy) };
}

/** Interpola uma curva dada por pontos [x, valor], com x crescente. */
function curve(points: [number, number][], x: number): number {
  for (let i = 1; i < points.length; i++) {
    if (x <= points[i][0]) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
      return y0 + (y1 - y0) * t * t * (3 - 2 * t);
    }
  }
  return points[points.length - 1][1];
}

/** Inclinação do pé no apoio: pousa pelo calcanhar, assenta e levanta o calcanhar para empurrar. */
const STANCE_PITCH: [number, number][] = [[0, -12], [0.14, 0], [0.72, 0], [1, 20]];
/** Inclinação do pé no ar: ponta para baixo ao sair do chão, ponta para cima ao chegar. */
const SWING_PITCH: [number, number][] = [[0, 20], [0.25, 44], [0.6, 12], [0.88, -12], [1, -12]];

/**
 * Um pé no ciclo de corrida. Metade do ciclo ele está no chão indo para trás;
 * na outra metade sai, sobe com o calcanhar e volta para a frente.
 */
function stepAt(phase: number, stepLength: number): { at: Offset; pitch: number } {
  const c = (((phase / 6.2832) % 1) + 1) % 1;
  if (c < 0.5) {
    return { at: [stepLength * (1 - 4 * c), 0], pitch: curve(STANCE_PITCH, c * 2) };
  }
  const u = (c - 0.5) * 2;
  const s = u * u * (3 - 2 * u);
  // A subida é mais rápida que a descida: o pé "chuta" para trás antes de vir à frente.
  const lift = Math.sin(Math.PI * Math.pow(u, 0.8)) * 15;
  return { at: [stepLength * (-1 + 2 * s), lift], pitch: curve(SWING_PITCH, u) };
}