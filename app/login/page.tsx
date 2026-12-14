"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/context/auth-context"
import { Logo } from "@/components/logo"
import { AuthShell, authInputClass, authLabelClass } from "@/components/auth-shell"
import { Mail, Lock, ArrowUpRight, AlertCircle, Eye, EyeOff, Loader2, CheckCircle2, KeyRound } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [loading, setLoading] = useState(false)

  // Fluxo visual de recuperação de senha conectado a POST /api/auth/password-recovery
  const [recoveryMode, setRecoveryMode] = useState<"none" | "request" | "confirm">("none")
  const [recoveryEmail, setRecoveryEmail] = useState("")
  const [resetToken, setResetToken] = useState("")
  const [newPassword, setNewPassword] = useState("")

  const handleDemoFill = () => {
    setEmail("demo@planeja.app")
    setPassword("demo123")
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setNotice("")
    setLoading(true)

    try {
      await login(email, password)
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Email ou senha inválidos")
    } finally {
      setLoading(false)
    }
  }

  const handleRequestRecovery = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setNotice("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/password-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: recoveryEmail.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Erro ao solicitar recuperação de senha.")
      if (data?.resetToken) {
        setResetToken(String(data.resetToken))
      }
      setNotice(
        data?.message ||
          "Solicitação processada. Confira o token enviado para o e-mail (ou Mailpit local)."
      )
      setRecoveryMode("confirm")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao solicitar recuperação.")
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setNotice("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/password-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken: resetToken.trim(), newPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Token inválido ou expirado.")
      setNotice(data?.message || "Senha redefinida com sucesso. Entre com a nova senha.")
      setEmail(recoveryEmail.trim())
      setPassword("")
      setResetToken("")
      setNewPassword("")
      setRecoveryMode("none")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao redefinir senha.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-background">
      <AuthShell
        brand={<Logo size="md" />}
        eyebrow="Entrar"
        title={
          <>
            Que bom te ver <em className="text-primary">de novo</em>.
          </>
        }
        subtitle="Entre para acessar seus eventos."
        aside={{
          quote: (
            <>
              “Pela primeira vez, fechamos a lista, os fornecedores e o orçamento <em className="text-lime">sem cobrar no grupo</em>.”
            </>
          ),
          caption: "Coordenação de RH e eventos · 180 participantes",
        }}
      >
        {/* Atalho de demonstração */}
        <button
          type="button"
          onClick={handleDemoFill}
          className="group mb-7 flex w-full items-center justify-between rounded-2xl bg-secondary px-4 py-3 text-left transition-colors duration-300 hover:bg-secondary/70"
        >
          <span>
            <span className="block text-sm">Só quer conhecer?</span>
            <span className="block font-mono text-[11px] text-muted-foreground">demo@planeja.app · demo123</span>
          </span>
          <span className="rounded-full bg-card px-3 py-1.5 text-xs transition-transform duration-500 ease-fluid group-hover:-translate-x-0.5">
            Preencher
          </span>
        </button>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
          <div className="space-y-2">
            <Label htmlFor="email" className={authLabelClass}>
              E-mail
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="voce@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className={authInputClass}
              />
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="password" className={authLabelClass}>
                Senha
              </Label>
              <button
                type="button"
                onClick={() => {
                  setRecoveryEmail(email)
                  setError("")
                  setNotice("")
                  setRecoveryMode("request")
                }}
                className="text-xs font-medium text-primary hover:underline underline-offset-4"
              >
                Esqueci minha senha
              </button>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className={`${authInputClass} pr-12`}
              />
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Eye className="h-4 w-4" strokeWidth={1.5} />}
              </button>
            </div>
          </div>

          {notice && (
            <p role="status" className="flex items-start gap-2 rounded-2xl bg-primary/10 px-4 py-3 text-sm text-primary">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
              {notice}
            </p>
          )}

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-pill btn-primary w-full justify-between disabled:opacity-70">
            {loading ? "Entrando…" : "Entrar na minha conta"}
            <span className="btn-orb">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              )}
            </span>
          </button>
        </form>

        {recoveryMode !== "none" && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <KeyRound className="h-4 w-4 text-primary" />
                <span>{recoveryMode === "request" ? "Recuperar senha" : "Definir nova senha"}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRecoveryMode("none")
                  setError("")
                }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Voltar ao login
              </button>
            </div>

            {recoveryMode === "request" ? (
              <form onSubmit={handleRequestRecovery} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="recovery-email" className={authLabelClass}>
                    E-mail cadastrado
                  </Label>
                  <Input
                    id="recovery-email"
                    type="email"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="voce@email.com"
                    disabled={loading}
                    className="h-11 rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-pill btn-primary w-full justify-center disabled:opacity-70"
                >
                  {loading ? "Enviando..." : "Enviar token de recuperação"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="reset-token" className={authLabelClass}>
                    Token recebido por e-mail
                  </Label>
                  <Input
                    id="reset-token"
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Cole o token de recuperação"
                    disabled={loading}
                    className="h-11 rounded-xl font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-password" className={authLabelClass}>
                    Nova senha (mínimo 6 caracteres)
                  </Label>
                  <Input
                    id="new-password"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••"
                    disabled={loading}
                    className="h-11 rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-pill btn-primary w-full justify-center disabled:opacity-70"
                >
                  {loading ? "Redefinindo..." : "Confirmar nova senha"}
                </button>
              </form>
            )}
          </div>
        )}

        <p className="mt-8 text-sm text-muted-foreground">
          Ainda não tem conta?{" "}
          <Link href="/register" className="link-underline text-foreground">
            Criar gratuitamente
          </Link>
        </p>
      </AuthShell>
    </div>
  )
}
