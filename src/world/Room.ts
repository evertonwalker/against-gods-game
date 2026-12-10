import Phaser from "phaser";
import { ISO_SCALE, ROOM_SIZE, VIEW_H, VIEW_W } from "../config";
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

const INK = 0x020607;
const WARM_LIGHT = 0xffa64a;
const COOL_LIGHT = 0x58d8e8;
/** Cores do primeiro plano: massa quase preta, luz de contorno e riscos internos. */
const FOREGROUND_FILL = 0x040a0d;
const FOREGROUND_RIM = 0x2f7480;
const FOREGROUND_LIT = 0x0a1a1f;
const FOREGROUND_LINE = 0x0f262c;
const FOREGROUND_PARALLAX = 1.1;

/** Contorno de uma "cápsula": a união de duas elipses iguais, de (x0,y0) até (x1,y1) mais abaixo. */
function capsule(x0: number, y0: number, x1: number, y1: number, rx: number, ry: number): Vec[] {
  const points: Vec[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + (Math.PI * i) / steps;
    points.push({ x: x0 + Math.cos(a) * rx, y: y0 + Math.sin(a) * ry });
  }
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * i) / steps;
    points.push({ x: x1 + Math.cos(a) * rx, y: y1 + Math.sin(a) * ry });
  }
  return points;
}

/** Toco de coluna quebrada, desenhado com a base em (0, 0). */
function drawBrokenColumn(g: Phaser.GameObjects.Graphics, w: number, h: number): void {
  const half = w / 2;
  // Topo quebrado em dentes, da esquerda para a direita.
  const top: Vec[] = [
    { x: -half, y: -h + 30 },
    { x: -half * 0.55, y: -h },
    { x: -half * 0.15, y: -h + 34 },
    { x: half * 0.3, y: -h + 8 },
    { x: half * 0.62, y: -h + 40 },
    { x: half, y: -h + 22 },
  ];
  g.fillStyle(FOREGROUND_FILL, 1);
  g.fillPoints([{ x: -half, y: 0 }, ...top, { x: half, y: 0 }], true);
  g.fillEllipse(0, 0, w, w * 0.36);
  // Base mais larga.
  g.fillRect(-half - 12, -20, w + 24, 26);
  g.fillEllipse(0, 6, w + 24, (w + 24) * 0.34);

  // Caneluras.
  g.lineStyle(2, FOREGROUND_LINE, 1);
  for (let i = 1; i < 5; i++) {
    const x = -half + (w * i) / 5;
    g.lineBetween(x, -h + 46, x, -24);
  }
  // Faixa iluminada no lado esquerdo e luz de contorno no topo quebrado.
  g.fillStyle(FOREGROUND_LIT, 1);
  g.fillPoints([{ x: -half, y: -22 }, top[0], top[1], { x: -half * 0.55, y: -22 }], true);
  g.lineStyle(3, FOREGROUND_RIM, 0.95);
  g.strokePoints([{ x: -half, y: -22 }, ...top], false);
  g.lineBetween(-half - 12, -20, -half, -22);
}

/** Pilha de pedras angulosas, desenhada com a base em (0, 0). */
function drawRubble(g: Phaser.GameObjects.Graphics, scale: number, mirror: boolean): void {
  const m = mirror ? -1 : 1;
  const rocks: [number, number][][] = [
    [[-92, 10], [-78, -44], [-40, -66], [-8, -38], [6, 12]],
    [[-20, 14], [-4, -58], [34, -92], [70, -54], [86, 14]],
    [[58, 16], [74, -30], [108, -40], [128, 16]],
  ];
  for (const rock of rocks) {
    const points = rock.map(([x, y]) => ({ x: x * scale * m, y: y * scale }));
    g.fillStyle(FOREGROUND_FILL, 1);
    g.fillPoints(points, true);
    // A face voltada para a luz fica um tom acima; só as arestas dela recebem a luz de contorno.
    const foot = { x: (points[0].x + points[points.length - 1].x) / 2, y: points[0].y };
    g.fillStyle(FOREGROUND_LIT, 1);
    g.fillPoints([points[0], points[1], points[2], foot], true);
    g.lineStyle(2, FOREGROUND_LINE, 1);
    g.lineBetween(points[2].x, points[2].y, foot.x, foot.y);
    g.lineStyle(3, FOREGROUND_RIM, 0.9);
    g.strokePoints(points.slice(0, 3), false);
  }
}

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
    this.paintLighting(corners.A, corners.B, corners.C, corners.D);
    PILLARS.forEach(([x, y]) => this.addPillar(x, y));
    BRAZIERS.forEach(([x, y]) => this.addBrazier(x, y));
    this.addForeground(corners.B, corners.C, corners.D);

    this.doorGlow = scene.add.graphics().setDepth(7);
  }

  /** Mantém um ponto dentro das paredes, a `margin` de distância delas. */
  clampToWalls(p: Vec, margin: number): void {
    p.x = Phaser.Math.Clamp(p.x, margin, R - margin);
    p.y = Phaser.Math.Clamp(p.y, margin, R - margin);
  }

  /**
   * O passo de `from` para `to` bate em parede ou pilar? Quem bate para, sem deslizar.
   * Passos que se afastam do obstáculo são sempre livres, para ninguém ficar preso.
   */
  blocks(from: Vec, to: Vec, margin: number): boolean {
    const max = R - margin;
    if ((to.x < margin && to.x < from.x) || (to.x > max && to.x > from.x)) return true;
    if ((to.y < margin && to.y < from.y) || (to.y > max && to.y > from.y)) return true;
    for (const [px, py] of PILLARS) {
      const after = Math.hypot(to.x - px, to.y - py);
      if (after < PILLAR_RADIUS && after < Math.hypot(from.x - px, from.y - py)) return true;
    }
    return false;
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

  /**
   * Luz e sombra pintadas no chão, em faixas chapadas (sem degradê): o escuro junto
   * às paredes, as sombras projetadas dos pilares e as poças de luz dos braseiros.
   * Fica tudo recortado no losango do piso.
   */
  private paintLighting(A: Vec, B: Vec, C: Vec, D: Vec): void {
    const scene = this.scene;
    const floor = scene.make.graphics({}, false);
    floor.fillStyle(0xffffff, 1);
    floor.fillPoints([A, B, D, C], true);
    const mask = floor.createGeometryMask();
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => floor.destroy());

    const shade = scene.add.graphics().setDepth(1).setMask(mask);
    const strip = (corners: [number, number][], alpha: number) => {
      shade.fillStyle(INK, alpha);
      shade.fillPoints(corners.map(([x, y]) => iso(x, y)), true);
    };
    // Escuro no pé das duas paredes, em duas faixas.
    for (const [width, alpha] of [[46, 0.22], [18, 0.3]]) {
      strip([[0, 0], [R, 0], [R, width], [0, width]], alpha);
      strip([[0, 0], [0, R], [width, R], [width, 0]], alpha);
    }
    // A luz vem dos braseiros no fundo: as sombras caem para a frente da cena.
    shade.fillStyle(INK, 0.6);
    PILLARS.forEach(([x, y]) => {
      const p = iso(x, y);
      shade.fillPoints(capsule(p.x, p.y, p.x + 10, p.y + 74, 34, 15), true);
    });
    BRAZIERS.forEach(([x, y]) => {
      const p = iso(x, y);
      shade.fillPoints(capsule(p.x, p.y, p.x + 4, p.y + 26, 16, 7), true);
    });

    const light = scene.add.graphics().setDepth(1.5).setMask(mask).setBlendMode(Phaser.BlendModes.ADD);
    const pool = (x: number, y: number, radius: number, color: number, alpha: number) => {
      const c = iso(x, y);
      light.fillStyle(color, alpha);
      light.fillEllipse(c.x, c.y, radius * ISO_SCALE * 2.828, radius * ISO_SCALE * 1.414);
    };
    // Poça quente de cada braseiro, puxada um pouco para dentro da sala.
    BRAZIERS.forEach(([x, y]) => {
      const cx = x + (R / 2 - x) * 0.12;
      const cy = y + (R / 2 - y) * 0.12;
      pool(cx, cy, 190, WARM_LIGHT, 0.05);
      pool(cx, cy, 125, WARM_LIGHT, 0.06);
      pool(cx, cy, 66, WARM_LIGHT, 0.08);
    });
    // Brilho frio do mosaico central.
    pool(R / 2, R / 2, 215, COOL_LIGHT, 0.035);
    pool(R / 2, R / 2, 150, COOL_LIGHT, 0.045);
    pool(R / 2, R / 2, 84, COOL_LIGHT, 0.06);
  }

  /**
   * Primeiro plano: ruínas em silhueta quase preta além das bordas da frente,
   * com luz de contorno. Andam um pouco mais rápido que a sala (paralaxe).
   */
  private addForeground(B: Vec, C: Vec, D: Vec): void {
    const along = (from: Vec, to: Vec, t: number, dx: number, dy: number): Vec => ({
      x: from.x + (to.x - from.x) * t + dx,
      y: from.y + (to.y - from.y) * t + dy,
    });
    const place = (at: Vec, draw: (g: Phaser.GameObjects.Graphics) => void) => {
      // Compensa a paralaxe para a peça cair em `at` quando a câmera está centrada nela.
      const extra = FOREGROUND_PARALLAX - 1;
      const g = this.scene.add
        .graphics()
        .setPosition(at.x + (at.x - VIEW_W / 2) * extra, at.y + (at.y - VIEW_H / 2) * extra)
        .setScrollFactor(FOREGROUND_PARALLAX)
        .setDepth(7500);
      draw(g);
    };

    place(along(C, D, 0.3, -46, 128), (g) => drawBrokenColumn(g, 92, 168));
    place(along(C, D, 0.66, -40, 96), (g) => drawRubble(g, 1.25, false));
    place(along(C, D, 0.97, -30, 118), (g) => drawBrokenColumn(g, 112, 132));
    place(along(D, B, 0.3, 44, 92), (g) => drawRubble(g, 1.45, true));
    place(along(D, B, 0.68, 52, 132), (g) => drawBrokenColumn(g, 96, 184));
  }

  private addPillar(x: number, y: number): void {
    const p = iso(x, y);
    const q = this.scene.add.graphics().setDepth(100 + p.y);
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
