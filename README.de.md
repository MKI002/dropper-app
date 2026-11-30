<p align="center">
  <a href="https://mki002.github.io/dropper-app/demo/">
    <img src="docs/readme/hero.png" width="100%" alt="Dropper. Jeder Twitch-Drop, abgeholt. Findet den Stream, schaut ihn für dich und holt die Belohnung ab, auf deinem eigenen Server.">
  </a>
</p>

<p align="center">
  <a href="https://mki002.github.io/dropper-app/demo/"><b>Live-Demo ausprobieren</b></a>
  &nbsp;·&nbsp; <a href="#installation">Installation</a>
  &nbsp;·&nbsp; <a href="#vier-wege-zum-drop">So wird abgeholt</a>
  &nbsp;·&nbsp; <a href="docs/how-it-works.md">Unter der Haube</a>
  &nbsp;·&nbsp; <a href="README.md">English</a>
</p>

**Dropper** sammelt Twitch-Drops für dich. Es weiß, welche Kampagnen laufen, findet einen
Live-Channel, der die gewünschte Kampagne wirklich anbietet, schaut ihn im Hintergrund, ohne
Video herunterzuladen, und holt jede Belohnung ab, sobald die Minuten erreicht sind.

Das Ganze ist ein kleiner Docker-Container mit einer Weboberfläche auf Port 8080. Du meldest
dich an wie an einem Fernseher, mit einem Code auf twitch.tv. Dropper sieht dein Passwort also
nie, und eine Config-Datei muss niemand bearbeiten.

<p align="center">
  <img src="docs/readme/tour.webp" width="100%" alt="Ein Rundgang durch Dropper: Übersicht, Drops mit einem abgelehnten Claim, Kampagnen, Live-Channels und Statistik.">
</p>

<sub>Ein kurzer Rundgang durch die echte Weboberfläche. Alle Spiele, Channels und Streams auf dieser Seite sind erfunden; es ist dieselbe Simulation, die in der <a href="https://mki002.github.io/dropper-app/demo/">Live-Demo</a> in deinem Browser läuft. Die Bilder zeigen die englische Oberfläche, Deutsch ist eine von 12 Sprachen.</sub>

## Es sucht den Channel aus und sagt, warum

Dropper durchsucht pro Spiel das Twitch-Verzeichnis nach Streams mit aktivierten Drops und
fragt dann für jeden einzelnen bei Twitch nach, welche Kampagnen dort gerade laufen. Ein Stream
mit dem richtigen Spiel und der falschen Kampagne wird nicht geschaut. Kampagnen, die nur auf
bestimmten Channels zählen, werden genau dort gefarmt.

![Live-Channels mit Zuschauern, den Kampagnen, die Twitch dort meldet, und wie sie gefunden wurden](docs/readme/channels.png)

Geht ein Stream offline, wechselt er das Spiel oder kommt 12 Minuten lang kein Fortschritt,
nimmt Dropper den nächsten. Die Übersicht zeigt immer, nach welcher Regel der aktuelle Channel
gewählt wurde, und jeden Channel kannst du von Hand schauen, bevorzugen oder sperren.

## Vier Wege zum Drop

Die meisten Miner verlieren Drops, weil sie auf eine einzige Nachricht von Twitch warten:
„fertig“. Kommt sie nicht an oder scheitert der eine Aufruf danach, bleibt der Drop liegen, bis
die Kampagne vorbei ist. Dropper hängt nicht an einem einzelnen Weg.

![Ein fertiger Drop wird über vier unabhängige Wege abgeholt: das Echtzeit-Event, eine Abfrage jede Minute, ein Inventar-Check alle fünf Minuten und Wiederholungen](docs/readme/claim.png)

Der Claim-Verlauf zeigt, welcher Weg welche Belohnung geholt hat.

![Claim-Verlauf mit dem Weg, über den jeder Drop geholt wurde, daneben die Sammlung der Belohnungen](docs/readme/history.png)

<p align="center">
  <img src="docs/readme/claim.webp" width="100%" alt="Der Ring des aktuellen Drops schließt sich bei 100 %, der Drop wird abgeholt und Dropper beginnt mit dem nächsten.">
</p>

## Wenn Twitch ablehnt, siehst du den Grund

Ein Ingame-Item kann nur an einen Spiel-Account geliefert werden, der mit deinem Twitch-Account
verknüpft ist. Fehlt die Verknüpfung, lehnt Twitch das Abholen ab. Dropper zeigt den Grund in
Twitchs eigenen Worten, einen Link zum Verknüpfen und einen Knopf für einen neuen Versuch. Es
probiert es von selbst weiter, und sofort, sobald der Account verknüpft ist.

![Drei Drops: einer läuft, bei einem hat Twitch das Abholen abgelehnt, mit Grund und Link zum Beheben, einer ist noch nicht begonnen](docs/readme/drops.png)

## Deine Reihenfolge, nicht die von Twitch

Spiele, die dir wichtig sind, kommen auf die Prioritätsliste und werden zuerst gefarmt, von
oben nach unten. Ein Spiel darf auf der Liste stehen, bevor es Drops hat: Dropper schaut weiter
nach und legt los, sobald die ersten Channels eine Kampagne anbieten. Der Rest läuft nach „endet
zuerst“ oder wird übersprungen, wenn du nur deine Liste willst.

<p align="center">
  <img src="docs/readme/priority.png" width="49%" alt="Die Prioritätsliste mit einem Spiel, das gefarmt wird, und einem, das auf eine Kampagne wartet, darunter die Reihenfolge für den Rest">
  <img src="docs/readme/notify.png" width="49%" alt="Benachrichtigungen: eine Webhook-URL und ein Schalter für jede Art von Nachricht">
</p>

Jede Kampagne hat ihren eigenen Schalter, und jedes Spiel lässt sich auf seiner Karte
priorisieren oder ausschließen. Eine übersprungene Kampagne nennt den Grund.

![Zwei Kampagnen mit ihren Drops, Fortschritt, Restzeit und Zahl der Live-Channels](docs/readme/campaigns.png)

## Es meldet sich, wenn du willst

Discord-Webhook eintragen (oder eine andere URL, die dann JSON bekommt) und auswählen, was eine
Nachricht wert ist: Drop abgeholt, Abholen fehlgeschlagen, Kampagne abgeschlossen, ein Spiel
von deiner Liste hat Drops bekommen, die Twitch-Anmeldung ist abgelaufen. Was kurz nacheinander
passiert, kommt als eine Nachricht. Bei Discord kannst du dem Absender einen eigenen Namen und
ein eigenes Bild geben.

## Und der Rest

Watchtime pro Tag, pro Spiel und pro Channel, jeder Claim samt Fehlversuchen und die nebenbei
eingesammelten Kanalpunkte.

![Statistik: Watchtime, abgeholte Drops, fehlgeschlagene Claims und Kanalpunkte, dazu ein Balken pro Tag](docs/readme/stats.png)

Die Oberfläche gibt es in 12 Sprachen (Englisch, Deutsch, Spanisch, Französisch, Italienisch,
Portugiesisch, Polnisch, Türkisch, Russisch, Japanisch, Koreanisch, Chinesisch), und sie passt
aufs Handy. `Strg+K` öffnet die Schnellaktionen, `1` bis `7` wechseln die Seiten.

![Drops, Übersicht und Kampagnen auf dem Handy](docs/readme/phones.png)

## Installation

Das Image heißt `ghcr.io/mki002/dropper-app:latest` und läuft auf amd64 und arm64, also auch
auf einem Raspberry Pi. Es braucht einen Port und einen Datenordner.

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

**Oder docker run:**

```bash
docker run -d --name Dropper --restart unless-stopped \
  -p 8080:8080 -v "$(pwd)/data:/data" \
  ghcr.io/mki002/dropper-app:latest
```

Dann `http://dein-server:8080` öffnen. Dropper zeigt einen achtstelligen Code: auf
<https://www.twitch.tv/activate> eingeben, und es geht los. Die Anmeldung liegt in
`data/auth.json` und überlebt Neustarts.

| Einstellung | Was sie ist | Standard |
| --- | --- | --- |
| Port `8080` | Die Weboberfläche. Mit `PORT` änderbar. | |
| Volume `/data` | Anmeldung, Einstellungen (`settings.json`) und Statistik (`stats.db`). | |
| `WEBUI_PASSWORD` | Wenn gesetzt, fragt die Weboberfläche danach. Der Benutzername ist `WEBUI_USER`. | leer, `admin` |
| `PUID` / `PGID` | User und Gruppe, denen die Dateien in `/data` gehören. Auf Unraid `99` / `100`. | `1000` |
| `TZ` | Zeitzone für das Log. | |
| `LOG_LEVEL` | `DEBUG`, wenn etwas genauer angesehen werden muss. | `INFO` |

Der Container startet nur als root, um `/data` an `PUID:PGID` zu übergeben, und läuft dann als
dieser User. Alles andere stellst du in der Weboberfläche ein, es wirkt ohne Neustart.

<details>
<summary><b>Unraid</b></summary>

[`unraid/dropper.xml`](unraid/dropper.xml) nach
`\\<server>\flash\config\plugins\dockerMan\templates-user\` kopieren. Danach steht *Dropper*
unter *Docker → Add Container* im Feld *Template*, und alles ist vorausgefüllt. Oder von Hand
ausfüllen:

| Feld | Wert |
| --- | --- |
| Name | `Dropper` |
| Repository | `ghcr.io/mki002/dropper-app:latest` |
| WebUI (unter *Show more settings*) | `http://[IP]:[PORT:8080]/` |
| Icon URL | `https://raw.githubusercontent.com/MKI002/dropper-app/main/unraid/icon.png` |
| Port | Container `8080`, Host `8080` |
| Path | Container `/data`, Host `/mnt/user/appdata/dropper` |
| Variablen | `PUID` = `99`, `PGID` = `100`, optional `WEBUI_PASSWORD` |

*Apply*, dann im Docker-Tab auf das Icon klicken, *WebUI* wählen und den Login-Code auf
twitch.tv/activate eingeben.

</details>

<details>
<summary><b>Umstieg von PurpleRain</b></summary>

Dropper ist der neue Name von PurpleRain. Login, Einstellungen und Statistik bleiben erhalten.

- **Unraid:** den bestehenden Container bearbeiten, bei **Repository**
  `ghcr.io/mki002/dropper-app:latest` eintragen und *Apply*. Der Pfad
  `/mnt/user/appdata/purplerain` kann bleiben.
- **Compose oder docker run:** das Image auf `ghcr.io/mki002/dropper-app:latest` ändern, das
  `/data`-Volume bleibt.
- Die alten Variablen `PURPLERAIN_DATA` und `PURPLERAIN_PROXY` funktionieren weiter. Die neuen
  heißen `DROPPER_DATA` und `DROPPER_PROXY`.

</details>

<details>
<summary><b>Image selbst bauen</b></summary>

```bash
git clone https://github.com/MKI002/dropper-app.git && cd dropper-app
docker compose up -d --build
```

</details>

## Vor der Installation

- Twitch bietet dafür keinen offiziellen Weg. Dropper meldet sich als TV-App an und benutzt
  dieselbe unveröffentlichte Schnittstelle wie Twitchs eigene Apps. Twitch kann sie jeden Tag
  ändern, und automatisches Schauen kann gegen die Nutzungsbedingungen verstoßen. Es ist dein
  Account und dein Risiko.
- Ein Twitch-Account pro Container.
- Ein Channel zur selben Zeit. Twitch zählt Drop-Fortschritt pro Account nur für einen Stream,
  mehrere gleichzeitig brächten nichts.
- Ingame-Items brauchen den auf Twitch verknüpften Spiel-Account. Dropper sagt dir, wenn einer
  fehlt, verknüpfen kannst nur du.
- Seit September 2026 gibt Twitch die vollständige Kampagnenliste nicht mehr an Apps heraus.
  Dropper liest sie stattdessen aus dem öffentlichen Katalog von
  [ttvdrops](https://ttvdrops.lovinator.space/). Ist der Katalog nicht erreichbar, sieht Dropper
  weiterhin die Kampagnen, die du schon begonnen hast, und die Spiele auf deiner Prioritätsliste,
  aber sonst nichts, bis er wieder da ist.
- Die Weboberfläche hat keinen Login, solange `WEBUI_PASSWORD` nicht gesetzt ist. Port 8080
  bleibt im Heimnetz, von außen über Tailscale oder WireGuard.

## Unter der Haube

Woher die Kampagnen kommen, in welcher Reihenfolge Kampagnen und Channels gewählt werden, was
ein Webhook bekommt und was zu tun ist, wenn Twitch seine Schnittstelle ändert, bevor Dropper
aktualisiert wurde: [`docs/how-it-works.md`](docs/how-it-works.md) (englisch).

Python 3.12 und FastAPI, dazu eine Weboberfläche ohne Build-Schritt. Einrichtung, Tests, eine
Karte des Codes und wie die Bilder auf dieser Seite entstehen:
[`docs/development.md`](docs/development.md) (englisch).

Die Twitch-Anbindung (Login als Android-TV-Client, Watch-Events, die Abfragen) orientiert sich
am Vorgehen von [TwitchDropsMiner](https://github.com/DevilXD/TwitchDropsMiner) und
[Twitch-Channel-Points-Miner](https://github.com/0x8fv/Twitch-Channel-Points-Miner).

## Lizenz

Copyright © 2026 MKI002. Lizenziert unter der [GNU AGPL-3.0](LICENSE). Dropper steht in keiner
Verbindung zu Twitch und wird von Twitch nicht unterstützt.
