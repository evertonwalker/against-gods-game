import Phaser from "phaser";
import { clearPadButtons, pad } from "./virtualPad";

/** O que o jogador pediu neste quadro, já unificando teclado, mouse e toque. */
export interface FrameInput {
  moveX: number;
  moveY: number;
  dash: boolean;
  attack: boolean;
  /** O ataque veio de um clique: mirar no cursor em vez de usar a mira assistida. */
  attackFromMouse: boolean;
  /** Posição do cursor no mesmo espaço da cena (já com o deslocamento da câmera). */
  cursor: { x: number; y: number };
  heavy: boolean;
  magic: boolean;
}

type KeyName = "W" | "A" | "S" | "D" | "UP" | "LEFT" | "DOWN" | "RIGHT" | "SPACE" | "J" | "K" | "L" | "R";

const JOYSTICK_RADIUS = 60;
const justDown = Phaser.Input.Keyboard.JustDown;

export class Controls {
  /** Centro do analógico virtual enquanto um dedo está arrastando na tela. */
  joystick: { id: number; x: number; y: number } | null = null;

  private readonly keys: Record<KeyName, Phaser.Input.Keyboard.Key>;

  constructor(private readonly scene: Phaser.Scene) {
    this.keys = scene.input.keyboard!.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT,SPACE,J,K,L,R") as Record<
      KeyName,
      Phaser.Input.Keyboard.Key
    >;

    scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (p.wasTouch) this.joystick = { id: p.id, x: p.x, y: p.y };
      else pad.attack = pad.attackFromMouse = true;
    });
    scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      const joy = this.joystick;
      if (!joy || p.id !== joy.id) return;
      const dx = p.x - joy.x;
      const dy = p.y - joy.y;
      const d = Math.hypot(dx, dy);
      const m = Math.min(d, JOYSTICK_RADIUS) / JOYSTICK_RADIUS;
      pad.x = d ? (dx / d) * m : 0;
      pad.y = d ? (dy / d) * m : 0;
    });
    scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.joystick && p.id === this.joystick.id) {
        this.joystick = null;
        pad.x = 0;
        pad.y = 0;
      }
    });

    clearPadButtons();
  }

  /** Posição do pino do analógico virtual, para o HUD desenhar. */
  get joystickKnob(): { x: number; y: number } | null {
    const joy = this.joystick;
    return joy ? { x: joy.x + pad.x * JOYSTICK_RADIUS, y: joy.y + pad.y * JOYSTICK_RADIUS } : null;
  }

  get joystickRadius(): number {
    return JOYSTICK_RADIUS;
  }

  /** Lê e consome a entrada do quadro. Chamar uma vez por quadro, durante o jogo. */
  poll(): FrameInput {
    const k = this.keys;
    const cursor = this.scene.input.activePointer.positionToCamera(this.scene.cameras.main) as Phaser.Math.Vector2;
    const keyAttack = justDown(k.J);
    const input: FrameInput = {
      moveX: (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0) + pad.x,
      moveY: (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0) + pad.y,
      dash: justDown(k.SPACE) || pad.dash,
      attack: keyAttack || pad.attack,
      attackFromMouse: pad.attackFromMouse && !keyAttack,
      cursor: { x: cursor.x, y: cursor.y },
      heavy: justDown(k.K) || pad.heavy,
      magic: justDown(k.L) || pad.magic,
    };
    clearPadButtons();
    return input;
  }

  /** Na tela de fim de sala: R ou o botão de ataque recomeçam. */
  pollRestart(): boolean {
    if (justDown(this.keys.R) || pad.attack) {
      pad.attack = false;
      return true;
    }
    return false;
  }
}
