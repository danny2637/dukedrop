# DukeDrop

A mobile-first PWA that helps James Madison University students find small, low-pressure hangouts ("drops") and check in with Duke Dog every day. It's a make-a-thon demo: everything runs in the browser on fake data. There's no backend, real login or real push notifications.

**Live:** https://sidequest-jmu.vercel.app · **Repo:** https://github.com/danny2637/sidequest-jmu

Every push to `main` deploys automatically to Vercel.

## Run locally

```bash
git clone https://github.com/danny2637/sidequest-jmu.git && cd sidequest-jmu
npm install
npm run dev        # http://localhost:5173
```

To try it on your phone over Wi-Fi, run `npm run dev -- --host` and open the Network URL it prints.

## What's in the demo

- **Onboarding:** JMU email with fake verification (any 6-digit code works), year and major (all JMU majors), classes typed in by the student (class number, days, time, optional professor; nothing is pulled from MyMadison), profile photo, and a long interest survey (housing, getting around, interests, vibes, group size, what they hope to find).
- **Drops feed:** search, time tabs (next hour / tonight / weekend / anytime), filters (group size, duration, vibe, activity type, open spots, fits my class schedule), hashtags, live countdowns.
- **Drop page:** real OpenStreetMap map and directions, host and co-hosts, group chat, photos, share, report or block, and a full-screen check-in (GPS when allowed → "is this the drop?" → group photo).
- **Host:** typed-in host questions plus safety rules, then a create form with map pin drop, place search, co-hosts, and warnings when the time overlaps your classes or another drop you joined.
- **Duke:** the daily check-in pops up the first time you open the app each day. Duke then asks about mood, sleep, today's classes (the ones the student added), social battery and plans, and suggests drops. After that it's a chat you can come back to.
- **Forum:** hashtags, search, sort (newest / most replies / unanswered), time and "my posts" filters, replies.
- **Profile:** photo, bio, interests, your classes (visible only to you, editable in Settings), photo gallery, drops you're hosting and going to.
- **Settings:** edit profile, classes and interests, drop alerts, dark mode, blocked users, accounts on this device, demo tools.
- **Emergency** (shield button): 911, JMU Police, Counseling Center, 988, nearby services, and a report form.

## Demoing host → join with two accounts

1. Sign up as the first student.
2. Settings → **Add account** → sign up as a second student.
3. Open the app in a **second browser tab**. Each tab stays signed in to its own account, and changes show up in the other tab instantly.
4. Host a drop in one tab. The other tab gets a "New drop nearby" alert, and can join and chat live.

Other demo tricks: tap the DukeDrop logo 3 times fast for a drop alert. Settings → Demo tools has "Replay morning check-in", "Simulate 3 host reports" (posting gets paused), and "Reset demo".

## Where to edit things

| What | File |
| --- | --- |
| All demo data: drops, places (OpenStreetMap coordinates), people, forum posts, majors, hashtags, emergency numbers | `src/data/mock.ts` |
| Duke Dog's conversation and suggestions | `src/lib/duke.ts` |
| Adding and checking classes | `src/components/ClassEditor.tsx` + `src/lib/classes.ts` |
| App name and demo alert drop | `src/config.ts` (also `index.html` and `public/manifest.json`) |
| Logo and app icons | `public/logo.png` (header wordmark) and `public/icons/` (Duke Dog map pin from the logo) |
| Colors and dark mode | `src/index.css` + `tailwind.config.js` |
| App state and saving | `src/store/AppStore.tsx` |

Emergency numbers come from jmu.edu: JMU Police 540-568-6911 (non-emergency 540-568-6913) and the Counseling Center 540-568-6552.

## Notes

Everything is saved in the browser's localStorage. Accounts, drops and chats are shared between tabs on the same device but not across phones. Syncing across phones would need a small backend; that's the next step after the demo. Map tiles come from OpenStreetMap.
