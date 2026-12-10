/**
 * Estado da entrada por toque: o analógico virtual (x, y) e os quatro botões da página.
 * Os botões ficam fora do canvas, então o estado vive aqui e não na cena.
 */
export const pad = {
  x: 0,
  y: 0,
  attack: false,
  /** O último pedido de ataque veio de um clique do mouse (mira no cursor). */
  attackFromMouse: false,
  heavy: false,
  dash: false,
  magic: false,
};

type PadButton = "attack" | "heavy" | "dash" | "magic";

const BUTTONS: [id: string, action: PadButton][] = [
  ["b-atk", "attack"],
  ["b-hvy", "heavy"],
  ["b-dash", "dash"],
  ["b-mag", "magic"],
];

/** Liga os botões do HTML ao estado do pad. Chamar uma única vez. */
export function bindPadButtons(): void {
  for (const [id, action] of BUTTONS) {
    const button = document.getElementById(id);
    if (!button) continue;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      pad[action] = true;
    });
  }
}

export function clearPadButtons(): void {
  pad.attack = pad.heavy = pad.dash = pad.magic = pad.attackFromMouse = false;
}
