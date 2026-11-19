# 03 — Auditoria de Tipografia, Copywriting (UX Writing) e Redução de Cards/Componentes

**Projeto:** Planeja+  
**Escopo:** Auditoria detalhada das camadas de tipografia, linguagem do produto (UX Writing em Português do Brasil) e arquitetura de componentes / redução de containers aninhados.

---

## 1. Auditoria e Escala Tipográfica Profissional

### 1.1. Diagnóstico Inicial da Tipografia
O Planeja+ carrega três famílias tipográficas de altíssima qualidade via `next/font/google` em `app/layout.tsx`:
- **UI & Corpo (`--font-sans`):** `Geist` (400, 500, 600, 700) — geométrica, limpa, excelente legibilidade em baixa altura de linha e controles densos.
- **Editorial Display (`--font-serif`):** `Instrument Serif` (400 normal e italic) — personalidade editorial marcante, usada com precisão na Landing Page (`/`) e nas telas de entrada (`/login`, `/register`).
- **Dados, Métricas & Código (`--font-mono`):** `Geist Mono` (400, 500, 600) — ideal para cifras financeiras, códigos de requisitos (`RN-002`, `RF-039`), tokens e contadores.

Entretanto, nas telas operacionais internas identificamos três desvios:
1. **Falta de `tabular-nums` (`font-variant-numeric: tabular-nums`) em tabelas e KPIs:** Em `components/items-list.tsx`, `components/guest-list.tsx` e `app/event/[id]/page.tsx`, valores em reais (`R$ 22.400,00`), taxas de confirmação (`78%`) e contagens (`186/240`) não aplicavam a classe `.num` (`tabular-nums`), prejudicando o escaneamento vertical em tabelas.
2. **Cabeçalhos operacionais despadronizados:** Enquanto `/dashboard` usava `text-2xl font-bold`, páginas como `/contacts`, `/calendar`, `/profile` e `/create-event` usavam `text-3xl font-bold` sem eyebrow contextual, ocupando espaço vertical excessivo antes da área de trabalho.
3. **Contraste de subtítulos e metadados:** Uso de `text-gray-600 dark:text-gray-400` ou `text-slate-500` em vez do token semântico `text-muted-foreground` calibrado para o fundo papel quente (`#FBF8F2`).

### 1.2. Escala Tipográfica Consolidada do Produto

| Nível Tipográfico | Papel Funcional | Família | Tamanho (`rem` / `px`) | Peso | `line-height` | `letter-spacing` | Regra de Uso |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Hero (Institucional)** | Títulos de impacto na Landing Page e AuthShell | `Instrument Serif` | `clamp(2.5rem, 6vw, 5.5rem)` | `400` | `0.94` | `-0.03em` | Exclusivo para páginas institucionais (`/`, `/login`, `/register`). Proibido em tabelas e telas operacionais. |
| **Page Title (Operacional)** | Título principal de telas internas (`/dashboard`, `/event/[id]`, `/contacts`, `/calendar`) | `Geist` | `1.5rem–1.75rem` (`24px–28px`) | `600` (`font-semibold`) | `1.2` | `-0.02em` | Compacto, direto e acompanhado de eyebrow ou contagem contextual. |
| **Section Title** | Título de módulo ou bloco funcional (`Resumo executivo`, `Fornecedores e contratos`) | `Geist` | `1.0625rem–1.125rem` (`17px–18px`) | `600` (`font-semibold`) | `1.3` | `-0.015em` | Hierarquia por peso e contraste, sem tamanhos exagerados. |
| **Card / Block Title** | Título de bloco ou modal | `Geist` | `0.9375rem–1rem` (`15px–16px`) | `600` (`font-semibold`) | `1.35` | `-0.01em` | Sempre alinhado ao conteúdo, sem caixa de ícone decorativa redundante. |
| **Body Primary** | Texto corrido, descrições curtas e células principais | `Geist` | `0.875rem–0.9375rem` (`14px–15px`) | `400` / `500` | `1.55` | `0` | Largura de leitura limitada a `60ch–72ch` em blocos textuais. |
| **Label / Form Control** | Rótulos de campos de formulário e filtros | `Geist` | `0.8125rem` (`13px`) | `500` (`font-medium`) | `1.4` | `0` | Sempre posicionado acima do campo (`Label` explícito com `htmlFor`). |
| **Table Header / Eyebrow** | Cabeçalhos de colunas e marcadores de seção | `Geist Mono` | `0.6875rem–0.75rem` (`11px–12px`) | `500` (`font-medium`) | `1.3` | `0.12em` (`uppercase`) | Uso contido para orientar contexto e colunas de tabela. |
| **Numeric / KPI / Currency** | Valores financeiros (`R$`), contadores, datas e percentuais | `Geist` / `Geist Mono` | Variável (`13px` em tabelas, `24px–28px` em KPIs) | `600` (`font-semibold`) | `1.15` | `-0.02em` | **Obrigatório:** `font-variant-numeric: tabular-nums` (`.num`). |

---

## 2. Auditoria de Copywriting e UX Writing (Português do Brasil)

Revisamos 100% dos textos da interface para eliminar frases genéricas com aparência de texto gerado automaticamente por IA, corrigir palavras sem acentuação e remover referências obsoletas ao Supabase:

| Localização | Texto Anterior (Problema Identificado) | Novo Texto Refinado (UX Writing Objetivo) | Justificativa |
| :--- | :--- | :--- | :--- |
| `app/layout.tsx` (Metadata Title) | `"Planeja+ | Organize seus eventos com facilidade"` | `"Planeja+ | Gestão de Eventos, Convidados, Orçamento e RSVP"` | Substitui slogan genérico de IA por descrição funcional precisa do produto. |
| `app/event/[id]/page.tsx` (Navegação e Status) | `"Visao geral dos eventos"`, `"Concluido"`, `"Hibrido"`, `"Link publico ativo"`, `"Data nao definida"`, `"Local nao definido"`, `"Orcamento"` | `"Painel de eventos"`, `"Concluído"`, `"Híbrido"`, `"Link público ativo"`, `"Data a definir"`, `"Local a definir"`, `"Orçamento previsto"` | Correção ortográfica PT-BR e precisão terminológica. |
| `app/event/[id]/page.tsx` (Abas e Seções) | `"Visao geral"`, `"Solicitacoes"`, `"Analises"`, `"Proximas acoes"`, `"Confirmacoes"`, `"Ate"`, `"Nao permitido"`, `"Nao definido"` | `"Visão geral"`, `"Solicitações"`, `"Análises"`, `"Pendências operacionais"`, `"Confirmações de presença"`, `"Até"`, `"Não permitido"`, `"Não definido"` | Ortografia correta e rótulos orientados à operação real do organizador. |
| `app/event/[id]/page.tsx` (Alertas e Toasts) | `"Evento nao encontrado"`, `"Voltei para a visao geral..."`, `"Configure Supabase/Resend para envio por email"` | `"Evento não encontrado"`, `"Redirecionamos para o painel de eventos."`, `"Serviço SMTP não configurado neste ambiente. Copie os links individuais na aba Convidados."` | Elimina tom informal artificial (`"Voltei para..."`) e referência legada ao Supabase. |
| `app/dashboard/page.tsx` (Toasts) | `"Não foi possível buscar seus eventos no Supabase."` | `"Não foi possível sincronizar seus eventos com o servidor."` | Coerência com a infraestrutura própria PostgreSQL (`planeja_plus`). |
| `app/create-event/page.tsx` (Toasts e Avisos) | `"Entre com uma conta Supabase para salvar..."`, `"O evento foi salvo no Supabase com segurança."` | `"Inicie sessão com sua conta para salvar o evento."`, `"Evento registrado com sucesso no banco de dados."` | Linguagem limpa, direta e fiel à arquitetura PostgreSQL local. |
| `app/dashboard/analytics/page.tsx` | `"As análises usam apenas dados Supabase do usuário autenticado."` | `"As análises consolidam os eventos vinculados à sua conta."` | Remove jargão de banco de dados exposto desnecessariamente ao usuário final. |
| `components/guest-list.tsx` | `"🥗 Vegetariano"` (com emoji literal) e `"Configure Supabase/Resend..."` | `"Restrição: Vegetariano"` (badge semântico editorial) e `"Envio SMTP indisponível neste ambiente. Copie o link individual do convite."` | Elimina emoji em tabela operacional (`minimalist-ui`) e corrige copy técnica. |

---

## 3. Auditoria de Componentes e Redução de Cards ("Anti-Card-Inside-Card")

Aplicamos a diretriz central das skills `design-taste-frontend`, `high-end-visual-design` e `minimalist-ui`: **cards só devem existir quando o agrupamento visual isolado realmente comunica hierarquia ou separação funcional**.

### 3.1. Antes vs. Depois por Tela

1. **Central do Evento (`app/event/[id]/page.tsx`):**
   - **Antes:**
     - 1 Card de cabeçalho do evento.
     - 8 `MetricCard`s individuais em grid 4x2, cada um com borda, sombra e caixa quadrada colorida para o ícone.
     - 1 `Card` extra com 10 botões de atalho (`Editar evento`, `Adicionar Convidado`, `Adicionar Gasto`, `Link do Anfitrião`, `Enviar convites`, `Copiar link público`, `Ver solicitações`, `Galeria`, `Análises do evento`, `Equipe e permissões`) — 100% duplicados do cabeçalho e das abas.
     - Dentro da aba `Visão geral`: 1 `Card` ("Resumo do evento") contendo **6 sub-cards com borda (`InfoBox`)** + 1 `Card` ("Próximas ações") contendo caixas de alerta com borda.
     - **Total na dobra inicial de `/event/[id]`:** **18 containers com borda (`Card` / `InfoBox`)**!
   - **Depois:**
     - 1 Cabeçalho contextual integrado do evento com breadcrumb, badges semânticos e ações primárias enxutas (`Editar`, `Compartilhar link`, `Painel do Anfitrião`, `Relatório PDF`).
     - **Remoção total do Card de 10 botões duplicados.**
     - Substituição dos 8 `MetricCard`s por **1 Faixa Executiva Unificada (4 colunas divididas por `divide-x border-border`)** com números tabulares (`tabular-nums`) e subtítulos secundários integrados (ex.: Confirmados + taxa %, Pendentes + solicitações, Orçamento executado + saldo/rateio, Capacidade + fotos).
     - Na aba `Visão geral`, substituição dos 6 mini-cards `InfoBox` por uma **Lista Descritiva Editorial (`<dl>`)** com linhas separadas por `border-b border-border/60`, sem caixas dentro de caixas.
     - **Total na dobra inicial de `/event/[id]`:** **3 superfícies estruturais limpas** (redução de **83% nos containers com borda**).

2. **Dashboard do Organizador (`app/dashboard/page.tsx`):**
   - **Antes:** Apenas título e tabela direta sem resumo executivo da carteira, além de legenda do calendário dentro de um `Card` separado abaixo de outro `Card`.
   - **Depois:** Faixa executiva horizontal compacta no topo (Total de Eventos, Presenças Confirmadas, Volume Financeiro Comprometido e Taxa Média de Confirmação com `tabular-nums`), tabela operacional com tipografia tabular em todas as colunas financeiras e legenda do calendário integrada ao cabeçalho do próprio calendário (eliminando 1 card supérfluo).

3. **Central de Validação (`/validation` — `app/validation/page.tsx`) e Simulador (`/simulator` — `app/simulator/page.tsx`):**
   - **Antes:** `<Navbar />` duplicada dentro da página (`navCount: 2`), causando barra dupla no topo e overflow horizontal em `768x1024` e `1280x720`.
   - **Depois:** Remoção da `<Navbar />` duplicada e contenção responsiva dos filtros e cartões de requisitos (`overflow-x-hidden`), eliminando 100% do overflow horizontal.
