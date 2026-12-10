// Definição dos golpes da espada. Ajustar o balanceamento do combate é mexer só aqui.

export type SwingKind = "slash" | "spin" | "thrust";

export interface AttackDef {
  kind: SwingKind;
  /** Tempo até poder iniciar o próximo golpe. */
  cooldown: number;
  /** Duração do movimento e tempo extra em que o rastro some. */
  duration: number;
  hold: number;
  /** Fração do movimento (0 a 1) em que o dano é aplicado. */
  hitAt: number;
  damage: number;
  /** Alcance em pixels de tela e meia abertura do arco em radianos. */
  range: number;
  halfArc: number;
  /** Multiplicador do empurrão no inimigo. */
  knockback: number;
  /** Só para cortes e giro: meia abertura do corte, raio e comprimento do rastro. */
  span?: number;
  trailRadius?: number;
  trailLength?: number;
}

export interface ComboDef {
  /** Os três golpes da sequência. */
  steps: [AttackDef, AttackDef, AttackDef];
  /** Tempo sem atacar que zera o combo. */
  resetTime: number;
  /** Por quanto tempo um aperto de botão fica guardado esperando o golpe atual acabar. */
  bufferTime: number;
}

const LIGHT_SLASH: AttackDef = {
  kind: "slash", cooldown: 0.33, duration: 0.28, hold: 0.12, hitAt: 0.58,
  damage: 10, range: 118, halfArc: 1.3, knockback: 1,
  span: 1.75, trailRadius: 92, trailLength: 1.7,
};

const LIGHT_THRUST: AttackDef = {
  kind: "thrust", cooldown: 0.55, duration: 0.26, hold: 0.14, hitAt: 0.5,
  damage: 20, range: 170, halfArc: 0.45, knockback: 1.7,
};

const HEAVY_SLASH: AttackDef = {
  kind: "slash", cooldown: 0.7, duration: 0.56, hold: 0.18, hitAt: 0.62,
  damage: 20, range: 134, halfArc: 1.6, knockback: 1.5,
  span: 2.2, trailRadius: 106, trailLength: 2.1,
};

const HEAVY_SPIN: AttackDef = {
  kind: "spin", cooldown: 1, duration: 0.62, hold: 0.2, hitAt: 0.45,
  damage: 40, range: 142, halfArc: 4, knockback: 2.2,
  trailRadius: 110, trailLength: 3.2,
};

export const LIGHT_COMBO: ComboDef = {
  steps: [LIGHT_SLASH, LIGHT_SLASH, LIGHT_THRUST],
  resetTime: 0.7,
  bufferTime: 0.25,
};

export const HEAVY_COMBO: ComboDef = {
  steps: [HEAVY_SLASH, HEAVY_SLASH, HEAVY_SPIN],
  resetTime: 1.3,
  bufferTime: 0.3,
};
