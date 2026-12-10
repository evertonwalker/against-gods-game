import { HERO_ART } from "./hero";
import { HOUND_ART } from "./hound";
import { PROPS_ART } from "./props";

/** Todas as texturas desenhadas em SVG, indexadas pela chave usada no Phaser. */
export const SVG_ART = { ...HERO_ART, ...HOUND_ART, ...PROPS_ART };

/** Texturas geradas em canvas por `createProceduralTextures`. */
export type ProceduralKey = "glow" | "vig" | "streak" | "dot";

export type TextureKey = keyof typeof SVG_ART | ProceduralKey;
