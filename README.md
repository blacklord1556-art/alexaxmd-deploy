# 🏀...⃪ͥ͢ ᷟ𐏓⃝⃪🏀𝑽𝒂𝒓𝒏𝒐𝒙 𝑿 𝑼𝒍𝒕𝒓𝒂𐏓⋆͙̈⍨⃝🏀

Self-hosted WhatsApp bot. Runs on an InstaBox machine under systemd from `/data/alexaxmd`,
kept awake by three independent layers (on-box timers, a GitHub watcher, a Cloudflare Worker).

## Deploying a change

Commits to `main` roll out automatically. Every 3 minutes `alexa-deploy.timer` on the host runs
`/usr/local/bin/alexa-deploy`, which fetches this branch, fast-forwards, and restarts the service **only
if a runtime file changed** — `index.js`, `package.json`, `commands/`, `plugins/`, `lib/`, `src/`, `utils/`.
Documentation edits pull without a restart.

After the restart it waits up to 60 seconds for `/health` to report `alive`. If it does not, it resets to
the previous commit and restarts again, so a broken push cannot leave the bot down. Everything is logged
to `/data/alexaxmd/logs/deploy.log` on the host.

The deploy key is read-only and scoped to this repository: it cannot push, open pull requests, or read
anything else.

## One number, one live bot

A second process using these same WhatsApp credentials logs the first one out, and a logout deletes the
session file — forcing a new pairing. A paused host is never a reason to start the bot somewhere else.
