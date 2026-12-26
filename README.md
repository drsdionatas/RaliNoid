# RaliNoid

Rali 3D na chuva pelas ruas de Sarandi, Paraná, com um sedã 1.0 RT 2003 prata. Roda no navegador e no Android, sem internet e sem bibliotecas: WebGL2 e JavaScript puro.

![A cidade](docs/cidade.jpg)
![O carro](docs/carro.jpg)
![Câmera de direção](docs/direcao.jpg)
![Fim de tarde](docs/tarde.jpg)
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
| Voltar à pista (+5 s) | R | Resgatar |
| Pausa | P ou Esc | Pausa |
| Tela cheia / esconder números | F / H | — |

Controle Bluetooth/USB também funciona.

## O que tem

- Centro, Jardim Independência, Jardim das Flores, Jardim Novo Castelo e Jardim Universal, com as ruas de nomes de astros
- Buracos com água nas ruas, que dão tranco e desviam o carro
- 6 etapas cronometradas (2,2 a 4,4 km), passeio livre e fantasma do seu melhor tempo
- Cidade viva: carros, ônibus, vans, picapes e motos que param no semáforo, pedestres de guarda-chuva, cachorros, pássaros e torcida nas etapas
- Gráficos de Leve a Ultra e um modo Máximo para PC (supersampling, luz volumétrica e oclusão ambiente)
- 5 câmeras: direção, capô, perseguição, de cima e TV
- Chuva de dia, fim de tarde e noite, com poças que refletem a rua e fazem o carro aquaplanar

## O que é real e o que é inventado

O traçado e os nomes das ruas, a BR-376, a linha férrea e as praças vêm do OpenStreetMap. Casas, comércios, árvores, buracos, lombadas, relevo e fachadas são gerados por código e não reproduzem os prédios verdadeiros. As posições da Igreja Matriz, da Prefeitura e da Rodoviária são aproximadas. O carro é inspirado em sedãs compactos de 2003, sem logotipo; o projeto não tem vínculo com fabricantes.

## Código

`js/mapa.js` dados das ruas · `js/gl.js` motor gráfico e shaders · `js/shaders.js` luz e materiais · `js/world.js` cidade · `js/casas.js` casas, lojas e árvores · `js/carro3d.js` carro em 3D · `js/car.js` física · `js/vida.js` trânsito, gente e luz volumétrica · `js/game.js` jogo · `tools/make_apk.py` gera o APK sem o Android SDK · `android/` projeto Gradle equivalente

Dados do mapa © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright), licença ODbL.
