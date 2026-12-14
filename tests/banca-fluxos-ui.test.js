const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

function readRepoFile(relPath) {
  return fs.readFileSync(path.resolve(__dirname, "..", relPath), "utf8")
}

test("1. Fluxo UI de Jobs (/api/jobs/trigger) exige autenticação e preserva CRON_SECRET nas rotas cron", async () => {
  const triggerRouteSrc = readRepoFile("app/api/jobs/trigger/route.ts")
  assert.ok(triggerRouteSrc.includes("auth.getUser()"), "Trigger UI deve exigir sessão autenticada")
  assert.ok(triggerRouteSrc.includes("status: 401"), "Trigger UI deve bloquear chamadas sem sessão (401)")
  assert.ok(
    triggerRouteSrc.includes('"pending-invites"') &&
      triggerRouteSrc.includes('"daily-aggregate"') &&
      triggerRouteSrc.includes('"calendar-sync"') &&
      triggerRouteSrc.includes('"cleanup"'),
    "Trigger UI deve restringir execução via allowlist dos 4 jobs oficiais"
  )

  const cronRouteSrc = readRepoFile("app/api/jobs/pending-invites/route.ts")
  assert.ok(
    cronRouteSrc.includes("isValidCronAuthorization"),
    "Rota cron oficial deve preservar proteção estrita por CRON_SECRET"
  )
})

test("2. Envio de convites (/send-invites e /send-invite) respeita RBAC (checkBackendEventPermission)", () => {
  const batchSrc = readRepoFile("app/api/events/[eventId]/send-invites/route.ts")
  const singleSrc = readRepoFile("app/api/guests/[guestId]/send-invite/route.ts")

  assert.ok(
    batchSrc.includes("checkBackendEventPermission") && batchSrc.includes('module: "guests"'),
    "send-invites deve autorizar titular e membros RBAC com permissão no módulo guests"
  )
  assert.ok(
    singleSrc.includes("checkBackendEventPermission") && singleSrc.includes('module: "guests"'),
    "send-invite deve autorizar titular e membros RBAC com permissão no módulo guests"
  )
})

test("3. Fluxo visual de recuperação de senha presente em /login conectado à API", () => {
  const loginSrc = readRepoFile("app/login/page.tsx")
  assert.ok(loginSrc.includes("Esqueci minha senha"), "Tela de login deve exibir botão Esqueci minha senha")
  assert.ok(
    loginSrc.includes("/api/auth/password-recovery"),
    "Tela de login deve acionar POST /api/auth/password-recovery"
  )
  assert.ok(
    loginSrc.includes("resetToken") && loginSrc.includes("newPassword"),
    "Fluxo de recuperação deve permitir confirmar token e nova senha"
  )
})

test("4. Páginas institucionais /terms e /privacy existem e painel /validation integra disparo de Jobs", () => {
  const termsSrc = readRepoFile("app/terms/page.tsx")
  const privacySrc = readRepoFile("app/privacy/page.tsx")
  const validationSrc = readRepoFile("app/validation/page.tsx")

  assert.ok(termsSrc.includes("Termos de Uso"), "app/terms/page.tsx deve renderizar Termos de Uso")
  assert.ok(privacySrc.includes("Política de Privacidade"), "app/privacy/page.tsx deve renderizar Política de Privacidade")
  assert.ok(validationSrc.includes("/api/jobs/trigger"), "Central /validation deve integrar disparo de Jobs em 1 clique")
  assert.ok(validationSrc.includes("localhost:8025"), "Central /validation deve oferecer atalho para Mailpit")
})

test("5. Integração real: PendingInvitesJob grava execução em job_runs, job_logs e dispara lembrete em email_outbox", async () => {
  const { ensurePostgresInitialized, pgQuery } = require("../lib/db/postgres.ts")
  const { PendingInvitesJob } = require("../jobs/pending-invites.ts")

  await ensurePostgresInitialized()

  const userId = "00000000-0000-4000-8000-000000000099"
  const eventId = "00000000-0000-4000-8000-000000000199"
  const guestId = "00000000-0000-4000-8000-000000000299"
  const guestEmail = "teste.job.lembrete@planeja.local"

  await pgQuery(
    `INSERT INTO public.users (id, email, name, email_verified)
     VALUES ($1, 'jobtester@planeja.local', 'Tester Job', true)
     ON CONFLICT (id) DO NOTHING`,
    [userId]
  )

  const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  await pgQuery(
    `INSERT INTO public.events (id, user_id, title, type, date, start_date, time, location)
     VALUES ($1, $2, 'Evento Teste Job', 'Corporativo', $3, $4, '19:00', 'Auditório Central')
     ON CONFLICT (id) DO UPDATE SET date = EXCLUDED.date, start_date = EXCLUDED.start_date`,
    [eventId, userId, futureDate, futureDate]
  )

  await pgQuery(
    `INSERT INTO public.guests (id, event_id, name, email, status)
     VALUES ($1, $2, 'Convidado Job Pendente', $3, 'pending')
     ON CONFLICT (id) DO UPDATE SET status = 'pending', email = EXCLUDED.email`,
    [guestId, eventId, guestEmail]
  )

  const job = new PendingInvitesJob()
  const jobRunId = await job.run()
  assert.ok(jobRunId, "PendingInvitesJob deve retornar jobRunId")

  const runRes = await pgQuery("SELECT job_name, status FROM public.job_runs WHERE id = $1", [jobRunId])
  assert.equal(runRes.rows[0]?.job_name, "pending-invites")
  assert.equal(runRes.rows[0]?.status, "completed")

  const logsRes = await pgQuery("SELECT message FROM public.job_logs WHERE job_run_id = $1", [jobRunId])
  assert.ok(logsRes.rows.length > 0, "Deve gravar logs em public.job_logs")

  const outboxRes = await pgQuery(
    "SELECT to_email, template, status FROM public.email_outbox WHERE to_email = $1 ORDER BY created_at DESC LIMIT 1",
    [guestEmail]
  )
  assert.equal(outboxRes.rows[0]?.to_email, guestEmail)
  assert.equal(outboxRes.rows[0]?.template, "rsvp_reminder")
  assert.ok(["queued", "captured_mailpit", "sent"].includes(outboxRes.rows[0]?.status))

  await pgQuery("DELETE FROM public.events WHERE id = $1", [eventId])
})
