import { ActivityLog } from '../models/ActivityLog.js';

export async function logActivity({
  actorType = 'SYSTEM',
  actorId = null,
  actorName = 'System',
  actorRole = 'SYSTEM',
  action,
  targetType = '',
  targetId = '',
  summary,
  metadata = {},
}) {
  try {
    await ActivityLog.create({
      actorType,
      actorId,
      actorName,
      actorRole,
      action,
      targetType,
      targetId: String(targetId || ''),
      summary,
      metadata,
    });
  } catch {
    // Audit logging should not crash the primary transaction
  }
}
