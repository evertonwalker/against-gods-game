import Phaser from "phaser";
import { VIEW_H, VIEW_W } from "./config";
import { bindPadButtons } from "./input/virtualPad";
import { MoveTestScene } from "./scenes/MoveTestScene";
import { RoomScene } from "./scenes/RoomScene";
import { mountTuningPanel } from "./ui/tuningPanel";

declare global {
  interface Window {
    /** Acesso ao jogo pelo console do navegador, para depuração. */
    __sala?: Phaser.Game;
  }
}

/** `index.html?teste` abre a cena de teste de movimento, com o painel de ajuste. */
const testMode = new URLSearchParams(location.search).has("teste");

bindPadButtons();
if (testMode) {
  const status = document.getElementById("gstat");
  if (status) mountTuningPanel(status);
}

window.__sala = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: VIEW_W,
  height: VIEW_H,
  backgroundColor: "#040d10",
  banner: false,
  audio: { noAudio: true },
  input: { activePointers: 3 },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: testMode ? MoveTestScene : RoomScene,
});
