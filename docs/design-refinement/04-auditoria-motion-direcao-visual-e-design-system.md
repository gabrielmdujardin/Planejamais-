# 04 — Auditoria de Motion, Direção Visual e Design System Consolidado

**Projeto:** Planeja+  
**Identidade Visual:** Planeja+ Editorial (Paleta original preservada e amadurecida)

---

## 1. Auditoria de Animações, Transições e Microinterações (Motion Design)

### 1.1. Diagnóstico de Motion
O sistema possuía duas curvas de transição globais em `app/globals.css`:
- `--ease-fluid: cubic-bezier(0.22, 1, 0.36, 1)` (usada com durações de `500ms–900ms` no componente `<Reveal />` da Landing Page).
- `--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1)` (usada no ícone orbital `.btn-orb`).

Embora essas durações (`500ms–900ms`) funcionem muito bem na narrativa pública da Landing Page (`/`), em telas operacionais de uso repetitivo (`/dashboard`, `/event/[id]`, tabelas de convidados, filtros e modais) transições lentas ou deslocamentos verticais em cards de métricas (`hover:-translate-y-0.5 hover:shadow-md`) geram sensação de atraso ou instabilidade espacial.

### 1.2. Diretrizes e Tokens de Motion Consolidados (`MOTION_INTENSITY: 3/10`)
Estabelecemos uma separação clara entre **Motion Narrativo (Páginas Públicas)** e **Motion Operacional (Aplicação Interna)**:

1. **Tokens de Duração e Curvas (`app/globals.css`):**
   - `--duration-instant: 100ms` — Feedback imediato de foco e estados `:active`.
   - `--duration-fast: 150ms` — Hover em linhas de tabela, botões operacionais, badges e filtros.
   - `--duration-normal: 200ms` — Troca de abas, abertura de dropdowns e modais.
   - `--duration-editorial: 500ms` — Reservado exclusivamente para a Landing Page (`/`) e menu mobile.
   - `--ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1)` — Desaceleração natural e precisa para controles de UI.
2. **Regras de Ouro de Performance e Acessibilidade:**
   - Apenas propriedades aceleradas por GPU (`transform` e `opacity`) ou transições leves de cor (`background-color`, `border-color`, `color`) são animadas.
   - **Proibido** deslocar cards de métricas ou linhas de tabela no eixo Y durante `:hover` em telas operacionais.
   - **Respeito obrigatório a `@media (prefers-reduced-motion: reduce)`:** Todas as animações de entrada, pulso e transições longas são desativadas instantaneamente para usuários que solicitam movimento reduzido no sistema operacional.

---

## 2. Direção Visual Adotada: "Editorial Operational Clarity"

A direção visual do Planeja+ une o calor humano de eventos e celebrações com o rigor financeiro de quem precisa prestar contas à diretoria ou aos noivos:

- **Superfícies Quentes de Papel (`Paper & Ink`):** Nunca utilizamos branco puro estéril (`#FFFFFF`) como plano de fundo geral nem preto puro (`#000000`) para texto. O fundo principal é `#FBF8F2` (`--background`), os cartões e superfícies elevadas usam `#F7F3EB` (`--card`), os blocos secundários e cabeçalhos de tabela usam `#F2EDE3` (`--secondary`) e o texto principal usa `#1C1A17` (`--foreground`).
- **Acento Único de Autoridade (`Forest Deep` `#0F5C46`):** Todas as ações primárias, estados ativos de abas, indicadores de progresso e links operacionais convergem para o verde floresta profundo `#0F5C46` (`--primary`), eliminando a fragmentação anterior de `emerald-600`, `blue-600`, `indigo-500` e `purple-500`.
- **Semântica Financeira e de Status Contida:**
  - **Confirmado / Pago / Saldo Positivo:** Verde Floresta (`#0F5C46`) sobre fundo suave (`#0F5C46` com `10%` de opacidade).
  - **Pendente / Aguardando Aprovação:** Âmbar Editorial (`#B45309` / `amber-800`) sobre fundo papel âmbar suave (`amber-500/12`).
  - **Recusado / Estouro Orçamentário / Ação Destrutiva:** Terracota / Clay (`#B5552F` — `--clay`) sobre fundo suave (`clay/10`).
- **Geometria e Bordas:**
  - Páginas institucionais mantêm a moldura dupla `.bezel` (`rounded-[1.75rem]`) que dá assinatura visual à marca.
  - Telas operacionais utilizam cantos precisos (`rounded-xl` `12px` para containers principais, `rounded-lg` `8px` para controles e células internas) e divisores de `1px solid hsl(var(--border))` sem sombras pesadas.

---

## 3. Design System Consolidado (Tokens & Componentes)

### 3.1. Paleta Cromática Oficial (Light & Dark Mode)

| Token Semântico | Variável CSS | Valor Light (Editorial Paper) | Valor Dark (Espresso Night) | Papel Funcional |
| :--- | :--- | :--- | :--- | :--- |
| **Background** | `--background` | `#FBF8F2` (`40 60% 97%`) | `#11100E` (`30 11% 6%`) | Superfície base de todas as páginas |
| **Card Surface** | `--card` | `#F7F3EB` (`39 45% 95%`) | `#191714` (`30 10% 9%`) | Containers estruturais, tabelas e modais |
| **Secondary / Muted** | `--secondary` / `--muted` | `#F2EDE3` (`40 36% 92%`) | `#23201C` (`30 9% 13%`) | Cabeçalhos de tabela, chips, filtros ativos |
| **Foreground (Ink)** | `--foreground` | `#1C1A17` (`34 10% 10%`) | `#F3EFE6` (`39 38% 93%`) | Texto principal (contraste AAA > 13:1) |
| **Muted Foreground** | `--muted-foreground` | `#635D53` (`34 7% 37%`) | `#9E978B` (`36 10% 60%`) | Subtítulos, metadados, cabeçalhos secundários (contraste AA > 5.4:1) |
| **Primary (Forest)** | `--primary` | `#0F5C46` (`163 72% 21%`) | `#C8F169` (`78 83% 68%`) | Botões primários, links ativos, progresso |
| **Accent (Lime)** | `--lime` | `#C8F169` (`78 83% 68%`) | `#C8F169` (`78 83% 68%`) | Destaques pontuais sobre fundo escuro (`--espresso`) |
| **Destructive (Clay)** | `--clay` / `--destructive` | `#B5552F` (`17 59% 45%`) | `#D46940` (`17 62% 52%`) | Erros, exclusões, recusas e déficit orçamentário |
| **Hairline Border** | `--border` | `#E4DDD0` (`38 25% 86%`) | `#2D2924` (`30 9% 16%`) | Linhas divisórias de `1px` em tabelas e seções |

### 3.2. Padrões de Componentes Compartilhados (`lib/design-system.ts`)
- **`Button` (`buttonVariants`):** Preserva todas as variantes (`default`, `destructive`, `outline`, `secondary`, `ghost`, `link`, `success`) e dimensões (`sm` `32px`, `default` `36px`, `lg` `44px` conforme `RNF-002`, `icon` `36px`) com transição rápida (`150ms`) e foco visível (`focus-visible:ring-2`).
- **`Card` (`cardVariants`):** Variantes `default`, `interactive`, `flat`, `outline` com borda `border-border` e sombra sutil.
- **`Badge` (`badgeVariants`):** Variantes semânticas (`default`, `secondary`, `destructive`, `outline`, `success`, `warning`, `info`, `paid`, `pending`) padronizadas e harmônicas.
- **`EmptyState` (`emptyStateVariants`):** Ícone contido em círculo `bg-secondary text-primary`, título objetivo em `text-foreground`, descrição curta de até 1 linha e CTA direto.
