# How Dropper works

The details behind the [README](../README.md): where campaigns come from, how one channel is
chosen, how a drop gets claimed, and what to do when Twitch changes something.

## Where the campaigns come from

Since September 2026 Twitch no longer gives apps the full list of campaigns, only the ones
already in progress on your account. Dropper fills the gap from three sources:

1. **Catalog.** Running and upcoming campaigns come from the public
   [ttvdrops](https://ttvdrops.lovinator.space/) catalog (open data, CC0).
2. **Drops per channel.** For the games in the catalog, Dropper finds live channels and asks
   Twitch which drops run there. That still works and returns the rewards, the minutes and the
   time windows.
3. **Inventory.** Your progress comes from your Twitch inventory, as before.

For campaigns found this way Twitch does not say whether your game account is linked. Dropper
then assumes it is and marks the campaign "link status unknown". If Twitch serves the full list
again, it is used automatically. The catalog address can be changed or emptied under
*Settings › Advanced*.

## Watching games without drops

Any game can go on the priority list (*Settings › Priority list*), also one without drops right
now. While you type, Dropper suggests games and checks the name on Twitch for the exact spelling
and the box art. Each row shows its state: farming, place in the queue, campaign starts on a
date, waiting for a campaign, or not found on Twitch.

On every refresh Dropper also looks for drops-enabled streams of these games, so a new campaign
is noticed as soon as the first channels offer it, even before the catalog knows it.

## How a channel is picked

1. Campaigns are filtered. Switched-off campaigns, excluded games, everything outside your list
   in "only my list" mode, and (optionally) in-game items without a linked game account drop
   out. Badges and emotes need no link.
2. They are ordered: your priority list first, then either "ending soonest" or "least spare
   time" (time left divided by the minutes still needed).
3. Dropper watches the first campaign that has a matching live channel. Among the channels,
   your preferred ones come first, then the campaign's own channel list, then the one with the
   most viewers. It stays on the current channel while that still serves the campaign.
4. If there is no progress for 12 minutes, the channel is paused for 30 minutes and the next
   one is used.

Campaigns and channels are reloaded every 30 minutes by default, and exactly when a campaign
starts or ends.

Twitch counts drop progress for one stream per account at a time, so Dropper watches one
channel, not several in parallel.

## How a drop is claimed

1. **Real time (PubSub).** Twitch reports "drop finished" with a claim ID and the drop is
   claimed right away.
2. **Progress check.** Every minute the current drop's progress is read. Once the minutes are
   reached it is claimed, with or without an event.
3. **Inventory sweep** (every 5 minutes by default). The whole inventory is read and every
   finished but unclaimed drop is claimed, including ones from campaigns that ended up to 24
   hours ago and ones earned on other devices.
4. **Retries with a fallback ID.** Every claim is retried with a growing pause. If the claim ID
   Twitch reported is invalid, the ID built from user, campaign and drop is tried. Failures go
   into the statistics and are tried again on the next sweep.

When Twitch refuses a claim, typically an in-game item whose game account is not linked, the
Drops page shows the reason, a link to connect the account and a retry button. Dropper retries
after 5, 10, 20, 40 and then every 60 minutes, and right away once the account is linked.

Auto-claim is on by default. Switch it off under *Settings › Claiming* and finished drops wait
for the Claim button.

## Notifications

Under *Settings › Notifications*, paste a webhook URL (in Discord: *Server Settings →
Integrations → Webhooks → Copy Webhook URL*) and pick what Dropper reports:

| Message | When |
| --- | --- |
| Drop claimed | With the reward, its picture and how far the campaign is |
| Claim failed | Once per drop, with the reason from Twitch |
| Campaign complete | Every drop of a campaign is claimed |
| Drops for a watched game | A game on your priority list gets a campaign, also before it starts |
| New campaign | A campaign you farm has just started (off by default) |
| Login needed | The Twitch login expired and farming waits for you |

Events that happen close together arrive as one message, in the language of the web page. For
Discord URLs you can also set the sender's name and profile picture. Other URLs receive JSON
with `event`, `text` and the details. *Send test message* tries the URL before you save.

The URL is a key to your channel. It is stored only in `data/settings.json`.

## When Twitch changes something

Twitch identifies its queries by hashes that change now and then. Dropper knows several hashes
for the important queries and moves to the next one on `PersistedQueryNotFound`. If a query
still fails, enter the new hash under *Settings › Advanced › GraphQL hash overrides*. No new
image is needed. The defaults are in [`dropper/constants.py`](../dropper/constants.py).

## What Dropper connects to

- Twitch, for the login, the campaigns, the watch events and the claims. Set `DROPPER_PROXY`
  or *Settings › Advanced › Proxy* to send this through an HTTP proxy.
- The campaign catalog, unless you emptied its address.
- Your webhook URL, if you entered one.

There are no update checks and no analytics. Fonts and icons are part of the image.
