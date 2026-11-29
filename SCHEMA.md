# Kronika času — zadanie pre autora kapitoly

Píšeš kapitolu interaktívnej učebnice dejepisu pre 12-ročnú žiačku 6. ročníka, ktorá sa pripravuje na **dejepisnú olympiádu**. Kniha sa volá „Kronika času“. Kapitola je jeden JS súbor, ktorý volá `KNIHA.add({...})`. Motor knihy z blokov sám poskladá strany.

## Čo je cieľ
- **Úplnosť:** v kapitole musí byť každý fakt, pojem, meno, lokalita a letopočet, ktorý je v zdrojoch k tvojej téme (zošit, učebnica, výpisky). Radšej viac blokov než niečo vynechať. Zošit je to, čo sa dcéra učila v škole — jeho obsah má prednosť a musí tam byť celý.
- **Vlastné slová:** text píš nanovo, vlastnými vetami (žiadne opisovanie viet z učebnice). Živo, zrozumiteľne, krátke vety, oslovenie „ty“. Žiadne detinské zdrobneniny, žiadne emoji.
- **Presnosť:** nič si nevymýšľaj. Smieš doplniť len všeobecne známe a isté súvislosti, ktoré pomôžu pochopeniu (napr. čo znamená slovo). Ak zdroje uvádzajú zjavne chybný alebo sporný údaj (prepisovatelia ich označili), napíš historicky správny údaj a v bloku `fact` s titulkom „Pozor, chyták“ uveď, čo píše učebnica/výpisky a čo je správne — na olympiáde sa to hodí vedieť.
- Letopočty píš v tvare „776 pred Kr.“, „okolo 3000 pred Kr.“ (nie p. n. l.).

## Formát súboru
Súbor musí byť platný JavaScript: `KNIHA.add(<objekt v čistom JSON zápise>);` — všetky kľúče aj reťazce v dvojitých úvodzovkách, žiadne koncové čiarky, žiadne komentáre, žiadne HTML v textoch. Úvodzovky vnútri textu píš ako „…“ (slovenské), nie ".

V textoch môžeš použiť len toto značenie: `**kľúčový pojem**` (zvýrazní sa — používaj na pojmy, mená a letopočty, ktoré sa treba naučiť; max. 3–4 v odseku) a `*kurzíva*`.

```
KNIHA.add({
  "id": "slug-kapitoly",            // zadané v úlohe
  "order": 3,                        // zadané v úlohe
  "era": "pravek",                   // zadané v úlohe
  "title": "Krátky názov kapitoly",
  "subtitle": "Podtitul, napr. Staršia kamenná doba – paleolit",
  "period": "časové vymedzenie, napr. pred 3 mil. rokov – 8000 pred Kr.",
  "lead": "1–2 vety, ktoré vtiahnu do deja (max 35 slov).",
  "opener": "slug-0",                // id obrázka z poľa art
  "blocks": [ ... ],
  "art": [ ... ]
});
```
(Komentáre `//` vyššie sú len vysvetlivky, do súboru ich nepíš.)

## Bloky (`blocks`) — v poradí, ako sa majú čítať
Statické:
- `{"t":"h2","text":"Nadpis časti"}` — každých 3–6 blokov.
- `{"t":"p","text":"Odsek, max 60 slov."}`
- `{"t":"terms","items":[{"term":"pojem","def":"vysvetlenie jednou vetou"}]}` — slovníček; 2–6 položiek v bloku. Všetky pojmy zo slovníčkov učebnice a „Moje kľúčové slová“ sem patria (idú aj do registra na konci knihy).
- `{"t":"fact","title":"Vieš, že…?","text":"zaujímavosť, max 50 slov"}` — titulok môže byť aj „Pozor, chyták“, „Na Slovensku“, „Tip na olympiádu“.
- `{"t":"note","title":"Zo zošita","text":"krátka poznámka tak, ako si ju dcéra zapísala v zošite (opravený pravopis), max 30 slov"}` — vyzerá ako rukou písaný lístok. Použi 2–4× na kapitolu na najdôležitejšie heslá zo zošita.
- `{"t":"list","title":"voliteľný titulok","items":["bod","bod"]}`
- `{"t":"dates","title":"Dôležité letopočty","items":[{"date":"776 pred Kr.","text":"prvé olympijské hry"}]}` — chronologicky.
- `{"t":"people","title":"Osobnosti","items":[{"name":"Meno","role":"kto to bol (2–4 slová)","text":"čím je dôležitý, 1 veta"}]}`
- `{"t":"source","text":"myšlienka z prameňa vlastnými slovami alebo veľmi krátky citát (max 25 slov)","from":"autor / prameň"}`
- `{"t":"figure","img":"slug-1","caption":"popiska, max 20 slov"}`
- `{"t":"remember","title":"Zapamätaj si","items":["veta","veta"]}` — zhrnutie kapitoly, 4–6 bodov, pred záverečným kvízom.

Interaktívne (každý dostane vlastnú stranu, drž limity):
- `{"t":"steps","title":"…","intro":"voliteľná veta","items":[{"title":"…","sub":"krátky údaj (napr. obdobie)","text":"max 45 slov"}]}` — krokovač pre postupnosti (vývojové stupne, výpravy, obdobia). 3–7 krokov.
- `{"t":"order","title":"…","prompt":"Zoraď od najstaršieho po najmladšie","items":["…","…"]}` — `items` uveď v SPRÁVNOM poradí (motor ich zamieša). 4–6 položiek, každá max 6 slov.
- `{"t":"match","title":"…","prompt":"Spoj, čo k sebe patrí","pairs":[["pojem","čo k nemu patrí"]]}` — 4–5 dvojíc; ľavá strana max 3 slová, pravá max 8 slov; pravé strany musia byť jednoznačné.
- `{"t":"cards","title":"Kartičky","items":[{"q":"pojem alebo otázka","a":"odpoveď, max 25 slov"}]}` — 8–12 kartičiek.
- `{"t":"quiz","title":"Skúška z kapitoly","items":[{"q":"otázka","options":["a","b","c","d"],"answer":0,"why":"krátke vysvetlenie správnej odpovede"}]}` — 10–12 otázok, 4 možnosti (pri áno/nie 2), `answer` = index správnej možnosti (0–3), správne odpovede striedaj na rôznych pozíciách. Otázky v štýle olympiády: letopočty, pojmy, osobnosti, „ktoré tvrdenie neplatí“, priraď lokalitu. Presne jedna správna odpoveď.

Štruktúra kapitoly: úvodné `p` → časti s `h2` (text, slovníčky, zaujímavosti, zo zošita, obrázky, 1–2 interaktívne bloky uprostred — `steps` / `order` / `match`, vyber, čo sa na učivo hodí) → `dates` (ak sú letopočty) → `people` (ak sú osobnosti) → `remember` → `cards` → `quiz` (vždy posledný). Rozsah: 25–45 blokov podľa množstva učiva.

## Obrázky (`art`)
3 obrázky na kapitolu: `slug-0` (úvodný, na výšku), `slug-1`, `slug-2` (do textu, na šírku). Budú ich generovať AI, preto:
```
"art": [
  {"id":"slug-0","kind":"opener","prompt":"…","motion":"…","alt":"slovenský popis"},
  {"id":"slug-1","kind":"figure","prompt":"…","motion":"…","alt":"…"},
  {"id":"slug-2","kind":"figure","prompt":"…","motion":"…","alt":"…"}
]
```
- `prompt`: ANGLICKY, 40–80 slov, konkrétna historicky verná scéna (kto, čo robí, prostredie, oblečenie, architektúra, svetlo). Žiadny text ani nápisy v obraze, žiadne mapy, žiadne skutočné fotografie osôb. Nevhodné: krv, násilie zblízka, nahota (praveké postavy oblečené v kožušinách, sošky venuší opíš ako „small carved ivory figurine, stylised“). Štýl neuvádzaj — dopĺňa sa centrálne.
- `motion`: ANGLICKY, 1 veta — jemný pohyb pre krátku animáciu (napr. „snow drifts, mammoths walk slowly, campfire flickers, slow push-in“).
- Blok `figure` smie odkazovať len na `slug-1` a `slug-2`; `opener` na `slug-0`.

## Na záver
1. Skontroluj súbor príkazom: `node -e "global.KNIHA={add:c=>{console.log(c.id, c.blocks.length,'blokov');}};require(process.argv[1])" <cesta k súboru>` — musí prejsť bez chyby.
2. V záverečnej správe vráť: počet blokov, zoznam nezrovnalostí/chytákov v zdrojoch, ktoré si riešil, a čo si prípadne nevedel zaradiť.
