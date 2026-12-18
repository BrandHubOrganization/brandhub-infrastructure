# Test plan
Use Playwright to check opening and deduplication, Sidebar/top strip synchronization, section restoration, reload, background and active closing, and mobile switching. Delay and fail draft saves to verify ordering and explicit discard. Run TypeScript and scoped ESLint.

## Local results

- Four Chrome cases passed against mocked task APIs. Coverage includes Agency desktop, Personal at 390 px, synchronized selection, most recently used fallback, restored routes and Survey responses, Workspace separation, and reopening after reload.
- The save-failure test keeps both tabs and the unsaved text when the user chooses to keep editing. A retry saves before switching. Closing the active dirty tab waits for the save.
- Three related editor regressions passed for section version ordering and the Personal Survey and Workshop save guards.
- The reorder regression run passed all four Chrome cases. It covers desktop drag order in both navigation surfaces and after reload, mobile move controls at 390 px, the default collapsed Sidebar pipeline, and reordering without a save or route change while the active editor has a draft.
