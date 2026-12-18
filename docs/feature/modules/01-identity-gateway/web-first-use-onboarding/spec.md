# Web first-use onboarding specification

The first authenticated visit after successful email verification offers a clear next step. When a saved invitation exists, the authenticated user goes straight to its acceptance screen with the original query intact.

## Acceptance criteria

- For a newly verified account, offer project setup, invitations and the Academy introduction. Offer **Để sau** and a way to reopen the chooser from the Agency landing.
- Returning accounts and Admin retain their usual destinations. A signup marker must apply only to the verified email. Saved destinations take precedence.
- The Workspace overview offers no more than three items based on the actual Owner, Manager, Creator or Client role. Checklist destinations must use the current access rules. Missing or failed data must not count as completion.
- Each account can dismiss and reopen the checklist separately for each Workspace. Completion is reflected where the existing Workspace data supplies reliable evidence.
- New copy uses parallel namespaces in both locale files. These cover `auth.onboarding.{title,description,skip,reopen}`, `auth.onboarding.{project,team,explore}.{title,description}`, and `auth.onboarding.checklist.*` for headings, progress, empty states and steps.
- Use existing semantic colors, borders, focus and Button variants in light and dark mode. Keep choices keyboard reachable and text usable on narrow screens.

The current Google callback supplies no dedicated new-account flag. Google login retains the current redirect behavior. The shared onboarding entry remains available from the Agency landing. This feature changes neither permissions nor the API contract.
