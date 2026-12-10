# Against Gods

Roguelike de ação para web e celular, inspirado na mitologia grega: salas com monstros, um chefe no fim, bênçãos de aliados a cada sala e um acampamento com melhorias permanentes entre as tentativas.

Este repositório guarda o protótipo jogável e o documento de design.

## Como rodar

O jogo é feito com Phaser 3 e TypeScript, empacotado com Vite. É preciso ter o Node.js instalado.

```bash
npm install
npm run dev
```

O Vite mostra o endereço local para abrir no navegador e recarrega a página a cada alteração. As fontes vêm do Google Fonts; sem internet o jogo funciona com as fontes do sistema.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run typecheck` | Só a checagem de tipos |
| `npm run build` | Checa os tipos e gera a versão final em `dist/` |
| `npm run preview` | Serve a pasta `dist/` para conferir o build |

## O que tem aqui

| Caminho | Conteúdo |
|---|---|
| `index.html` | Página da sala de teste jogável |
| `src/main.ts` | Ponto de entrada: cria o jogo do Phaser |
| `src/config.ts` | Medidas da tela e da sala e regras de balanceamento do herói, da magia e dos itens |
| `src/scenes/` | `RoomScene`: monta a sala e define a ordem de cada quadro |
| `src/hero/` | Herói: estado e movimento (`Hero`), boneco articulado (`HeroRig`) e combo da espada (`Sword`) |
| `src/entities/` | Cães de sombra (`Hounds`, `HoundRig`), vasos (`Vases`) e itens do chão (`Pickups`) |
| `src/combat/` | Tabela dos golpes (`attacks`), mira assistida (`aim`) e a magia da poça (`WaterMagic`) |
| `src/world/` | `Room`: cenário, paredes, pilares e porta |
| `src/input/` | Teclado, mouse, analógico virtual e os botões de toque da página |
| `src/ui/` | HUD dentro do jogo e a linha de status da página |
| `src/fx/` | Efeitos visuais descartáveis: gotas, textos flutuantes, respingos |
| `src/art/` | Texturas desenhadas em SVG e em canvas |
| `src/core/` | Matemática de base: projeção isométrica e cinemática inversa |
| `src/style.css` | Estilo da página |
| `docs/design.html` | Documento de design: batalhas de referência, aliados, roteiro do jogo, acampamento, escopo dos personagens e arte aprovada do herói |

Para mexer no balanceamento, os números ficam em `src/config.ts` (herói, magia, itens), `src/combat/attacks.ts` (golpes) e no topo de `src/entities/Hounds.ts` (níveis e comportamento dos cães).

## Controles

- **Teclado:** WASD ou setas para andar, J ou clique para o golpe fraco, K para o golpe forte, L para a magia, Espaço para o dash, R para recomeçar.
- **Celular:** arrastar o dedo sobre a sala para andar, e os quatro botões abaixo dela.

## Regras atuais do protótipo

- Herói: 100 de vida, 50 de mana, 2 cargas de dash.
- **Golpe fraco (J):** combo de três, com corte, corte de volta e estocada. Tira 10, 10 e 20.
- **Golpe forte (K):** combo de três, lento: dois cortes pesados e um giro de corpo inteiro que acerta em volta. Tira 20, 20 e 40. O herói anda devagar enquanto golpeia.
- **Magia (L):** gasta 25 de mana e alaga um círculo ao redor do herói por 4 s. Inimigos dentro da poça ficam presos e perdem 3 de vida a cada 0,5 s.
- O combo zera se passar um tempo sem atacar (0,7 s no fraco, 1,3 s no forte) ou ao trocar de tipo de golpe.
- Cada inimigo derrotado devolve 25 de mana.
- Cães de sombra em três níveis: fraco (30 de vida, 5 de dano), médio (50, 10) e forte (100, 25). Só o bote causa dano.
- Vasos quebráveis: 55% vazios, 28% dracmas, 10% vida (+15), 7% bronze celestial.

## O que é provisório

- Herói, inimigos e cenário são desenhados em código. A arte final será pintada, no estilo aprovado em `docs/design.html`.
- Dracmas e bronze zeram ao recomeçar a sala. A persistência entra junto com o acampamento.
- O jogo ainda roda só no navegador. O plano é empacotar para Android e iOS com Capacitor.
- Os nomes dos personagens ainda serão definidos. Nomes da mitologia são livres; os de personagens de livros não entram no jogo.
