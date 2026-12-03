# AAMA Politics: illustration brief

The politics homepage (`politics/index.html`) uses an engraved-plate style: classical
line engravings in one ink colour on a paper ground. The theme is Greek, because
Athens is where democracy began. The current plates are placeholders made from
stock photos of Sri Lanka and must all be replaced.

## Style for every plate

- Classical line engraving: parallel lines and cross-hatching, no solid fills, no colour gradients.
- One ink colour on a transparent background (or plain white, which can be keyed out).
  The site recolours the ink to AAMA green `#105C48`.
- PNG, at least 1600 px on the long side.
- Edges fade out softly; no frames or borders.

## Plates

| File | Slot on the page | Subject | Shape |
|---|---|---|---|
| `plate-athena.png` | Hero, "Plate I", bottom-left behind the headline | **Athena** (patron of Athens), full figure in motion, striding or rising up and to the right, one arm and spear raised toward the top right. Helmet, aegis and robes drawn in detail. Clouds may trail at the bottom. | Tall, about 1600×1700 |
| `plate-owl.png` | Ecosystem section, "Fig. 5", in a corner-marked frame | **Athena's owl** perched on a voting urn, or on a broken fluted column with ostraka (pottery voting shards) at its foot. | Square, about 1000×1000 |
| `plate-pnyx.png` | Foundation section, "Fig. 7", wide strip behind the stat cards | **The Pnyx**, the hill where the Athenian assembly met, with its speaker's platform (bema). Or the front of the **Parthenon or Propylaea**, columns and steps, seen straight on. | Wide, about 1800×900 |
| `plate-hermes.png` (optional) | Not placed yet; for AAMA News | **Hermes**, the messenger, in flight. | Any |

## Captions to use once the plates are in

- Hero: "Plate I, Athena"
- Fig. 5: "Fig. 5, Owl and urn." / "In Athens, citizens voted with pebbles dropped into urns. The ballot has changed; the moment hasn't."
- Fig. 7: "Fig. 7, the Pnyx." / "The hill where Athenians met to debate and vote."

Captions are in `politics/js/i18n.js` under `AAMA_I18N_X` (keys `plate`, `fig5`,
`fig5cap`, `fig7`, `fig7cap`), with Tamil and Sinhala versions to update too. Put
the plate files in `politics/img/`, update the `src`, `width`, `height` and `alt` attributes
in `politics/index.html`, then re-check the hero survey points A, B and C, which
are positioned for the current image.
