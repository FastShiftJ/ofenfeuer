# Ofenfeuer

Ein Pizzeria-Managementspiel für den Browser von **Fast-Shift_J Studios**.

Gäste bestellen Pizzen. Du belegst sie, schiebst sie in den Ofen und holst sie raus, bevor sie verbrennen.
Zufriedene Gäste zahlen und geben Trinkgeld. Ein Tag dauert 3 Minuten, danach folgt die Tagesabrechnung.

## Was drin ist

- **Gäste:** normale, eilige (wenig Geduld, viel Trinkgeld), Kritiker (nur perfekt Gebackenes zählt) und Stammgäste
- **Sterne:** jeder Gast bewertet, der Ruf bestimmt den Andrang
- **Shop:** größerer Ofen, mehr Tische, neue Zutaten und Deko
- **Zweite Filiale** am Hafen, die nicht gespielte liefert abends Gewinn ab
- **14 Erfolge**, Soundeffekte und eigene Musik (live im Browser erzeugt)

## Spielen

`index.html` im Browser öffnen. Kein Build, keine Installation.

## Aufbau

- `js/data.js`: Zutaten, Karte, Preise, Ausbauten, Erfolge (hier wird balanciert)
- `js/game.js`: Regeln und Spielstand
- `js/ui.js`: Anzeige und Menüs
- `js/art.js`, `js/sound.js`: Grafik und Ton
- `css/style.css`: Aussehen

## Steuerung (Maus oder Touch)

1. Die Zutaten vom Bon antippen.
2. „In den Ofen“ drücken.
3. Die Pizza rausholen, wenn die Kammer grün leuchtet.
4. Den leuchtenden Gast antippen.

## Speichern

Der Fortschritt liegt im `localStorage` des Browsers. Gespeichert wird am Tagesende und nach jedem Kauf. Spielstände der ersten Version werden übernommen.

## Online stellen mit GitHub Pages

Im Repository unter **Settings → Pages** bei „Source“ **Deploy from a branch** wählen, dann Branch `main` und Ordner `/ (root)`.
