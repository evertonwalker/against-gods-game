import { svg } from "./defs";

// Partes do herói: cada uma vira uma textura e é articulada pelo HeroRig.
export const HERO_ART={
h_torso:svg(120,160,
 ''
+'<g transform="translate(63 0) scale(.92 1) translate(-63 0)">'
+'<path d="M56 38 L68 38 L70 54 L54 54 Z" fill="#a06c48"/>'
+'<path d="M42 52 Q62 44 84 52 L86 80 L80 106 L46 106 L40 80 Z" fill="url(#a)"/>'
+'<path d="M48 70 Q62 78 80 68 M62 56 V102 M52 86 Q62 90 76 84" fill="none" stroke-width="1.4" opacity=".7"/>'
+'<path d="M52 51 Q62 60 74 51" fill="none" stroke="#c9963a" stroke-width="3.5"/><path d="M46 96 q4 -5 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#c9963a" stroke-width="2"/>'
+[46,53,60,67,74].map((x,i)=>'<path d="M'+x+' 108 h6.6 v'+(i%2?22:19)+' h-6.6 Z" fill="'+(i%2?"#4a3122":"#62412b")+'"/><circle cx="'+(x+3.3)+'" cy="'+(i%2?126:123)+'" r="1.3" fill="#e8c060" stroke="none"/>').join("")
+'<path d="M45 101 H81 L80 110 H46 Z" fill="#3b2619"/><rect x="58" y="100" width="9" height="11" fill="url(#b)"/>'
+'<path d="M72 46 Q90 42 96 58 L88 66 Q82 54 72 54 Z" fill="url(#b)"/><path d="M76 55 Q88 56 92 68 L85 75 Q82 63 76 63 Z" fill="#a87a2a"/><path d="M76 49 Q86 47 92 56" fill="none" stroke="#fbe9b4" stroke-width="1.5"/>'
+'</g><g transform="translate(64 46) scale(.76) translate(-64 -46)">'
+'<path d="M52 24 Q52 8 65 8 Q78 8 79 24 Q80 30 78 33 L81 37 L78 39 Q76 45 68 45 Q56 45 53 34 Z" fill="url(#s)"/>'
+'<path d="M67 24 q5 -3 9 0" fill="none" stroke-width="2.2"/><circle cx="72.5" cy="28" r="1.6" fill="#0b0808" stroke="none"/><path d="M70 39 q3 1.5 6 -1" fill="none" stroke-width="1.3"/>'
+'<path d="M50 30 Q43 6 64 3 Q84 1 83 21 L77 15 L75 22 L69 13 L65 22 L59 17 L57 31 L52 35 Z" fill="#17161b"/><path d="M55 11 Q64 5 75 8" fill="none" stroke="#56627a" stroke-width="2"/></g>'),
// Coxa: articulação do quadril em (20, 9), joelho em (20.5, 65). As pontas arredondadas
// se sobrepõem às peças vizinhas, então a junta não abre vão quando dobra.
h_thigh:svg(40,74,
 '<path d="M10.5 9 Q10.5 1.6 20 1.6 Q29.5 1.6 29.5 9 Q31.5 34 27 62 Q26.5 71 20.5 71 Q14.5 71 14 62 Q9.5 34 10.5 9 Z" fill="#23262d"/>'
+'<path d="M21 3 Q28.5 3 28.5 9.5 Q30.3 34 26 62 Q25.5 68.5 21.5 69.5 Q23.5 36 21 3 Z" fill="#14161b" stroke="none"/>'),
// Canela: joelho em (20.5, 8), tornozelo em (20.5, 65). A greva acompanha a curva da panturrilha.
h_shin:svg(40,72,
 '<path d="M13.5 10 Q10.5 30 15.5 63 Q20.5 67.5 25.5 63 Q29 32 27.5 10 Z" fill="url(#b)"/>'
+'<path d="M17 15 Q15.5 36 18.6 60" fill="none" stroke="#fbe9b4" stroke-width="1.5"/>'
+'<path d="M23.5 13 Q25.5 36 23.2 61" fill="none" stroke="#6e4a14" stroke-width="1.2" opacity=".7"/>'
+'<ellipse cx="20.5" cy="8.5" rx="7.8" ry="5.4" fill="#a87a2a"/>'),
// Pé: tornozelo em (9, 6), sola em y = 13, ponta para a direita.
h_foot:svg(36,18,
 '<path d="M3 4 Q9 0.5 15 4 L16.5 7.5 L27.5 9.5 Q32.5 11 32 14.5 L4 14.5 Q1.5 9 3 4 Z" fill="#3b2619"/>'
+'<path d="M4.5 14.3 H31.5" stroke="#1a0f0a" stroke-width="2.4"/><path d="M5 5.5 Q9 3.5 13 5.5" fill="none" stroke="#62412b" stroke-width="1.4"/>'),
// Braço: ombro em (8, 12), cotovelo em (38, 12).
h_uarm:svg(48,24,
 '<path d="M4 6 Q9 1.2 20 3.6 Q30 4 39 6.5 Q45.5 12 39 17.5 Q30 19.6 20 20.6 Q9 23 4 18 Q1 12 4 6 Z" fill="url(#sv)"/>'
+'<path d="M12 6 Q22 4.6 32 7.5" fill="none" stroke="#f7dcc0" stroke-width="1.3" opacity=".6"/>'),
// Antebraço: cotovelo em (6, 12), mão na ponta.
h_farm:svg(52,24,
 '<path d="M5 6 Q14 3.4 24 5.5 L38 7.5 L38 16.5 L24 18.5 Q14 20.6 5 18 Q0 12 5 6 Z" fill="url(#sv)"/>'
+'<path d="M11 4.8 Q20 3.8 31 6.4 L31 17.6 Q20 20.2 11 19.2 Z" fill="url(#b)"/><path d="M16 5.2 V18.9 M24 5.2 V19.2" stroke-width="1.2" opacity=".6"/>'
+'<rect x="33" y="3.5" width="13" height="17" rx="5" fill="#dba77e"/><path d="M37 5 V19 M41 5 V19" stroke-width="1" opacity=".5"/>'),
h_sword:svg(140,50,
 '<rect x="6" y="8" width="6" height="34" rx="2" fill="url(#b)"/>'
+'<path d="M12 18 L111 20 L130 25 L111 30 L12 32 Z" fill="url(#bl)"/><path d="M17 25 H109" stroke="#6e4a14" stroke-width="1.4"/><path d="M13 19 L111 21 L127 25" fill="none" stroke="#a6f5f3" stroke-width="1.6"/>'),
h_cape:svg(70,110,
 '<path d="M10 4 L60 4 Q70 60 58 106 L44 96 L32 108 L20 96 L8 106 Q0 60 10 4 Z" fill="url(#c)"/><path d="M22 10 Q18 60 22 96 M36 10 Q36 60 34 104 M50 10 Q54 60 48 98" fill="none" stroke-width="1.3" opacity=".45"/>'),
};
