/** Linha de texto abaixo do jogo, na página (fora do canvas). */
export function setStatus(text: string): void {
  const el = document.getElementById("gstat");
  if (el) el.textContent = text;
}
