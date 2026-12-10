import Phaser from "phaser";
import { FONT_UI } from "../config";

/** Efeitos visuais descartáveis: nascem, animam e se destroem sozinhos. */
export class Effects {
  constructor(private readonly scene: Phaser.Scene) {}

  /** Anima `target` até `props` e destrói o objeto no fim. */
  fade(target: Phaser.GameObjects.GameObject, props: Record<string, unknown>, duration: number): void {
    this.scene.tweens.add({ targets: target, ...props, duration, onComplete: () => target.destroy() });
  }

  /** Gota ou estilhaço que voa de (x, y) na direção (vx, vy) e some. */
  drop(x: number, y: number, vx: number, vy: number, radius: number, color = 0xcff3fb): void {
    const c = this.scene.add.circle(x, y, radius, color, 0.95).setDepth(6500);
    this.scene.tweens.add({
      targets: c,
      x: x + vx,
      y: y + vy,
      alpha: 0,
      scale: 0.3,
      duration: 380,
      ease: "Quad.out",
      onComplete: () => c.destroy(),
    });
  }

  /** Texto que sobe e some: dano, cura, itens coletados. */
  floatText(x: number, y: number, text: string, color: string): void {
    const label = this.scene.add
      .text(x, y, text, {
        fontFamily: FONT_UI,
        fontSize: "18px",
        fontStyle: "bold",
        color,
        stroke: "#0b0808",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(8500);
    this.fade(label, { y: y - 36, alpha: 0 }, 900);
  }

  /** Respingo de água em volta de um ponto do chão. */
  splash(x: number, y: number): void {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      this.drop(x, y - 14, Math.cos(a) * 46, Math.sin(a) * 22 - 10, 2 + Math.random() * 3);
    }
    const ring = this.scene.add.ellipse(x, y, 70, 30).setStrokeStyle(3, 0xe9fbfb).setDepth(5);
    this.fade(ring, { scale: 1.9, alpha: 0 }, 420);
  }
}
