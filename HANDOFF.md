# HANDOFF

Update this file at the end of every task. Mark screens done and note decisions.

## Screens (design numbers 01 to 37)
- [x] Welcome and auth: 01 Splash, 02 Welcome, 03 Language, 04 Sign up, 05 Reset, 36 Log in, 37 Check email, 48 Confirm email, 49 Email confirmed, 50 Set new password, 51 Link expired
- [x] Home: 06 Dashboard, 07 My CVs, 08 New CV, 38 CV detail
- [x] Profile: 09 Hub, 10 Personal, 11 Summary, 12 Experience, 13 Edit role,
      14 Education, 15 Skills, 16 Projects, 17 More sections
- [x] Design and export: 18 Templates, 19 Style, 20 Preview, 21 Export, 22 Receipt, 46 Fonts
- [x] Doctor and Vault: 23 Doctor, 24 Issue, 25 Vault, 26 Add fact
- [x] Job fit: 27 Paste, 28 Gap report, 29 Fit check, 30 Before and after, 47 Compare with a job
- [x] Coach and Me: 31 Coach, 32 Review, 35 Me, 39 Account, 40 Privacy
- [x] Account export flow: 33 Pricing, 34 Checkout, 52 Waiting for payment, 53 Payment not completed, 21 Export, 22 Receipt
- [x] Guided app tour and Profile setup: 41 Tour 1, 42 Tour 2, 43 Profile setup, 44 Import an existing CV, 45 Review what we found
- [x] Job tracker: status counts, filters, overdue follow-ups, detail editing and delete confirmation

## Decisions
- Prompt 11a adds a device-local mock auth store that persists account details but never passwords, validated sign-up/login/reset screens, and splash routing based on saved login state. Password reset and auth remain clearly marked as demo-only; no reset email is sent.
- Auth persistence uses AsyncStorage on app clients and a no-op adapter during web server rendering, where browser storage is unavailable.
- TypeScript remains at 6.0.3; Prompt 10 did not upgrade TypeScript, Expo, or React Native.
- Added a Vitest web-home smoke test for dependency-upgrade runtime validation.
- Replaced the Expo starter examples with a minimal font-loading router layout and shared design-system components. Screens 01 to 08 implement the onboarding and home flows; remaining screens are organized into Expo Router section groups and their placeholders are replaced as each task is completed. The four main tabs use the shared BottomNav component.
- Tab routes are 06 Dashboard, 07 My CVs, 25 Vault, and 35 Settings. Screen 08 New CV is grouped under `(home)`, and the root route redirects to 01 Splash; the Home tab uses `/home` to avoid a duplicate root index path.
- Onboarding stores the selected language in AsyncStorage. Prompt 11a creates a device-local mock account and routes returning users to Home; reset screens explain that no email is sent.
- Screens 06 to 08 use a persisted Zustand sample store with three CVs, 12 vault facts, a health score of 82, and two health issues. New CV choices save a local CV and continue to the profile hub.
- Screens 09 to 17 use react-hook-form and Zod for profile forms, with profile data persisted in the existing Zustand store. Hub completion is calculated from seven completed sections; education stores classification and GPA separately; experience supports add, edit, remove, and reorder; skills are grouped chips; projects require a stack, URL, and result; extra sections store certifications, awards, languages, publications, and grants. Form saves return to the hub.
- Expo lint's TypeScript resolver cannot resolve the app's `@/` aliases; `import/namespace` and `import/no-unresolved` are disabled for TypeScript files because the compiler validates imported symbols.
- Set Expo Router async routes to production-only because SDK 58's default async web routes caused a development server-render error in web development.
- Screens 18 to 22 persist template, paper size, accent, spacing, print color, and country choices; country selection controls photo and date-of-birth preview fields. The profile hub opens Templates. Export requires a phone number and watermarks free previews. Screens 33 and 34 provide a local demo unlock that leads to the receipt; Word download remains a stub.
- Screens 23 to 26 analyze the saved profile for duplicate employers, GPA/classification mix-ups, mixed date formats, invalid ranges, and overlaps. Finding details merge duplicate roles, move classifications, normalize dates, or let the user correct dates; Evidence Vault facts can be verified or added locally.
- Screens 27 to 30 compare local posting keywords with saved skills, experience, and verified vault facts. The estimate is deterministic and labeled as honest; tailoring adds only exact verified fact text, and Accept/Reject persist the CV text and decision locally.
- Prompt 11b updates the Dashboard greeting from the device's local time and saved account name, links the health card and Doctor findings to their screens, and derives issue counts and rows from the Doctor results.
- Screens 31 and 32 run two scripted interview questions and store only the user's answers; deterministic review flags answers over 100 words and answers without a result indicator, without generating answer text.
- Screen 35 is the Me profile with a persistent local avatar, account/privacy navigation, language selection, tour replay entry, and confirmed logout. Screens 39 and 40 edit the account name, show email read-only, provide a mock password-change dialog, export profile/CVs as JSON, and confirm deletion of account and CV data. Screen 40 privacy copy lives in `src/content/privacy.ts`; the Draft tag remains explicit.
- Screen 35 clears `hasSeenTour` before returning to Home from App tour; the guided tour itself is implemented in Prompt 11e. Screens 33 and 34 show a clearly labeled demo price and fake checkout success; no payment is processed.
- Prompt 11d makes each CV card open its detail screen, stores format/template/style and last-edited time per CV, and keeps profile data shared. Profile saves refresh every CV timestamp; duplicate and confirmed delete actions operate on only the selected CV.
- Prompt 10 adds English/French UI localization, accessible labels and roles, loading/error/empty states, and a confirmed data reset that preserves the user's data-saving preference.
- PDF export renders the saved CV as HTML, creates and shares a PDF on native platforms, and opens a browser print window with that CV for Save as PDF on web. No actual payment, backend, or AI service was added.
- Added focused tests for PDF HTML generation, French localization (including empty states), and clearing personal store data.
- Prompt 11e adds the 4-step guided first-run app tour (`AppTourProvider` and `useAppTourTarget`) highlighting the Dashboard health card and the CVs, Vault, and Me bottom tabs, gated by `hasSeenTour` in `useAuthStore` and replayable from Me -> App tour, with Reanimated spotlight ring pulse and bouncing arrow animations disabled when reduce motion is enabled.

- Prompt 11e / CV Import Entry Points: added entry points to CV import (screens 44 and 45) from Vault (screen 25), Profile hub (screen 09), and Profile setup (screen 43) with `from` route params and return navigation, including Vault confirmation banner for added unverified facts.
- Added server plans and limits: `pro30`/`pro90` payments, exact once-only entitlement grants, plan/phone-matched pending reuse, Free insert limits for CVs and saved jobs, and per-function daily AI quotas (Free 3, Pro 20).
- Added the Free/Pro pricing UI with `pro30` and `pro90` checkout plan selection, checkout/waiting/receipt plan details, friendly limit states with Upgrade actions, and English/French plan copy. Free PDF exports now use a fixed, inline-SVG footer on every printed page; Pro PDF exports have no footer. Claude, cover letters, Word export, and share link are explicitly marked Coming soon.
- Corrected pending payment reuse to match `user_id`, plan, and `phone_last4`; fixed migration locks and upsert-safe insert trigger counts.
- Prompt: Education updated to support multiple entries (list view with add, edit, reorder, delete with confirmation; version migration; CV Doctor rules; job fit matching; PDF/preview export; import review save). Projects, Certifications, Awards, Languages, and Publications already supported multiple items.
- Added repository layer (`src/data/repositories/profileRepo.ts`, `src/data/repositories/cvRepo.ts`) and hooks (`src/data/hooks/index.ts`) with user scoping, and converted profile, CV, export, and dashboard screens to use the hooks without visual or behavior changes.
- Added repositories for vault and saved jobs (`src/data/repositories/vaultRepo.ts`, `src/data/repositories/jobRepo.ts`) and hooks (`src/data/hooks/index.ts`) with user scoping, and converted vault, doctor, summary, job fit (screens 27, 28, 29, 30, 47), import review, and dashboard screens to use the hooks without visual or behavior changes.
- Added repositories for authentication (`src/data/repositories/authRepo.ts`), settings (`src/data/repositories/settingsRepo.ts`), and CV import (`src/data/repositories/importRepo.ts`) and hooks (`useSession()`, `useAuthActions()`, `useLanguage()`, `useImport()`), and converted the root layout, onboarding/auth screens, Me tab, Account, Privacy, app tour, and dashboard greeting to use them.
- Export review fixes: embedded base64 `@font-face` rules for Inter, Arimo, Gelasio, Lora, Merriweather, Source Sans 3, and Playfair Display with in-memory caching and safe fallback/notice; added print CSS to prevent splitting job/education/project entries across pages and heading orphan prevention; implemented ATS-safe mode restrictions (blocking non-safe fonts with "Switch font", single-column layout, standard section names, and disclaimer text); aligned export region rules with preview (US and UK omit photo and date of birth; German includes them as appropriate); updated Word export button to "Word (coming soon)" and disabled, and removed "and Word" from Pricing screen and localization messages.
- Added self-naming for CVs on New CV screen (08) with React Hook Form and Zod validation (1-60 characters, required), decoupled name from format choice, added rename dialog/row on CV detail screen (38) via `cvRepo.updateCv`, sequential duplicate naming (`<name> (copy)`, `(copy 2)`), and sanitized PDF file exports based on CV name.
- Connected Supabase (`src/lib/supabase.ts`) with PKCE flow, encrypted session storage (AsyncStorage + SecureStore with AES-CTR via `aes-js`), AppState-driven auto-refresh control, `.env.example`, and a dev-only "Test connection" row on the Account screen.

- Replaced mock authentication with Supabase Auth (`src/lib/supabase.ts`), supporting sign-up with email confirmation, sign-in with password, password reset, deep linking for confirmation and reset (`auth/confirm`, `auth/reset`), session subscription via root layout, profile caching from database trigger, logout and account deletion clearing local stores and server rows.

- Switched email confirmation and password reset from deep links to 6-digit OTP codes via Supabase verifyOtp. Changed flowType to implicit, created OtpInput component, updated screens 04, 05, 36, 37, 48, 50, and 51, added recoveryInProgress route guard, and removed link routes and simulation buttons.

- Switched profile and CV repositories from local storage to Supabase via src/data/mappers.ts, updating profileRepo and cvRepo with client UUIDs, online-first caching, RLS scoping, and loading/error states.

- Switched vault and job repositories from local storage to Supabase via src/data/mappers.ts, updating vaultRepo and jobRepo with activate_job RPC, client UUIDs, online-first caching, RLS scoping, and loading/error states.

- Added Pro-only cover letters with a server migration and RLS insert trigger, a `draft-cover-letter` Gemini Edge Function, cover letter list/editor routes, CV and job-fit entry points, English/French copy, explicit save/delete behavior, and PDF export/share. Daily cover-letter quota is 20 for Pro and 0 for Free; Free users are routed to the existing Plans screen.

- Added profile photo upload to Supabase Storage in "avatars" bucket (path `${userId}/avatar.jpg`), with expo-image-picker, expo-image-manipulator resize/compression (max 512x512, JPEG 0.8), signed URL caching and auto-refresh, permission handling with settings link, removal with confirmation, error retry flow, and avatar cleanup on account deletion on Me (35) and Account (39) screens.

- Added Supabase Edge Function delete-account with storage cleanup and admin hard delete, configuration in supabase/config.toml, authRepo.deleteAccount, Account (39) and Privacy (40) confirmation modal with exact typing of DELETE/SUPPRIMER, error handling with Retry, and full local store cleanup on success.

- [x] Prompt 15g part 1: Supabase Edge Function `extract-cv` (mock mode) and app-side `importRepo.extractCv` with FormData, Zod validation, 5MB limit, and error handling with English/French translations.
- [x] Prompt 15h part 2: Replaced mock payments with server-backed Fapshi provider, Supabase entitlements table integration, polling waiting screen, receipt success screen, and error localization.

- Added Import review editing (screen 45) for extracted items (text, value, unit) with live count and omission of emptied items; Vault fact editing (screens 25 & 26) via Add Fact with unverified reset on change while keeping switch/delete functional; Status bar dark mode visibility fix via `<StatusBar style="dark" />` in root layout; and robust back navigation fallback and flow replacement.
- Added a job tracker built on saved_jobs with company, application status, applied/follow-up dates, and notes. The tracker stays outside the five-tab bottom navigation and links from Dashboard and match screens; setting Applied fills applied_on today when empty. Migration: `20261230000000_job_tracker.sql`. No notifications or database deployment were added.
- Added Pro-only CV share links for CV detail, including server RLS/token entitlement rules, the public `get-shared-cv` Edge Function, QR sharing, email/phone visibility switches, and English/French copy. Share link moved from Coming soon to the Pro pricing feature list.
- Added a shared Supabase Edge AI provider helper: active Pro entitlements with `ANTHROPIC_API_KEY` use Claude via the Messages API; otherwise functions use Gemini. Claude structured JSON, text-only response blocks, refusal/truncation/429/timeout handling, PDF/image inputs, and DOCX text extraction are wired without provider fallback. Updated Privacy and AI copy to describe Claude for Pro and Gemini for Free.
- Added a Pro-only ATS-safe `.docx` export using the installed `docx` library and Expo legacy file-system sharing/saving. Word generation uses the same applied CV content, language, region rules, and section order as PDF export; Free users see Upgrade and the pricing/export screens no longer advertise Word as coming soon. No additional Word package or polyfill is required for the Expo-compatible base64 path.

