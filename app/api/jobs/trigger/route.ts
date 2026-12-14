import { CalendarSyncJob } from "@/jobs/calendar-sync"
import { CleanupJob } from "@/jobs/cleanup"
import { DailyAggregateJob } from "@/jobs/daily-aggregate"
import { PendingInvitesJob } from "@/jobs/pending-invites"
import { ensurePostgresInitialized, pgQuery } from "@/lib/db/postgres"
import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

const ALLOWED_JOBS = ["pending-invites", "daily-aggregate", "calendar-sync", "cleanup"] as const
type AllowedJobName = (typeof ALLOWED_JOBS)[number]

function createJobInstance(jobName: AllowedJobName) {
  switch (jobName) {
    case "pending-invites":
      return new PendingInvitesJob()
    case "daily-aggregate":
      return new DailyAggregateJob()
    case "calendar-sync":
      return new CalendarSyncJob()
    case "cleanup":
      return new CleanupJob()
  }
}

async function fetchRecentObservability(limitRuns = 6, limitOutbox = 8) {
  await ensurePostgresInitialized()
  const runsRes = await pgQuery(
    `SELECT id, job_name, status, started_at, completed_at, duration_ms, error_message
       FROM public.job_runs
      ORDER BY started_at DESC
      LIMIT $1`,
    [limitRuns]
  ).catch(() => ({ rows: [] }))

  const outboxRes = await pgQuery(
    `SELECT id, to_email, subject, template, status, provider, is_external_delivery, error_message, created_at, sent_at
       FROM public.email_outbox
      ORDER BY created_at DESC
      LIMIT $1`,
    [limitOutbox]
  ).catch(() => ({ rows: [] }))

  return {
    runs: runsRes.rows,
    outbox: outboxRes.rows,
  }
}

export async function GET() {
  try {
    const db = await createClient()
    const {
      data: { user },
    } = await db.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Autenticação necessária para consultar execuções de jobs." }, { status: 401 })
    }

    const data = await fetchRecentObservability()
    return NextResponse.json({ success: true, ...data })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Erro ao consultar jobs." },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = await createClient()
    const {
      data: { user },
    } = await db.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Faça login antes de disparar rotinas pela interface." }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const jobName = String(body?.jobName || "").trim() as AllowedJobName

    if (!ALLOWED_JOBS.includes(jobName)) {
      return NextResponse.json(
        { error: `Job inválido. Opções permitidas: ${ALLOWED_JOBS.join(", ")}.` },
        { status: 400 }
      )
    }

    await ensurePostgresInitialized()
    const job = createJobInstance(jobName)
    const jobRunId = await job.run()

    const logsRes = await pgQuery(
      `SELECT id, level, message, metadata, created_at
         FROM public.job_logs
        WHERE job_run_id = $1
        ORDER BY created_at ASC`,
      [jobRunId]
    ).catch(() => ({ rows: [] }))

    const obs = await fetchRecentObservability()

    return NextResponse.json({
      success: true,
      jobName,
      jobRunId,
      logs: logsRes.rows,
      runs: obs.runs,
      outbox: obs.outbox,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Falha ao executar job.",
      },
      { status: 500 }
    )
  }
}
