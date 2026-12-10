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

  /** Nuvem de poeira no chão: `count` tufos que crescem e somem. */
  dust(x: number, y: number, count: number, size = 1, drift = { x: 0, y: 0 }): void {
    for (let i = 0; i < count; i++) {
      const puff = this.scene.add
        .ellipse(x + (Math.random() - 0.5) * 16 * size, y + (Math.random() - 0.5) * 6 * size, 10 * size, 5 * size, 0xcfe0e2, 0.5)
        .setDepth(8);
      this.fade(puff, { scale: 2.2, alpha: 0, x: puff.x + drift.x, y: puff.y + drift.y - 5 * size }, 300);
    }
  }

  /** Estilhaço anguloso (caco de vaso, lasca) que voa girando e some. */
  shard(x: number, y: number, vx: number, vy: number, size: number, color: number): void {
    const s = this.scene.add
      .triangle(x, y, 0, size, size * 0.5, -size, size * 1.1, size * 0.6, color)
      .setStrokeStyle(1.5, 0x0b0808)
      .setRotation(Math.random() * 6.283)
      .setDepth(6500);
    this.scene.tweens.add({
      targets: s,
      x: x + vx,
      y: y + vy,
      rotation: s.rotation + (Math.random() - 0.5) * 8,
      alpha: 0,
      scale: 0.4,
      duration: 420,
      ease: "Quad.out",
      onComplete: () => s.destroy(),
    });
  }

  /** Estouro de impacto: estrela de pontas finas que abre e some num piscar. */
  impact(x: number, y: number, size: number, color = 0xfff1c0): void {
    const add = this.scene.add;
    const rotation = Math.random() * 6.283;
    const burst = add.star(x, y, 5, size * 0.16, size, color, 0.95).setRotation(rotation).setBlendMode("ADD").setDepth(8200);
    const core = add.star(x, y, 4, size * 0.12, size * 0.55, 0xffffff, 1).setRotation(rotation + 0.6).setBlendMode("ADD").setDepth(8201);
    this.fade(burst, { scale: 1.7, alpha: 0 }, 150);
    this.fade(core, { scale: 1.3, alpha: 0 }, 110);
  }

  /** Espada cravando no chão: faíscas, anel de impacto, poeira e lascas de pedra. */
  groundSlam(x: number, y: number): void {
    const add = this.scene.add;
    this.impact(x, y - 6, 30, 0xffa23a);

    // Anéis achatados no plano do chão.
    const ring = add.ellipse(x, y, 46, 20).setStrokeStyle(4, 0xffb45a).setDepth(5);
    this.fade(ring, { scale: 2.6, alpha: 0 }, 300);
    const inner = add.ellipse(x, y, 30, 13).setStrokeStyle(2.5, 0xfff1c0).setDepth(5);
    this.fade(inner, { scale: 2.1, alpha: 0 }, 220);

    for (let i = 0; i < 9; i++) {
      // Faíscas: saem para os lados e para cima.
      const a = Math.random() * 6.283;
      const reach = 30 + Math.random() * 34;
      this.shard(x, y - 6, Math.cos(a) * reach, Math.sin(a) * reach * 0.45 - 16 - Math.random() * 22, 3 + Math.random() * 2, i % 2 ? 0xffa23a : 0xffd27a);
    }
    for (let i = 0; i < 6; i++) {
      // Lascas de pedra do piso.
      const a = Math.random() * 6.283;
      const reach = 20 + Math.random() * 30;
      this.shard(x, y - 4, Math.cos(a) * reach, Math.sin(a) * reach * 0.5 - 8 - Math.random() * 14, 4 + Math.random() * 3, i % 2 ? 0x5f7d83 : 0x2d5059);
    }
    for (let i = 0; i < 6; i++) {
      const puff = add
        .ellipse(x + (Math.random() - 0.5) * 44, y + (Math.random() - 0.5) * 16, 20, 10, 0xc7d9da, 0.5)
        .setDepth(8);
      this.fade(puff, { scale: 2.5, alpha: 0, y: puff.y - 10 }, 440);
    }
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
