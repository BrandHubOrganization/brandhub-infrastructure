# Academy Shorts implementation plan

1. Exercise the Academy browse route with a browser regression test before changing the UI.
2. Replace the inline player and thumbnail grid in AcademyHubPage with a component that uses the existing full-screen Dialog and 50-clip catalog. Keep the playlist and catalog links.
3. Use native vertical scroll snapping with the active position derived from the scroll offset. Provide arrow keys and buttons as additional ways to navigate.
4. Mount the privacy-enhanced YouTube player only in the active slide. Reuse the Academy player loader and stop playback on clip change or close.
5. Add matching Academy strings to `src/i18n/locales/vi/academy.json` and `src/i18n/locales/en/academy.json`. Use viewport-responsive media and semantic colors.

Initialize the existing agency and workspace stores when the authenticated help layout mounts. Use the shared page loading state on a cold entry.
