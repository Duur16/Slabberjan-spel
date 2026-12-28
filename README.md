# Slabberjan-spel
Het oude slabberjan spel digitaal speelbaar gemaakt. Tegen de computer of andere spelers.

## Spelen
Open https://duur16.github.io/Slabberjan-spel/ en kies "Samen, elk op een eigen telefoon" om anderen uit te nodigen. Niemand heeft een account nodig.

Telefoons verbinden rechtstreeks met elkaar (PeerJS). Lukt dat niet, dan gaat het verkeer versleuteld via openbare doorgeefservers (MQTT).

Staat dezelfde tafel in twee tabbladen open, dan gaat het nieuwste verder en toont het oude `elders.html`. three.js staat als `three.module.min.js` in deze map.

## Aanpassen
De bron staat in `bron/`. Bouwen: `python3 bron/bouw.py .` maakt `index.html` (deze website) en `claude.html` (versie voor Claude, niet nodig voor de site).

De gedeelde ranglijst gebruikt een Firebase Realtime Database: het adres staat in `bron/ranglijst-adres.txt`, de regels in `bron/firebase-regels.json`.
