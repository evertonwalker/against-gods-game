import Phaser from "phaser";
import { VIEW_H, VIEW_W } from "../config";
import { SVG_ART } from "./index";

/** Brilho, vinheta, risco de dash e ponto de partícula: texturas feitas em canvas. */
export function createProceduralTextures(scene: Phaser.Scene): void {
  const textures = scene.textures;
  if (textures.exists("glow")) return;

  const glow = textures.createCanvas("glow", 128, 128)!;
  const gx = glow.getContext();
  const glowGradient = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glowGradient.addColorStop(0, "rgba(255,255,255,1)");
  glowGradient.addColorStop(0.5, "rgba(255,255,255,.35)");
  glowGradient.addColorStop(1, "rgba(255,255,255,0)");
  gx.fillStyle = glowGradient;
  gx.fillRect(0, 0, 128, 128);
  glow.refresh();

  const vignette = textures.createCanvas("vig", VIEW_W, VIEW_H)!;
  const vx = vignette.getContext();
  const vignetteGradient = vx.createRadialGradient(VIEW_W / 2, VIEW_H / 2 + 20, 180, VIEW_W / 2, VIEW_H / 2, 620);
  vignetteGradient.addColorStop(0, "rgba(2,10,14,0)");
  vignetteGradient.addColorStop(1, "rgba(2,10,14,.88)");
  vx.fillStyle = vignetteGradient;
  vx.fillRect(0, 0, VIEW_W, VIEW_H);
  vignette.refresh();

  const g = scene.make.graphics({}, false);
  g.fillStyle(0xffffff, 1);
  g.fillRoundedRect(0, 0, 40, 3, 1.5);
  g.generateTexture("streak", 40, 3);
  g.clear();
  g.fillCircle(4, 4, 4);
  g.generateTexture("dot", 8, 8);
  g.destroy();
}

/** Registra as texturas SVG que ainda faltam e chama `onReady` quando todas existirem. */
export function loadSvgTextures(scene: Phaser.Scene, onReady: () => void): void {
  const textures = scene.textures;
  const missing = (Object.keys(SVG_ART) as (keyof typeof SVG_ART)[]).filter((key) => !textures.exists(key));
  let pending = missing.length;
  if (!pending) {
    onReady();
    return;
  }
  for (const key of missing) {
    textures.once("addtexture-" + key, () => {
      if (--pending === 0) onReady();
    });
    textures.addBase64(key, "data:image/svg+xml;base64," + btoa(SVG_ART[key]));
  }
}
