# Working on Dropper

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
pytest
DROPPER_DATA=./data python -m dropper      # http://127.0.0.1:8080
```

The API docs are at `/api/docs`.

## Map of the code

| Path | What's in it |
| --- | --- |
| `dropper/twitch.py` | HTTP, device-code login, GQL with retry and rate limit |
| `dropper/catalog.py` | Public campaign catalog, standing in for the gated Twitch list |
| `dropper/models.py` | Campaigns, drops, channels |
| `dropper/selection.py` | Filters and channel choice (no I/O, tested) |
| `dropper/miner.py` | The loop: load, search, watch, claim |
| `dropper/pubsub.py` | Real-time events |
| `dropper/notify.py` | Discord and webhook messages |
| `dropper/stats.py` | SQLite statistics |
| `dropper/web.py` | REST API |
| `dropper/static/` | Web page without a build step: `js/app.js` (pages), `js/i18n.js` (languages), `js/fx.js` (effects), `css/app.css`, `locales/*.json` |
| `site/` | GitHub Pages: landing page and the live demo (`demo/demo.js` simulates the API in the browser) |

## Languages

New texts go into `locales/en.json` first and then into every other language file.
`tests/test_locales.py` checks that no translation, placeholder or plural form is missing.

## Website and live demo

```bash
python site/build.py && python -m http.server -d _site
```

The demo is the unchanged web page from `dropper/static`, with `site/demo/demo.js` answering
its API calls from a simulation. Every game, channel and stream in it is invented.

## The pictures in the README

Everything under `docs/readme/` is made from that demo by one script:

```bash
node scripts/readme-media.cjs            # all pictures and both clips
node scripts/readme-media.cjs --stills   # pictures only
node scripts/readme-media.cjs --clips    # the two clips only
```

It needs Python 3, Node with Playwright and Chromium, and ffmpeg built with libwebp. It builds the
demo site, opens it straight from disk (no server), crops the cards and lays out the banner, the
phone line-up and the claim diagram from the HTML files in `docs/readme/src/`. Run it again after
a change to the web page that the README shows.

The two clips are filmed at twice the window size and saved as animated WebP, 1760 pixels wide,
so they stay sharp on a high-density screen. They are not GIFs on purpose: a GIF holds 256
colours and turns the dark page blurry and speckled. `docs/readme/social-preview.png` is the picture for
*Settings → General → Social preview* on GitHub.
