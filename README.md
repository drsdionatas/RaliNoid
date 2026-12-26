# RaliNoid

Jogo de rali urbano ambientado em Sarandi, Paraná, com ruas molhadas e um Renault Clio RT sedan prata ano 2003.

## Jogar no navegador

Abra `index.html` em um navegador moderno ou ative o GitHub Pages em **Settings > Pages > Deploy from a branch**, usando a branch `main` e a pasta raiz.

## Android

O projeto em `android/` empacota o jogo em um WebView, com o mesmo `index.html` incluído nos assets do aplicativo. O workflow `.github/workflows/apk.yml` gera um APK de depuração instalável como artefato do GitHub Actions.

## Controles

- Teclado: setas ou WASD para dirigir; `C` alterna a câmera; `R` reinicia.
- Celular: use os botões de toque na tela.

## Observação sobre o mapa

O cenário é uma representação jogável e estilizada de vias e referências de Sarandi, não um mapa de navegação. Não use o jogo para dirigir no mundo real.
