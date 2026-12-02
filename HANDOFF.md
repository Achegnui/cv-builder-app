# HANDOFF

Update this file at the end of every task. Mark screens done and note decisions.

## Screens (design numbers 01 to 35)
- [x] Welcome: 01 Splash, 02 Welcome, 03 Language, 04 Sign up, 05 Reset
- [ ] Home: 06 Dashboard, 07 My CVs, 08 New CV
- [ ] Profile: 09 Hub, 10 Personal, 11 Summary, 12 Experience, 13 Edit role,
      14 Education, 15 Skills, 16 Projects, 17 More sections
- [ ] Design and export: 18 Templates, 19 Style, 20 Preview, 21 Export, 22 Receipt
- [ ] Doctor and Vault: 23 Doctor, 24 Issue, 25 Vault, 26 Add fact
- [ ] Job fit: 27 Paste, 28 Gap report, 29 Fit check, 30 Before and after
- [ ] Coach and account: 31 Coach, 32 Review, 33 Pricing, 34 Checkout, 35 Settings

## Decisions
- TypeScript upgraded from 6.0.3 to 7.0.2; React/React Native peer group remained unchanged because React upgrade guidance excludes React Native apps.
- Added a Vitest web-home smoke test for dependency-upgrade runtime validation.
- Replaced the Expo starter examples with a minimal font-loading router layout and shared design-system components. Screens 01 to 05 implement the onboarding flow; screens 06 to 35 remain numbered placeholders, organized into Expo Router section groups; the four main tabs use the shared BottomNav component.
- Tab routes are 06 Dashboard, 07 My CVs, 25 Vault, and 35 Settings. Screen 08 New CV is grouped under `(home)`, and the root route redirects to 01 Splash; the Home tab uses `/home` to avoid a duplicate root index path.
- Onboarding stores the selected language in AsyncStorage. Sign-up and phone continuation navigate to the Home tab without real authentication; password reset is presented as unavailable in the local demo.
- Expo lint tooling was initialized for validation, but the Expo ESLint parser currently crashes with TypeScript 7 (`TypeFlags.Intrinsic` is unavailable).
- Set Expo Router async routes to production-only because SDK 58's default async web routes caused a development server-render error in web development.

## Next
Prompt 3 in docs/PROMPTS.md