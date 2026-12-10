import Phaser from "phaser";
import { FOREARM_LEN, HERO_SCALE, HIP_Y, SHIN_LEN, THIGH_LEN, UPPER_ARM_LEN } from "../config";
import { ik } from "../core/ik";
import type { Vec } from "../core/iso";
import type { TextureKey } from "../art";

type Image = Phaser.GameObjects.Image;
export type Offset = [x: number, y: number];

/** Pose do corpo num quadro. Posições relativas ao quadril, com o herói virado para a direita. */
export interface BodyPose {
  footFront: Offset;
  footBack: Offset;
  /** Quanto o quadril desce (dá o balanço do andar). */
  hipDrop: number;
  /** Mão do braço de trás, relativa ao ombro de trás. */
  backHand: Offset;
  capeAngle: number;
}

const SHADE = 0x8a8a8a;

export const rotate = (x: number, y: number, angle: number): Offset => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c - y * s, x * s + y * c];
};

/**
 * O boneco articulado do herói: cria as partes e sabe colocá-las numa pose.
 * Não decide nada de gameplay; só recebe poses de quem decide.
 */
export class HeroRig {
  readonly shadow: Phaser.GameObjects.Ellipse;
  readonly light: Image;
  /** Corpo sem o braço da espada. Fica num container para espelhar e inclinar de uma vez. */
  readonly body: Phaser.GameObjects.Container;
  readonly cape: Image;
  readonly torso: Image;

  private readonly backUpperArm: Image;
  private readonly backForearm: Image;
  private readonly backThigh: Image;
  private readonly backShin: Image;
  private readonly frontThigh: Image;
  private readonly frontShin: Image;

  /** Braço da espada: fica fora do container porque gira livre e troca de profundidade. */
  private readonly upperArm: Image;
  private readonly forearm: Image;
  private readonly sword: Image;
  private readonly swordArm: Image[];

  constructor(scene: Phaser.Scene, at: Vec) {
    const part = (key: TextureKey, ox: number, oy: number, x: number, y: number) =>
      scene.add.image(x, y, key).setOrigin(ox, oy).setScale(HERO_SCALE);

    this.shadow = scene.add.ellipse(0, 0, 46, 18, 0x000000, 0.5);
    this.shadow.setPosition(at.x, at.y);
    this.light = scene.add.image(0, 0, "glow").setTint(0x58d8e8).setBlendMode("ADD").setAlpha(0.2).setDisplaySize(320, 160).setDepth(5);

    this.cape = part("h_cape", 0.5, 0.04, -6, HIP_Y - 27);
    this.backUpperArm = part("h_uarm", 8 / 48, 0.5, -5, HIP_Y - 25).setTint(SHADE);
    this.backForearm = part("h_farm", 6 / 52, 0.5, 0, 0).setTint(SHADE);
    this.backThigh = part("h_thigh", 0.5, 0.02, -4, HIP_Y).setTint(SHADE);
    this.backShin = part("h_shin", 20.5 / 40, 0.05, 0, 0).setTint(SHADE);
    this.frontThigh = part("h_thigh", 0.5, 0.02, 4, HIP_Y);
    this.frontShin = part("h_shin", 20.5 / 40, 0.05, 0, 0);
    this.torso = part("h_torso", 0.5, 0.675, 0, HIP_Y);
    this.body = scene.add.container(0, 0, [
      this.cape, this.backUpperArm, this.backForearm,
      this.backThigh, this.backShin, this.frontThigh, this.frontShin, this.torso,
    ]);

    this.upperArm = part("h_uarm", 8 / 48, 0.5, 0, 0);
    this.forearm = part("h_farm", 6 / 52, 0.5, 0, 0);
    this.sword = part("h_sword", 0, 0.5, 0, 0);
    this.swordArm = [this.upperArm, this.forearm, this.sword];
  }

  /** Aplica a pose do corpo. `lean` é a inclinação do tronco em radianos. */
  poseBody(pose: BodyPose, lean: number): void {
    this.body.scaleY = 1;
    this.torso.setRotation(lean);

    const capeAt = rotate(-6, -27, lean);
    this.cape.setPosition(capeAt[0], HIP_Y + capeAt[1]).setAngle(pose.capeAngle + lean * 57.3);

    const ground = -HIP_Y - pose.hipDrop;
    this.poseLeg(this.frontThigh, this.frontShin, 4, pose.footFront, ground);
    this.poseLeg(this.backThigh, this.backShin, -4, pose.footBack, ground);

    const shoulder = rotate(-5, -25, lean);
    const r = ik(pose.backHand[0], pose.backHand[1], UPPER_ARM_LEN, FOREARM_LEN, 1);
    this.backUpperArm.setPosition(shoulder[0], HIP_Y + shoulder[1]).setRotation(r.a1);
    this.backForearm.setPosition(shoulder[0] + r.jx, HIP_Y + shoulder[1] + r.jy).setRotation(r.a2);
  }

  private poseLeg(thigh: Image, shin: Image, hipX: number, foot: Offset, ground: number): void {
    const r = ik(foot[0], ground - foot[1], THIGH_LEN, SHIN_LEN, -1);
    thigh.setPosition(hipX, HIP_Y).setRotation(r.a1 - Math.PI / 2);
    shin.setPosition(hipX + r.jx, HIP_Y + r.jy).setRotation(r.a2 - Math.PI / 2);
  }

  /** Posiciona o boneco na tela. */
  place(screen: Vec, bob: number, depth: number, face: number, dashing: boolean): void {
    this.body.setPosition(screen.x, screen.y + bob).setDepth(depth);
    this.body.scaleX = face;
    this.shadow.setPosition(screen.x, screen.y).setDepth(depth - 5).setScale(dashing ? 1.3 : 1, 1);
    this.light.setPosition(screen.x, screen.y - 6);
  }

  /**
   * Coloca o braço da espada: ombro e mão (relativa ao ombro) definem o braço por IK;
   * `swordAngle` e `swordStretch` orientam a lâmina.
   */
  poseSwordArm(shoulder: Vec, hand: Offset, swordAngle: number, swordStretch: number, face: number, bodyDepth: number): void {
    const r = ik(hand[0], hand[1], UPPER_ARM_LEN, FOREARM_LEN, face);
    // A espada passa por trás do corpo quando aponta para o fundo da cena.
    const depth = bodyDepth + (Math.sin(swordAngle) > -0.25 ? 1 : -1);
    this.upperArm.setPosition(shoulder.x, shoulder.y).setRotation(r.a1).setFlipY(Math.cos(r.a1) < 0).setDepth(depth);
    this.forearm.setPosition(shoulder.x + r.jx, shoulder.y + r.jy).setRotation(r.a2).setFlipY(Math.cos(r.a2) < 0).setDepth(depth + 0.1);
    this.sword
      .setPosition(shoulder.x + r.hx, shoulder.y + r.hy)
      .setScale(HERO_SCALE * swordStretch, HERO_SCALE)
      .setRotation(swordAngle)
      .setFlipY(Math.cos(swordAngle) < 0)
      .setDepth(depth + 0.05);
  }

  setAlpha(alpha: number): void {
    this.body.setAlpha(alpha);
    this.swordArm.forEach((part) => part.setAlpha(alpha));
  }

  /** Pose de derrota: corpo caído e braço da espada escondido. */
  collapse(face: number): void {
    this.body.setAngle(face * -84).setAlpha(0.75);
    this.swordArm.forEach((part) => part.setVisible(false));
  }
}
