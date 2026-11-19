const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

function readRepoFile(relPath) {
  return fs.readFileSync(path.resolve(__dirname, "..", relPath), "utf8")
}

test("Design Refinement 1: UX Writing e eliminação de slogans genéricos e erros de acentuação", () => {
  const layoutSrc = readRepoFile("app/layout.tsx")
  assert.ok(
    !layoutSrc.includes("Organize seus eventos com facilidade"),
    "app/layout.tsx não deve usar slogan genérico de IA"
  )

  const eventPageSrc = readRepoFile("app/event/[id]/page.tsx")
  const bannedUnaccented = [
    "Visao geral",
    "Concluido",
    "Hibrido",
    "Solicitacoes",
    "Proximas acoes",
    "Evento nao encontrado",
  ]
  for (const term of bannedUnaccented) {
    assert.ok(!eventPageSrc.includes(term), `app/event/[id]/page.tsx não deve conter termo sem acento: "${term}"`)
  }
})

test("Design Refinement 2: Eliminação de Navbar duplicada em /validation e /simulator", () => {
  const validationSrc = readRepoFile("app/validation/page.tsx")
  const simulatorSrc = readRepoFile("app/simulator/page.tsx")

  assert.ok(!validationSrc.includes("<Navbar />"), "app/validation/page.tsx não deve duplicar <Navbar /> do layout global")
  assert.ok(!simulatorSrc.includes("<Navbar />"), "app/simulator/page.tsx não deve duplicar <Navbar /> do layout global")
})

test("Design Refinement 3: Tipografia tabular (.num / tabular-nums) e redução de cards aninhados", () => {
  const globalsCss = readRepoFile("app/globals.css")
  assert.ok(globalsCss.includes("font-variant-numeric: tabular-nums"), "globals.css deve garantir tabular-nums em .num")
  assert.ok(globalsCss.includes("--duration-fast: 150ms"), "globals.css deve definir tokens de motion operacional")
  assert.ok(globalsCss.includes("--duration-normal: 200ms"), "globals.css deve definir --duration-normal")

  const eventPageSrc = readRepoFile("app/event/[id]/page.tsx")
  assert.ok(!eventPageSrc.includes("function InfoBox"), "app/event/[id]/page.tsx não deve usar mini-cards InfoBox aninhados")
  assert.ok(eventPageSrc.includes("<dl"), "app/event/[id]/page.tsx deve usar lista descritiva semântica <dl>")

  const guestListSrc = readRepoFile("components/guest-list.tsx")
  assert.ok(!guestListSrc.includes("🥗"), "components/guest-list.tsx não deve usar emoji literal em tabela operacional")

  const itemsListSrc = readRepoFile("components/items-list.tsx")
  assert.ok(
    itemsListSrc.includes('Intl.NumberFormat("pt-BR"'),
    "components/items-list.tsx deve formatar valores monetários no padrão brasileiro"
  )
})

test("PostgreSQL Date Serialization: parseFlexibleEventDate trata objetos Date do pg sem erro de .trim", () => {
  const { parseFlexibleEventDate } = require("../lib/domain/business-rules.ts")

  const fromPgDate = parseFlexibleEventDate({
    startDate: new Date("2026-12-12T00:00:00.000Z"),
    startTime: "19:30",
  })
  assert.ok(fromPgDate instanceof Date && !Number.isNaN(fromPgDate.getTime()))
  assert.equal(fromPgDate.getFullYear(), 2026)
  assert.equal(fromPgDate.getMonth(), 11)
  assert.equal(fromPgDate.getDate(), 12)
  assert.equal(fromPgDate.getHours(), 19)
  assert.equal(fromPgDate.getMinutes(), 30)

  const directDate = parseFlexibleEventDate(new Date("2026-11-28T00:00:00.000Z"), "13:00")
  assert.ok(directDate instanceof Date && !Number.isNaN(directDate.getTime()))
  assert.equal(directDate.getDate(), 28)
})
