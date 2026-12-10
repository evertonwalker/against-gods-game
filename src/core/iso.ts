import { ISO_ORIGIN_X, ISO_ORIGIN_Y, ISO_SCALE } from "../config";

export interface Vec {
  x: number;
  y: number;
}

/** Projeta um ponto do mundo (chão da sala) para a tela. */
export const iso = (x: number, y: number): Vec => ({
  x: ISO_ORIGIN_X + (x - y) * ISO_SCALE,
  y: ISO_ORIGIN_Y + ((x + y) * ISO_SCALE) / 2,
});

/** Converte uma direção na tela para a direção unitária equivalente no mundo. */
export const screenDirToWorld = (sx: number, sy: number): Vec => {
  const x = sx / 2 + sy;
  const y = sy - sx / 2;
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
};
