# RaliNoid

Jogo de rali urbano sobre o mapa real de Sarandi, Paraná (dados do OpenStreetMap), com ruas molhadas, os famosos buracos da cidade e um Renault Clio RT sedan prata ano 2003. A especial tem cerca de 6,2 km, 12 checkpoints e passa por avenidas como Ademar Bornia, Rio de Janeiro, João Marangoni e Riachuelo.

## Jogar no navegador

Abra `index.html` em um navegador moderno ou ative o GitHub Pages em **Settings > Pages > Deploy from a branch**, usando a branch `main` e a pasta raiz.

## Android

O projeto em `android/` empacota o jogo em um WebView, com o mesmo `index.html` incluído nos assets do aplicativo. O workflow `.github/workflows/apk.yml` gera um APK de depuração instalável como artefato do GitHub Actions.

## Controles

- Teclado: setas ou WASD para dirigir; `C` alterna a câmera; `R` reinicia.
- Celular: use os botões de toque na tela.

## Observação sobre o mapa

O traçado usa dados reais de ruas e prédios de Sarandi, mas continua sendo um jogo, não um mapa de navegação. Não use o jogo para dirigir no mundo real.
