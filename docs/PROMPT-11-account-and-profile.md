# Prompt 11: accounts, profile, CV editing, greeting and app tour

Before you start:
1. Replace docs/design/cv-builder-all-screens.html with the new file (42 screens).
   New screens: 36 Log in, 37 Check email, 38 CV detail, 39 Account, 40 Privacy,
   41 and 42 App tour. Changed screens: 04 Sign up, 06 Dashboard, 35 Me.
2. Install: npx expo install expo-image-picker expo-file-system expo-secure-store
3. Run the sub-prompts one at a time, each in a new chat. Attach the HTML file each time.
4. Auth here is a MOCK. Real accounts come in the backend phase (Supabase, Appwrite
   or Firebase). Never store a password in the app. Keep every mock clearly marked.

---

## 11a: sign up, log in, forgot password (screens 04, 36, 05, 37)
Build screens 04 Sign up, 36 Log in, 05 Reset password and 37 Check your email to
match the design. Use react-hook-form and zod.
- Sign up: Name (min 2 characters), Email (valid), Password (min 8), Confirm password
  (must match). Show inline error text under each field and a show/hide password
  control. A "Log in" link goes to 36.
- Log in: Email and Password, a "Forgot password?" link to 05, and a link to Sign up.
- Reset: Email field, "Send reset link" goes to 37. 37 has "Open email app",
  "Resend link" and "Back to log in".
- Create src/store/auth.ts (zustand, persisted): user { id, name, email, photoUri },
  isLoggedIn, hasSeenTour, and actions signUp, logIn, logOut, updateProfile,
  requestReset. MOCK behavior: signUp saves name and email only. logIn succeeds if
  the email was registered on this device and the password has 8+ characters.
  Do not store passwords anywhere. Add a TODO comment to replace this with a real
  auth provider.
- Route guard: the splash screen goes to Home if logged in, otherwise to Welcome.
- Disable the submit button while submitting, handle the keyboard so inputs are
  never covered, and give every error a text message.

## 11b: greeting and clickable issues (screen 06)
Update the Dashboard to match screen 06.
- Greeting from the time of day using the device clock: 05:00 to 11:59 "Good
  morning", 12:00 to 16:59 "Good afternoon", otherwise "Good evening". Add the
  user's first name from the auth store, for example "Good morning, Alex".
  Put the logic in src/lib/greeting.ts with unit-testable pure functions.
- The health card opens CV Doctor (23). Each issue row opens that issue's detail
  (24). The "2 issues to fix" count and rows come from the real Doctor results.
  "Check a job posting" opens 27.
- Rows need a 48 px minimum height, accessibilityRole="button" and a clear label.

## 11c: Me tab, account and privacy (screens 35, 39, 40)
Replace Settings with the profile tab in screen 35.
- Avatar: expo-image-picker (ask permission, square crop). Copy the chosen image
  into the app's document directory so it survives restarts, and save its path in the
  auth store. Show initials when there is no photo. Show the name and email from the
  auth store.
- Rows: Account opens 39, Privacy opens 40, Language, App tour (replay), and Log out
  (with a confirmation).
- Account (39): edit name, email shown read-only with the helper text, a Change
  password row (mock screen for now), and Delete my data with a confirmation that
  clears the store.
- Privacy (40): render the text from src/content/privacy.ts so it is easy to edit.
  Sections: what we store, how AI uses your facts, your control. Show a "Draft" tag.
  Add "Download my data" (export the profile and CVs as a JSON file with expo-sharing)
  and "Delete all my data".

## 11d: clickable CVs and editing (screens 07, 38)
- My CVs: every card is tappable and opens screen 38 CV detail (route /cv/[id]).
- CV detail: shows name, format, last edited, and rows for Edit information, Change
  format, Template and style, CV Doctor and Preview and export, plus Duplicate and
  Delete (with confirmation).
- Edit information opens the Profile hub (09). The profile is shared by every CV
  (the plan says one profile, many formats). A CV only stores its format, template
  and style choices. Saving any profile change updates every CV's "edited" time.
- Store cvs as { id, name, regionId, templateId, style, updatedAt }.

## 11e: guided app tour (screens 41, 42)
Build the first-run tour shown in screens 41 and 42.
- Show it once after the first login (hasSeenTour in the auth store), and replay it
  from Me, App tour.
- 4 steps: health card (Dashboard), CVs tab, Vault tab, Me tab. Each step dims the
  screen, cuts a spotlight around the target (measure the element with a ref), and
  shows a tooltip with title, one sentence, progress dots, Skip tour and Next
  (Done on the last step).
- Animation with react-native-reanimated (use it if already installed): the
  spotlight ring pulses and a small arrow bounces toward the target. If the
  user's device has reduce-motion turned on, turn the animations off.
- Accessibility: Skip is always visible, each step is announced to screen readers,
  and the tour never blocks the user from leaving.

---
End of every sub-prompt: follow the Git routine in AGENTS.md.
Prompt numbers: 11a auth, 11b greeting, 11c profile, 11d cvs, 11e tour.
