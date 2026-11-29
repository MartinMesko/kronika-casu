# Kronika času

Interaktívna učebnica dejepisu (pravek a starovek) v podobe 3D knihy: 13 kapitol, živé obrazy, kartičky, kvízy, veľká skúška a štyri hry o gréckych bohoch (Hry z Olympu).

Čítanie: https://martinmesko.github.io/kronika-casu/

Na iPhone: Safari → Zdieľať → „Pridať na plochu“ – kniha sa potom otvára na celú obrazovku ako aplikácia.

## Pýtia – sprievodkyňa knihou

Záložka „✦ Pýtia“ otvorí rozhovor. Tému (napr. „bitka Peržania“) nájde v texte knihy a nalistuje ju – to funguje všade, aj bez internetu.

Na otázky odpovedá Claude Sonnet 5.5 (úsilie high) tam, kde je k dispozícii:

- **Z tohto počítača, aj s hľadaním na webe:** `node pytia-server.js` a otvoriť http://localhost:8766. Odpovedá cez Claude Code na predplatnom, ktorým je prihlásený (`claude auth login`). Claude tu smie iba hľadať na webe a čítať stránky z domén vymenovaných v `pytia-server.js`. S `--wifi` knihu otvorí aj telefón v tej istej Wi-Fi.
- **Ako artifact na claude.ai:** odpovedá Claude na účte toho, kto knihu číta; na web sa nepripája.
- **Na GitHub Pages** umelá inteligencia nie je (verejná stránka nemá ako použiť predplatné) – ostáva vyhľadávanie v knihe.

## Úpravy

- `content/*.js` – kapitoly (formát v `SCHEMA.md`)
- `kniha.html` – vzhľad a kostra stránky, `engine.js` – motor knihy
- `bohovia.js` – údaje o 14 bohoch, `games.js` – galéria bohov a hry (pexeso, Kto som?, Blesky z Olympu, Rodina bohov)
- `node check.js` – kontrola kapitol, `node build.js` – zostaví `index.html`, `media.js` a `manifest.webmanifest`
