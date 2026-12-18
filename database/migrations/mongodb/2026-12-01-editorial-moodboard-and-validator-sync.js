// Existing DB only. Playground: use('brandhub'); globalThis.EDITORIAL_MOODBOARD_SYNC_APPLY = false/true.
// 1) Creates editorial_entries, workspace_moodboard_items, and the 5 AI video execution/memory collections if absent, with indexes.
// 2) Additively syncs $jsonSchema validators for tasks (creationApproval, meetingUrl, meetingExpiresAt, priority),
//    task_sections (versionCount, submittedRevision, submittedVersionNo, approvedPressReleaseVersions, clientRevisionRequested, updatedBy),
//    task_section_events (RESUBMIT action, fromStatus, toStatus), mail_templates (category), and social_accounts (DISCONNECTED).
// Safe & idempotent: defaults to DRY_RUN; rewrites zero existing documents.
(() => {
  const apply = globalThis.EDITORIAL_MOODBOARD_SYNC_APPLY === true;
  const existing = new Set(db.getCollectionNames());
  const newCollections = [
    'editorial_entries',
    'workspace_moodboard_items',
    'product_video_executions',
    'product_video_references',
    'video_edit_executions',
    'video_edit_memory',
    'video_edit_lessons',
  ];

  print(JSON.stringify({
    migration: 'editorial-moodboard-and-validator-sync-2026-12-01',
    database: db.getName(),
    mode: apply ? 'APPLY' : 'DRY_RUN',
    createCollections: newCollections.filter(c => !existing.has(c)),
  }));
  if (!apply) return;

  for (const name of newCollections) {
    if (!existing.has(name)) db.createCollection(name);
  }

  db.editorial_entries.createIndex(
    { kind: 1, publishedRoute: 1 },
    { name: 'editorial_published_route', unique: true, partialFilterExpression: { publishedRoute: { $exists: true } } }
  );
  db.editorial_entries.createIndex({ publicSeo: 1, kind: 1 }, { name: 'idx_editorial_public_seo' });
  db.editorial_entries.createIndex({ kind: 1, title: 1, entryId: 1 }, { name: 'idx_editorial_kind_title' });

  db.workspace_moodboard_items.createIndex({ workspaceId: 1, createdAt: -1 }, { name: 'idx_moodboard_ws_created' });
  db.workspace_moodboard_items.createIndex({ workspaceId: 1, campaignId: 1, createdAt: -1 }, { name: 'idx_moodboard_ws_campaign' });
  db.workspace_moodboard_items.createIndex({ workspaceId: 1, taskId: 1, createdAt: -1 }, { name: 'idx_moodboard_ws_task' });

  db.product_video_executions.createIndex({ status: 1, lease_until: 1 }, { name: 'idx_product_video_exec_status_lease' });
  db.video_edit_executions.createIndex({ status: 1, kind: -1, created_at: 1 }, { name: 'idx_video_edit_exec_claim' });
  db.video_edit_lessons.createIndex({ count: -1 }, { name: 'idx_video_edit_lessons_count' });

  const findJsonSchema = obj => {
    if (!obj || typeof obj !== 'object') return null;
    if (obj.$jsonSchema) return obj.$jsonSchema;
    for (const k of Object.keys(obj)) {
      const found = findJsonSchema(obj[k]);
      if (found) return found;
    }
    return null;
  };

  const patchValidator = (name, mutator) => {
    const info = db.getCollectionInfos({ name })[0];
    if (!info || !info.options || !info.options.validator) return;
    const copy = EJSON.parse(EJSON.stringify(info.options.validator));
    const schema = findJsonSchema(copy);
    if (!schema) return;
    schema.properties = schema.properties || {};
    mutator(schema);
    const res = db.runCommand({
      collMod: name,
      validator: copy,
      validationLevel: info.options.validationLevel || 'strict',
      validationAction: info.options.validationAction || 'error',
    });
    if (!res.ok) throw new Error('Failed collMod on ' + name);
  };

  patchValidator('tasks', schema => {
    schema.properties.priority = schema.properties.priority || { bsonType: ['string', 'null'] };
    schema.properties.meetingUrl = schema.properties.meetingUrl || { bsonType: ['string', 'null'] };
    schema.properties.meetingExpiresAt = schema.properties.meetingExpiresAt || { bsonType: ['date', 'null'] };
    schema.properties.creationApproval = schema.properties.creationApproval || {
      bsonType: ['object', 'null'],
      properties: {
        state: { enum: ['PENDING', 'APPROVED', 'REJECTED'] },
        requestedBy: { bsonType: 'string' },
        requestedAt: { bsonType: 'date' },
        decidedBy: { bsonType: ['string', 'null'] },
        decidedAt: { bsonType: ['date', 'null'] },
        note: { bsonType: ['string', 'null'], maxLength: 2000 },
      },
    };
  });

  patchValidator('task_sections', schema => {
    schema.properties.versionCount = schema.properties.versionCount || { bsonType: ['int', 'long'], minimum: 0 };
    schema.properties.submittedRevision = schema.properties.submittedRevision || { bsonType: ['long', 'int', 'null'], minimum: 0 };
    schema.properties.submittedVersionNo = schema.properties.submittedVersionNo || { bsonType: ['int', 'long', 'null'], minimum: 1 };
    schema.properties.approvedPressReleaseVersions = schema.properties.approvedPressReleaseVersions || { bsonType: ['array', 'null'], items: { bsonType: ['int', 'long'] } };
    schema.properties.clientRevisionRequested = schema.properties.clientRevisionRequested || { bsonType: ['bool', 'null'] };
    schema.properties.updatedBy = schema.properties.updatedBy || { bsonType: ['string', 'null'] };
  });

  patchValidator('task_section_events', schema => {
    if (schema.properties.action && Array.isArray(schema.properties.action.enum) && !schema.properties.action.enum.includes('RESUBMIT')) {
      schema.properties.action.enum.push('RESUBMIT');
    }
    const statusEnum = ['DRAFT', 'SUBMITTED', 'INTERNAL_APPROVED', 'CLIENT_APPROVED', 'RETURNED', null];
    schema.properties.fromStatus = schema.properties.fromStatus || { bsonType: ['string', 'null'], enum: statusEnum };
    schema.properties.toStatus = schema.properties.toStatus || { bsonType: ['string', 'null'], enum: statusEnum };
  });

  patchValidator('mail_templates', schema => {
    schema.properties.category = schema.properties.category || { bsonType: ['string', 'null'] };
  });

  patchValidator('social_accounts', schema => {
    if (schema.properties.token_status && Array.isArray(schema.properties.token_status.enum) && !schema.properties.token_status.enum.includes('DISCONNECTED')) {
      schema.properties.token_status.enum.push('DISCONNECTED');
    }
    schema.properties.encrypted_refresh_token = schema.properties.encrypted_refresh_token || { bsonType: ['string', 'null'] };
  });

  print('Editorial, moodboard, AI video execution collections and validators synchronized.');
})();
