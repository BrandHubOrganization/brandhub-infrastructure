// Metadata only. Dry-run unless BRANDHUB_CHAT_OWNER_APPLY === true.
(() => {
  const target = db.getSiblingDB('brandhub');
  const info = target.getCollectionInfos({ name: 'chat_messages' })[0];
  if (!info) throw new Error('chat_messages collection is missing; no writes performed.');
  const validator = info.options?.validator || {};
  const apply = globalThis.BRANDHUB_CHAT_OWNER_APPLY === true;
  if (Object.keys(validator).length && !validator.$jsonSchema) {
    throw new Error('Unsupported validator; review manually. No writes performed.');
  }
  const role = validator.$jsonSchema?.properties?.senderRole;
  if (!role?.enum || role.enum.includes('OWNER')) {
    print(JSON.stringify({ migration: 'chat-owner-role-2026-12-04', database: target.getName(),
      mode: apply ? 'APPLY' : 'DRY_RUN', changed: false, reason: 'Owner already allowed' }));
    return;
  }
  const before = role.enum.slice();
  role.enum.push('OWNER');
  print(JSON.stringify({ migration: 'chat-owner-role-2026-12-04', database: target.getName(),
    mode: apply ? 'APPLY' : 'DRY_RUN', before, after: role.enum, backfill: false }));
  if (!apply) return;
  const result = target.runCommand({ collMod: 'chat_messages', validator,
    validationLevel: info.options?.validationLevel || 'strict',
    validationAction: info.options?.validationAction || 'error' });
  if (result.ok !== 1) throw new Error('Could not update Owner role metadata.');
  print('Owner chat role enabled. Documents, indexes and other validation rules preserved.');
})();
