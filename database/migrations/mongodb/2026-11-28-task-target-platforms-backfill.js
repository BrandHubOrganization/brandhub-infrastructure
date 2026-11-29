// Existing DB only. Playground: use('brandhub'); globalThis.TASK_PLATFORMS_BACKFILL_APPLY = false/true.
// Syncs tasks.typeMetadata.targetPlatforms from linked posts.target_platforms whenever a POST or SHORT_VIDEO task
// lacks assigned channels (while excluding tasks waiting for creation approval with proposedTargetPlatforms).
// Additive and idempotent: a second run finds nothing to backfill.
(() => {
  const apply = globalThis.TASK_PLATFORMS_BACKFILL_APPLY === true;
  const cursor = db.posts.find(
    {
      task_id: { $type: 'string', $ne: '' },
      target_platforms: { $exists: true, $type: 'array', $ne: [] },
    },
    { workspace_id: 1, task_id: 1, target_platforms: 1 },
  );

  let scannedPosts = 0;
  let pendingTasks = 0;
  let updatedTasks = 0;

  while (cursor.hasNext()) {
    const post = cursor.next();
    scannedPosts++;
    const platforms = (post.target_platforms || []).filter(p => typeof p === 'string' && p.trim().length > 0);
    if (!platforms.length) continue;

    const filter = {
      _id: post.task_id,
      workspaceId: post.workspace_id,
      type: { $in: ['POST', 'SHORT_VIDEO'] },
      $and: [
        {
          $or: [
            { 'typeMetadata.targetPlatforms': { $exists: false } },
            { 'typeMetadata.targetPlatforms': null },
            { 'typeMetadata.targetPlatforms': { $size: 0 } },
          ],
        },
        {
          $or: [
            { 'typeMetadata.proposedTargetPlatforms': { $exists: false } },
            { 'typeMetadata.proposedTargetPlatforms': null },
            { 'typeMetadata.proposedTargetPlatforms': { $size: 0 } },
          ],
        },
      ],
    };

    const matchCount = db.tasks.countDocuments(filter);
    if (!matchCount) continue;
    pendingTasks += matchCount;

    if (apply) {
      const res = db.tasks.updateMany(filter, {
        $set: { 'typeMetadata.targetPlatforms': platforms },
      });
      updatedTasks += res.modifiedCount || 0;
    }
  }

  print(JSON.stringify({
    migration: 'task-target-platforms-backfill-2026-11-28',
    database: db.getName(),
    mode: apply ? 'APPLY' : 'DRY_RUN',
    scannedPosts,
    pendingTasks,
    updatedTasks,
  }));
})();
