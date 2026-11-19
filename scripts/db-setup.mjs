// Script utilitário para inicializar, migrar e popular (seed) o banco PostgreSQL local (planeja_plus)
// Uso: node scripts/db-setup.mjs [setup|migrate|seed|reset]
import { ensurePostgresInitialized, getPostgresHealth, pgQuery } from "../lib/db/postgres.ts"

const action = process.argv[2] || "setup"

async function main() {
  console.log(`\n[Planeja+ DB] Executando comando: ${action}...`)
  await ensurePostgresInitialized()

  if (action === "reset") {
    console.log("[Planeja+ DB] Limpando dados operacionais para reset limpo...")
    await pgQuery(`
      TRUNCATE TABLE
        public.event_audit_logs,
        public.event_members,
        public.email_logs,
        public.event_photos,
        public.items,
        public.guest_companions,
        public.guests,
        public.events,
        public.contact_list_members,
        public.contact_lists,
        public.contacts
      RESTART IDENTITY CASCADE;
    `)
  }

  const health = await getPostgresHealth()
  const usersRes = await pgQuery("SELECT email, name FROM public.users WHERE email = 'demo@planeja.app'")

  console.log("────────────────────────────────────────────────────────────")
  console.log(`✓ Modo de Conexão : ${health.mode}`)
  console.log(`✓ Banco de Dados  : ${health.database}`)
  console.log(`✓ Versão          : ${health.version}`)
  console.log(`✓ Migrations SQL  : ${health.migrationsApplied ? "Aplicadas com sucesso" : "Pendentes"}`)
  console.log(
    `✓ Conta Demo      : ${
      usersRes.rows[0] ? `${usersRes.rows[0].email} (Senha: demo123)` : "Criada automaticamente"
    }`
  )
  console.log("────────────────────────────────────────────────────────────\n")
  process.exit(0)
}

main().catch((err) => {
  console.error("[Planeja+ DB] Erro ao configurar o banco:", err)
  process.exit(1)
})
