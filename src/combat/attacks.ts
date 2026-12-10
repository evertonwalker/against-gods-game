// Definição dos golpes da espada. Ajustar o tempo e o balanceamento do combate é mexer só aqui.

/**
 * slash: corte em arco no plano do chão. spin: giro de corpo inteiro.
 * slam: golpe de cima para baixo que crava a espada no chão.
 */
export type SwingKind = "slash" | "spin" | "slam";

export interface AttackDef {
  kind: SwingKind;
  // Fases do golpe, em segundos. Só a fase `cut` tem a área de acerto ativa.
  /** Preparação: a espada vai para trás (ou para cima). */
  windup: number;
  /** O corte em si. */
  cut: number;
  /** Continuação: o movimento se completa e o rastro some. */
  followThrough: number;
  /** Recuperação antes de poder agir de novo. */
  recovery: number;

  damage: number;
  /** Alcance em pixels de tela e meia abertura do arco em radianos. */
  range: number;
  halfArc: number;
  /** Multiplicador do empurrão no inimigo. */
  knockback: number;
  /** Quanto o herói agacha durante o golpe, em pixels. */
  crouch: number;
  /** Cortes e giro: meia abertura do corte, raio e comprimento do rastro. */
  span?: number;
  trailRadius?: number;
  trailLength?: number;
  /** Cortes: quanto o arco desce do começo ao fim, em pixels (corte diagonal). */
  descend?: number;
}

export interface ComboDef {
  /** Os três golpes da sequência. */
  steps: [AttackDef, AttackDef, AttackDef];
}

/** Regras gerais do combo. */
export const COMBO = {
  /** Por quanto tempo um aperto de botão fica na fila esperando o golpe atual acabar (no máximo 1). */
  bufferWindow: 0.45,
  /** Tempo sem atacar, depois do fim de um golpe, que zera a sequência. */
  resetTime: 0.4,
  /** Duração da postura de combate (arma baixa à frente) depois do último golpe. */
  combatStanceTime: 1.2,
};

/** Duração total de um golpe, da preparação ao fim da recuperação. */
export const totalTime = (def: AttackDef) => def.windup + def.cut + def.followThrough + def.recovery;

// ---------- Golpe fraco (J ou clique) ----------

/** 1: corte horizontal agachado, com um pequeno avanço. */
const LIGHT_1: AttackDef = {
  kind: "slash", windup: 0.13, cut: 0.15, followThrough: 0.15, recovery: 0,
  damage: 10, range: 118, halfArc: 1.3, knockback: 1, crouch: 6.5,
  span: 1.75, trailRadius: 92, trailLength: 1.7,
};

/** 2: corte diagonal descendente, voltando pelo lado oposto. */
const LIGHT_2: AttackDef = {
  kind: "slash", windup: 0.08, cut: 0.12, followThrough: 0.05, recovery: 0,
  damage: 10, range: 118, halfArc: 1.3, knockback: 1, crouch: 4,
  span: 1.75, trailRadius: 92, trailLength: 1.7, descend: 34,
};

/** 3: finalizador de cima para baixo, cravando no chão. */
const LIGHT_3: AttackDef = {
  kind: "slam", windup: 0.16, cut: 0.12, followThrough: 0.1, recovery: 0.15,
  damage: 20, range: 132, halfArc: 0.85, knockback: 1.7, crouch: 9,
};

// ---------- Golpe forte (K) ----------

const HEAVY_SLASH: AttackDef = {
  kind: "slash", windup: 0.19, cut: 0.37, followThrough: 0.18, recovery: 0,
  damage: 20, range: 134, halfArc: 1.6, knockback: 1.5, crouch: 5,
  span: 2.2, trailRadius: 106, trailLength: 2.1,
};

const HEAVY_SPIN: AttackDef = {
  kind: "spin", windup: 0, cut: 0.62, followThrough: 0.2, recovery: 0.18,
  damage: 40, range: 142, halfArc: 4, knockback: 2.2, crouch: 2.5,
  trailRadius: 110, trailLength: 3.2,
};

export const LIGHT_COMBO: ComboDef = { steps: [LIGHT_1, LIGHT_2, LIGHT_3] };
export const HEAVY_COMBO: ComboDef = { steps: [HEAVY_SLASH, HEAVY_SLASH, HEAVY_SPIN] };
