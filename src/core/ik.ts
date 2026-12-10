export interface IkResult {
  /** Ângulo do primeiro osso (coxa ou braço). */
  a1: number;
  /** Posição da articulação do meio (joelho ou cotovelo), relativa à raiz. */
  jx: number;
  jy: number;
  /** Ângulo do segundo osso (canela ou antebraço). */
  a2: number;
  /** Posição da ponta (pé ou mão), já limitada ao alcance dos ossos. */
  hx: number;
  hy: number;
}

/**
 * Cinemática inversa de dois ossos: dado o alvo (tx, ty) relativo à raiz,
 * devolve os ângulos dos ossos. `bend` (1 ou -1) escolhe o lado da dobra.
 */
export function ik(tx: number, ty: number, l1: number, l2: number, bend: number): IkResult {
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(tx, ty) || 0.01));
  const a = Math.atan2(ty, tx);
  const k = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const a1 = a + bend * k;
  const jx = Math.cos(a1) * l1;
  const jy = Math.sin(a1) * l1;
  return {
    a1,
    jx,
    jy,
    a2: Math.atan2(Math.sin(a) * d - jy, Math.cos(a) * d - jx),
    hx: Math.cos(a) * d,
    hy: Math.sin(a) * d,
  };
}
