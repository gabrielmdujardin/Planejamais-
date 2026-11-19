// Script automatizado de Auditoria Visual e Captura Before/After em múltiplas resoluções
// Uso: node scripts/capture-design-audit.mjs [before|after] [baseUrl]
import { chromium } from "@playwright/test"
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const phase = process.argv[2] === "after" ? "after" : "before"
const baseUrl = process.argv[3] || "http://localhost:3000"
const outDir = path.resolve(`public/evidence/design-audit/${phase}`)
mkdirSync(outDir, { recursive: true })

const viewports = [
  { name: "desktop-1440x900", width: 1440, height: 900 },
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "mobile-360x800", width: 360, height: 800 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "laptop-1280x720", width: 1280, height: 720 },
  { name: "wide-1920x1080", width: 1920, height: 1080 },
]

const primaryRoutes = [
  { slug: "01-landing", path: "/", auth: false },
  { slug: "02-login", path: "/login", auth: false },
  { slug: "03-register", path: "/register", auth: false },
  { slug: "04-dashboard", path: "/dashboard", auth: true },
  { slug: "05-create-event", path: "/create-event", auth: true },
  { slug: "06-event-overview", path: "/event/1", auth: true },
  { slug: "07-event-host-view", path: "/event/1/host-view", auth: true },
  { slug: "08-contacts", path: "/contacts", auth: true },
  { slug: "09-calendar", path: "/calendar", auth: true },
  { slug: "10-analytics", path: "/dashboard/analytics", auth: true },
  { slug: "11-profile", path: "/profile", auth: true },
  { slug: "12-validation", path: "/validation", auth: true },
  { slug: "13-simulator", path: "/simulator", auth: true },
]

async function collectDomAudit(page, routeSlug, viewportName) {
  return await page.evaluate(
    ({ routeSlug, viewportName }) => {
      const docWidth = document.documentElement.scrollWidth
      const winWidth = window.innerWidth
      const hasHorizontalOverflow = docWidth > winWidth + 1
      const navCount = document.querySelectorAll('nav[aria-label="Navegação principal"]').length
      const h1 = document.querySelector("h1")
      const h1FontSize = h1 ? window.getComputedStyle(h1).fontSize : null
      const h1Text = h1 ? h1.textContent?.trim() : null
      const cardsCount = document.querySelectorAll(".rounded-xl.border, .rounded-lg.border, .bezel").length
      const nestedCardsCount = document.querySelectorAll(
        ".rounded-xl.border .rounded-xl.border, .rounded-lg.border .rounded-lg.border, .rounded-xl.border .rounded-md.border"
      ).length
      const emeraldHardcodedCount = document.querySelectorAll('[class*="bg-emerald-600"], [class*="bg-emerald-100"]').length

      return {
        routeSlug,
        viewportName,
        winWidth,
        docWidth,
        hasHorizontalOverflow,
        navCount,
        h1Text,
        h1FontSize,
        cardsCount,
        nestedCardsCount,
        emeraldHardcodedCount,
      }
    },
    { routeSlug, viewportName }
  )
}

async function authenticateDemo(page) {
  await page.goto(`${baseUrl}/login`, { waitUntil: "domcontentloaded", timeout: 30000 })
  await page.evaluate(() => {
    const demoUser = {
      id: "demo",
      name: "Gabriel Mendes",
      email: "demo@planeja.app",
      phone: "(11) 98765-4321",
      location: "São Paulo, SP",
    }
    const seededEvents = [
      {
        id: "1",
        title: "Convenção Anual de Produto & Engenharia 2026",
        type: "Corporativo",
        category: "Corporativo",
        status: "active",
        visibility: "private",
        financialMode: "corporate_budget",
        date: "Sexta-feira, 12 de dezembro de 2026",
        fullDate: "12/12/2026",
        startDate: "2026-12-12",
        time: "19:30",
        startTime: "19:30",
        endTime: "23:30",
        location: "Espaço Villa Jardim — Pinheiros",
        address: "Rua dos Pinheiros, 840 - São Paulo, SP",
        eventMode: "presential",
        description: "Encontro anual de alinhamento estratégico, premiação de equipes e jantar executivo de encerramento.",
        capacity: 150,
        allowGuests: true,
        allowCompanions: true,
        maxCompanionsPerGuest: 1,
        companionsRequireApproval: true,
        publicInviteEnabled: true,
        publicInviteToken: "conv-anual-2026-tok",
        hostViewEnabled: true,
        hostViewToken: "host-view-2026-tok",
        rsvpEnabled: true,
        rsvpDeadline: "2026-12-05",
        budgetEstimated: 45000,
        confirmedGuests: 5,
        totalGuests: 6,
        guests: [
          {
            id: "g-1",
            name: "Mariana Costa",
            email: "mariana.costa@empresa.com.br",
            phone: "(11) 99812-3401",
            status: "confirmed",
            department: "Engenharia",
            tableNumber: "01",
            dietaryRestrictions: "Vegetariano",
            companions: [{ id: "c-1", name: "Pedro Costa", status: "approved" }],
          },
          {
            id: "g-2",
            name: "Carlos Eduardo Silva",
            email: "carlos.silva@empresa.com.br",
            phone: "(11) 98765-1122",
            status: "confirmed",
            department: "Produto",
            tableNumber: "01",
            companions: [],
          },
          {
            id: "g-3",
            name: "Fernanda Oliveira",
            email: "fernanda.oliveira@empresa.com.br",
            phone: "(11) 97654-3344",
            status: "confirmed",
            department: "Design",
            tableNumber: "02",
            dietaryRestrictions: "Sem glúten",
            companions: [],
          },
          {
            id: "g-4",
            name: "Rafael Almeida",
            email: "rafael.almeida@empresa.com.br",
            phone: "(11) 96543-5566",
            status: "confirmed",
            department: "Diretoria",
            tableNumber: "01",
            companions: [],
          },
          {
            id: "g-5",
            name: "Juliana Santos",
            email: "juliana.santos@empresa.com.br",
            phone: "(11) 95432-7788",
            status: "pending",
            department: "Financeiro",
            tableNumber: "03",
            companions: [{ id: "c-2", name: "Lucas Santos", status: "pending" }],
          },
          {
            id: "g-6",
            name: "Bruno Rodrigues",
            email: "bruno.rodrigues@empresa.com.br",
            phone: "(11) 94321-9900",
            status: "declined",
            department: "Comercial",
            companions: [],
          },
        ],
        items: [
          {
            id: "i-1",
            name: "Buffet Executivo Completo",
            supplier: "Gastronomia Villa SP",
            category: "Alimentação",
            price: 22400,
            paymentStatus: "paid",
            invoiceNumber: "NF-2026-0891",
            assignedTo: [{ id: "p-1", name: "Gabriel Mendes" }],
          },
          {
            id: "i-2",
            name: "Locação do Espaço & Segurança",
            supplier: "Espaço Villa Jardim",
            category: "Espaço",
            price: 12000,
            paymentStatus: "paid",
            invoiceNumber: "NF-2026-0842",
            assignedTo: [{ id: "p-1", name: "Gabriel Mendes" }],
          },
          {
            id: "i-3",
            name: "Sonorização, Painel LED e Iluminação",
            supplier: "AudioPro Eventos",
            category: "Audiovisual",
            price: 6800,
            paymentStatus: "pending",
            invoiceNumber: "NF-2026-0915",
            assignedTo: [{ id: "p-2", name: "Mariana Costa" }],
          },
        ],
        photos: [],
        createdAt: "2026-11-01T10:00:00.000Z",
        updatedAt: "2026-11-18T15:00:00.000Z",
      },
      {
        id: "2",
        title: "Casamento Ana Clara & Bruno",
        type: "Casamento",
        category: "Casamento",
        status: "active",
        visibility: "private",
        financialMode: "corporate_budget",
        date: "Sábado, 19 de dezembro de 2026",
        fullDate: "19/12/2026",
        startDate: "2026-12-19",
        time: "16:30",
        startTime: "16:30",
        location: "Fazenda Santa Teresa — Itu, SP",
        eventMode: "presential",
        description: "Cerimônia ao ar livre e recepção para familiares e padrinhos.",
        capacity: 180,
        budgetEstimated: 68000,
        confirmedGuests: 42,
        totalGuests: 60,
        guests: [],
        items: [
          { id: "i-4", name: "Assessoria & Cerimonial", price: 9500, paymentStatus: "paid" },
          { id: "i-5", name: "Decoração Floral & Mobiliário", price: 24000, paymentStatus: "pending" },
        ],
        photos: [],
        createdAt: "2026-10-15T10:00:00.000Z",
        updatedAt: "2026-11-18T15:00:00.000Z",
      },
      {
        id: "3",
        title: "Confraternização Time de Design",
        type: "Colaborativo",
        category: "Colaborativo",
        status: "active",
        visibility: "private",
        financialMode: "collaborative_split",
        date: "Sábado, 28 de novembro de 2026",
        fullDate: "28/11/2026",
        startDate: "2026-11-28",
        time: "13:00",
        startTime: "13:00",
        location: "Terraço Vila Madalena",
        eventMode: "presential",
        description: "Almoço colaborativo de encerramento de ciclo com rateio automático entre confirmados.",
        capacity: 25,
        budgetEstimated: null,
        confirmedGuests: 12,
        totalGuests: 15,
        guests: [],
        items: [
          { id: "i-6", name: "Carnes & Acompanhamentos", price: 840, paymentStatus: "paid" },
          { id: "i-7", name: "Bebidas & Gelo", price: 420, paymentStatus: "pending" },
        ],
        photos: [],
        createdAt: "2026-11-05T10:00:00.000Z",
        updatedAt: "2026-11-18T15:00:00.000Z",
      },
    ]

    localStorage.setItem("user", JSON.stringify(demoUser))
    localStorage.setItem("planeja_user", JSON.stringify(demoUser))
    localStorage.setItem("planeja_demo_mode", "true")
    localStorage.setItem(
      "event-storage",
      JSON.stringify({
        state: { events: seededEvents },
        version: 0,
      })
    )
    document.cookie = "planeja_demo_user=true; path=/; max-age=604800; SameSite=Lax"
    document.cookie = "planeja_demo_mode=true; path=/; max-age=86400; SameSite=Lax"
  })
}

const browser = await chromium.launch({ headless: true })
const metrics = []

try {
  // 1. Captura completa em Desktop (1440x900) e Mobile (390x844) para todas as 13 telas + abas internas do evento
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    })
    const page = await context.newPage()

    // Para viewports secundárias (360, 768, 1280, 1920), capturamos as telas-chave (Landing, Dashboard, Event Detail, Analytics, Validation)
    const routesToCapture =
      vp.name === "desktop-1440x900" || vp.name === "mobile-390x844"
        ? primaryRoutes
        : primaryRoutes.filter((r) =>
            ["01-landing", "04-dashboard", "06-event-overview", "10-analytics", "12-validation"].includes(r.slug)
          )

    let isAuthed = false
    for (const route of routesToCapture) {
      if (route.auth && !isAuthed) {
        await authenticateDemo(page)
        isAuthed = true
      }

      await page.goto(`${baseUrl}${route.path}`, { waitUntil: "domcontentloaded", timeout: 30000 })
      await page.waitForTimeout(600)

      const filename = `${vp.name}__${route.slug}.png`
      await page.screenshot({
        path: path.join(outDir, filename),
        fullPage: false,
      })
      const audit = await collectDomAudit(page, route.slug, vp.name)
      metrics.push(audit)
      console.log(`[${phase}] ✓ ${filename} (cards=${audit.cardsCount}, nested=${audit.nestedCardsCount}, overflow=${audit.hasHorizontalOverflow})`)

      // Se estivermos em /event/1 no desktop-1440x900 ou mobile-390x844, capturar também as abas internas (Convidados, Financeiro, Equipe RBAC)
      if (route.slug === "06-event-overview" && (vp.name === "desktop-1440x900" || vp.name === "mobile-390x844")) {
        const tabs = [
          { label: /Convidados|Colaboradores/i, slug: "06b-event-guests" },
          { label: /Custos|Fornecedores/i, slug: "06c-event-financial" },
          { label: /Equipe e permissões/i, slug: "06d-event-team-rbac" },
        ]
        for (const tab of tabs) {
          const tabBtn = page.getByRole("tab", { name: tab.label }).first()
          if ((await tabBtn.count()) > 0) {
            await tabBtn.click()
            await page.waitForTimeout(350)
            const tabFile = `${vp.name}__${tab.slug}.png`
            await page.screenshot({
              path: path.join(outDir, tabFile),
              fullPage: false,
            })
            const tabAudit = await collectDomAudit(page, tab.slug, vp.name)
            metrics.push(tabAudit)
            console.log(`[${phase}] ✓ ${tabFile} (cards=${tabAudit.cardsCount}, nested=${tabAudit.nestedCardsCount})`)
          }
        }
      }
    }

    await context.close()
  }

  const metricsPath = path.resolve(`public/evidence/design-audit/metrics-${phase}.json`)
  writeFileSync(metricsPath, JSON.stringify(metrics, null, 2), "utf8")
  console.log(`[${phase}] Métricas DOM salvas em ${metricsPath}`)
} finally {
  await browser.close()
}
