# Web first-use onboarding verification

| Scenario | Expected |
| --- | --- |
| Verify a new email and sign in | The chooser appears for the matching account. |
| Skip and sign in again | Agency landing opens and the guide can be reopened. |
| Follow an invitation before signup | Final sign-in opens the original acceptance URL and skips the chooser. |
| Choose project, team or exploration | Opens Company Type Chooser, pending invitations or the introductory Academy course respectively. |
| Log in as another account, a returning account or Admin | Existing role destination is preserved. |
| Creator opens the checklist | Shows assigned-work actions, omits Owner actions, and remembers dismissal per Workspace. |
| Switch between Owner, Manager and Client | Each sees only the tips and actions supported by the current role. |
| Switch Vietnamese and English at narrow and desktop widths | Both locales fit and keyboard users can reach every action. |
| Switch light and dark theme | Text, buttons and focus indicators remain visible. |

Automated cases are in `brandhub-web/tests/e2e/auth/onboarding.spec.ts` and `brandhub-web/tests/e2e/dashboard-work-counts.spec.ts`. Use mocked accounts for invitation and signup to avoid sending email or accepting a live invitation.
