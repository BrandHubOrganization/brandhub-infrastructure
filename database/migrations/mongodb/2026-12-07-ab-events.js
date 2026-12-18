// BrandHub GrowthBook SDK A/B Testing — MongoDB ab_events collection & indexes
// Safe to run idempotently against existing BrandHub MongoDB databases.

db = db.getSiblingDB('brandhub');

if (!db.getCollectionNames().includes('ab_events')) {
  db.createCollection('ab_events');
}

// 90-day TTL index (7,776,000 seconds) for Decree 13/2023 data minimization
db.ab_events.createIndex({ created_at: 1 }, { expireAfterSeconds: 7776000, name: 'idx_ab_events_ttl_90d' });
db.ab_events.createIndex({ processed: 1, created_at: 1 }, { name: 'idx_ab_events_rollup_queue' });
db.ab_events.createIndex({ experiment_key: 1, variant_key: 1, event_type: 1, created_at: -1 }, { name: 'idx_ab_events_exp_variant' });
db.ab_events.createIndex({ flow_id: 1, step_key: 1, variant_key: 1, created_at: -1 }, { name: 'idx_ab_events_flow_step' });
db.ab_events.createIndex({ trigger_id: 1, page_path: 1, role: 1, created_at: -1 }, { name: 'idx_ab_events_trigger' });
db.ab_events.createIndex({ role: 1, platform: 1, created_at: -1 }, { name: 'idx_ab_events_role_platform' });

print('BrandHub ab_events collection and indexes ensured.');
