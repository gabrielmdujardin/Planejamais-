"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  Edit3,
  Eye,
  ImageIcon,
  LinkIcon,
  Mail,
  MapPin,
  Plus,
  Printer,
  Send,
  Users,
} from "lucide-react"
import { ReportExportModal } from "@/components/reports"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import AddGuestDialog from "@/components/add-guest-dialog"
import AddItemDialog from "@/components/add-item-dialog"
import EditEventDialog from "@/components/edit-event-dialog"
import EventGallery from "@/components/event-gallery"
import EventTeamManager from "@/components/event-team-manager"
import GuestList from "@/components/guest-list"
import ItemsList from "@/components/items-list"
import PendingRequestsList from "@/components/pending-requests-list"
import PublicInviteShare from "@/components/public-invite-share"
import { getEventById as fetchEventById } from "@/app/actions/events"
import { useAuth } from "@/context/auth-context"
import {
  calculateAttendanceSummary,
  calculateBudgetComparison,
  calculateCollaborativeSplit,
  calculateEventTotalCost,
} from "@/lib/domain/business-rules"
import { useToast } from "@/hooks/use-toast"
import { useEventStore } from "@/stores/event-store"
import { getEventTerminology } from "@/lib/terminology"

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

const statusLabel: Record<string, string> = {
  draft: "Rascunho",
  active: "Ativo",
  completed: "Concluído",
  canceled: "Cancelado",
}

const modeLabel: Record<string, string> = {
  presential: "Presencial",
  presencial: "Presencial",
  online: "Online",
  hybrid: "Híbrido",
  hibrido: "Híbrido",
}

export default function EventPage() {
  const { addEvent, getEventById, updateEvent } = useEventStore()
  const { isDemoMode, isLoading: authLoading } = useAuth()
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const storedEvent = getEventById(id)
  const [remoteEvent, setRemoteEvent] = useState<any | null>(null)
  const event = storedEvent || remoteEvent
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [isAddItemOpen, setIsAddItemOpen] = useState(false)
  const [isAddGuestOpen, setIsAddGuestOpen] = useState(false)
  const [isEditEventOpen, setIsEditEventOpen] = useState(false)
  const [isSendingInvites, setIsSendingInvites] = useState(false)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (authLoading) return
    let cancelled = false

    async function loadEvent() {
      if (storedEvent) {
        setIsLoading(false)
        if (isDemoMode) return
      }

      if (isDemoMode) {
        setIsLoading(false)
        return
      }

      const result = await fetchEventById(id)
      if (cancelled) return

      if (result.data) {
        setRemoteEvent(result.data)
        if (getEventById(result.data.id)) updateEvent(result.data.id, result.data)
        else addEvent(result.data)
      }
      setIsLoading(false)
    }

    loadEvent()
    return () => {
      cancelled = true
    }
  }, [addEvent, authLoading, getEventById, id, isDemoMode, storedEvent, updateEvent])

  useEffect(() => {
    if (!authLoading && !isLoading && !event) {
      toast({
        title: "Evento não encontrado",
        description: "Redirecionamos para o painel porque este evento não está disponível na sessão atual.",
        variant: "destructive",
      })
      router.push("/dashboard")
    }
  }, [authLoading, event, isLoading, router, toast])

  const stats = useMemo(() => {
    const rawGuests = event?.guests || []
    const items = event?.items || []
    const photos = event?.photos || []
    const attendance = calculateAttendanceSummary(rawGuests)
    const effectiveCost = calculateEventTotalCost(items, event?.initialEstimatedCost)
    const splitPerConfirmed = calculateCollaborativeSplit(effectiveCost, attendance.confirmedParticipants)
    const budgetComparison = calculateBudgetComparison(event?.budgetEstimated, effectiveCost)

    return {
      totalGuests: attendance.totalEffectiveGuests || event?.totalGuests || 0,
      confirmed: attendance.confirmedParticipants,
      confirmedDirect: attendance.confirmedGuests,
      pending: attendance.pendingGuests,
      declined: attendance.declinedGuests,
      requests: attendance.pendingRequests,
      pendingCompanions: attendance.pendingCompanions,
      itemCount: items.length,
      photoCount: photos.length,
      totalCost: effectiveCost,
      confirmationRate:
        attendance.totalEffectiveGuests > 0
          ? Math.min(100, Math.round((attendance.confirmedGuests / attendance.totalEffectiveGuests) * 100))
          : 0,
      costPerConfirmed: splitPerConfirmed ?? 0,
      hasCollaborativeSplit: splitPerConfirmed !== null,
      budgetComparison,
    }
  }, [event])

  const recommendations = useMemo(() => {
    if (!event) return []
    const notes: string[] = []
    if (stats.totalGuests === 0) notes.push("Este evento ainda não possui convidados cadastrados.")
    if (stats.pending > 0) notes.push(`${stats.pending} convidado(s) aguardam confirmação de presença.`)
    if (stats.requests > 0) notes.push("Há solicitações via link público aguardando aprovação.")
    if (stats.pendingCompanions > 0) notes.push("Há acompanhantes aguardando aprovação do organizador.")
    if (stats.itemCount === 0) notes.push("Nenhum custo ou fornecedor foi lançado ainda.")
    if (!event.location && event.eventMode !== "online") notes.push("O local do evento ainda não foi definido.")
    if (!event.budgetEstimated && event.financialMode !== "collaborative_split") {
      notes.push("O teto orçamentário previsto ainda não foi definido.")
    }
    if (event.rsvpDeadline) {
      const days = Math.ceil((new Date(`${event.rsvpDeadline}T00:00:00`).getTime() - Date.now()) / 86400000)
      if (days >= 0 && days <= 7) notes.push("O prazo limite de confirmação de presença está próximo.")
    }
    return notes
  }, [event, stats])

  const terminology = useMemo(() => getEventTerminology(event?.type), [event?.type])

  const publicUrl =
    typeof window !== "undefined" && event?.publicInviteEnabled && event?.publicInviteToken
      ? `${window.location.origin}/evento/${event.publicInviteToken}`
      : ""

  const copyText = async (text: string, title: string, description: string) => {
    await navigator.clipboard.writeText(text)
    toast({ title, description })
  }

  const resolveHostViewUrl = async (): Promise<string> => {
    const origin = typeof window !== "undefined" ? window.location.origin : ""
    if (event?.hostViewToken) {
      return `${origin}/event/${event.id}/host-view?token=${encodeURIComponent(event.hostViewToken)}`
    }
    if (!isDemoMode && event?.id) {
      try {
        const res = await fetch(`/api/events/${event.id}/host-view`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enabled: true }),
        })
        const payload = await res.json().catch(() => null)
        if (res.ok && payload?.token) {
          updateEvent(event.id, { hostViewToken: payload.token })
          return `${origin}/event/${event.id}/host-view?token=${encodeURIComponent(payload.token)}`
        }
      } catch {
        // fallback abaixo
      }
    }
    return `${origin}/event/${event.id}/host-view`
  }

  const handleOpenHostView = async () => {
    const url = await resolveHostViewUrl()
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleCopyHostView = async () => {
    const url = await resolveHostViewUrl()
    await copyText(url, "Link do anfitrião copiado", "Link somente leitura com token seguro pronto para enviar ao cliente.")
  }

  const handleShare = async () => {
    if (publicUrl) {
      await copyText(publicUrl, "Link público copiado", "O link público seguro do evento foi copiado.")
      return
    }

    toast({
      title: "Link público não ativado",
      description: "Ative o link público na edição do evento ou use a aba Solicitações para gerá-lo.",
      variant: "destructive",
    })
    setActiveTab("requests")
  }

  const handleResendInvites = async () => {
    const pendingGuests = (event?.guests || []).filter((guest: any) => guest.status === "pending")
    if (pendingGuests.length === 0) {
      toast({ title: "Nenhum convite pendente", description: "Não há convidados pendentes para reenviar." })
      return
    }

    setIsSendingInvites(true)
    try {
      const response = await fetch(`/api/events/${event.id}/send-invites`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestIds: pendingGuests.map((guest: any) => guest.id) }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error || "Envio indisponível")

      toast({
        title: "Convites processados",
        description: `${pendingGuests.length} convite(s) foram enviados pela fila de e-mail.`,
      })
    } catch {
      toast({
        title: "Serviço SMTP indisponível neste ambiente",
        description: "Os links individuais de RSVP podem ser copiados diretamente na aba Convidados.",
        variant: "destructive",
      })
    } finally {
      setIsSendingInvites(false)
    }
  }

  if (authLoading || isLoading || !event) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-6xl px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-48 rounded-lg bg-secondary" />
            <div className="h-44 rounded-xl bg-secondary/70" />
            <div className="h-24 rounded-xl bg-secondary/60" />
          </div>
        </div>
      </div>
    )
  }

  const eventDateLine = [event.date, event.startTime || event.time, event.endTime ? `até ${event.endTime}` : ""].filter(Boolean).join(" ")
  const capacityLine = event.capacity
    ? `${stats.totalGuests}/${event.capacity} ${terminology.attendeeLabel.toLowerCase()}`
    : `${stats.totalGuests} ${terminology.attendeeLabel.toLowerCase()}`
  const isCollab = event.financialMode === "collaborative_split" || event.type === "Colaborativo"

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Barra Superior de Contexto e Navegação */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Carteira de eventos</span>
            <span className="text-border">/</span>
            <span className="text-foreground font-semibold truncate max-w-[220px] sm:max-w-xs">{event.title}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenHostView}
              className="h-8 text-xs border-primary/25 text-primary hover:bg-primary/10"
            >
              <Eye className="mr-1.5 h-3.5 w-3.5" />
              Painel do Anfitrião
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyHostView}
              className="h-8 text-xs"
              title="Copiar link somente leitura do anfitrião"
            >
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              Link Leitura
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsReportModalOpen(true)}
              className="h-8 text-xs border-primary/25 text-primary hover:bg-primary/10"
            >
              <Printer className="mr-1.5 h-3.5 w-3.5" />
              Relatório PDF
            </Button>
          </div>
        </div>

        {/* Cabeçalho Editorial do Evento */}
        <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/15">
                  {event.type || "Evento"}
                </Badge>
                <Badge variant="outline">{statusLabel[event.status || "active"] || event.status}</Badge>
                <Badge variant="outline">{modeLabel[event.eventMode || "presential"] || event.eventMode || "Presencial"}</Badge>
                {event.publicInviteEnabled ? (
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    Link público ativo
                  </Badge>
                ) : null}
              </div>

              <div>
                <h1 className="page-title">{event.title}</h1>
                {event.description ? (
                  <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground leading-relaxed">{event.description}</p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs sm:text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary shrink-0" />
                  <span>{eventDateLine || "Data a definir"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  <span>{event.location || event.address || "Local a definir"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary shrink-0" />
                  <span className="num">{capacityLine}</span>
                </div>
                {event.rsvpDeadline ? (
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Limite RSVP: {new Date(`${event.rsvpDeadline}T00:00:00`).toLocaleDateString("pt-BR")}</span>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:justify-end shrink-0">
              <Button variant="outline" size="sm" onClick={() => setIsEditEventOpen(true)}>
                <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                Editar evento
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <LinkIcon className="mr-1.5 h-3.5 w-3.5" />
                {publicUrl ? "Copiar link público" : "Link público"}
              </Button>
              <Button size="sm" onClick={handleResendInvites} disabled={isSendingInvites}>
                <Send className="mr-1.5 h-3.5 w-3.5" />
                {isSendingInvites ? "Enviando..." : "Disparar convites"}
              </Button>
            </div>
          </div>
        </section>

        {/* Faixa Executiva Unificada de Indicadores (substitui os 8 MetricCards e a barra redundante de 10 botões) */}
        <section
          aria-label="Indicadores operacionais do evento"
          className="rounded-xl border border-border bg-card grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-border"
        >
          <div className="p-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {terminology.confirmedLabel}
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="num text-2xl font-semibold text-primary">{stats.confirmed}</span>
              <span className="num text-xs text-muted-foreground">
                de {stats.totalGuests} ({stats.confirmationRate}%)
              </span>
            </div>
            <p className="num mt-1 text-xs text-muted-foreground">
              {stats.pending} pendentes · {stats.declined} recusados
            </p>
          </div>

          <div className="p-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              Moderação & Acessos
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="num text-2xl font-semibold text-foreground">{stats.requests}</span>
              <span className="text-xs text-muted-foreground">solicitações via link</span>
            </div>
            <p className="num mt-1 text-xs text-muted-foreground">
              {stats.pendingCompanions} acompanhante(s) aguardando aprovação
            </p>
          </div>

          <div className="p-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              Custos Comprometidos
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="num text-2xl font-semibold text-foreground">{currency.format(stats.totalCost)}</span>
            </div>
            <p className="num mt-1 text-xs text-muted-foreground">
              {stats.itemCount} {stats.itemCount === 1 ? "lançamento financeiro" : "lançamentos financeiros"}
            </p>
          </div>

          <div className="p-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {isCollab ? "Rateio por Confirmado" : "Saldo Orçamentário"}
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              {isCollab ? (
                <span className="num text-2xl font-semibold text-primary">
                  {stats.hasCollaborativeSplit ? currency.format(stats.costPerConfirmed) : "—"}
                </span>
              ) : event.budgetEstimated ? (
                <span
                  className={`num text-2xl font-semibold ${
                    Number(event.budgetEstimated) - stats.totalCost >= 0 ? "text-primary" : "text-clay"
                  }`}
                >
                  {currency.format(Number(event.budgetEstimated) - stats.totalCost)}
                </span>
              ) : (
                <span className="num text-2xl font-semibold text-foreground">
                  {currency.format(stats.costPerConfirmed)}
                </span>
              )}
            </div>
            <p className="num mt-1 text-xs text-muted-foreground">
              {isCollab
                ? "Divisão automática entre confirmados"
                : event.budgetEstimated
                  ? `Teto previsto: ${currency.format(Number(event.budgetEstimated))}`
                  : `Custo médio/participante · ${stats.photoCount} fotos`}
            </p>
          </div>
        </section>

        {/* Navegação de Módulos do Evento */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
          <div className="overflow-x-auto pb-1">
            <TabsList className="inline-flex h-auto min-w-max justify-start bg-secondary/70 p-1 rounded-xl">
              <TabsTrigger value="overview" className="text-xs px-3.5 py-2 rounded-lg">
                Visão geral
              </TabsTrigger>
              <TabsTrigger value="guests" className="text-xs px-3.5 py-2 rounded-lg">
                {terminology.attendeeLabel} <span className="num ml-1 opacity-75">({stats.totalGuests})</span>
              </TabsTrigger>
              <TabsTrigger value="requests" className="text-xs px-3.5 py-2 rounded-lg">
                Solicitações <span className="num ml-1 opacity-75">({stats.requests})</span>
              </TabsTrigger>
              <TabsTrigger value="expenses" className="text-xs px-3.5 py-2 rounded-lg">
                {terminology.budgetTitle} <span className="num ml-1 opacity-75">({stats.itemCount})</span>
              </TabsTrigger>
              <TabsTrigger value="photos" className="text-xs px-3.5 py-2 rounded-lg">
                Fotos <span className="num ml-1 opacity-75">({stats.photoCount})</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs px-3.5 py-2 rounded-lg">
                Análises
              </TabsTrigger>
              <TabsTrigger value="team" className="text-xs px-3.5 py-2 rounded-lg">
                Equipe e permissões
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview">
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Resumo estruturado com Lista Descritiva (<dl>) — sem mini-cards aninhados */}
              <Card className="lg:col-span-2">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <CardTitle className="section-title">Parâmetros e execução do evento</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => setIsAddGuestOpen(true)} className="h-8 text-xs">
                      <Plus className="mr-1.5 h-3.5 w-3.5" /> {terminology.addAttendee}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setIsAddItemOpen(true)} className="h-8 text-xs">
                      <DollarSign className="mr-1.5 h-3.5 w-3.5" /> {terminology.addItem}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <div className="mb-2 flex justify-between text-xs font-medium">
                      <span className="text-muted-foreground">Progresso de confirmações de presença</span>
                      <span className="num text-foreground">
                        {stats.confirmed}/{stats.totalGuests} ({stats.confirmationRate}%)
                      </span>
                    </div>
                    <Progress value={stats.confirmationRate} className="h-2" />
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-border/60 border-t border-border/60 text-sm">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-muted-foreground">Capacidade máxima</dt>
                      <dd className="num font-medium text-foreground">
                        {event.capacity ? `${stats.totalGuests}/${event.capacity}` : "Sem limite fixo"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-muted-foreground">Política de acompanhantes</dt>
                      <dd className="num font-medium text-foreground">
                        {event.allowCompanions ? `Até ${event.maxCompanionsPerGuest || 0} por convidado` : "Não permitido"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-muted-foreground">Link público de inscrição</dt>
                      <dd className="font-medium text-foreground">
                        {event.publicInviteEnabled ? "Ativado" : "Desativado"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-muted-foreground">Custo total realizado</dt>
                      <dd className="num font-medium text-foreground">{currency.format(stats.totalCost)}</dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-muted-foreground">
                        {isCollab ? "Rateio por confirmado" : "Orçamento previsto"}
                      </dt>
                      <dd className="num font-medium text-foreground">
                        {isCollab
                          ? stats.hasCollaborativeSplit
                            ? currency.format(stats.costPerConfirmed)
                            : "Aguardando confirmados"
                          : event.budgetEstimated
                            ? currency.format(Number(event.budgetEstimated))
                            : "Não definido"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-muted-foreground">
                        {isCollab
                          ? "Orçamento geral"
                          : event.budgetEstimated
                            ? "Saldo disponível da verba"
                            : "Custo por participante"}
                      </dt>
                      <dd className="num font-semibold text-foreground">
                        {isCollab
                          ? event.budgetEstimated
                            ? currency.format(Number(event.budgetEstimated))
                            : "Não definido"
                          : event.budgetEstimated
                            ? currency.format(Number(event.budgetEstimated) - stats.totalCost)
                            : currency.format(stats.costPerConfirmed)}
                      </dd>
                    </div>
                  </dl>

                  {event.financialNotes ? (
                    <p className="rounded-lg bg-secondary/60 px-3.5 py-2.5 text-xs text-foreground">
                      <strong className="font-semibold">Observações financeiras:</strong> {event.financialNotes}
                    </p>
                  ) : null}
                </CardContent>
              </Card>

              {/* Pendências Operacionais com lista divisória limpa */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="section-title">Pendências operacionais</CardTitle>
                </CardHeader>
                <CardContent>
                  {recommendations.length > 0 ? (
                    <ul className="divide-y divide-border/60 text-xs sm:text-sm">
                      {recommendations.map((note) => (
                        <li key={note} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 text-foreground">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-clay shrink-0" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex items-start gap-2.5 text-xs sm:text-sm text-primary">
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>O evento está com dados básicos, lista de presença e lançamentos financeiros em dia.</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="guests">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <div>
                  <CardTitle className="section-title">{terminology.attendeeLabel}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Gerencie confirmações, restrições alimentares, links nominais e importação por planilha.
                  </p>
                </div>
                <Button size="sm" onClick={() => setIsAddGuestOpen(true)}>
                  <Plus className="mr-1.5 h-3.5 w-3.5" /> {terminology.addAttendee}
                </Button>
              </CardHeader>
              <CardContent>
                <GuestList guests={event.guests || []} eventId={event.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="section-title">Solicitações e link público</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Compartilhe o link de inscrição e aprove individualmente novos participantes e acompanhantes.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <PublicInviteShare
                  eventId={event.id}
                  eventTitle={event.title}
                  eventType={event.type}
                  eventCategory={event.category}
                  eventDate={event.date}
                  eventTime={event.time}
                  eventFullDate={event.fullDate}
                  eventLocation={event.location}
                  eventDescription={event.description}
                  confirmedGuests={stats.confirmed}
                  totalGuests={stats.totalGuests}
                />
                <PendingRequestsList eventId={event.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <div>
                  <CardTitle className="section-title">{terminology.budgetTitle}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Controle contratos, notas fiscais, status de pagamento e rateio ou saldo de verba.
                  </p>
                </div>
                <Button size="sm" onClick={() => setIsAddItemOpen(true)}>
                  <Plus className="mr-1.5 h-3.5 w-3.5" /> {terminology.addItem}
                </Button>
              </CardHeader>
              <CardContent className="space-y-5">
                <ItemsList items={event.items || []} eventId={event.id} />
                <div className="border-t border-border pt-4 text-sm space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total de gastos cadastrados</span>
                    <strong className="num text-foreground">{currency.format(stats.totalCost)}</strong>
                  </div>
                  {isCollab ? (
                    <div className="flex justify-between items-center text-primary">
                      <span>Rateio estimado por confirmado</span>
                      <strong className="num">
                        {stats.hasCollaborativeSplit ? currency.format(stats.costPerConfirmed) : "Aguardando confirmados"}
                      </strong>
                    </div>
                  ) : event.budgetEstimated ? (
                    <>
                      <div className="flex justify-between items-center text-muted-foreground">
                        <span>Orçamento previsto (Verba)</span>
                        <span className="num">{currency.format(Number(event.budgetEstimated))}</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-border/60 pt-2 font-medium">
                        <span>Saldo da verba disponível</span>
                        <span
                          className={`num font-semibold ${
                            Number(event.budgetEstimated) - stats.totalCost >= 0 ? "text-primary" : "text-clay"
                          }`}
                        >
                          {currency.format(Number(event.budgetEstimated) - stats.totalCost)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Custo médio por participante confirmado</span>
                      <span className="num">{currency.format(stats.costPerConfirmed)}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="photos">
            <EventGallery eventId={event.id} photos={event.photos || []} canUpload currentUser="Organizador" />
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <div>
                  <CardTitle className="section-title">Indicadores analíticos do evento</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Síntese quantitativa para prestação de contas e acompanhamento de risco.
                  </p>
                </div>
                <Link href="/dashboard/analytics">
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <BarChart3 className="mr-1.5 h-3.5 w-3.5" />
                    Abrir painel analítico completo
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 border-t border-border/60 pt-4 text-sm">
                  <div className="flex items-center justify-between border-b border-border/50 pb-3">
                    <dt className="text-muted-foreground">Taxa de confirmação</dt>
                    <dd className="num font-semibold text-primary">{stats.confirmationRate}%</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-3">
                    <dt className="text-muted-foreground">Solicitações pendentes</dt>
                    <dd className="num font-semibold text-foreground">{stats.requests}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-3">
                    <dt className="text-muted-foreground">Custo total comprometido</dt>
                    <dd className="num font-semibold text-foreground">{currency.format(stats.totalCost)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-3">
                    <dt className="text-muted-foreground">Convidados sem resposta</dt>
                    <dd className="num font-semibold text-foreground">{stats.pending}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-3">
                    <dt className="text-muted-foreground">Acompanhantes pendentes</dt>
                    <dd className="num font-semibold text-foreground">{stats.pendingCompanions}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-3">
                    <dt className="text-muted-foreground">Registros fotográficos</dt>
                    <dd className="num font-semibold text-foreground">{stats.photoCount}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team">
            <EventTeamManager event={event} />
          </TabsContent>
        </Tabs>

        <AddItemDialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen} eventId={event.id} />
        <AddGuestDialog open={isAddGuestOpen} onOpenChange={setIsAddGuestOpen} eventId={event.id} />
        <EditEventDialog open={isEditEventOpen} onOpenChange={setIsEditEventOpen} eventId={event.id} />
        <ReportExportModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          initialEventId={event.id}
          initialReportType="full-event"
          event={event}
        />
      </div>
    </div>
  )
}
