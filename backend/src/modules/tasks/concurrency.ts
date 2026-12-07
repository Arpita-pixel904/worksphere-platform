export interface VersionedTask {
  id: string;
  organization_id: string;
  title: string;
  status: string;
  priority: string;
  version: number;
}

export class OptimisticConcurrencyError extends Error {
  public readonly statusCode = 409;
  public readonly currentVersion: number;
  public readonly currentEntity: VersionedTask;

  constructor(currentEntity: VersionedTask, expectedVersion: number) {
    super(
      `Conflict: Task was modified by another user (expected version ${expectedVersion}, current version ${currentEntity.version}).`
    );
    this.name = 'OptimisticConcurrencyError';
    this.currentVersion = currentEntity.version;
    this.currentEntity = currentEntity;
  }
}

export function formatTaskETag(taskId: string, version: number): string {
  return `"task-${taskId}-v${version}"`;
}

export function parseExpectedVersion(
  bodyVersion: unknown,
  ifMatchHeader?: string
): number | null {
  if (typeof bodyVersion === 'number' && Number.isInteger(bodyVersion) && bodyVersion > 0) {
    return bodyVersion;
  }
  if (ifMatchHeader) {
    const match = ifMatchHeader.match(/-v(\d+)"?$/);
    if (match) return Number(match[1]);
    const numeric = Number(ifMatchHeader.replace(/"/g, ''));
    if (Number.isInteger(numeric) && numeric > 0) return numeric;
  }
  return null;
}

export function applyOptimisticTaskUpdate(
  currentTask: VersionedTask,
  expectedVersion: number,
  updates: Partial<Pick<VersionedTask, 'title' | 'status' | 'priority'>>
): VersionedTask {
  if (currentTask.version !== expectedVersion) {
    throw new OptimisticConcurrencyError(currentTask, expectedVersion);
  }

  return {
    ...currentTask,
    title: updates.title ?? currentTask.title,
    status: updates.status ?? currentTask.status,
    priority: updates.priority ?? currentTask.priority,
    version: currentTask.version + 1,
  };
}