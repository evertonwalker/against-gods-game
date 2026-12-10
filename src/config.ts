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
export const HIP_Y = -119 * HERO_SCALE;
export const THIGH_LEN = 56 * HERO_SCALE;
/** Do joelho ao tornozelo; o pé é um osso à parte. */
export const SHIN_LEN = 57 * HERO_SCALE;
/** Altura do tornozelo acima da sola. */
export const ANKLE_HEIGHT = 7 * HERO_SCALE;
/**
 * Altura do peito acima dos pés, em pixels de tela: é de onde saem a mira e o alcance
 * dos golpes. É regra de combate, então fica fixa e não acompanha mudanças no boneco.
 */
export const CHEST_Y = -62.62;
/** As texturas dos braços são esticadas por este fator no comprimento. */
export const ARM_STRETCH = 1.1;
export const UPPER_ARM_LEN = 30 * ARM_STRETCH * HERO_SCALE;
export const FOREARM_LEN = 32 * ARM_STRETCH * HERO_SCALE;

export const HERO = {
  maxHp: 100,
  maxMana: 50,
  maxDashes: 2,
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

/**
 * Movimentação do herói. Os valores podem ser alterados com o jogo rodando:
 * a cena de teste (index.html?teste) mostra um painel com todos eles.
 */
export const MOVE = {
  /** Velocidade de corrida, em unidades de mundo por segundo. */
  speed: 180,
  /** Tempo para chegar a 90% da velocidade ao arrancar, e para perder 90% dela ao soltar. */
  accelTime: 0.06,
  decelTime: 0.175,

  /** Ciclo de corrida: duração de um ciclo (duas passadas) e quadros por segundo da animação. */
  runCycleTime: 0.5,
  runFps: 16,

  /** Inclinação do corpo para a frente ao correr, em graus, e os tempos de entrada e saída. */
  leanAngle: 10,
  leanInTime: 0.08,
  leanOutTime: 0.15,
  /** Sobe e desce do corpo a cada passada, em pixels. */
  bobAmplitude: 2.5,
  /** Achatamento a cada pisada (0,04 = escala Y 0,96) e o tempo para voltar ao normal. */
  squash: 0.04,
  squashTime: 0.06,
  /** Quanto a arma se aproxima da posição certa a cada quadro (1 = sem atraso). */
  weaponLerp: 0.25,

  /** Virada brusca: duração da pose de transição e o achatamento dela. */
  turnTime: 0.05,
  turnSquash: 0.07,
  /** Parada: tempo de passadas curtas depois de soltar, e o "assentar" antes do descanso. */
  stopTime: 0.2,
  settleSquash: 0.03,
  settleTime: 0.08,

  /** Respiração parado: período em segundos e o quanto o corpo estica. */
  breathPeriod: 2,
  breathAmount: 0.015,
  /** Tempo parado até voltar a olhar para a frente. */
  faceFrontDelay: 0.3,
};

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
