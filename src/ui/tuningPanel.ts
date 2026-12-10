import { COMBO } from "../combat/attacks";
import { MOVE } from "../config";

interface Knob<T> {
  target: T;
  key: keyof T;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

const move = (key: keyof typeof MOVE, label: string, min: number, max: number, step: number, unit?: string): Knob<typeof MOVE> => ({
  target: MOVE, key, label, min, max, step, unit,
});
const combo = (key: keyof typeof COMBO, label: string, min: number, max: number, step: number, unit?: string): Knob<typeof COMBO> => ({
  target: COMBO, key, label, min, max, step, unit,
});

const GROUPS: [title: string, knobs: Knob<any>[]][] = [
  ["Deslocamento", [
    move("speed", "Velocidade", 60, 320, 5),
    move("accelTime", "Aceleração (tempo até 90%)", 0.01, 0.4, 0.01, "s"),
    move("decelTime", "Desaceleração (tempo até parar)", 0.02, 0.6, 0.005, "s"),
  ]],
  ["Corrida", [
    move("runCycleTime", "Duração do ciclo", 0.25, 1, 0.01, "s"),
    move("runFps", "Quadros por segundo", 4, 60, 1),
    move("bobAmplitude", "Amplitude do bob", 0, 6, 0.1, "px"),
    move("squash", "Intensidade do squash", 0, 0.15, 0.005),
    move("squashTime", "Volta do squash", 0.02, 0.2, 0.01, "s"),
  ]],
  ["Corpo e arma", [
    move("leanAngle", "Ângulo de inclinação", 0, 20, 0.5, "°"),
    move("leanInTime", "Entrada da inclinação", 0.02, 0.4, 0.01, "s"),
    move("leanOutTime", "Saída da inclinação", 0.02, 0.5, 0.01, "s"),
    move("weaponLerp", "Lerp da arma (1 = sem atraso)", 0.05, 1, 0.01),
  ]],
  ["Virada e parada", [
    move("turnTime", "Duração da virada", 0, 0.2, 0.005, "s"),
    move("turnSquash", "Squash da virada", 0, 0.15, 0.005),
    move("stopTime", "Duração da parada", 0.05, 0.6, 0.01, "s"),
    move("settleSquash", "Squash ao assentar", 0, 0.1, 0.005),
  ]],
  ["Parado", [
    move("breathPeriod", "Período da respiração", 0.5, 5, 0.1, "s"),
    move("breathAmount", "Amplitude da respiração", 0, 0.05, 0.001),
    move("faceFrontDelay", "Tempo até olhar para a frente", 0, 2, 0.05, "s"),
  ]],
  ["Combo", [
    combo("bufferWindow", "Janela da fila de golpes", 0, 1, 0.01, "s"),
    combo("resetTime", "Reset do combo", 0.1, 1.5, 0.05, "s"),
    combo("combatStanceTime", "Postura de combate", 0, 4, 0.1, "s"),
  ]],
];

/** Monta, abaixo do jogo, um painel de controles que altera os valores com o jogo rodando. */
export function mountTuningPanel(after: HTMLElement): void {
  const panel = document.createElement("section");
  panel.className = "tune";

  const defaults = new Map<Knob<any>, number>();
  const refreshers: (() => void)[] = [];

  for (const [title, knobs] of GROUPS) {
    const group = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = title;
    group.append(legend);

    for (const knob of knobs) {
      defaults.set(knob, knob.target[knob.key]);
      const row = document.createElement("label");
      const name = document.createElement("span");
      name.textContent = knob.label;
      const slider = document.createElement("input");
      slider.type = "range";
      slider.min = String(knob.min);
      slider.max = String(knob.max);
      slider.step = String(knob.step);
      const value = document.createElement("output");

      const refresh = () => {
        slider.value = String(knob.target[knob.key]);
        value.textContent = Number(knob.target[knob.key]).toFixed(knob.step < 0.01 ? 3 : knob.step < 1 ? 2 : 0) + (knob.unit ? " " + knob.unit : "");
      };
      slider.addEventListener("input", () => {
        knob.target[knob.key] = Number(slider.value);
        refresh();
      });
      // Solta o foco depois de arrastar, para as setas do teclado voltarem a mover o herói.
      slider.addEventListener("change", () => slider.blur());
      refresh();
      refreshers.push(refresh);

      row.append(name, slider, value);
      group.append(row);
    }
    panel.append(group);
  }

  const actions = document.createElement("div");
  actions.className = "tune-actions";
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "pill";
  reset.textContent = "Restaurar padrões";
  reset.addEventListener("click", () => {
    for (const [knob, value] of defaults) knob.target[knob.key] = value;
    refreshers.forEach((refresh) => refresh());
  });
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "pill";
  copy.textContent = "Copiar valores";
  copy.addEventListener("click", async () => {
    const text = JSON.stringify({ MOVE, COMBO }, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copiado!";
    } catch {
      copy.textContent = "Não deu para copiar";
    }
    setTimeout(() => (copy.textContent = "Copiar valores"), 1500);
  });
  actions.append(reset, copy);
  panel.append(actions);

  after.insertAdjacentElement("afterend", panel);
}
