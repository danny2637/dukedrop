# SideQuest for JMU 🐾

A mobile-first PWA that helps James Madison University students find small, low-pressure meetups ("side quests"). It's a hackathon demo: everything runs on fake data in the browser. There's no backend, no real login, and no real push notifications.

**Live:** https://sidequest-jmu.vercel.app · **Repo:** https://github.com/danny2637/sidequest-jmu

Every push to `main` deploys automatically to Vercel.

## Run locally

```bash
git clone https://github.com/danny2637/sidequest-jmu.git && cd sidequest-jmu
npm install
npm run dev        # http://localhost:5173
```

To try it on your phone over Wi-Fi, run `npm run dev -- --host` and open the Network URL it prints.

Production build and preview:

```bash
npm run build      # outputs dist/
npm run preview
```

## Deploy (static site)

The app uses hash routing (`/#/quest/q-cookout`) and relative asset paths, so `dist/` works on any static host with no rewrite rules.

- **Vercel:** import the repo. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
- **Netlify:** build command `npm run build`, publish directory `dist`. You can also drag `dist/` into app.netlify.com/drop.
- **GitHub Pages:** run `npm run build`, then push `dist/` to a `gh-pages` branch (for example with `npx gh-pages -d dist`).

Once it's deployed over HTTPS, open it on a phone and choose **Add to Home Screen**. The manifest and service worker make it open standalone.

## Where to edit things

| What | File |
| --- | --- |
| **All mock data** (quests, people, forum posts, stamps, crew, emergency numbers, nearby services, host rules) | `src/data/mock.ts` |
| App name / tagline | `src/config.ts` (also `index.html` `<title>` and `public/manifest.json`) |
| Emergency phone numbers (**TODO: replace the placeholders**) | `EMERGENCY_CONTACTS` in `src/data/mock.ts` |
| Colors / dark mode tokens | `src/index.css` (`:root` and `.dark`) + `tailwind.config.js` |
| App state + localStorage persistence | `src/store/AppStore.tsx` |
| PWA icons | `scripts/make-icons.mjs` → `public/icons/` (run `node scripts/make-icons.mjs`) |

Quest start times are computed relative to the moment the app loads (some within the hour, some tonight, some this weekend), so countdowns always look live.

## Demo script

1. **Onboarding:** Get started → Log in with JMU → pick interests → pick comfort level.
2. **Quests feed:** try the time filters and tag chips. Join a quest and watch "spots left" drop.
3. **Quest drop:** wait 20 seconds on the feed, or **tap the app name 3 times**. Join from the banner to go straight to the Cookout run.
4. **Quest detail:** chat with the group, use Share (copies time and location), then **Check in**: confirm location → "Is this the event?" → take or upload a group photo → the stamp lands in your Passport.
5. **Check-in tab:** pick a mood. 4–5 shows a streak celebration, 3 suggests a chill quest, 1–2 shows a gentle card with a link to talk to someone.
6. **Host:** Profile → Host (or the Host button on the feed). Fill in the questionnaire, then create a quest. It shows up in the feed right away. Open quests need at least 3 people.
7. **Profile → Demo tools:** trigger a quest drop, simulate 3 host reports (posting paused), toggle dark mode, or **Reset demo**.

## Project structure

```
src/
  components/   QuestCard, TagChip, LevelBadge, CountdownPill, Stamp, NotificationBanner,
                TabBar, TopBar, PixelScene, Sheet, Toast, Avatar, Badges, Toggle, Icon
  pages/        Welcome, Feed, QuestDetail, Host, Forum, ForumPost, Checkin,
                Passport, Crew, Emergency, Profile
  data/mock.ts  all fake data
  store/        app state (React context + localStorage)
  lib/          time helpers, image downscaling, useNow hook
public/         manifest.json, sw.js, icons
```

## Privacy notes

Daily check-in answers and journal notes are saved only in this browser's localStorage. Photos are downscaled before they're saved. **Reset demo** clears everything.
