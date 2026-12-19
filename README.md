# Habla

Learn Spanish with **Ruffles the red panda**. Habla is a web app that installs on iPhone (Safari → Share → Add to Home Screen) and Mac (Safari → File → Add to Dock). It works offline.

## How it improves on the usual language apps
- **Grammar is explained.** Each lesson opens with a short tip on *why*, and every unit has a Guidebook.
- **No hearts or lockouts.** A mistake comes back later in the same lesson, then into your review queue.
- **Real spaced repetition.** It uses FSRS, so each word returns just before you would forget it. Each unit shows how strong your memory of it is.
- **Honest checking.** Small typos are forgiven. A wrong verb ending (hablo/habla) or a tense accent (hablo/habló) counts as a mistake, with an explanation. If a valid answer is rejected, tap "My answer was correct" and Habla will accept it from then on.
- **Typing, listening and speaking**, with tap-to-build tiles used only to warm up on brand-new phrases.
- **Placement test and "test out"** for any unit.
- **Stats and achievements:** streak (with freezes you earn), daily goal, XP chart, 12-week calendar, memory breakdown and your trickiest words.
- **Sync between Mac and iPhone** with a backup file or code. Merge keeps the newest review of every word.

No accounts and no tracking. Progress is stored on your device.

## Development
Plain HTML/CSS/JS ES modules, with no build step. To run it locally, use `python3 -m http.server` and open `http://localhost:8000`. Course content lives in `js/course-a.js` (units 1–6) and `js/course-b.js` (units 7–12).
When you change any file, bump `VERSION` in `sw.js` so installed copies update.
