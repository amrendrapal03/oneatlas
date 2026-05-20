// =============================================================================
// apps/api/src/app/api/v1/orgs/[orgId]/projects/[projectId]/deployments/[deploymentId]/route.ts
//
// GET    /deployments/:id          — fetch single deployment + build log
// DELETE /deployments/:id          — undeploy (take offline)
// =============================================================================

export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { prisma } from "@oneatlas/db";
import { NotFoundError, DeploymentError } from "@oneatlas/shared";
import { requireOrgMember } from "../../../../../../../../../lib/auth";
import { ok, noContent, errorResponse } from "../../../../../../../../../lib/response";
import { getRedis } from "../../../../../../../../../lib/queue/client";
import { runUndeploy } from "../../../../../../../../../lib/deploymentService";

interface RouteContext {
  params: Promise<{ orgId: string; projectId: string; deploymentId: string }>;
}

// ── GET — single deployment ───────────────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { orgId, projectId, deploymentId } = await params;
    await requireOrgMember(orgId);

    const deployment = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
        project: { orgId },
      },
      include: {
        project: { select: { orgId: true } },
      },
    });

    if (!deployment) throw new NotFoundError("Deployment");

    // Strip the joined project field from the response
    const { project: _p, ...rest } = deployment;
    return ok(rest);
  } catch (error) {
    return errorResponse(error);
  }
}

// ── DELETE — undeploy ─────────────────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const { orgId, projectId, deploymentId } = await params;
    const auth = await requireOrgMember(orgId, "ADMIN");

    const deployment = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
        project: { orgId },
      },
      include: { project: { select: { orgId: true } } },
    });

    if (!deployment) throw new NotFoundError("Deployment");

    if (deployment.status !== "LIVE") {
      throw new DeploymentError("Only LIVE deployments can be undeployed.");
    }

    await runUndeploy(deploymentId, auth.userId);

    // Send command to @oneatlas/executor to stop the process immediately
    try {
      const redis = getRedis();
      await redis.publish("executor:commands", JSON.stringify({ action: "stop", appId: projectId }));
    } catch (e) {
      console.warn("Failed to publish stop command to executor:", e);
    }

    return noContent();
  } catch (error) {
    return errorResponse(error);
  }
}
