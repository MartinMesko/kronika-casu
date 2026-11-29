# Kronika času

Interaktívna učebnica dejepisu (pravek a starovek) v podobe 3D knihy: 13 kapitol, živé obrazy, kartičky, kvízy, veľká skúška a štyri hry o gréckych bohoch (Hry z Olympu).

Čítanie: https://martinmesko.github.io/kronika-casu/

Na iPhone: Safari → Zdieľať → „Pridať na plochu“ – kniha sa potom otvára na celú obrazovku ako aplikácia.

## Úpravy

- `content/*.js` – kapitoly (formát v `SCHEMA.md`)
- `kniha.html` – vzhľad a kostra stránky, `engine.js` – motor knihy
- `bohovia.js` – údaje o 14 bohoch, `games.js` – galéria bohov a hry (pexeso, Kto som?, Blesky z Olympu, Rodina bohov)
- `node check.js` – kontrola kapitol, `node build.js` – zostaví `index.html`, `media.js` a `manifest.webmanifest`
