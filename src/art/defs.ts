// Gradientes e contorno compartilhados por todas as texturas desenhadas em SVG.
export const DEFS='<defs>'
+'<linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#46627d"/><stop offset=".45" stop-color="#1c2938"/><stop offset="1" stop-color="#0a0f17"/></linearGradient>'
+'<linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#f2caa4"/><stop offset="1" stop-color="#a06c48"/></linearGradient>'
+'<linearGradient id="sv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2caa4"/><stop offset="1" stop-color="#a06c48"/></linearGradient>'
+'<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc96"/><stop offset=".5" stop-color="#c9963a"/><stop offset="1" stop-color="#6e4a14"/></linearGradient>'
+'<linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9b4"/><stop offset=".5" stop-color="#d4a548"/><stop offset=".52" stop-color="#a87a2a"/><stop offset="1" stop-color="#6e4a14"/></linearGradient>'
+'<linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#34a3ad"/><stop offset=".5" stop-color="#1f6f78"/><stop offset="1" stop-color="#0c3a41"/></linearGradient>'
+'<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3360"/><stop offset=".5" stop-color="#221430"/><stop offset="1" stop-color="#0a0510"/></linearGradient>'
+'<linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#0d4a86" stop-opacity=".2"/><stop offset=".55" stop-color="#1f8fd0"/><stop offset=".85" stop-color="#5fd4ec"/><stop offset="1" stop-color="#f2fdff"/></linearGradient>'
+'<linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#b5673a"/><stop offset="1" stop-color="#5a2c14"/></linearGradient>'
+'</defs>';
// Largura padrão do contorno: vale para a silhueta; os detalhes internos definem a própria, mais fina.
const O='stroke="#0b0808" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"';

/** Monta um SVG com os gradientes padrão e o contorno escuro do estilo do jogo. */
export const svg=(w:number,h:number,body:string):string=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+DEFS+'<g '+O+'>'+body+'</g></svg>';
