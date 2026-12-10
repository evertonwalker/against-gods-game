import Phaser from "phaser";
import { ISO_SCALE, ROOM_SIZE } from "../config";
import { iso, type Vec } from "../core/iso";

const R = ROOM_SIZE;
const WALL_HEIGHT = 104;
const SKIRT_HEIGHT = 36;
const TILES = 16;
const PILLAR_RADIUS = 34;

const PILLARS: [number, number][] = [
  [190, 190], [440, 170], [690, 190], [170, 440],
  [710, 440], [190, 690], [440, 710], [690, 690],
];

const BRAZIERS: [number, number][] = [
  [R - 40, 30], [30, R - 40], [R * 0.28, 28],
  [28, R * 0.28], [R * 0.72, 28], [28, R * 0.72],
];

const up = (p: Vec, h: number): Vec => ({ x: p.x, y: p.y - h });
const down = (p: Vec, h: number): Vec => ({ x: p.x, y: p.y + h });

/** A sala: desenha o cenário e responde pelas colisões com paredes e pilares. */
export class Room {
  private readonly doorPoints: Vec[];
  private readonly doorGlow: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    const g = scene.add.graphics();
    const corners = { A: iso(0, 0), B: iso(R, 0), C: iso(0, R), D: iso(R, R) };

    this.drawWalls(g, corners.A, corners.B, corners.C);
    this.doorPoints = this.drawDoor(g);
    this.drawFloor(g);
    this.drawSkirt(g, corners.B, corners.C, corners.D);
    PILLARS.forEach(([x, y]) => this.addPillar(x, y));
    BRAZIERS.forEach(([x, y]) => this.addBrazier(x, y));

    this.doorGlow = scene.add.graphics().setDepth(7);
  }

  /** Mantém um ponto dentro das paredes, a `margin` de distância delas. */
  clampToWalls(p: Vec, margin: number): void {
    p.x = Phaser.Math.Clamp(p.x, margin, R - margin);
    p.y = Phaser.Math.Clamp(p.y, margin, R - margin);
  }

  /** Empurra um ponto para fora dos pilares. */
  pushOutOfPillars(p: Vec): void {
    for (const [px, py] of PILLARS) {
      const dx = p.x - px;
      const dy = p.y - py;
      const d = Math.hypot(dx, dy);
      if (d < PILLAR_RADIUS && d > 0) {
        p.x = px + (dx / d) * PILLAR_RADIUS;
        p.y = py + (dy / d) * PILLAR_RADIUS;
      }
    }
  }

  /** Acende a porta quando a sala é limpa. */
  openDoor(): void {
    this.doorGlow.fillStyle(0x58d8e8, 0.55);
    this.doorGlow.fillPoints(this.doorPoints, true);
  }

  private drawWalls(g: Phaser.GameObjects.Graphics, A: Vec, B: Vec, C: Vec): void {
    const WH = WALL_HEIGHT;
    g.fillStyle(0x134049, 1);
    g.fillPoints([A, B, up(B, WH), up(A, WH)], true);
    g.fillStyle(0x0d2e35, 1);
    g.fillPoints([A, C, up(C, WH), up(A, WH)], true);

    for (const [P, Q] of [[A, B], [A, C]]) {
      // Fiadas de blocos.
      for (let i = 1; i < 4; i++) {
        g.lineStyle(1.5, 0x061a1f, 0.9);
        g.lineBetween(P.x, P.y - (WH * i) / 4, Q.x, Q.y - (WH * i) / 4);
      }
      // Juntas verticais, alternadas a cada fiada.
      for (let i = 1; i < 20; i++) {
        const t = i / 20;
        const x = P.x + (Q.x - P.x) * t;
        const y = P.y + (Q.y - P.y) * t;
        const o = i % 2 ? 0 : WH / 4;
        g.lineStyle(1.5, 0x061a1f, 0.7);
        g.lineBetween(x, y - o, x, y - o - WH / 4);
        g.lineBetween(x, y - o - WH / 2, x, y - o - (WH * 3) / 4);
      }
      // Frisos dourados e o topo da parede.
      g.lineStyle(4, 0xc9963a, 0.9);
      g.lineBetween(P.x, P.y - WH + 10, Q.x, Q.y - WH + 10);
      g.lineStyle(1.5, 0xc9963a, 0.6);
      g.lineBetween(P.x, P.y - WH + 17, Q.x, Q.y - WH + 17);
      g.lineStyle(6, 0x2d6670, 1);
      g.lineBetween(P.x, P.y - WH, Q.x, Q.y - WH);
    }
  }

  private drawDoor(g: Phaser.GameObjects.Graphics): Vec[] {
    const d1 = iso(R / 2 - 44, 0);
    const d2 = iso(R / 2 + 44, 0);
    const points = [d1, d2, up(d2, 80), up(d1, 80)];
    g.fillStyle(0x03080a, 1);
    g.fillPoints(points, true);
    g.lineStyle(4, 0xc9963a, 1);
    g.strokePoints(points, true);
    return points;
  }

  private drawFloor(g: Phaser.GameObjects.Graphics): void {
    // Gerador com semente fixa: o piso sai igual em toda partida.
    let seed = 424242;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const T = R / TILES;
    const colors = [0x1b464e, 0x1f4f58, 0x184048, 0x225560, 0x1d4a52];
    for (let i = 0; i < TILES; i++) {
      for (let j = 0; j < TILES; j++) {
        const p = [iso(i * T, j * T), iso((i + 1) * T, j * T), iso((i + 1) * T, (j + 1) * T), iso(i * T, (j + 1) * T)];
        g.fillStyle(colors[Math.floor(rnd() * 5)], 1);
        g.fillPoints(p, true);
        g.lineStyle(1.5, 0x0a2126, 1);
        g.strokePoints(p, true);
        g.lineStyle(1, 0x3a7f8a, 0.35);
        g.lineBetween(p[0].x, p[0].y + 2, p[1].x - 3, p[1].y + 1);
        // Rachaduras em parte dos ladrilhos.
        if (rnd() < 0.35) {
          let a = iso((i + rnd()) * T, (j + rnd()) * T);
          g.lineStyle(1.2, 0x081c21, 0.95);
          for (let k = 0; k < 3; k++) {
            const b = { x: a.x + (rnd() - 0.5) * 26, y: a.y + (rnd() - 0.5) * 12 };
            g.lineBetween(a.x, a.y, b.x, b.y);
            a = b;
          }
        }
      }
    }

    // Mosaico circular no centro.
    const c = iso(R / 2, R / 2);
    const ring = (r: number, width: number, color: number, alpha: number) => {
      g.lineStyle(width, color, alpha);
      g.strokeEllipse(c.x, c.y, r * ISO_SCALE * 2.828, r * ISO_SCALE * 1.414);
    };
    ring(210, 14, 0x0c2a30, 1);
    ring(210, 5, 0x58d8e8, 0.5);
    ring(150, 3, 0xc9963a, 0.55);
    ring(84, 10, 0x0c2a30, 1);
    ring(84, 4, 0x58d8e8, 0.45);
    ring(330, 3, 0xc9963a, 0.3);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const p = iso(R / 2 + Math.cos(a) * 156, R / 2 + Math.sin(a) * 156);
      const q = iso(R / 2 + Math.cos(a) * 204, R / 2 + Math.sin(a) * 204);
      g.lineStyle(2, 0xc9963a, 0.5);
      g.lineBetween(p.x, p.y, q.x, q.y);
    }
    g.lineStyle(2, 0xc9963a, 0.45);
    g.strokePoints([iso(16, 16), iso(R - 16, 16), iso(R - 16, R - 16), iso(16, R - 16)], true);
  }

  /** Espessura do piso nas duas bordas voltadas para a câmera. */
  private drawSkirt(g: Phaser.GameObjects.Graphics, B: Vec, C: Vec, D: Vec): void {
    const SH = SKIRT_HEIGHT;
    g.fillStyle(0x0c2a30, 1);
    g.fillPoints([C, D, down(D, SH), down(C, SH)], true);
    g.fillStyle(0x071b20, 1);
    g.fillPoints([D, B, down(B, SH), down(D, SH)], true);
    g.lineStyle(2.5, 0x3a7f8a, 0.9);
    g.lineBetween(C.x, C.y, D.x, D.y);
    g.lineBetween(D.x, D.y, B.x, B.y);
  }

  private addPillar(x: number, y: number): void {
    const p = iso(x, y);
    const q = this.scene.add.graphics().setDepth(100 + p.y);
    q.fillStyle(0x000000, 0.38);
    q.fillEllipse(p.x + 14, p.y + 6, 92, 32);
    q.fillStyle(0x6f8d92, 1);
    q.fillEllipse(p.x, p.y, 62, 28);
    q.lineStyle(2, 0x0b0808, 1);
    q.strokeEllipse(p.x, p.y, 62, 28);
    [0xc4d9db, 0xb0c9cc, 0x98b4b8, 0x7c9a9f, 0x5f7d83, 0x47636a].forEach((color, i) => {
      q.fillStyle(color, 1);
      q.fillRect(p.x - 21 + i * 7, p.y - 108, 7.5, 104);
    });
    q.fillStyle(0x7c9a9f, 1);
    q.fillEllipse(p.x, p.y - 4, 42, 16);
    q.lineStyle(1, 0x35525a, 0.8);
    for (let i = 1; i < 6; i++) q.lineBetween(p.x - 21 + i * 7, p.y - 106, p.x - 21 + i * 7, p.y - 4);
    q.lineStyle(2, 0x0b0808, 1);
    q.lineBetween(p.x - 21, p.y - 108, p.x - 21, p.y - 4);
    q.lineBetween(p.x + 21, p.y - 108, p.x + 21, p.y - 4);
    q.fillStyle(0x86a3a8, 1);
    q.fillRect(p.x - 28, p.y - 122, 56, 14);
    q.strokeRect(p.x - 28, p.y - 122, 56, 14);
    q.fillStyle(0xd3e4e6, 1);
    q.fillEllipse(p.x, p.y - 122, 62, 24);
    q.strokeEllipse(p.x, p.y - 122, 62, 24);
  }

  private addBrazier(x: number, y: number): void {
    const scene = this.scene;
    const p = iso(x, y);
    const q = scene.add.graphics().setDepth(100 + p.y);
    q.fillStyle(0x3b2619, 1);
    q.fillRect(p.x - 4, p.y - 34, 8, 34);
    q.fillStyle(0xc9963a, 1);
    q.fillEllipse(p.x, p.y - 36, 34, 14);
    q.lineStyle(2, 0x0b0808, 1);
    q.strokeEllipse(p.x, p.y - 36, 34, 14);

    const flame = scene.add.ellipse(p.x, p.y - 50, 16, 30, 0xff9a3a).setDepth(101 + p.y);
    const core = scene.add.ellipse(p.x, p.y - 46, 8, 18, 0xffe9a0).setDepth(102 + p.y);
    scene.tweens.add({ targets: [flame, core], scaleY: 1.25, scaleX: 0.85, duration: 260, yoyo: true, repeat: -1, ease: "Sine.inOut" });

    const glow = scene.add.image(p.x, p.y - 30, "glow").setTint(0xff9a3a).setBlendMode("ADD").setAlpha(0.5).setDisplaySize(300, 220).setDepth(6);
    scene.tweens.add({ targets: glow, alpha: 0.36, duration: 330, yoyo: true, repeat: -1 });
  }
}
