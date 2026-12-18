# Web first-use onboarding implementation plan

1. Capture successful signup OTP verification in the browser session. Match the normalized email at the end of password sign-in, including 2FA. Resolve saved destinations before first-use routing.
2. Add the authenticated chooser with links to the existing Agency or Studio chooser, invitations and the Academy introduction. Keep the **Để sau** destination and reopening control on the Agency landing.
3. Compose a checklist inside the Workspace overview using current role, dashboard drill routes, member counts and the existing quick task creation flow. Store dismissal by account and Workspace.
4. Add parallel copy in `src/i18n/locales/vi/auth.json` and `src/i18n/locales/en/auth.json`. Reuse Web tokens and shared controls for light and dark mode.
5. Exercise the browser flows and run type checking and linting. No migration, provider change or backend deployment is required.
