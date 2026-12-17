// Stundenverlauf · js/stunde.mjs — Einstieg der App: Version, Start der Ansichten, Update.
// Version: APP_VERSION = CACHE_NAME im Service Worker — beim Ändern beide heben. URLs tragen keine Query (seit 3.1.1).
/* Aufbau (3.0.0, Zero 10.11.: „alle unsere Apps modular aufgebaut mit dem Gedanken der besseren Wartbarkeit“):
     logic/   ohne DOM, mit Node-Tests (_test/node/): konstanten · plan · speicher · kurse · uhren · abgleich · planlink · auftragstext
              · bausteine_daten · stundentypen · textbausteine · stundenplan · stand_v3 · klassenbuch · sicherung · vorausfuellen · tage
     js/      Ansichten: zustand (Stand S, Schreiben) · dom · eingabe · einrichtung · bausteine · stundenplan_ansicht
              · sicherung_ansicht · tage_ansicht · buehne · phasenfenster · austausch · scanner · kern/update */
export const APP_VERSION = '3.1.1';

import { $ } from './dom.mjs';
import { pidNeu, schreibe } from './zustand.mjs';
import { initEinrichten, malEinrichten } from './einrichtung.mjs';
import { initSicherung } from './sicherung_ansicht.mjs';
import { initBuehne } from './buehne.mjs';
import { importPruefen } from './austausch.mjs';
import { initScanner } from './scanner.mjs';
import { updateStarten, updateEintrag } from './kern/update.mjs';

initEinrichten();
initScanner();
initBuehne();
updateEintrag($('e-update'), APP_VERSION);
initSicherung(APP_VERSION, malEinrichten);
if (pidNeu) schreibe(true);   // Stand vor 2.3: die neuen Kennungen gleich festhalten
importPruefen();   // mit #plan=… geöffnet (Kamera-App, geteilter Link): Plan übernehmen oder Stunde aktualisieren
updateStarten();
