export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-4xl py-10 px-4 space-y-8">
      <div className="pb-4 border-b border-border/70">
        <p className="page-eyebrow">Proteção de Dados</p>
        <h1 className="page-title mt-1">Política de Privacidade</h1>
      </div>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="section-title text-foreground">1. Dados Coletados e Finalidade</h2>
          <p>
            O Planeja+ armazena exclusivamente os dados estritamente necessários para a operação dos eventos — incluindo
            cadastro do organizador, contatos da agenda, confirmações de presença, acompanhantes, restrições
            alimentares ou de acessibilidade informadas pelo convidado e registros financeiros lançados pelo organizador.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="section-title text-foreground">2. Segurança, Criptografia e Isolamento</h2>
          <p>
            Senhas são armazenadas exclusivamente em formato criptográfico (Scrypt com salt aleatório), sessões operam
            por tokens assinados em cookies HttpOnly com suporte a revogação, e os dados no PostgreSQL 16 são isolados
            por titularidade e políticas de acesso por evento (RBAC e Row Level Security).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="section-title text-foreground">3. Exposição Mínima em Links Públicos</h2>
          <p>
            Páginas públicas de RSVP exibem somente informações essenciais do evento, mantendo listas completas de
            participantes, despesas e auditorias restritas aos organizadores e membros autorizados.
          </p>
        </section>
      </div>
    </div>
  )
}
