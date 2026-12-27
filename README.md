# RaliNoid

Corrida de rali 3D na chuva pelas ruas do Jardim Universal, em Sarandi, Paraná. Um sedã prata 2003 preparado, com motor turbo e tração nas quatro, contra até sete rivais. Roda no navegador e no Android, sem internet e sem bibliotecas: WebGL2 e JavaScript puro.

![Corrida](docs/corrida.jpg)
![Pelotão](docs/pelotao.jpg)
![Câmera de direção](docs/direcao.jpg)
![Barro](docs/barro.jpg)
![Noite](docs/noite.jpg)

## Jogar

- **Navegador:** abra `index.html`, ou ative o GitHub Pages (Settings › Pages › Deploy from a branch › `main` / root).
- **Android:** instale o `RaliNoid.apk` (Android 7 ou mais novo, com WebView atualizado). O fluxo *APK* em Actions também gera um a cada envio.

O APK do repositório e o gerado pelo Actions têm assinaturas diferentes. Para trocar um pelo outro, desinstale antes.

| Ação | Teclado | Celular |
|---|---|---|
| Virar | ← → ou A D | arraste o polegar à esquerda |
| Acelerar / frear e ré | ↑ ↓ ou W S | pedais à direita |
| Freio de mão | Espaço | Freio de mão |
| Trocar câmera | C | Câmera |
| Voltar à pista (+5 s contra o relógio) | R | Resgatar |
| Pausa | P ou Esc | Pausa |
| Tela cheia / esconder números | F / H | — |

Controle Bluetooth/USB também funciona.

## O que tem

- Circuito fechado de 3,5 km no Jardim Universal, com 1, 2, 3 ou 5 voltas
- 3, 5 ou 7 rivais que fazem linha de corrida, ultrapassam e batem, em três níveis
- Contra o relógio com fantasma do seu melhor tempo
- Motor 1.6 turbo com anti-lag, câmbio sequencial de 6 marchas e tração nas quatro
- Carro de rali: aerofólio, faróis de milha, gaiola, copiloto, para-barros e pintura própria
- Chuva sempre: fim de tarde, dia ou noite
- 5 câmeras: direção, capô, perseguição, de cima e TV
- Gráficos de Leve a Máximo (PC), que baixam sozinhos se o aparelho não acompanhar

## Técnicas gráficas

Ruído procedural, mapas de normais e de rugosidade, oclusão de ambiente, céu HDR calculado no início, sombras suaves, reflexo planar na água, dispersão de luz na água levantada e nos guarda-chuvas, partículas em cada roda, luz volumétrica, desfoque de movimento por profundidade e correção de cor. As marcas de pneu empurram a água do asfalto e afundam no barro.

## O que é real e o que é inventado

O traçado e os nomes das ruas e as praças vêm do OpenStreetMap. As ruas do circuito foram alargadas para caber a corrida. Casas, comércios, árvores, buracos, lombadas, relevo e fachadas são gerados por código e não reproduzem os prédios verdadeiros. Pilotos e patrocinadores são inventados. O carro é inspirado em sedãs compactos de 2003, sem logotipo; o projeto não tem vínculo com fabricantes.

## Código

`js/mapa.js` dados das ruas · `js/gl.js` motor gráfico e shaders · `js/shaders.js` luz e materiais · `js/world.js` cidade · `js/casas.js` casas, lojas e árvores · `js/carro3d.js` carro em 3D · `js/car.js` física · `js/vida.js` torcida, cachorros e luz volumétrica · `js/rally.js` rivais, kit de rali, turbo, marcas de pneu e barro · `js/game.js` jogo · `tools/make_apk.py` gera o APK sem o Android SDK · `android/` projeto Gradle equivalente

Dados do mapa © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), licença ODbL.
