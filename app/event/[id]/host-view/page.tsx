"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Search,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { calculateConfirmedParticipants, filterEffectiveGuests } from "@/lib/domain/business-rules"
import { getEventTerminology } from "@/lib/terminology"
import { useEventStore } from "@/stores/event-store"

export default function HostViewPage() {
  const params = useParams()
  const eventId = params.id as string
  const { getEventById } = useEventStore()
  const storedEvent = getEventById(eventId)
  const [remoteEvent, setRemoteEvent] = useState<any | null>(null)
  const [accessError, setAccessError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  const event = storedEvent || remoteEvent

  useEffect(() => {
    let active = true

    async function load() {
      const urlToken =
        typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("token") || "" : ""

      if (storedEvent && !urlToken) {
        setIsLoading(false)
        return
      }

      try {
        const res = await fetch(
          `/api/events/${encodeURIComponent(eventId)}/host-view?token=${encodeURIComponent(urlToken)}`,
          { cache: "no-store" }
        )
        const payload = await res.json().catch(() => null)
        if (!active) return

        if (res.ok && payload?.event) {
          setRemoteEvent(payload.event)
          setAccessError(null)
        } else if (!storedEvent) {
          setAccessError(
            payload?.error ||
              "Link do painel do anfitrião inválido ou expirado. Solicite um novo link de leitura ao organizador."
          )
        }
      } catch {
        if (active && !storedEvent) {
          setAccessError("Não foi possível carregar o painel do anfitrião neste momento.")
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [eventId, storedEvent])

  const terminology = useMemo(() => {
    return getEventTerminology(event?.type)
  }, [event?.type])

  const stats = useMemo(() => {
    const rawGuests = event?.guests || []
    const guests = filterEffectiveGuests(rawGuests)
    const confirmed = guests.filter((g: any) => g.status === "confirmed")
    const pending = guests.filter((g: any) => g.status === "pending")
    const declined = guests.filter((g: any) => g.status === "declined" || g.status === "rejected")
    const confirmedParticipants = calculateConfirmedParticipants(guests)

    const dietaryMap: Record<string, number> = {}
    guests.forEach((g: any) => {
      const rest = g.dietary_restrictions || g.dietaryRestrictions
      if (rest && typeof rest === "string" && rest.trim()) {
        const items = rest.split(",").map((s) => s.trim().toLowerCase())
        items.forEach((item) => {
          if (!item) return
          const key = item.charAt(0).toUpperCase() + item.slice(1)
          dietaryMap[key] = (dietaryMap[key] || 0) + 1
        })
      }
    })

    const total = guests.length || event?.totalGuests || 0
    const rate = total > 0 ? Math.min(100, Math.round((confirmed.length / total) * 100)) : 0

    return {
      total,
      confirmedList: confirmed,
      confirmedCount: confirmedParticipants || confirmed.length,
      pendingCount: pending.length,
      declinedCount: declined.length,
      rate,
      dietaryMap,
    }
  }, [event])

  const filteredConfirmed = useMemo(() => {
    if (!searchTerm.trim()) return stats.confirmedList
    const term = searchTerm.toLowerCase()
    return stats.confirmedList.filter(
      (g: any) =>
        (g.name || "").toLowerCase().includes(term) ||
        (g.email || "").toLowerCase().includes(term) ||
        (g.department || "").toLowerCase().includes(term)
    )
  }, [stats.confirmedList, searchTerm])

  const handleCopyLink = async () => {
    if (typeof window !== "undefined") {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast({ title: "Link copiado!", description: "Compartilhe este link com noivos, diretoria ou anfitriões." })
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent mx-auto" />
          <p className="text-sm text-muted-foreground">Carregando painel do anfitrião...</p>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">Acesso Restrito ao Painel do Anfitrião</h1>
          <p className="text-sm text-muted-foreground">
            {accessError || "Este painel somente leitura requer um link válido gerado pelo organizador do evento."}
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/70 bg-background/85 backdrop-blur sticky top-0 z-20">
        <div className="container mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="text-xs bg-primary/10 text-primary border-primary/20"
            >
              Painel do Anfitrião
            </Badge>
            <span className="text-xs text-muted-foreground hidden sm:inline">Acompanhamento somente leitura</span>
          </div>
          <Button variant="outline" size="sm" onClick={handleCopyLink} className="gap-1.5 text-xs">
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Link Copiado" : "Compartilhar Painel"}
          </Button>
        </div>
      </div>

      <div className="container mx-auto max-w-5xl px-4 py-6 space-y-6">
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 items-center">
              <Badge className="bg-primary text-primary-foreground">{event.type || "Evento"}</Badge>
              <span className="text-xs text-muted-foreground">{terminology.hostLabel}</span>
            </div>
            <h1 className="page-title">{event.title}</h1>
            {event.description && <p className="text-sm text-muted-foreground max-w-2xl">{event.description}</p>}

            <div className="flex flex-wrap gap-5 pt-2 text-xs sm:text-sm text-muted-foreground border-t border-border/60">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary" />
                <span>
                  {event.date} {event.time ? `às ${event.time}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{event.location || event.address || "Local a confirmar"}</span>
              </div>
            </div>
          </div>
        </div>

        <section
          aria-label="Indicadores de presença do evento"
          className="rounded-xl border border-border bg-card grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-border"
        >
          <div className="p-4 flex flex-col justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              Total de {terminology.guestsLabel}
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="num text-2xl sm:text-3xl font-semibold text-foreground">{stats.total}</span>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-primary">Confirmados</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="num text-2xl sm:text-3xl font-semibold text-primary">
                {stats.confirmedCount}
              </span>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              Aguardando Resposta
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="num text-2xl sm:text-3xl font-semibold text-foreground">
                {stats.pendingCount}
              </span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <div className="p-4 flex flex-col justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              Não comparecerão
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="num text-2xl sm:text-3xl font-semibold text-muted-foreground">{stats.declinedCount}</span>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </section>

        <Card className="p-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium text-foreground">Taxa de Confirmação de Presença</span>
            <span className="num font-semibold text-primary">{stats.rate}%</span>
          </div>
          <Progress value={stats.rate} className="h-2" />
          <p className="num text-xs text-muted-foreground mt-2">
            {stats.confirmedCount} participante(s) confirmado(s) entre titulares e acompanhantes aprovados.
          </p>
        </Card>

        {Object.keys(stats.dietaryMap).length > 0 && (
          <Card className="p-5">
            <CardHeader className="p-0 pb-3 flex flex-row items-center gap-2">
              <UtensilsCrossed className="h-4 w-4 text-primary" />
              <CardTitle className="section-title">Cardápio & Restrições Alimentares (Relatório Buffet)</CardTitle>
            </CardHeader>
            <div className="flex flex-wrap gap-2 pt-1">
              {Object.entries(stats.dietaryMap).map(([restriction, count]) => (
                <div
                  key={restriction}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-secondary/70 text-xs"
                >
                  <span className="font-medium">{restriction}:</span>
                  <Badge variant="secondary" className="num px-1.5 py-0 h-4 text-[10px]">
                    {count} pessoa(s)
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <CardTitle className="section-title">Lista de Presenças Confirmadas</CardTitle>
              <p className="text-xs text-muted-foreground">Visualização nominal dos confirmados até o momento.</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar confirmado..."
                className="pl-8 text-xs h-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {filteredConfirmed.length > 0 ? (
            <div className="divide-y divide-border/70 border-t border-border/70 max-h-80 overflow-y-auto text-xs">
              {filteredConfirmed.map((guest: any, idx: number) => (
                <div key={guest.id || idx} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-foreground text-sm block">{guest.name}</span>
                    {guest.department && (
                      <span className="px-1.5 py-0.5 rounded bg-secondary text-[10px] text-muted-foreground font-medium">
                        {guest.department}
                      </span>
                    )}
                  </div>
                  <Badge variant="success" size="sm" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Confirmado
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-muted-foreground">
              Nenhuma confirmação encontrada para a busca.
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
