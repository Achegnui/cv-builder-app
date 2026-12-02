This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## CV Builder: project rules (added by setup script)
Product: a mobile app that builds CVs in the format each country needs, with an
honest AI, a fact vault, a CV Doctor, job-fit checks, and fair one-time pricing.
Stack: Expo, React Native, TypeScript (strict), Expo Router. Do not upgrade the
Expo SDK or React Native. Install Expo packages with `npx expo install`.
Frontend first: use local sample data and a local store. No backend, no real
payments, no real AI calls yet.
Design source of truth: docs/design/ (open cv-builder-all-screens.html and any
PNG frames before building a screen). Screens are numbered 01 to 35.
Theme: every color, font size and spacing value comes from src/theme. Never
hard-code them in screens. See docs/design/tokens.md.
Rules: touch targets at least 48 px. Every input has a visible label. Status is
shown with text as well as color. Reusable pieces live in src/components.
Work one section per task. Do not edit unrelated files. After each task run the
type-check and lint, then update HANDOFF.md.

## Git routine (every prompt)
NN is the two-digit prompt number and name is a short lowercase name.
START of the prompt:
1. If there are uncommitted changes, stop and ask me.
2. git switch main, then git pull origin main
3. git switch -c feature/prompt-NN-name
END of the prompt:
1. Run npx tsc --noEmit and the lint script if one exists. Fix any failure.
   Never commit code that fails.
2. Update HANDOFF.md (tick finished screens, note decisions).
3. git status. Stage only intended files. Never stage .env files, node_modules,
   .tsupgrader, *.lnk files or build output. Add anything unwanted to .gitignore.
4. git commit -m "Prompt NN: <short description>"
5. git tag -a prompt-NN-name -m "Prompt NN done: <short description>"
   (if that tag exists, use prompt-NN-name-v2)
6. git push -u origin HEAD, then git push origin prompt-NN-name
7. Merge into main: git switch main, git pull origin main, then
   git merge --no-ff feature/prompt-NN-name -m "Merge prompt NN: name"
   If there is a conflict: run git merge --abort, stop, and show me.
8. On main, run npx tsc --noEmit again. If it fails, stop and do not push main.
9. git push origin main
10. Show git log --oneline -5, git tag --list "prompt-*", and git status.
Safety: never use --force or reset --hard. Never delete branches or tags. Never
upgrade dependencies. If any git command fails, stop and show me the exact
error. Leave me on main when done.