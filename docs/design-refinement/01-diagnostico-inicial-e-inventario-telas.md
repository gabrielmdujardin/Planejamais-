# 01 — Diagnóstico Inicial do Produto e Inventário Completo de Telas

**Projeto:** Planeja+ — Plataforma de Gestão de Eventos Corporativos, Cerimoniais e Colaborativos  
**Branch de Trabalho:** `feature/product-design-refinement`  
**Banco de Dados & Infraestrutura:** PostgreSQL 16 Local (`planeja_plus`) — 100% preservado  
**Metodologia:** Auditoria multidisciplinar orientada por `design-taste-frontend`, `redesign-existing-projects`, `high-end-visual-design`, `web-design-guidelines`, `minimalist-ui`, `stitch-design-taste` e revisão crítica *Grill Me*.

---

## 1. Diagnóstico Inicial da Experiência e da Interface

O **Planeja+** possui uma base funcional madura (18 Regras de Negócio, 43 Requisitos Funcionais, 10 Requisitos Não Funcionais, RBAC colaborativo `RN-002`, relatórios PDF e infraestrutura PostgreSQL local homologada) e uma direção cromática autoral muito bem sucedida nas telas institucionais: a paleta **"Planeja+ Editorial"** (`#FBF8F2` papel quente, `#F2EDE3` papel profundo, `#1C1A17` carvão editorial, `#0F5C46` verde floresta profundo, `#C8F169` lima ácido de destaque pontual, `#B5552F` terracota para alertas/destrutivo e `#141210` espresso para blocos de alto contraste).

Contudo, a auditoria completa ponta a ponta revelou uma **cisão visual e estrutural** entre a camada pública/institucional (`/`, `/login`, `/register`) e as telas operacionais internas (`/dashboard`, `/event/[id]`, `/create-event`, `/contacts`, `/calendar`, `/dashboard/analytics`, `/profile`, `/event/[id]/host-view`, `/validation`, `/simulator`):

1. **Ruptura de Paleta nas Telas Operacionais:** Enquanto a Landing Page e o Login utilizam os tokens semânticos editoriais (`bg-primary` `#0F5C46`, `bg-secondary` `#F2EDE3`, `text-clay` `#B5552F`), as telas internas de gestão do evento (`/event/[id]`, `EventTeamManager`, `EventGallery`, `ContactsPage`, `ProfilePage`, `CalendarPage`, `HostViewPage`) utilizam dezenas de classes Tailwind genéricas hardcoded (`bg-emerald-600`, `bg-emerald-100`, `text-emerald-700`, `bg-blue-500/10`, `bg-indigo-500`, `bg-rose-500`, `bg-slate-100`), quebrando a unidade da identidade visual.
2. **Excesso de Cards e "Cards dentro de Cards" (Padrão típico de UI gerada por IA):**
   - Na tela central do evento (`/event/[id]`), o usuário encontra **8 cards de métricas** (`MetricCard` 4x2 com caixas de ícones coloridas), seguidos imediatamente por **1 card de ações rápidas com 10 botões** que duplicam exatamente as ações já presentes no cabeçalho do evento e nas abas logo abaixo, e dentro da aba *Visão Geral* há outro `Card` contendo **6 mini-cards internos (`InfoBox`)** com borda e fundo próprio.
   - Na Central de Validação (`/validation`), a auditoria DOM detectou **88 cards e 71 cards aninhados**, além de overflow horizontal em `768x1024` e `1280x720`.
3. **Duplicação Crítica da Barra de Navegação Global (`<Navbar />`):**
   - `app/layout.tsx` já renderiza `<Navbar />` globalmente para toda a aplicação. Entretanto, as páginas `app/validation/page.tsx` e `app/simulator/page.tsx` importavam e renderizavam uma segunda instância de `<Navbar />` dentro do próprio componente de página, gerando **duas barras de navegação empilhadas** no topo.
4. **Inconsistência Tipográfica e Falta de `tabular-nums` em Dados Operacionais:**
   - Tabelas financeiras (`ItemsList`, `Dashboard`), contadores de presença (`GuestList`, `HostViewPage`) e matrizes de métricas não aplicavam `tabular-nums` (`font-variant-numeric: tabular-nums`) de forma sistemática em todas as colunas monetárias e percentuais.
   - Títulos operacionais em páginas internas (`/contacts`, `/calendar`, `/profile`, `/create-event`, `/dashboard/analytics`) usavam `text-3xl font-bold` genérico sem hierarquia de contexto (eyebrow/breadcrumb + título compacto + metadado objetivo).
5. **Falhas de UX Writing, Acentuação e Microcopy Genérico:**
   - Em `app/layout.tsx`, o título global ainda utilizava o slogan genérico `"Planeja+ | Organize seus eventos com facilidade"`.
   - Em `app/event/[id]/page.tsx`, dezenas de rótulos visíveis ao usuário estavam **sem acentuação em português**: `"Visao geral"`, `"Concluido"`, `"Hibrido"`, `"Solicitacoes"`, `"Orcamento"`, `"Proximas acoes"`, `"Analises"`, `"Ate"`, `"Nao permitido"`, `"A data limite de confirmacao esta proxima"`, `"Evento nao encontrado"`.
   - Textos ainda mencionavam `"Supabase"` em mensagens de erro/toast (`"Configure o Supabase"`, `"buscar seus eventos no Supabase"`), apesar de o sistema operar 100% em infraestrutura própria PostgreSQL (`planeja_plus`).

---

## 2. Inventário Completo das Telas e Fluxos Auditados

| # | Rota / Componente | Papel no Produto | Estado Inicial Identificado | Prioridade de Refinamento |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `/` (`app/page.tsx`) | Landing Page institucional SSR | Alta maturidade editorial (`Planeja+ Editorial`), tipografia `Instrument Serif` + `Geist`, bento assimétrico. Preservar integralmente como referência norteadora. | Manutenção & Preservação |
| **02** | `/login` (`app/login/page.tsx`) | Autenticação de organizadores e membros | Excelente uso do `AuthShell` editorial, atalho demo funcional e tipografia consistente. | Manutenção & Preservação |
| **03** | `/register` (`app/register/page.tsx`) | Cadastro de conta com validação ao vivo | Consistente com `/login`, validação de senha em tempo real (`aria-live="polite"`). | Manutenção & Preservação |
| **04** | `/dashboard` (`app/dashboard/page.tsx`) | Painel operacional de eventos e calendário | Tabela compacta funcional, porém falta faixa executiva de indicadores (orçamento, presença, alertas), há mensagens residuais citando Supabase e estilos de calendário desalinhados da paleta editorial. | **Alta** |
| **05** | `/create-event` (`app/create-event/page.tsx`) | Fluxo guiado em 6 etapas para criação de evento | Ícones com `text-emerald-600`, excesso de caixas internas com borda, mensagens residuais citando Supabase, barra de etapas pouco editorial. | **Alta** |
| **06** | `/event/[id]` (`app/event/[id]/page.tsx`) | Central operacional do evento (7 abas) | **Crítico:** 20+ palavras sem acento em PT-BR, 8 cards de métricas + card com 10 botões duplicados + 6 mini-cards dentro de card, botões `bg-emerald-600` fora do Design System. | **Crítica** |
| **06b** | `components/guest-list.tsx` | Gestão de convidados, RSVP, filtros e lotes | Tabela com classes hardcoded `bg-white dark:bg-slate-900 border-slate-200`, emoji `🥗` na restrição alimentar (violando restrição anti-slop), falta de `tabular-nums`. | **Alta** |
| **06c** | `components/items-list.tsx` | Gestão financeira, fornecedores e rateio | Valores monetários sem formatação `Intl.NumberFormat` padronizada (`toFixed(2)` simples sem milhar) e sem `tabular-nums` explícito nas células. | **Alta** |
| **06d** | `components/event-team-manager.tsx` | Gestão de equipe e permissões RBAC (`RN-002`) | Botões `bg-emerald-600`, bordas `border-emerald-500/25`, selects nativos sem padronização visual com os tokens do tema. | **Alta** |
| **06e** | `components/event-gallery.tsx` | Galeria de fotos do evento | Botão `bg-emerald-600`, metadados de arquivo excessivamente verbosos abaixo de cada miniatura competindo com a fotografia. | **Média** |
| **06f** | `components/pending-requests-list.tsx` | Moderação de solicitações via link público e acompanhantes | Avatar `bg-amber-100`, cards empilhados que podem ser mais limpos e escaneáveis. | **Média** |
| **07** | `/event/[id]/host-view` (`app/event/[id]/host-view/page.tsx`) | Portal somente leitura do Anfitrião/Cliente (`RF-038`) | Fundo `bg-slate-50/50`, badges e ícones `bg-emerald-600`, falta de harmonia com o tom editorial de papel quente (`#FBF8F2`). | **Alta** |
| **08** | `/contacts` (`app/contacts/page.tsx`) | Base de contatos e listas reutilizáveis | Botões `bg-emerald-600`, avatares `bg-emerald-100`, textos `text-gray-600`, ausência de `EmptyState` padronizado. | **Alta** |
| **09** | `/calendar` (`app/calendar/page.tsx`) | Agenda mensal e exportação `.ics` | Cores aleatórias por tipo (`bg-indigo-500`, `bg-rose-500`, `bg-blue-500`), botão `bg-emerald-600`, excesso de cards laterais. | **Média** |
| **10** | `/dashboard/analytics` (`app/dashboard/analytics/page.tsx`) | Painel analítico executivo, Pareto 80/20 e matriz de risco | Textos residuais citando Supabase, botões `border-emerald-500/30`, cards de métricas com `hover:-translate-y-0.5` exagerado. | **Alta** |
| **11** | `/profile` (`app/profile/page.tsx`) | Perfil e dados do organizador | Botão `bg-emerald-600`, avatar `bg-emerald-100`, textos `text-gray-600`, layout excessivamente básico. | **Média** |
| **12** | `/convite/[token]` & `/confirm/[token]` | Experiência pública do convidado (RSVP & Link Público) | Uso de `bg-gradient-to-b` genérico, falta da assinatura editorial de convite presente na Landing Page. | **Média** |
| **13** | `/validation` & `/simulator` | Central de Validação TCC (71 requisitos) & Simulador E2E | **Crítico:** Duplicação do componente `<Navbar />` (renderizado no `layout.tsx` e novamente na página), gerando barra dupla e overflow horizontal em `768px` e `1280px`. | **Crítica** |
