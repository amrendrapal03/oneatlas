-- Add orgId to workflow runs without dropping existing tenant data.
-- Backfill through workflow -> project so historical rows remain queryable.

ALTER TABLE "workflow_runs"
  ADD COLUMN IF NOT EXISTS "orgId" TEXT;

UPDATE "workflow_runs" wr
SET "orgId" = p."orgId"
FROM "workflows" w
JOIN "projects" p ON p."id" = w."projectId"
WHERE wr."workflowId" = w."id"
  AND wr."orgId" IS NULL;

ALTER TABLE "workflow_runs"
  ALTER COLUMN "orgId" SET NOT NULL;

CREATE INDEX IF NOT EXISTS "workflow_runs_orgId_idx"
  ON "workflow_runs"("orgId");

CREATE INDEX IF NOT EXISTS "workflow_runs_orgId_status_idx"
  ON "workflow_runs"("orgId", "status");

CREATE INDEX IF NOT EXISTS "audit_logs_orgId_createdAt_idx"
  ON "audit_logs"("orgId", "createdAt" DESC);
