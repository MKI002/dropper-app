<p align="center">
  <a href="https://mki002.github.io/dropper-app/demo/">
    <img src="docs/readme/hero.png" width="100%" alt="Dropper. Every Twitch drop, claimed. It finds the stream, watches it for you and collects the reward, on your own server.">
  </a>
</p>

<p align="center">
  <a href="https://mki002.github.io/dropper-app/demo/"><b>Try the live demo</b></a>
  &nbsp;·&nbsp; <a href="#install">Install</a>
  &nbsp;·&nbsp; <a href="#four-ways-to-claim">How claiming works</a>
  &nbsp;·&nbsp; <a href="docs/how-it-works.md">Under the hood</a>
  &nbsp;·&nbsp; <a href="README.de.md">Deutsch</a>
</p>

**Dropper** collects Twitch drops for you. It knows which campaigns are running, finds a live
channel that really offers the one you want, watches it in the background without downloading
any video, and claims each reward when the minutes are reached.

It is one small Docker container with a web page on port 8080. You log in the way a TV does, by
typing a code on twitch.tv, so Dropper never sees your password. Nothing has to be written into
a config file.

<p align="center">
  <img src="docs/readme/tour.webp" width="100%" alt="A walk through Dropper: the overview, the drops with one refused claim, campaigns, live channels and statistics.">
</p>

<sub>Seventeen seconds of the real web page. Every game, channel and stream on this page is made up; it is the same simulation the <a href="https://mki002.github.io/dropper-app/demo/">live demo</a> runs in your browser.</sub>

## It picks the channel, and says why

Dropper searches each game's directory for streams with drops switched on, then asks Twitch for
every one of them which campaigns it serves right now. A stream with the right game and the
wrong campaign is not watched. Campaigns that only count on certain channels are farmed on
exactly those.

![Live channels with viewers, the campaigns Twitch reports for each, and how each was found](docs/readme/channels.png)

When a stream goes offline, changes its game or stops giving progress for 12 minutes, Dropper
moves to the next one. The Overview always tells you which rule picked the channel it is on,
and you can watch, prefer or block any channel by hand.

## Four ways to claim

Most miners lose drops because they wait for one message from Twitch that says "finished". If
that message never arrives, or the one request after it fails, the drop sits there until the
campaign is over. Dropper does not depend on a single path.

![A finished drop reaches "claimed" over four independent paths: the real-time event, a check every minute, an inventory sweep every five minutes, and retries](docs/readme/claim.png)

The claim history shows which of them got each reward.

![Claim history with the path that collected each drop, next to the collection of rewards](docs/readme/history.png)

<p align="center">
  <img src="docs/readme/claim.webp" width="100%" alt="The ring of the current drop closes at 100 %, the drop is claimed, and Dropper starts on the next one.">
</p>

## When Twitch says no, you see why

An in-game item can only be delivered to a game account that is linked to your Twitch account.
If it is not, Twitch refuses the claim. Dropper shows the reason in Twitch's own words, a link
to connect the account, and a button to try again. It keeps retrying by itself, and tries at
once after you linked the account.

![Three drops: one in progress, one whose claim Twitch refused with the reason and a link to fix it, one not started](docs/readme/drops.png)

## Your order, not Twitch's

Put the games you care about on the priority list and they are farmed first, from top to
bottom. A game can go on the list before it has any drops: Dropper keeps looking and starts as
soon as the first channels offer a campaign. Everything else is ordered by what ends soonest,
or skipped if you only want your list.

<p align="center">
  <img src="docs/readme/priority.png" width="49%" alt="The priority list with one game being farmed and one waiting for a campaign, and the order of the rest">
  <img src="docs/readme/notify.png" width="49%" alt="Notification settings: a webhook URL and a switch for each kind of message">
</p>

Each campaign has its own switch, and each game can be prioritised or excluded from its card.
A campaign that is skipped says why.

![Two campaigns with their drops, progress, time left and number of live channels](docs/readme/campaigns.png)

## It tells you, if you want

Paste a Discord webhook (or any other URL, which then receives JSON) and choose what is worth a
message: a drop was claimed, a claim failed, a campaign is complete, a game on your list got
drops, the Twitch login expired. Things that happen close together arrive as one message. On
Discord you can give the sender your own name and picture.

## The rest of it

Watch time per day, per game and per channel, every claim including the failed attempts, and
the channel points picked up along the way.

![Statistics: watch time, drops claimed, failed claims and channel points, and a bar per day](docs/readme/stats.png)

The page comes in 12 languages (English, German, Spanish, French, Italian, Portuguese, Polish,
Turkish, Russian, Japanese, Korean, Chinese) and fits a phone. `Ctrl+K` opens quick actions,
`1` to `7` switch pages.

![Drops, the Overview and Campaigns on a phone](docs/readme/phones.png)

## Install

The image is `ghcr.io/mki002/dropper-app:latest`, for amd64 and arm64, so a Raspberry Pi works
too. It needs a port and a data folder.

**Docker Compose:**

```yaml
services:
  dropper:
    image: ghcr.io/mki002/dropper-app:latest
    container_name: Dropper
    restart: unless-stopped
    ports:
      - "8080:8080"
    volumes:
      - ./data:/data
```

```bash
docker compose up -d
```

**Or docker run:**

```bash
docker run -d --name Dropper --restart unless-stopped \
  -p 8080:8080 -v "$(pwd)/data:/data" \
  ghcr.io/mki002/dropper-app:latest
```

Open `http://your-server:8080`. Dropper shows an eight-character code: type it on
<https://www.twitch.tv/activate> and it starts. The login is kept in `data/auth.json` and
survives restarts.

| Setting | What it is | Default |
| --- | --- | --- |
| Port `8080` | The web page. Change it with `PORT`. | |
| Volume `/data` | Login, settings (`settings.json`) and statistics (`stats.db`). | |
| `WEBUI_PASSWORD` | When set, the web page asks for it. The user name is `WEBUI_USER`. | empty, `admin` |
| `PUID` / `PGID` | The user and group that own the files in `/data`. On Unraid use `99` / `100`. | `1000` |
| `TZ` | Time zone for the log. | |
| `LOG_LEVEL` | `DEBUG` when something needs a closer look. | `INFO` |

The container starts as root only to hand `/data` to `PUID:PGID`, then runs as that user.
Everything else is set in the web page and applies without a restart.

<details>
<summary><b>Unraid</b></summary>

Copy [`unraid/dropper.xml`](unraid/dropper.xml) to
`\\<server>\flash\config\plugins\dockerMan\templates-user\`. *Dropper* then appears under
*Template* in *Docker → Add Container* with everything filled in. Or fill in the form by hand:

| Field | Value |
| --- | --- |
| Name | `Dropper` |
| Repository | `ghcr.io/mki002/dropper-app:latest` |
| WebUI (under *Show more settings*) | `http://[IP]:[PORT:8080]/` |
| Icon URL | `https://raw.githubusercontent.com/MKI002/dropper-app/main/unraid/icon.png` |
| Port | container `8080`, host `8080` |
| Path | container `/data`, host `/mnt/user/appdata/dropper` |
| Variables | `PUID` = `99`, `PGID` = `100`, optionally `WEBUI_PASSWORD` |

*Apply*, then click the icon in the Docker tab, choose *WebUI* and enter the login code on
twitch.tv/activate.

</details>

<details>
<summary><b>Coming from PurpleRain</b></summary>

Dropper is the new name of PurpleRain. Your login, settings and statistics carry over as they
are.

- **Unraid:** edit the existing container, set **Repository** to
  `ghcr.io/mki002/dropper-app:latest` and *Apply*. The path `/mnt/user/appdata/purplerain` can
  stay as it is.
- **Compose or docker run:** change the image to `ghcr.io/mki002/dropper-app:latest` and keep
  your `/data` volume.
- The old variables `PURPLERAIN_DATA` and `PURPLERAIN_PROXY` still work. The new names are
  `DROPPER_DATA` and `DROPPER_PROXY`.

</details>

<details>
<summary><b>Build the image yourself</b></summary>

```bash
git clone https://github.com/MKI002/dropper-app.git && cd dropper-app
docker compose up -d --build
```

</details>

## Before you install

- Twitch offers no official way to do this. Dropper logs in as a TV app and uses the same
  unpublished interface as Twitch's own apps. Twitch can change it on any day, and watching
  automatically may be against its terms. It is your account and your risk.
- One Twitch account per container.
- One channel at a time. Twitch counts drop progress for a single stream per account, so
  watching several at once would gain nothing.
- In-game items need the game account linked on Twitch. Dropper tells you when one is missing,
  but only you can link it.
- Since September 2026 Twitch no longer hands apps the full list of campaigns. Dropper reads it
  from the public [ttvdrops](https://ttvdrops.lovinator.space/) catalog instead. If that
  catalog is down, Dropper still sees campaigns you already started and the games on your
  priority list, and nothing else until it is back.
- The web page has no login unless you set `WEBUI_PASSWORD`. Keep port 8080 inside your home
  network, or use Tailscale or WireGuard from outside.

## Under the hood

Where the campaigns come from, the exact order in which campaigns and channels are picked, what
a webhook receives, and what to do when Twitch changes its interface before Dropper is updated:
[`docs/how-it-works.md`](docs/how-it-works.md).

Python 3.12 and FastAPI, with a web page that needs no build step. Setup, tests, a map of the
code and how the pictures on this page are made: [`docs/development.md`](docs/development.md).

The Twitch side (login as an Android TV client, watch events, the queries) follows the approach
of [TwitchDropsMiner](https://github.com/DevilXD/TwitchDropsMiner) and
[Twitch-Channel-Points-Miner](https://github.com/0x8fv/Twitch-Channel-Points-Miner).

## License

Copyright © 2026 MKI002. Licensed under the [GNU AGPL-3.0](LICENSE). Dropper is not affiliated
with or endorsed by Twitch.
