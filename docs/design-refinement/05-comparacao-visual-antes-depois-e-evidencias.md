# 05 — Comparação Visual Antes e Depois & Evidências Reais (Multi-Viewport)

**Projeto:** Planeja+  
**Diretório de Evidências Before:** `public/evidence/design-audit/before/` (`metrics-before.json`)  
**Diretório de Evidências After:** `public/evidence/design-audit/after/` (`metrics-after.json`)  
**Script de Auditoria Reproduzível:** `scripts/capture-design-audit.mjs`

---

## 1. Resumo Comparativo das Mudanças Visuais e Estruturais por Tela

| Tela / Fluxo | Antes do Refinamento (`before/`) | Depois do Refinamento (`after/`) | Ganho Objetivo de UX & Design |
| :--- | :--- | :--- | :--- |
| **01. Landing Page (`/`)** | Identidade `Planeja+ Editorial` já estabelecida, porém com overflow horizontal em `768x1024` causado pela barra de navegação saturada. | Preservação integral da direção autoral (`Instrument Serif`, `.bezel`, paleta papel quente) + contenção responsiva em `768x1024` (`overflow: false`). | Preserva 100% da assinatura institucional eliminando o vazamento horizontal em tablets. |
| **02 & 03. Login (`/login`) e Cadastro (`/register`)** | `AuthShell` editorial consistente, porém a restauração de sessão de demonstração (`user.id === "demo"`) sofria condição de corrida no `AuthProvider`. | Visual editorial preservado + hidratação imediata da sessão no `AuthProvider` sem sobrescrever eventos locais. | Fluxo de entrada contínuo e sem perda de estado entre páginas. |
| **04. Dashboard (`/dashboard`)** | Apenas título `"Seus eventos"` e tabela direta; falta de síntese executiva da carteira; cores de saldo desconectadas do tema (`text-red-600`, `text-emerald-600`); toast citando `"Supabase"`. | Cabeçalho com `.page-eyebrow` (`PAINEL DO ORGANIZADOR`), título `"Carteira de eventos"`, **Faixa Executiva Unificada de 4 indicadores** (`tabular-nums`), tabela com `.num` em todas as colunas financeiras e cores do Design System (`text-primary`, `text-clay`). | Leitura executiva instantânea do volume comprometido (`R$ 75.960,00`), teto (`R$ 113.000,00`) e presenças (`59/81 — 73%`) sem aninhar cards. |
| **05. Criar Evento (`/create-event`)** | Barra de etapa dentro de caixa com borda extra; 5 `ToggleRow`s com bordas individuais empilhadas dentro do `Card` (`nestedCards: 8`); textos citando `"Supabase"`. | Cabeçalho `.page-eyebrow` + `.page-title`, barra de progresso limpa (`Etapa 01/06 · 17%`), `ToggleRow`s convertidas em linhas editoriais com divisor `border-b border-border/60`, copy alinhada ao banco próprio. | Formulário mais leve, escaneável e com menor ruído de bordas paralelas. |
| **06. Central do Evento (`/event/[id]`)** | **18 containers com borda na primeira dobra:** 8 `MetricCard`s + 1 `Card` com 10 botões duplicados + 6 `InfoBox`es aninhados dentro do `Card` de resumo. Mais de 20 palavras sem acento (`"Visao geral"`, `"Solicitacoes"`, `"Orcamento"`, `"Proximas acoes"`). | Breadcrumb contextual (`← Carteira de eventos / Convenção Anual...`), **remoção do card de 10 botões duplicados**, substituição dos 8 cards por **1 Faixa Executiva de 4 KPIs** com `tabular-nums`, substituição dos 6 `InfoBox`es por **Lista Descritiva `<dl>`**, e 100% da ortografia PT-BR corrigida. | Redução drástica da carga cognitiva, eliminação de ações duplicadas e alinhamento total com a estética `Planeja+ Editorial`. |
| **06b. Aba Convidados (`GuestList`)** | Tabela com `bg-white dark:bg-slate-900 border-slate-200` (cinza frio sobre papel quente), avatar `bg-slate-100`, emoji `🥗` na restrição alimentar. | Tabela integrada ao tema (`bg-card border-border`, cabeçalho `bg-secondary/60` em `Geist Mono`), avatar `bg-secondary text-primary`, badge semântico sem emoji e `.num` nos telefones e mesas. | Harmonia cromática com o fundo papel quente e leitura limpa de dados operacionais. |
| **06c. Aba Financeiro (`ItemsList`)** | Valores formatados com `toFixed(2)` (ponto em vez de vírgula: `R$ 22400.00`), sem alinhamento à direita e sem `tabular-nums`. | Formatação monetária padrão brasileiro (`R$ 22.400,00`), alinhamento à direita (`text-right`) e fonte mono tabular (`.num font-semibold`). | Precisão contábil e comparação vertical imediata dos custos. |
| **06d. Aba Equipe e Permissões (`EventTeamManager` — `RN-002`)** | Botões `bg-emerald-600`, borda `border-emerald-500/25`, cards de membros com borda dentro do Card principal, logs de auditoria em caixas com borda dentro de Card. | Unificação cromática (`bg-primary`, `text-primary`, `text-clay`), membros e logs separados por divisores horizontais limpos (`divide-y divide-border/70`) sem cards dentro de cards. | Interface RBAC sóbria, corporativa e sem empilhamento de caixas. |
| **07. Painel do Anfitrião (`/event/[id]/host-view`)** | Fundo `bg-slate-50/50`, 4 cards separados com cores `emerald-500` e `amber-500` para os contadores. | Superfície editorial `bg-background` (`#FBF8F2`), **Faixa Executiva de 4 colunas** (`divide-x divide-border`) com números tabulares grandes (`Geist Mono`) e lista de confirmados com divisores sutis. | Experiência de leitura executiva digna de envio para diretores, clientes e noivos. |
| **08, 09, 10 & 11. Contatos, Calendário, Analytics e Perfil** | Uso de `bg-emerald-600`, `bg-indigo-500`, `bg-rose-500`, `text-gray-600`, cards laterais fragmentados no calendário e hover com pulo vertical nos KPIs de Analytics. | Cabeçalhos padronizados (`.page-eyebrow` + `.page-title`), paleta unificada, fusão dos cards laterais de Filtro e Resumo no Calendário e remoção do deslocamento vertical no hover de KPIs estáticos. | Coerência visual de ponta a ponta ao navegar entre qualquer item do menu principal. |
| **12 & 13. Central de Validação (`/validation`) e Simulador (`/simulator`)** | **Duplicação da `<Navbar />`** (`navCount: 2`), título espremido em coluna estreita ao lado de 6 botões, 4 caixas coloridas dentro do card de cabeçalho e ` nestedCardsCount: 71`. | **Navbar única (`navCount: 1`)**, cabeçalho empilhado com título em largura plena, barra de ações organizada abaixo, faixa `<dl>` de 4 métricas sem caixas internas (`nestedCardsCount: 0`) e zero overflow horizontal. | Elimina a barra de navegação duplicada e o corte lateral de botões na apresentação da banca. |

---

## 2. Catálogo de Capturas Reais Geradas (`Before` vs `After`)

Todas as 52 capturas `after` e as capturas `before` encontram-se versionadas em `public/evidence/design-audit/{before,after}/`, cobrindo as 6 resoluções exigidas:

1. **Desktop Standard (`1440x900`):**
   - `desktop-1440x900__01-landing.png`
   - `desktop-1440x900__02-login.png`
   - `desktop-1440x900__03-register.png`
   - `desktop-1440x900__04-dashboard.png`
   - `desktop-1440x900__05-create-event.png`
   - `desktop-1440x900__06-event-overview.png`
   - `desktop-1440x900__06b-event-guests.png`
   - `desktop-1440x900__06c-event-financial.png`
   - `desktop-1440x900__06d-event-team-rbac.png`
   - `desktop-1440x900__07-event-host-view.png`
   - `desktop-1440x900__08-contacts.png`
   - `desktop-1440x900__09-calendar.png`
   - `desktop-1440x900__10-analytics.png`
   - `desktop-1440x900__11-profile.png`
   - `desktop-1440x900__12-validation.png`
   - `desktop-1440x900__13-simulator.png`
2. **Mobile Standard (`390x844`):** Todas as 16 telas e abas acima (`mobile-390x844__01-landing.png` até `mobile-390x844__13-simulator.png`).
3. **Mobile Small (`360x800`):** `01-landing`, `04-dashboard`, `06-event-overview`, `10-analytics`, `12-validation`.
4. **Tablet Portrait (`768x1024`):** `01-landing`, `04-dashboard`, `06-event-overview`, `10-analytics`, `12-validation`.
5. **Laptop Standard (`1280x720`):** `01-landing`, `04-dashboard`, `06-event-overview`, `10-analytics`, `12-validation`.
6. **Desktop Wide (`1920x1080`):** `01-landing`, `04-dashboard`, `06-event-overview`, `10-analytics`, `12-validation`.
