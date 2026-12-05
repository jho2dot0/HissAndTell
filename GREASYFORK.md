# 🐦‍⬛ Hiss & Tell — MeowStreets Helper (SHAT Edition)

A heads-up display, timer tracker, alert system and analytics drawer for **[MeowStreets](https://meowstreets.com)**, dressed in the colors of **SHAT — the Shiny Hoard Avian Team**.

Hiss & Tell watches the game data your browser already receives, and tells you when something needs doing. That covers your companion getting hungry, a cooldown coming off, a full Energy bar wasting regen, or a crew chain about to die. It also shows you numbers the game doesn't: price history, cost per stat point, net worth over time and your own crime success rates.

> Inspired by **[Furrensics](https://greasyfork.org/en/scripts/598438-furrensics-meowstreets)** by Queen Warly-Woo. Credits are at the bottom of this page.

> **Not affiliated with MeowStreets.** This is a fan-made script. It's built to stay inside the City Rules (see **Playing by the rules** below), but you're responsible for how you use it on your account.

---

## ✨ Features

### Alerts that actually reach you
- **Sound:** a soft chime (the default), a real cat hiss (built in), or mute. Volume is adjustable, and there are test buttons for each sound.
- **Desktop notifications.** Click one to jump straight to the right page.
- **Pop-up cards** in the page with a quick-link button.
- **Tab title badge:** `[Alert · 3]` so you can spot it from another tab.
- **Overdue flag:** if a timer ran out while your tab was asleep or closed, the alert is marked **OVERDUE** with how late it is.
- **One alert, not one per tab:** with several MeowStreets tabs open, each alert still fires only once.

**Choose what alerts you.** Each alert type has its own on/off switch in Settings:

| Alert type | Default | How often it fires |
|---|---|---|
| Consumable cooldowns ready | On | Once per cooldown |
| Cat Café ready | On | Once per timer |
| Companion ready | On | Once per timer |
| Crew job returned | On | Once per job |
| Crew chain dying / milestone | On | When the chain is close to expiring or near a milestone |
| Energy / Nerve / Happy full | On | A warning shortly before full, then every 30 min while full |
| Shop bargains & price targets | On | When an item hits your target or a new low |
| Mews events | **Off** | Every new Mews event (noisy, so off by default) |

### Left-menu attention dots
A small dot appears on a link in the game's left menu when that page has something waiting:
- **Gold** means something is ready.
- **Pulsing red** means it's urgent.

Hover over a dot to see exactly what's waiting.

| Menu link | Lights up when… |
|---|---|
| Companion | Feed, play, groom or errand is ready. **Red** if your companion is hungry or overdue. |
| Cat Café | Pet or brush is ready. |
| Purrse | Tuna, Catnip Tea or Yarn is off cooldown and in stock. |
| Crew | A crew job just returned. |
| Crimes | Nerve is full, or the crew chain is about to expire (**red**). |
| Cat Tree | Energy is full. |

### Mini-HUD bar
A thin bar pinned to the top or bottom of the screen (or hidden). In a narrow window it wraps onto a second line instead of cutting off. It shows:
- Energy, Nerve and Happy, with a countdown to full
- Tuna, Catnip Tea, Yarn and Café cooldowns, plus today's usage counts
- Companion status, the crew chain fuse and your active crew job
- Net worth and the countdown to the daily reset
- A **booster sync** indicator: is your Tuna/Tea cooldown going to finish before or after Energy hits 100%?

Click any pill to jump to that page.

### On your phone
On small screens Hiss & Tell switches to a phone layout automatically:
- **One-line bar.** A crow button (with your unread alert count) plus chips for only the things you can act on right now, like "Tea ready" or "Chain dies in 1m 40s". When nothing's ready, it shows what's next. With "Energy, Nerve, Happy & net worth in the bar" switched on, those follow as quiet chips. Swipe the chips sideways if there are a lot.
- **One way in.** Tap the crow to open Hiss & Tell. Nothing sits on top of the game's header or its bottom tabs.
- **Panels fold up.** Helper panels inside game pages shrink to a single line (e.g. "★ Best: Gallery night · $153/Nerve"). Tap to open, tap again to close. Hiss & Tell remembers which ones you opened.
- **Alert cards** appear one at a time at the bottom, just above the game's tabs.
- **The drawer** opens full screen, with bigger buttons and tabs you can swipe.

Change it in **Crow settings › Layout**: Auto, Always phone, or Always full.

### Essentials or Everything
The first time you load the script, it asks how much you want on screen:
- **Essentials:** alerts and the bar of things that are ready. Game pages are left alone.
- **Everything:** every timer, Energy/Nerve/Happy, net worth, and the helper panels on the Gym, Crimes, Shop, Purrse, Crew, Stocks, Trading and profile pages.

You can switch any time in **Crow settings**, or turn the helper panels and the Energy/Nerve/Happy pills on and off one by one.

### Timers & daily habits
- Live countdowns for consumable cooldowns. The script learns them from your Purrse.
- Daily usage counts for limited items like Premium Tuna and Catnip Tea.
- A dedicated Ball of Yarn tracker, covering both the item cooldown and companion playtime.
- Cat Café and Companion timers.
- Exactly when each bar will hit 100%.
- Daily reset countdown, with a chore checklist that ticks itself off.

### Shop, stocks & money
- **Price history:** a chart for every shop item, built from prices you've seen.
- **Price-drop and target alerts:** set a maximum buy price per item and get pinged when it's met.
- **Stock tracker:** trend charts plus recorded highs and lows.
- **Stock perk calculator:** what it costs right now to buy enough shares for a company's perk.
- **Trading profit calculator:** includes listing fees and tax, so you see the real margin before you flip.
- **Cost per stat:** live $/Energy and $/Happy for consumables.
- **Net worth snapshot:** cash, bank, deposits, stocks and inventory, with a sparkline over time.
- **Quick-fill buy buttons:** `+5`, `+10`, *Fill Capacity* and *Max Affordable* fill in the quantity box. **You still click Buy yourself.**

### Gym & crime
- **Gym efficiency highlighting:** each stat is marked green if your current gym is your best for it, red if you own a better one.
- **Best-gym shortcut:** one click takes you to the Cat Tree. The door you need glows gold, first the gym hall door, then your best owned gym for that stat. **You click it yourself.** Hiss & Tell never presses the game's buttons for you.
- **Milestone estimator:** how many sessions, or days of natural Energy, until your next stat goal or gym unlock.
- **Next-gym progress:** total energy trained, what the next gym opens at, and how much is left to go.
- **Stat ratio balancer:** pick a build (Balanced, Glass Cannon, Tank, Dodge & Dex, or custom) and see which stat is lagging.
- **Crime readiness guidance** on the crimes page, including the best spot for each crime at the current odds and the spot with the highest pay.
- **Crime log:** your own attempts per crime, showing success rate, crit fails and cash per nerve.

### Crew & social
- Crew chain countdown with milestone tracking.
- Crew job return timers.
- **Player notes & tags:** attach private notes and color-coded tags (*Trusted Trader*, *Chain Partner*, *Shiny Target*, *Crew Ally*, *Avoid / Whale*) to any player. The tags also show up in the player directory lists.

### Keyboard shortcuts
These are single keys and are ignored while you're typing in a text box. You can remap them, or turn them all off, in Settings.

| Key | Goes to |
|---|---|
| `H` | Open / close the Hiss & Tell drawer |
| `P` | Purrse |
| `G` | Cat Tree (gym) |
| `C` | Crimes |
| `S` | Whiskers & Co. (shop) |
| `W` | Crew |
| `X` | Claw Street Exchange (stocks) |
| `T` | Trading |
| `F` | Cat Café |
| `O` | Companion |
| `M` | The Mews |
| `Esc` | Close the drawer |

### Backup & sync
- **Export / import** your settings, price targets, history and player notes as a JSON file.
- **Optional GitHub Gist sync** keeps your desktop and phone in step. It uses a private Gist and your own token.

---

## 📦 Install

1. Install a userscript manager such as **[Tampermonkey](https://www.tampermonkey.net/)**.
2. Click **Install** on this page.
3. Open [meowstreets.com](https://meowstreets.com). A **Hiss & Tell** button appears in the left sidebar, plus a floating crow button.
4. Open the drawer, go to the **Crow** (Settings) tab, and switch off any alerts you don't want.

> **About sound:** browsers block audio until you've clicked or pressed a key on the page at least once. After that first interaction, alerts play normally. Hit **🎵 Test Chime** in Settings to check it.

---

## 🔒 Privacy & permissions

Everything the script records stays in your own browser storage. There is no tracking and no outside server, apart from GitHub, and only if you turn on Gist sync.

| Permission | Why it's needed |
|---|---|
| `GM_setValue` / `GM_getValue` | Saves your settings and history locally. |
| `GM_notification` | Desktop notifications for alerts. |
| `GM_xmlhttpRequest` + `@connect api.github.com` | **Gist sync only.** Talks to GitHub when you press Push or Pull, and never otherwise. |
| `unsafeWindow` | Lets the script see the game's own data responses so it doesn't have to request them itself. |

**About your GitHub token:**
- The token is stored only in your browser.
- It is **never** included in exported backups or in the Gist itself.
- Use a token with **only the `gist` scope**.

---

## 🐾 Playing by the rules

The MeowStreets City Rules allow scripts that read the page or change how it looks, and ban automated actions. Hiss & Tell is built around that:

- It **reads** the game data your browser already receives, and changes how pages look.
- It **never** buys, trains, attacks, runs crimes or takes any other game action by itself.
- It **never clicks the game's buttons for you.** Shortcuts take you to a page and highlight what to click. Quick-fill only types a number into the quantity box. Every buy, train, switch or attack is your own click.
- **Background refresh:** to keep timers accurate when you're idle, it requests your game state **about once a minute**. Only one tab does this, no matter how many are open, and it backs off when errors happen. You can turn this off in Settings (*60s Cross-Tab Poller*).

If MeowStreets staff ever ask for something to be changed, it will be.

---

## ⚠️ Known limitations

- Timers are only as fresh as the latest game data, normally under a minute old.
- Daily counts and the reset countdown assume the daily reset happens at **midnight UTC**.
- Developed and tested with Tampermonkey. Other userscript managers may work but aren't tested.

---

## 📝 Changelog

**1.2.0**
- **New city timers & alerts (all toggleable in Crow Settings):** Education course completion & idle-seat reminders, Feline Bank CD maturity, Purrfessions shifts, Heists, Jail/Vet release, active Bounty warnings, direct Trades waiting on you, and opt-in alerts for unread Meowl mail and claimable Contracts / unspent Merits.
- **Pause full-bar alerts while locked up:** New toggle (on by default) to silence Energy/Nerve full warnings while you're in Purrgatory or at the Vet.
- **City status HUD pills & sidebar attention dots:** Optional HUD bar pills (toggleable under Crow Settings › Layout) and left-menu dots for Education, Bank CDs, Shifts, Heists, Contracts, Merits, Trades, Meowl, and active Bounties.
- **Server-accurate daily tallies & live Trading fees:** Daily consumable counts and caps now sync directly from the game's `usedToday` and `rules`, and both Trading profit calculators pull your live fee rate with an **Anon** listing fee toggle.
- **Stocks & Gym updates:** Passively captures `/api/stocks/chart` history for stock sparklines and highs/lows, shows stock perk settle countdowns (`perkStartsAt`), and surfaces secondary gym stat bonuses (`gym.also`) on the Cat Tree and Gym/Crime tab.
- **Directory tags & shortcuts:** Player dossier tags now show up on `/hiss-list` and `/purrgatory` in addition to `/players`, and default keyboard shortcuts now include Education (`E`), Bank (`B`), Heists (`J`), Hiss List (`L`), Meowl (`I`), Merits (`R`), and Pier Nine (`N`).

**1.1.5**
- Fixed in-page panels (Gym & Stat Advisor on `/cat-tree`, Crime Readiness on `/crimes`, Stock Perks on `/claw-street-ex`, and Whiskers cost-per-stat badges) disappearing after navigating until you refreshed the page, following MeowStreets' delta state update (`X-Meow-Have` / `_h`) and lazy-loaded pages.
- Fixed the Trading Profit Calculator on `/trading` and the SHAT Dossier box on player profiles (`/cat/<id>`), which had stopped appearing after layout updates on those pages.

**1.1.4**
- Fixed the tag dropdown in the SHAT Dossier box on player profiles closing as soon as you opened it. A half-typed note there no longer gets wiped either.
- The drawer no longer rebuilds itself under an open dropdown or a field you're typing in when fresh game data arrives.

**1.1.3**
- Fixed game pages loading wider than the screen on phones (most visibly the Purrse), which forced you to zoom out. A long helper-panel line was stretching the page; it now cuts off with "…" as intended.
- Fixed the badges on crime cards, which had stopped appearing after a change to the game's Crimes page.
- The "best $/Nerve" pick no longer recommends a crime you can't run right now (missing tool, nothing open). Crimes you're only short of Nerve for still count.
- New: progress to your next gym. The Cat Tree panel and the Gym/Crime tab show your total energy trained, the amount the next gym opens at, how much is left, and roughly how many days of natural Energy that is.

**1.1.2**
- Crimes now use each crime's individual spots. The crime ledger and the badges on crime cards show the best spot at the current odds, with its real pay range, and name the highest-paying spot when that's a different one. On a crime's own page, the panel ranks every spot by expected cash per Nerve.
- The "Energy, Nerve, Happy & net worth in the bar" switch now works in the phone layout too. They appear as quiet chips after the things that are ready; swipe the bar sideways to see them.
- Crew chain: after today's longest chain has died, the "dying" warning now comes back as soon as the new chain is halfway to the next milestone your crew can still earn today, instead of waiting until it passes today's best.

**1.1.1**
- Fixed the "Crew chain dying" alert firing again every time a crewmate added a hit. It also no longer fires in the last minutes before the 00:00 UTC daily reset, since there's no way to save the chain then. The bar shows "resets" with the countdown instead.
- Once today's longest crew chain has died, a new shorter chain no longer sets off the "dying" warning. Warnings come back when the new chain passes today's best. Today's best comes from the same crew data as the game's Chain window. The Crew page shows it too. Turn this off under Crow settings › Alert Types › "Only warn if it's today's longest chain".
- Chain milestones now match the game: they count today's links (since 00:00 UTC), use the game's own milestone list, and skip milestones your crew has already been paid for today. The bar shows the next milestone you can still earn.

**1.1.0**
- New phone layout: a one-line bar showing only what's ready, a single crow button, panels that fold to one line, alert cards above the game's bottom tabs, and a full-screen drawer. It turns on automatically on small screens; change it under Crow settings › Layout.
- New first-run choice between **Essentials** and **Everything**.
- New switches for the helper panels inside game pages and for the Energy/Nerve/Happy pills in the bar.
- Plainer bar labels: "Energy", "Nerve" and "Happy" instead of E/N/H; "Ready · 6 left" and "None left" instead of "Ready (6)" and "(×0)"; "2 today" instead of "[2]".
- Explainer lines on the Crimes and Shop panels now show only the first time.
- The alert sound is now the chime by default. Everyone using the cat hiss is moved to the chime once (muted players stay muted). You can still pick the hiss in Crow settings, and that choice sticks.

**1.0.11**
- Tidied the sound option label in Settings.

**1.0.10**
- Mini-HUD pills no longer change size as their timers tick, so the bar stays still.

**1.0.9**
- Added a divider in the Mini-HUD between the timers and the Net Worth / Reset / Settings pills.

**1.0.8**
- Tidier Mini-HUD wrapping. All the pills now flow together, so Net Worth, Reset and Settings no longer end up stranded on a line of their own.
- Removed stray spacing in the chain countdown.

**1.0.7**
- The Mini-HUD bar now wraps onto extra lines in narrow windows, such as a browser on half the screen, instead of cutting off. The page and pop-up alerts shift down to match.

**1.0.6**
- The best-gym shortcut no longer clicks the game's gym buttons. It takes you to the Cat Tree and makes the right door glow, and you pick the gym yourself.
- Licensed under MIT.

**1.0.5**
- Chain alerts, the chain HUD pill and the dying-chain menu dot now send you to **Crimes** instead of Crew.

**1.0.4**
- Fixed crew job badges flashing between "Complete" and "Ready!".
- The crew job list now shows only running jobs and jobs that finished in the last hour, instead of every past run.

**1.0.3**
- New: **left-menu attention dots** for pages that need you. Pulsing red means urgent, such as a hungry companion.

**1.0.2**
- New: per-type alert switches in Settings.
- Mews alerts are now **off by default**. Existing installs are switched off once.

**1.0.1**
- **Cat hiss now actually plays.** The site's security policy was blocking it, so you heard the chime instead.
- Gist sync now works. The same security policy was blocking it.
- Your GitHub token is no longer written into backups or the Gist.
- Fixed timer alerts being lost when two timers finished close together.
- Fixed duplicate alerts when several tabs are open.
- Fixed pages re-rendering constantly, and history being overwritten between tabs.
- A smaller embedded sound file and other small fixes.

**1.0.0**
- First release.

---

## 📜 License & credits

- **Inspired by [Furrensics - MeowStreets](https://greasyfork.org/en/scripts/598438-furrensics-meowstreets) by Queen Warly-Woo.** Hiss & Tell is an independent, from-scratch script, but several of its features follow Furrensics' lead. Go check it out and show it some love. 🐾
- **License:** [MIT](https://opensource.org/licenses/MIT). Copy it, fork it, remix it.
- **Cat hiss sound:** created by the author with ElevenLabs, and included with the script.

*Hiss & Tell is brought to you by SHAT, the Shiny Hoard Avian Team: a murder of crows with a treasury problem. If it's shiny, we're watching it. 🪙*
