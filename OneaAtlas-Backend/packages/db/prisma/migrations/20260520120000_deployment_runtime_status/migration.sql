-- Align deployed databases with the current deployment runtime schema.

ALTER TYPE "deployment_status" ADD VALUE IF NOT EXISTS 'REPAIRING';
ALTER TYPE "deployment_status" ADD VALUE IF NOT EXISTS 'BUILD_RETRY';
ALTER TYPE "deployment_status" ADD VALUE IF NOT EXISTS 'PROCESS_CRASHED';

CREATE TABLE IF NOT EXISTS "deployment_telemetry" (
  "id" TEXT NOT NULL,
  "deploymentId" TEXT NOT NULL,
  "buildDurationMs" INTEGER NOT NULL DEFAULT 0,
  "startupTimeMs" INTEGER NOT NULL DEFAULT 0,
  "repairCount" INTEGER NOT NULL DEFAULT 0,
  "previewUptimeSec" INTEGER NOT NULL DEFAULT 0,
  "memoryUsageMb" INTEGER NOT NULL DEFAULT 0,
  "crashCount" INTEGER NOT NULL DEFAULT 0,
  "failureCategory" TEXT,
  "repairedErrors" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "deployment_telemetry_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "deployment_telemetry_deploymentId_key"
  ON "deployment_telemetry"("deploymentId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'deployment_telemetry_deploymentId_fkey'
  ) THEN
    ALTER TABLE "deployment_telemetry"
      ADD CONSTRAINT "deployment_telemetry_deploymentId_fkey"
      FOREIGN KEY ("deploymentId")
      REFERENCES "deployments"("id")
      ON DELETE CASCADE
      ON UPDATE CASCADE;
  END IF;
END $$;
