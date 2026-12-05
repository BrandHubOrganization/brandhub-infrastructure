# Verification
- Check that the deploy workflow preserves old hashes in both `assets/` and `video-space/assets/` and publishes their files before HTML.
- Inject an HTML response for each configured lazy route module in a local browser with fixture accounts. Check that the recovery button appears at each requested path.
- Simulate an HTML response to a JavaScript module for Settings and Academy. The user sees a recovery action rather than a stack trace. Reload keeps the path, query and fragment and renders the route when the asset is available.
- Verify Vietnamese and English recovery labels.
