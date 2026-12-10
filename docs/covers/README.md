# Couvertures d’articles

Chaque fichier HTML de ce dossier est la source d’une couverture `public/articles/<slug>/cover.webp` (1600×900). `cartes.css` porte le gabarit commun « cartes » ; `arborescence-site-web.html` garde ses styles propres.

Pour régénérer une couverture, ouvrir le HTML dans Chromium à 1600×900 (les polices viennent de `node_modules`, donc après `bun install`), capturer la page, puis convertir en WebP qualité 80 :

```sh
chromium --headless --hide-scrollbars --allow-file-access-from-files \
  --window-size=1600,900 --screenshot=cover.png docs/covers/<slug>.html
ffmpeg -i cover.png -c:v libwebp -quality 80 public/articles/<slug>/cover.webp
```

`bun run check:editorial` échoue si une couverture manque ou pèse moins de 5 Ko (image vide).
