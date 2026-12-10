import { svg } from "./defs";

// Cão de sombra: corpo e as duas variações de perna.
export const HOUND_ART={
hound:svg(150,100,
 ''
+'<path d="M30 50 Q50 36 86 40 Q104 30 116 34 L132 26 L129 42 Q143 48 145 58 Q134 67 120 62 Q112 72 100 72 Q70 78 52 75 Q40 75 38 70 Q28 66 26 56 Q14 50 8 34 Q24 42 30 50 Z" fill="url(#h)"/>'
+'<path d="M66 40 L72 24 L80 39 M82 39 L90 22 L97 35 M100 34 L110 20 L112 34" fill="#221430"/>'
+'<path d="M44 52 Q70 44 96 48" fill="none" stroke="#6a4f86" stroke-width="2" opacity=".8"/>'
+'<circle cx="127" cy="46" r="8" fill="#ff5a3a" opacity=".35" stroke="none"/><circle cx="127" cy="46" r="3.6" fill="#ffb199" stroke="#ff3a1a" stroke-width="1.5"/>'
+'<path d="M128 60 l3 5 l3 -5 l3 5" fill="none" stroke="#e9e1d0" stroke-width="1.6"/>'),
h_hleg:svg(16,32,'<path d="M3 1 L13 1 L11.5 30 L3.5 30 Z" fill="url(#h)"/>'),
h_hlegb:svg(16,32,'<path d="M3 1 L13 1 L11.5 30 L3.5 30 Z" fill="#0a0510"/>'),
};
