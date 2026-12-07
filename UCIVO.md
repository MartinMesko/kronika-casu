# Učivo na olympiádu — zadanie pre autora lekcie

Kniha „Kronika času“ (interaktívna učebnica dejepisu pre 12-ročnú žiačku) dostáva novú záložku **Olympiáda**. V nej je LEN učivo, z ktorého sa pripravujú úlohy okresného kola dejepisnej olympiády (kategória F):

- **Obrazy pravekého sveta** — učebnica Dejepis pre 6. ročník ZŠ (SPN), s. 4–18
- **Obrazy starovekého sveta – Staroveký Orient a Staroveké Grécko** — tá istá učebnica, s. 19–38

Olympiáda je zajtra. Lekcia je teda **úplné, ale husté opakovanie presne podľa učebnice**, strana po strane.

## Čo do lekcie patrí a čo nie
- Patrí tam **každý fakt, pojem, meno, lokalita a letopočet zo zadaných strán učebnice**: hlavný text, bočné rámčeky, popisky obrázkov a máp, časové tabuľky, slovníček, „Moje kľúčové slová“, obsah ukážok z prameňov („Reč prameňov“). Nič z toho nevynechaj — úlohy sa robia aj z popisiek a rámčekov.
- **Nepatrí tam nič, čo na tých stranách nie je**: nič zo zošita, nič z výpiskov, žiadne rozšírenia ani zaujímavosti navyše. Smieš doplniť len krátke vysvetlenie, čo slovo znamená, ak ho učebnica nevysvetľuje.
- Otázky a úlohy z učebnice neprepisuj; ak sa z nich dá vyčítať fakt (napr. z mapy alebo tabuľky), fakt uveď.
- **Vlastné slová.** Zdrojové prepisy sú už vecné výpisy vlastnými slovami; aj ty píš vlastnými vetami, krátko a jasne, oslovenie „ty“. Žiadne emoji, žiadne zdrobneniny. Pojmy, heslá slovníčka a kľúčové slová uvádzaj v znení učebnice.
- **Presnosť.** Nič si nevymýšľaj. Kde prepis označuje údaj učebnice ako sporný alebo chybný (pozri aj časť „Problémové miesta“ na konci prepisu), uveď, **čo píše učebnica** (to platí na olympiáde), a v bloku `fact` s titulkom „Pozor, chyták“ jednou vetou dodaj, ako to uvádzajú historici. Pozri, ako to isté miesto rieši existujúca kapitola knihy (súbor v `content/`), a drž sa rovnakého znenia letopočtov, aby si knihe neprotirečil.
- Letopočty píš v tvare „776 pred Kr.“, „okolo 3000 pred Kr.“.

## Formát súboru
Jeden súbor = jedna lekcia: `kniha/ucivo/<NN>-<slug>.js`. Súbor je platný JavaScript `KNIHA.lekcia(<objekt v čistom JSON zápise>);` — všetky kľúče aj reťazce v dvojitých úvodzovkách, žiadne koncové čiarky, žiadne komentáre, žiadne HTML. Úvodzovky vnútri textu píš ako „…“.

V textoch smieš použiť len `**kľúčový pojem**` (zvýrazní sa; na pojmy, mená, lokality a letopočty, ktoré sa treba vedieť naspamäť) a `*kurzíva*`.

```
KNIHA.lekcia({
  "id": "ol-07",                    // zadané
  "order": 7,                       // zadané
  "okruh": "starovek",              // zadané: "pravek" alebo "starovek"
  "strany": "s. 22–24",             // zadané
  "title": "Názov lekcie podľa nadpisu v učebnici",
  "lead": "Jedna veta, o čom tieto strany sú (max 25 slov).",
  "img": "egypt-0",                 // zadané: id úvodného obrázka
  "blocks": [ ... ]
});
```
(Komentáre `//` sú len vysvetlivky, do súboru ich nepíš.)

## Bloky — len tieto typy
- `{"t":"h2","text":"Nadpis časti"}` — podľa podnadpisov učebnice; ku každému pripíš stranu, napr. „Sumeri (s. 21)“.
- `{"t":"p","text":"Odsek, max 55 slov."}` — používaj striedmo, na súvislosti.
- `{"t":"list","title":"voliteľný titulok","items":["bod","bod"]}` — hlavný nástroj: fakty ako krátke body (jeden bod = jeden fakt, max 25 slov).
- `{"t":"terms","items":[{"term":"pojem","def":"vysvetlenie jednou vetou"}]}` — všetky heslá slovníčka a kľúčové slová z týchto strán; 2–6 položiek v bloku.
- `{"t":"dates","title":"Letopočty z učebnice","items":[{"date":"776 pred Kr.","text":"prvé olympijské hry"}]}` — chronologicky, všetky letopočty a obdobia zo strán (aj z časových tabuliek).
- `{"t":"people","title":"Osobnosti","items":[{"name":"Meno","role":"kto to bol (2–4 slová)","text":"čím je dôležitý, 1 veta"}]}`
- `{"t":"fact","title":"Pozor, chyták","text":"max 45 slov"}` — titulok aj „Na Slovensku“ (lokality a nálezy zo Slovenska), „Z popisky obrázka“, „Z mapy“.
- `{"t":"source","text":"obsah ukážky z prameňa vlastnými slovami (max 30 slov)","from":"autor / prameň"}`
- `{"t":"figure","img":"<id>","caption":"popiska, max 18 slov"}` — najviac 1× na lekciu, len z povolených id (zadané).
- `{"t":"remember","title":"Na olympiádu si zapamätaj","items":["veta","veta"]}` — posledný blok lekcie, 5–8 bodov: to najdôležitejšie.

Žiadne iné typy (žiadne `note`, `quiz`, `cards`, `match`, `order`, `steps`).

Štruktúra lekcie: krátky úvodný `p` → časti s `h2` v poradí strán učebnice (body, slovníčky, osobnosti, lokality) → `dates` → `people` (ak sú) → `remember`. Rozsah podľa množstva učiva, zvyčajne 14–30 blokov. Lokality (náleziská, mestá, bojiská) a to, čo sa tam našlo alebo stalo, daj vždy výslovne — sú častou úlohou.

## Kontrola
Po napísaní spusti (z priečinka `kniha`):
`node -e "global.KNIHA={lekcia:c=>{const T=['h2','p','list','terms','dates','people','fact','source','figure','remember'];c.blocks.forEach((b,i)=>{if(!T.includes(b.t))throw new Error(i+' zlý typ '+b.t);for(const v of Object.values(b))if(typeof v==='string'&&/<[a-z]/i.test(v))throw new Error(i+' HTML')});console.log(c.id,c.title,c.blocks.length,'blokov')}};require(process.argv[1])" ./ucivo/<súbor>.js`
Musí prejsť bez chyby.

V záverečnej správe vráť stručne: súbory a počty blokov, sporné údaje, ktoré si riešil (čo píše učebnica vs. čo je správne), a čo si nevedel prečítať alebo zaradiť.
