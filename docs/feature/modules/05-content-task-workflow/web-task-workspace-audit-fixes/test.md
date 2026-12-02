# Verification plan
Exercise an edit racing an in-flight save, failed Survey/Workshop pre-save, and route departure with dirty text. Cover invalid section links, denied clipboard, preview budget vs actual, output-only export, and missing newsletter approvals. Verify Sidebar inactive return link and active editor state in Agency and Personal. Keep live email sends and external publishing outside automated checks.

## Local verification

- Web type-check passed. The audit unit selection passed 52 cases across 11 files.
- Playwright passed all seven cases in the final task-workspace regression run. It covered in-flight draft save, Survey and Workshop save failures, mobile Event preview scope, and Newsletter readiness and confirmation with mocked endpoints.
- Playwright also passed 18 onboarding and Workspace dashboard regression cases after the router change. Separate browser fixtures checked the sidebar return link and invalid section/editor routes in Agency and Personal.
- The focused Java suite passed 46 cases covering newsletter delivery, task post sections, section policy and Personal workflow. Newsletter API request lint passed.
- Live email delivery, downloaded file bytes, real-database concurrent newsletter requests and manual clipboard fallback on a denied device were outside the local verification.
