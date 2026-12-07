/* Dejepisná olympiáda – tematické celky, z ktorých sa pripravujú úlohy (kategória F, okresné kolo).
   Podľa propozícií: Obrazy pravekého sveta (učebnica Dejepis pre 6. ročník ZŠ a 1. ročník gymnázia
   s osemročným štúdiom, SPN, s. 4–18) a Obrazy starovekého sveta – Staroveký Orient a Staroveké Grécko (s. 19–38).

   kapitoly = id kapitol tejto knihy, ktoré do okruhu patria (Veľká skúška z nich losuje otázky).
   ucebnica = strany učebnice, ktoré kapitola pokrýva; ukazuje sa na úvodnej strane kapitoly.
   Otázky kvízov označené v kapitole "nad": true sú nad rámec učebnice a do Veľkej skúšky sa nelosujú. */
KNIHA.olympiada = {
  "kolo": "Okresné kolo · kategória F",
  "okruhy": [
    { "id": "pravek", "nazov": "Obrazy pravekého sveta", "strany": "učebnica s. 4–18",
      "kapitoly": ["cas-a-dejiny", "vyvoj-cloveka", "lovci-a-zberaci", "pastieri-a-rolnici", "med-a-bronz", "zelezo-a-kelti"] },
    { "id": "starovek", "nazov": "Obrazy starovekého sveta", "pod": "Staroveký Orient a staroveké Grécko", "strany": "učebnica s. 19–38",
      "kapitoly": ["mezopotamia", "egypt", "india-cina-azia", "grecko-baji-a-povesti", "bohovia-z-olympu", "davnoveke-grecko", "klasicke-grecko", "macedonia-a-helenizmus"] }
  ],
  "ucebnica": {
    "cas-a-dejiny": "s. 4–6", "vyvoj-cloveka": "s. 7", "lovci-a-zberaci": "s. 7–10", "pastieri-a-rolnici": "s. 11–12", "med-a-bronz": "s. 13–15", "zelezo-a-kelti": "s. 16–18",
    "mezopotamia": "s. 19–22", "egypt": "s. 22–24", "india-cina-azia": "s. 19 a 24 (India a Čína)",
    "grecko-baji-a-povesti": "s. 25–27", "bohovia-z-olympu": "s. 27, zvyšok je rozšírenie", "davnoveke-grecko": "s. 28–30", "klasicke-grecko": "s. 31–35", "macedonia-a-helenizmus": "s. 36–38"
  }
};
