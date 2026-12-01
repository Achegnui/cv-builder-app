# Prompts for Copilot (Agent mode). Run them in order, one at a time.
Before each one: attach docs/design/cv-builder-all-screens.html and, if you
have them, the PNG frames for that section. Start a new chat for each prompt.

## Prompt 1: foundation
Read AGENTS.md and docs/design/tokens.md. Remove the default template's example
screens and components, keeping a minimal app/_layout.tsx. Create src/theme with
the colors, fonts (load Inter and Space Grotesk with expo-font and the
@expo-google-fonts packages) and spacing. Create these components in
src/components: Button (primary and ghost), Card, TextField with label,
Chip, StatusTag, ScreenHeader with a back button, BottomNav, and Icon
(wrapping lucide-react-native). Show them all on one temporary dev screen.
Do not build real screens. Run the type-check and tell me how to run the app.

## Prompt 2: navigation shell
Using Expo Router, create a route for every screen numbered 01 to 35 in
docs/design/cv-builder-all-screens.html, as placeholder screens showing their
number and name. Put the four main tabs (Home, CVs, Vault, Me) in a (tabs)
group using the BottomNav look from the design. Group the rest by section:
welcome, profile, export, doctor, jobfit, coach, account. Do not style
the placeholders. Update HANDOFF.md.

## Prompt 3: Welcome section (01 to 05)
Build screens 01 to 05 to match the design, using only shared components.
Splash goes to Welcome after a short delay. Get started goes to Language, then
Sign up. Sign up goes to the Home tab with no real authentication. Store the
chosen language (English or French) in a small persisted store.

## Prompt 4: Home (06 to 08)
Build screens 06 to 08. Create a zustand store in src/store with persisted sample
data: three CVs, 12 vault facts, a CV health score of 82 with two issues.
Dashboard reads from the store. My CVs lists the CVs with a status tag.
New CV lets the user pick a format (US, UK, German, Europass, Academic,
Technical) and shows a one-line note about that format.

## Prompt 5: Profile (09 to 17)
Build screens 09 to 17 with react-hook-form and zod. Store the profile in the
persisted store. The hub shows real completion based on filled sections.
Education keeps Classification and GPA as separate fields. Experience supports
add, edit and reorder. Skills are grouped chips. Projects need a stack, link
and one result. More sections covers certifications, awards, languages,
publications and grants. Every Save returns to the hub.

## Prompt 6: Design and export (18 to 22)
Build screens 18 to 22. Templates and Style change a live preview. Preview has a
US / UK / German switch that shows or hides the photo and date of birth, with
a warning card explaining it. Export blocks while a placeholder is left and
shows watermark text for the free version. Download buttons are stubs for now.
Download goes to Pricing (33), and Receipt (22) appears after the fake payment.

## Prompt 7: CV Doctor and Vault (23 to 26)
Build screens 23 to 26 with simple rule-based checks over the stored profile:
duplicate employers, a classification stored in the GPA field, mixed date
formats, overlapping or impossible dates. Each finding opens an issue detail with
a fix action that edits the store. The Vault lists facts with a verified switch,
and Add fact saves a new one.

## Prompt 8: Job fit (27 to 30)
Build screens 27 to 30 with local keyword matching only (no AI call). Compare
words from the pasted posting with skills, experience and verified vault facts.
Show strong, partial and gap results with the evidence for each. The fit score
is labeled an honest estimate. Before and after suggestions may only use
verified vault facts. Accept and Reject update the stored CV text.

## Prompt 9: Coach and account (31 to 35)
Build screens 31 to 35. Coach asks scripted interview questions and never writes
the answer for the user. Review flags answers that are too long or missing a
result. Pricing and Checkout use fake data and a fake success. Settings has
language, a data toggle, and a Delete all my data action that clears the store
after a confirmation.

## Prompt 10: polish
Do an accessibility pass: labels, contrast, focus order, touch target sizes,
screen reader names for icons. Add empty, loading and error states. Make sure
all text can switch between English and French. Fix every type and lint error.
Then implement real PDF export from the preview using expo-print and expo-sharing.