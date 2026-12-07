# Kronika času

Interaktívna učebnica dejepisu (pravek a starovek) v podobe 3D knihy: 14 kapitol, živé obrazy, kartičky, kvízy, veľká skúška podľa okruhov dejepisnej olympiády a osem hier: štyri na otázky z olympiády (Skok cez rieku času, Výstup na Olymp, Čo bolo skôr?, Lovec pojmov) a štyri o gréckych bohoch (Hry z Olympu).

Čítanie: https://martinmesko.github.io/kronika-casu/

Na iPhone: Safari → Zdieľať → „Pridať na plochu“ – kniha sa potom otvára na celú obrazovku ako aplikácia.

## Pýtia – sprievodkyňa knihou

Záložka „✦ Pýtia“ otvorí rozhovor. Tému (napr. „bitka Peržania“) nájde v texte knihy a nalistuje ju – to funguje všade, aj bez internetu.

Na otázky odpovedá Claude Sonnet 5.5 (úsilie high) tam, kde je k dispozícii:

- **Z tohto počítača, aj s hľadaním na webe:** `node pytia-server.js` a otvoriť http://localhost:8766. Odpovedá cez Claude Code na predplatnom, ktorým je prihlásený (`claude auth login`). Claude tu smie iba hľadať na webe a čítať stránky z domén vymenovaných v `pytia-server.js`. S `--wifi` knihu otvorí aj telefón v tej istej Wi-Fi.
- **Ako artifact na claude.ai:** odpovedá Claude na účte toho, kto knihu číta; na web sa nepripája.
- **Na GitHub Pages cez službu v cloude** (`cloud/`, Cloudflare Worker) – pripravené, ale nenasadené a nepoužíva sa: verejná stránka nemá ako použiť predplatné, preto odpovedá cez Claude API, ktoré sa platí podľa spotreby. Kľúč drží služba, nie stránka. Adresa služby je v `pytia-config.js`; kým je prázdna, ostáva na verejnej stránke len vyhľadávanie v knihe.

### Služba v cloude

```bash
cd cloud
npm install
npx wrangler login                          # raz, prihlásenie do Cloudflare
npx wrangler secret put ANTHROPIC_API_KEY   # kľúč z Claude Console (vkladá sa do terminálu, nie do súboru)
npx wrangler secret put PYTIA_KOD           # rodinný kód; bez neho služba neodpovie
npx wrangler deploy
```

Ochrana pred cudzím používaním: rodinný kód, odpovede len pre stránku `martinmesko.github.io`, obmedzená dĺžka otázok a odpovedí, najviac 3 hľadania na webe na otázku. Skutočný strop výdavkov nastavte v Claude Console (mesačný limit). Pokyny pre Claude generuje `node build.js` do `cloud/prompt.js`; po zmene kapitol treba službu nasadiť znova.

## Úpravy

- `content/*.js` – kapitoly (formát v `SCHEMA.md`)
- `ucivo/*.js` – záložka Olympiáda: lekcie učiva len z učebnice (s. 4–38) podľa okruhov olympiády, bez rozšírení a hier (formát v `UCIVO.md`)
- `kniha.html` – vzhľad a kostra stránky, `engine.js` – motor knihy
- `bohovia.js` – údaje o 14 bohoch, `games.js` – galéria bohov a hry: o bohoch (pexeso, Kto som?, Blesky z Olympu, Rodina bohov) a na olympiádu (Skok cez rieku času – tri rieky: udalosti z blokov `dates` s krátkym názvom `short`, dvojice z blokov `match` a otázky kvízov s krátkymi odpoveďami; Výstup na Olymp z otázok kvízov, Čo bolo skôr? z blokov `dates`, Lovec pojmov z blokov `terms` a `people` bez všeobecných slov; okruhy berú z `olympiada.js`)
- `node check.js` – kontrola kapitol, `node build.js` – zostaví `index.html`, `media.js` a `manifest.webmanifest`
