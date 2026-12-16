# Slow Burn

Open `index.html` in a modern browser to play on a laptop. To open it on a phone, serve the game files and the art folder from the same folder using a static web host. For local Wi-Fi testing, run `python -m http.server 8000 --bind 0.0.0.0` from this directory and open `http://<laptop-LAN-IP>:8000` on the phone. Both devices must be on the same network. The game has no server dependencies. Setup preferences are saved in browser storage. Session progress lives in the open tab.

## Adding cards

1. Read the full catalog in `cards.js` before writing a card. Search existing titles and concepts for the underlying action. If an existing card covers the same mechanic, revise it or adjust its level range. Wording, a timer adjustment, and a swap in which player acts are variants of the same concept.
2. Add one entry with a stable kebab-case `id`, a short plain-English `concept`, a `title`, and inclusive zero-based `min`/`max` tiers. Tiers 0–3 are Glow, Ember, Heat, and Inferno.
3. Use `{lead}` and `{partner}` in `text` for names. Optional fields include `seconds` for a timer and `requires` with `blindfold`, `oil`, or `drinks`. Use `actor` or `recipient` with `woman` or `man` to limit which player can lead or receive. Existing special cards use `kind` for reel behavior or `effect` for a state change. Edit the reel pools in the catalog to adjust their possible results.
4. Run `node -e "require('./cards.js'); SlowBurnCards.validate()"`. Validation catches duplicate IDs and matching concepts after normalizing case and punctuation. Read the catalog for semantic duplicates phrased differently.

The game avoids dealing an eligible card again until the current pool is exhausted. Passing hands over the next turn. Only a completed card earns a wheel spin. Pace adjusts the wheel odds. Every pace uses the same flame thresholds. Regular cards are assigned to a single tier. The touch-reel card uses the active tier’s action and body-area pools.

