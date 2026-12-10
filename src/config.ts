// Medidas e regras de balanceamento do jogo. Tudo que é "número mágico" de gameplay mora aqui.

/** Tamanho da tela do jogo em pixels. */
export const VIEW_W = 960;
export const VIEW_H = 540;

/** Lado da sala, em unidades de mundo. */
export const ROOM_SIZE = 880;
/** Escala da projeção isométrica. */
export const ISO_SCALE = 0.98;
/** Posição na tela do canto (0,0) da sala. */
export const ISO_ORIGIN_X = ROOM_SIZE * ISO_SCALE + 90;
export const ISO_ORIGIN_Y = 150;

/** Escala das partes do herói e medidas do esqueleto (já escaladas). */
export const HERO_SCALE = 0.46;
export const HIP_Y = -97 * HERO_SCALE;
export const THIGH_LEN = 44 * HERO_SCALE;
export const SHIN_LEN = 54 * HERO_SCALE;
export const UPPER_ARM_LEN = 30 * HERO_SCALE;
export const FOREARM_LEN = 32 * HERO_SCALE;

export const HERO = {
  maxHp: 100,
  maxMana: 50,
  maxDashes: 2,
  walkSpeed: 150,
  /** Multiplicador da velocidade enquanto golpeia forte. */
  heavySwingSlow: 0.35,
  dashSpeed: 560,
  dashTime: 0.2,
  dashInvulnerability: 0.32,
  dashRechargeMs: 1600,
  /** Invulnerabilidade depois de levar dano. */
  hurtInvulnerability: 0.8,
  /** Distância mínima das paredes. */
  wallMargin: 14,
} as const;

export const MAGIC = {
  manaCost: 25,
  cooldown: 1.1,
  /** Raio da poça em unidades de mundo. */
  poolRadius: 118,
  poolLife: 4,
  /** Dano por pulso e intervalo entre pulsos para quem está preso na poça. */
  tickDamage: 3,
  tickInterval: 0.5,
  /** Mana devolvida a cada inimigo derrotado. */
  manaPerKill: 25,
} as const;

export const PICKUP = {
  healAmount: 15,
  drachmaAmount: 5,
  magnetRadius: 80,
  collectRadius: 18,
} as const;

export const FONT_UI = "Alegreya Sans, sans-serif";
export const FONT_TITLE = "Cinzel, serif";
