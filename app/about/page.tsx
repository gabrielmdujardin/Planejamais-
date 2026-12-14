export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl py-10 px-4 space-y-8">
      <div className="pb-4 border-b border-border/70">
        <p className="page-eyebrow">Institucional</p>
        <h1 className="page-title mt-1">Sobre o Planeja+</h1>
      </div>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted-foreground">
        <p className="text-foreground text-lg leading-relaxed">
          O Planeja+ é uma plataforma web voltada à gestão colaborativa e corporativa de eventos, criada para centralizar
          convidados, confirmação de presença (RSVP), governança de equipe, fornecedores, orçamento e relatórios.
        </p>

        <section className="space-y-2">
          <h2 className="section-title text-foreground">Propósito</h2>
          <p>
            Substituir controles fragmentados em planilhas, mensagens informais e formulários isolados por um único fluxo
            auditável, atendendo equipes de Recursos Humanos (RH), organizadores corporativos e produtoras de eventos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="section-title text-foreground">Pilares do Sistema</h2>
          <ul className="list-disc pl-6 space-y-1.5">
            <li>
              <strong className="text-foreground">RSVP sem atrito:</strong> confirmação por link nominal ou público com
              fila de aprovação, acompanhantes e restrições alimentares ou de acessibilidade.
            </li>
            <li>
              <strong className="text-foreground">Governança por cargo (RBAC):</strong> delegação segura de módulos entre
              proprietário, administrador, colaborador, visualizador e anfitrião externo.
            </li>
            <li>
              <strong className="text-foreground">Gestão financeira e prestação de contas:</strong> orçamento corporativo
              previsto, rateio colaborativo, painel analítico e exportação executiva em PDF.
            </li>
          </ul>
        </section>

        <section id="contato" className="rounded-xl border border-border bg-card p-6 space-y-2">
          <h2 className="section-title text-foreground">Contato</h2>
          <p>
            Dúvidas ou demonstrações acadêmicas e corporativas podem ser encaminhadas para{" "}
            <a href="mailto:contato@planeja.local" className="font-medium text-primary underline underline-offset-4">
              contato@planeja.local
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
