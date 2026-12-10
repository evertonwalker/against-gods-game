import Phaser from "phaser";
import { FONT_TITLE, FONT_UI, HERO, VIEW_H, VIEW_W } from "../config";
import type { WaterMagic } from "../combat/WaterMagic";
import type { Pickups } from "../entities/Pickups";
import type { Hero } from "../hero/Hero";
import type { Controls } from "../input/Controls";

const W = VIEW_W;
const INK = 0x0b0808;

/** Interface fixa na tela: vida, cargas de dash, mana, moedas, analógico virtual e mensagens. */
export class Hud {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly hpText: Phaser.GameObjects.Text;
  private readonly drachmaText: Phaser.GameObjects.Text;
  private readonly bronzeText: Phaser.GameObjects.Text;
  private readonly title: Phaser.GameObjects.Text;
  private readonly subtitle: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    const fixed = <T extends Phaser.GameObjects.Text>(text: T) => text.setDepth(9001).setScrollFactor(0);

    const coinStyle = { fontFamily: FONT_UI, fontSize: "20px", fontStyle: "bold", color: "#f3e3cc", stroke: "#0b0808", strokeThickness: 4 };
    this.drachmaText = fixed(scene.add.text(W - 136, 24, "0", coinStyle).setOrigin(0, 0.5));
    this.bronzeText = fixed(scene.add.text(W - 54, 24, "0", coinStyle).setOrigin(0, 0.5));

    const hpStyle = { fontFamily: FONT_UI, fontSize: "16px", fontStyle: "bold", color: "#ffffff", stroke: "#0b0808", strokeThickness: 3 };
    this.hpText = fixed(scene.add.text(134, 24, "", hpStyle).setOrigin(0.5));

    this.graphics = scene.add.graphics().setDepth(9000).setScrollFactor(0);

    const messageStyle = { fontFamily: FONT_TITLE, color: "#f3e3cc", stroke: "#0b0808", strokeThickness: 6, align: "center" };
    this.title = fixed(scene.add.text(W / 2, VIEW_H / 2 - 10, "", { fontSize: "38px", ...messageStyle }).setOrigin(0.5));
    this.subtitle = fixed(scene.add.text(W / 2, VIEW_H / 2 + 44, "", { fontSize: "20px", ...messageStyle }).setOrigin(0.5));
  }

  /** Mensagem grande no centro da tela (fim de sala). */
  showMessage(title: string, subtitle: string): void {
    this.title.setText(title);
    this.subtitle.setText(subtitle);
  }

  draw(now: number, hero: Hero, pickups: Pickups, magic: WaterMagic, controls: Controls): void {
    const u = this.graphics;
    u.clear();

    // Vida.
    u.fillStyle(INK, 0.75);
    u.fillRoundedRect(20, 12, 228, 24, 6);
    u.fillStyle(0xc0392b, 1);
    u.fillRoundedRect(24, 16, Math.max(0, (220 * hero.hp) / HERO.maxHp), 16, 4);

    // Cargas de dash.
    for (let i = 0; i < HERO.maxDashes; i++) {
      u.fillStyle(i < hero.dashes ? 0xf3e3cc : 0x3a3028, 1);
      u.fillCircle(270 + i * 26, 24, 9);
      u.lineStyle(2, INK, 1);
      u.strokeCircle(270 + i * 26, 24, 9);
    }

    // Mana: o fundo pisca em vermelho quando a magia é pedida sem mana.
    const denied = magic.deniedFlash > 0 && Math.floor(now / 80) % 2;
    u.fillStyle(denied ? 0x7a1c1c : INK, 0.8);
    u.fillRoundedRect(20, 40, 128, 18, 5);
    u.fillStyle(0x2f9fe0, 1);
    if (hero.mana > 0) u.fillRoundedRect(24, 43, (120 * hero.mana) / HERO.maxMana, 12, 3);
    u.lineStyle(2, INK, 1);
    u.lineBetween(84, 41, 84, 57);

    // Dracmas (círculo) e bronze celestial (losango).
    u.fillStyle(INK, 0.7);
    u.fillRoundedRect(W - 172, 10, 158, 28, 8);
    u.fillStyle(0xe8c060, 1);
    u.fillCircle(W - 152, 24, 8);
    u.lineStyle(2, INK, 1);
    u.strokeCircle(W - 152, 24, 8);
    const diamond = [{ x: W - 70, y: 15 }, { x: W - 61, y: 24 }, { x: W - 70, y: 33 }, { x: W - 79, y: 24 }];
    u.fillStyle(0xc9963a, 1);
    u.fillPoints(diamond, true);
    u.strokePoints(diamond, true);

    this.hpText.setText(Math.ceil(hero.hp) + " / " + HERO.maxHp);
    this.drachmaText.setText(String(pickups.drachmas));
    this.bronzeText.setText(String(pickups.bronze));

    const joy = controls.joystick;
    const knob = controls.joystickKnob;
    if (joy && knob) {
      u.lineStyle(3, 0xf3e3cc, 0.5);
      u.strokeCircle(joy.x, joy.y, controls.joystickRadius);
      u.fillStyle(0xf3e3cc, 0.5);
      u.fillCircle(knob.x, knob.y, 22);
    }
  }
}
