import { DEFS, svg } from "./defs";

// Objetos de cena e efeitos.
export const PROPS_ART={
wave:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="150" viewBox="0 0 120 150">'+DEFS
+'<path d="M2 34 Q64 54 66 75 Q64 98 2 116 Q38 94 38 75 Q38 56 2 34 Z" fill="#2a9fd0" opacity=".4"/>'
+'<path d="M30 6 Q116 42 116 75 Q116 108 30 144 Q74 108 74 75 Q74 42 30 6 Z" fill="url(#w)"/>'
+'<path d="M52 36 Q88 56 90 75 Q88 94 52 114" fill="none" stroke="#c9f4fb" stroke-width="2.5" opacity=".75" stroke-linecap="round"/>'
+'<path d="M36 10 Q113 44 113 75 Q113 106 36 140" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
+'<path d="M70 30 q10 2 14 10 M96 58 q8 6 8 17 M84 112 q8 -4 12 -12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'
+'<circle cx="112" cy="50" r="3" fill="#fff"/><circle cx="118" cy="88" r="2.4" fill="#fff"/><circle cx="104" cy="118" r="3" fill="#fff"/></svg>',
vase:svg(40,60,
 '<path d="M14 4 H26 L24 12 Q36 22 34 38 Q32 52 24 56 H16 Q8 52 6 38 Q4 22 16 12 Z" fill="url(#t)"/><path d="M7 30 H33 M6.5 36 H33.5" stroke="#1a0f0a" stroke-width="2.5"/><path d="M14 12 Q6 14 9 24 M26 12 Q34 14 31 24" fill="none"/><path d="M12 20 Q10 34 14 48" fill="none" stroke="#e8a070" stroke-width="1.5" opacity=".7"/>')
};
