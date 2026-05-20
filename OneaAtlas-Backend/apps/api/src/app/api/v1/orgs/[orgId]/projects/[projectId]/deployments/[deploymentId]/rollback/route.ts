// =============================================================================
// POST /api/v1/orgs/:orgId/projects/:projectId/deployments/:deploymentId/rollback
// Creates a new queued deployment from a previous deployment snapshot.
// =============================================================================

export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@oneatlas/db";
import { createAuditLog } from "@oneatlas/db";
import { DeploymentError, NotFoundError } from "@oneatlas/shared";
import { requireOrgMember } from "../../../../../../../../../../lib/auth";
import { ok, errorResponse } from "../../../../../../../../../../lib/response";
import { enqueue } from "../../../../../../../../../../lib/queue/client";

interface RouteContext {
  params: Promise<{ orgId: string; projectId: string; deploymentId: string }>;
}

const ACTIVE_DEPLOYMENT_STATES = ["QUEUED", "BUILDING", "DEPLOYING", "REPAIRING", "BUILD_RETRY"] as const;

export async function POST(_req: NextRequest, { params }: RouteContext) {
  try {
    const { orgId, projectId, deploymentId } = await params;
    const auth = await requireOrgMember(orgId, "MEMBER");

    const target = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
        project: { orgId },
      },
      include: { project: { select: { orgId: true } } },
    });

    if (!target) throw new NotFoundError("Deployment");

    if (!target.codeSnapshot) {
      throw new DeploymentError(
        "This deployment cannot be rolled back because it has no saved code snapshot."
      );
    }

    if (!["LIVE", "FAILED", "ROLLED_BACK"].includes(target.status)) {
      throw new DeploymentError(
        "Can only roll back to a completed deployment version."
      );
    }

    const inProgress = await prisma.deployment.findFirst({
      where: {
        projectId,
        status: { in: [...ACTIVE_DEPLOYMENT_STATES] },
      },
      select: { id: true },
    });

    if (inProgress) {
      throw new DeploymentError(
        "A deployment is already in progress. Wait for it to complete before rolling back."
      );
    }

    const lastDeployment = await prisma.deployment.findFirst({
      where: { projectId },
      orderBy: { version: "desc" },
      select: { version: true },
    });

    const rollback = await prisma.deployment.create({
      data: {
        projectId,
        version: (lastDeployment?.version ?? 0) + 1,
        status: "QUEUED",
        env: target.env,
        triggeredBy: auth.userId,
        codeSnapshot: target.codeSnapshot as any,
      },
    });

    await enqueue({
      type: "deploy",
      maxRetries: 3,
      payload: {
        deploymentId: rollback.id,
        triggeredByUserId: auth.userId,
      },
    });

    await createAuditLog({
      orgId,
      userId: auth.userId,
      projectId,
      action: "deployment.rolled_back",
      metadata: {
        fromDeploymentId: deploymentId,
        newDeploymentId: rollback.id,
        toVersion: target.version,
      },
    });

    return ok(rollback);
  } catch (error) {
    return errorResponse(error);
  }
}
