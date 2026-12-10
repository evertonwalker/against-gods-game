import { RoomScene } from "./RoomScene";

/**
 * Cena de teste de movimento: a mesma sala (pilares e vasos como obstáculos), sem inimigos
 * e sem fim. Abre com `index.html?teste`, junto com o painel de ajuste dos valores.
 */
export class MoveTestScene extends RoomScene {
  constructor() {
    super("move-test", true);
  }
}
