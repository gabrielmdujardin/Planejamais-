export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-4xl py-10 px-4 space-y-8">
      <div className="pb-4 border-b border-border/70">
        <p className="page-eyebrow">Conformidade e Uso</p>
        <h1 className="page-title mt-1">Termos de Uso</h1>
      </div>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="section-title text-foreground">1. Finalidade da Plataforma</h2>
          <p>
            O Planeja+ destina-se ao planejamento e gerenciamento colaborativo e corporativo de eventos, contemplando
            gestão de convidados (RSVP), delegação hierárquica de equipes (RBAC), acompanhamento financeiro, galeria e
            emissão de relatórios.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="section-title text-foreground">2. Contas e Responsabilidade de Acesso</h2>
          <p>
            Cada conta é pessoal e intransferível, identificada por e-mail exclusivo. O titular do evento é responsável
            pelas permissões atribuídas aos membros convidados na equipe colaborativa e pela moderação de solicitações
            recebidas via link público.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="section-title text-foreground">3. Uso de Links Públicos e Comunicações</h2>
          <p>
            Os links nominais e públicos gerados pelo sistema devem ser compartilhados apenas com destinatários
            pertinentes ao evento. Tentativas de abuso automatizado em rotas públicas estão sujeitas à limitação de
            requisições por IP.
          </p>
        </section>
      </div>
    </div>
  )
}
