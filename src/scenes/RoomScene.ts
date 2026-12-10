import Phaser from "phaser";
import { createProceduralTextures, loadSvgTextures } from "../art/loadTextures";
import { WaterMagic } from "../combat/WaterMagic";
import { ISO_ORIGIN_X, ISO_ORIGIN_Y, ISO_SCALE, ROOM_SIZE, VIEW_H, VIEW_W } from "../config";
import { Hounds } from "../entities/Hounds";
import { Pickups } from "../entities/Pickups";
import { Vases } from "../entities/Vases";
import { Effects } from "../fx/Effects";
import { Hero } from "../hero/Hero";
import { Controls } from "../input/Controls";
import { Hud } from "../ui/Hud";
import { setStatus } from "../ui/statusLine";
import { Room } from "../world/Room";

/** Raio em que o dash quebra vasos ao passar. */
const DASH_BREAK_RADIUS = 24;

/**
 * Uma sala de combate. A cena só monta as peças e define a ordem do quadro;
 * as regras de cada coisa ficam no módulo dela.
 */
export class RoomScene extends Phaser.Scene {
  private ready = false;
  private over = false;

  private room!: Room;
  private effects!: Effects;
  private pickups!: Pickups;
  private vases!: Vases;
  private hero!: Hero;
  private magic!: WaterMagic;
  private hounds!: Hounds;
  private hud!: Hud;
  private controls!: Controls;

  /**
   * @param sandbox Sala sem inimigos e sem fim, para testar movimento e golpes.
   */
  constructor(key = "room", private readonly sandbox = false) {
    super(key);
  }

  create(): void {
    this.ready = false;
    createProceduralTextures(this);
    this.room = new Room(this);
    // As texturas SVG carregam de forma assíncrona na primeira vez.
    loadSvgTextures(this, () => this.start());
  }

  private start(): void {
    this.over = false;
    this.effects = new Effects(this);
    this.pickups = new Pickups(this, this.effects);
    this.vases = new Vases(this, this.effects, this.pickups);
    this.addAtmosphere();

    this.hero = new Hero(this, this.effects);
    const heroAt = this.hero.screen;
    this.cameras.main
      .setBounds(0, 0, ISO_ORIGIN_X * 2, ISO_ORIGIN_Y + ROOM_SIZE * ISO_SCALE + 110)
      .startFollow(this.hero.rig.shadow, true, 0.12, 0.12)
      .centerOn(heroAt.x, heroAt.y)
      .setRoundPixels(true);

    this.magic = new WaterMagic(this, this.effects);
    this.hounds = new Hounds(this, this.effects, this.room, this.sandbox ? [] : undefined);
    this.hud = new Hud(this);
    this.controls = new Controls(this);

    this.ready = true;
    setStatus(
      this.sandbox
        ? "Cena de teste: sem inimigos. Ande, vire, pare e golpeie enquanto ajusta os valores no painel abaixo."
        : "Explore a sala e derrote os sete cães de sombra: as espadas ao lado da vida de cada um mostram a força dele. Um círculo vermelho aparece no chão antes do bote: use o dash para escapar.",
    );
  }

  /** Vinheta escura nas bordas e poeira luminosa no ar. */
  private addAtmosphere(): void {
    this.add.image(VIEW_W / 2, VIEW_H / 2, "vig").setDepth(8000).setScrollFactor(0);
    this.add
      .particles(0, 0, "dot", {
        x: { min: 60, max: VIEW_W - 60 },
        y: { min: 140, max: VIEW_H - 20 },
        lifespan: 5000,
        speedY: { min: -10, max: -3 },
        speedX: { min: -4, max: 4 },
        scale: { start: 0.5, end: 0 },
        alpha: { start: 0.5, end: 0 },
        frequency: 240,
        tint: 0x9fe8f0,
        blendMode: "ADD",
      })
      .setDepth(7000)
      .setScrollFactor(0);
  }

  update(now: number, deltaMs: number): void {
    if (!this.ready) return;
    const dt = Math.min(deltaMs, 50) / 1000;

    if (this.over) {
      if (this.controls.pollRestart()) {
        this.ready = false;
        this.scene.restart();
      }
      return;
    }

    const { hero, vases, hounds, magic } = this;
    const input = this.controls.poll();

    hero.move(dt, input, this.room);
    this.pickups.update(dt, hero);
    if (hero.dashing) vases.breakWithin(hero.pos, DASH_BREAK_RADIUS);
    hero.animateBody(now, dt);

    // Quem estava vivo no início do quadro: é a lista que os golpes e a IA usam.
    const living = hounds.living();
    hero.attack(now, dt, input, { living, hounds, vases });
    magic.update(now, dt, input.magic, hero, vases);
    hounds.update(now, dt, living, hero, magic);
    hero.endFrame(now, dt);

    this.hud.draw(now, hero, this.pickups, magic, this.controls);

    if (hero.hp <= 0) {
      this.over = true;
      hero.die();
      this.hud.showMessage("Você caiu", "De volta ao acampamento. Aperte R ou toque em Atacar.");
    } else if (!living.length && !this.sandbox) {
      this.over = true;
      this.room.openDoor();
      this.hud.showMessage("Sala limpa!", "A porta abriu. Aperte R ou toque em Atacar para repetir.");
    }
  }
}
