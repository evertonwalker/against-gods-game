import Phaser from "phaser";
import type { TextureKey } from "../art";

type Image = Phaser.GameObjects.Image;

/** Boneco do cão de sombra: corpo e quatro pernas que giram no quadril. */
export class HoundRig {
  readonly container: Phaser.GameObjects.Container;
  /** Ordem: dianteira e traseira do lado de trás, dianteira e traseira do lado da frente. */
  readonly legs: Image[];
  private readonly parts: Image[];

  constructor(scene: Phaser.Scene) {
    const leg = (key: TextureKey, x: number, y: number) => scene.add.image(x, y, key).setOrigin(0.5, 0.06);
    this.legs = [leg("h_hlegb", 35, -27), leg("h_hlegb", -12, -24), leg("h_hleg", 18, -25), leg("h_hleg", -30, -24)];
    const body = scene.add.image(0, 0, "hound").setOrigin(0.5, 0.93);
    this.container = scene.add.container(0, 0, [this.legs[0], this.legs[1], body, this.legs[2], this.legs[3]]);
    this.parts = [body, ...this.legs];
  }

  setLegAngles(angles: number[]): void {
    this.legs.forEach((leg, i) => leg.setAngle(angles[i]));
  }

  setTint(color: number): void {
    this.parts.forEach((part) => part.setTint(color));
  }

  setTintFill(color: number): void {
    this.parts.forEach((part) => part.setTintFill(color));
  }

  clearTint(): void {
    this.parts.forEach((part) => part.clearTint());
  }
}
