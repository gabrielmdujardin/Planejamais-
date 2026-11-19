// Gera imagens PNG de alta resolução (2x DPI) para inserir nas Figuras 17 e 18 do TCC
import { chromium } from "@playwright/test"
import { mkdirSync } from "node:fs"
import path from "node:path"

mkdirSync(path.resolve("docs/arquitetura"), { recursive: true })

const erHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1920px;
    height: 1180px;
    background: #FFFFFF;
    color: #1C1A17;
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    padding: 26px 32px;
    position: relative;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 2px solid #0F5C46;
    padding-bottom: 10px;
    margin-bottom: 14px;
  }
  .header h1 { font-size: 23px; font-weight: 800; color: #141210; letter-spacing: -0.02em; }
  .header p { font-size: 13px; color: #544E46; margin-top: 2px; }
  .legend {
    display: flex;
    gap: 14px;
    font-size: 11.5px;
    font-weight: 600;
    align-items: center;
  }
  .leg { display: flex; align-items: center; gap: 5px; }
  .tag {
    font-family: Consolas, monospace;
    font-size: 10px;
    font-weight: 800;
    padding: 2px 5px;
    border-radius: 4px;
  }
  .pk { background: #141210; color: #C8F169; }
  .fk { background: #E6F2EE; color: #0F5C46; border: 1px solid #0F5C46; }
  .uk { background: #FEF3C7; color: #92400E; border: 1px solid #D97706; }
  .board {
    position: relative;
    width: 1856px;
    height: 1055px;
    background: #FBF8F2;
    border: 1.5px solid #DCD3C1;
    border-radius: 14px;
    overflow: hidden;
  }
  .zone {
    position: absolute;
    border: 1.5px dashed #B9B09E;
    border-radius: 12px;
    background: rgba(255,255,255,0.62);
  }
  .zone-title {
    position: absolute;
    top: -11px;
    left: 14px;
    background: #F2EDE3;
    border: 1px solid #D5CBB8;
    padding: 2px 10px;
    border-radius: 999px;
    font-family: Consolas, monospace;
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #1C1A17;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 1856px;
    height: 1055px;
    pointer-events: none;
    z-index: 2;
  }
  .tbl {
    position: absolute;
    width: 222px;
    background: #FFFFFF;
    border: 1.5px solid #CFC6B4;
    border-radius: 9px;
    box-shadow: 0 6px 16px -8px rgba(28,26,23,0.18);
    overflow: hidden;
    z-index: 5;
  }
  .tbl-h {
    padding: 6px 9px;
    font-family: Consolas, monospace;
    font-size: 11.5px;
    font-weight: 800;
    border-bottom: 1px solid #CFC6B4;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .h-auth { background: #FCECE6; color: #8C3B1C; }
  .h-core { background: #E5F3EE; color: #0B4A38; }
  .h-rbac { background: #141210; color: #F2EDE3; }
  .h-infra { background: #FEF3C7; color: #78350F; }
  .tbl-sub { font-family: "Segoe UI", sans-serif; font-size: 9.5px; font-weight: 600; opacity: 0.8; }
  .cols { list-style: none; padding: 3px 0; }
  .col {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 2.5px 8px;
    font-size: 10px;
    border-bottom: 1px solid #F2EDE3;
  }
  .col:last-child { border-bottom: none; }
  .c-left { display: flex; align-items: center; gap: 4px; font-family: Consolas, monospace; font-weight: 600; }
  .c-type { font-family: Consolas, monospace; font-size: 9px; color: #6F685E; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Planeja+ — Modelo Entidade-Relacionamento (PostgreSQL 16 · Banco planeja_plus)</h1>
      <p>Infraestrutura própria containerizada (Docker Compose) · Autenticação Scrypt/JWT · RBAC Colaborativo (RN-002) · Auditoria & Analytics</p>
    </div>
    <div class="legend">
      <div class="leg"><span class="tag pk">PK</span> Chave Primária</div>
      <div class="leg"><span class="tag fk">FK</span> Chave Estrangeira</div>
      <div class="leg"><span class="tag uk">UK</span> Única / Token</div>
      <div class="leg"><span style="width:20px;height:2.5px;background:#0F5C46;display:inline-block"></span> Domínio (1:N)</div>
      <div class="leg"><span style="width:20px;height:2.5px;background:#B5552F;display:inline-block"></span> Segurança / RBAC</div>
      <div class="leg"><span style="width:20px;border-top:2px dashed #B45309;display:inline-block"></span> Trigger / DW</div>
    </div>
  </div>
  <div class="board" id="board">
    <div class="zone" style="left:16px;top:22px;width:500px;height:495px;"><span class="zone-title">1. Identidade, Auth Própria & Sessões</span></div>
    <div class="zone" style="left:536px;top:22px;width:756px;height:750px;">
      <span class="zone-title">2. Núcleo de Eventos, Convidados, Custos & Contatos</span>
      <div style="position:absolute;bottom:14px;right:16px;background:#E5F3EE;border:1px solid #0F5C46;color:#0B4A38;padding:6px 12px;border-radius:8px;font-size:11px;font-weight:600;z-index:4;">
        RN-014: <code>guests.contact_id</code> é snapshot em texto (sem FK em cascata para <code>contacts</code>) · Convites públicos e pendentes vivem em <code>events</code> e <code>guests</code>
      </div>
    </div>
    <div class="zone" style="left:1312px;top:22px;width:526px;height:750px;"><span class="zone-title">3. Governança RBAC (RN-002) & Auditoria</span></div>
    <div class="zone" style="left:16px;top:535px;width:500px;height:237px;"><span class="zone-title">4A. Storage & Outbox SMTP</span></div>
    <div class="zone" style="left:16px;top:792px;width:1822px;height:245px;"><span class="zone-title">4B. Jobs Automáticos, Staging & Views Materializadas (mv_event_costs · mv_rsvp_stats)</span></div>
    <svg id="svg"></svg>
    <div id="nodes"></div>
  </div>
<script>
const TABLES = [
  // ZONA 1: AUTH
  { id: "users", h: "h-auth", sub: "Perfil", x: 30, y: 48, cols: [
    ["PK","id","uuid"], ["UK","email","text"], ["","name","text"], ["","email_verified","bool"], ["UK","calendar_feed_token","text"]
  ]},
  { id: "auth.users", h: "h-auth", sub: "Espelho RLS", x: 278, y: 48, cols: [
    ["PK","id","uuid"], ["UK","email","text"], ["","raw_user_meta_data","jsonb"], ["","email_confirmed_at","timestamptz"]
  ]},
  { id: "user_credentials", h: "h-auth", sub: "Scrypt/Argon2", x: 30, y: 245, cols: [
    ["PK","user_id","uuid"], ["","password_hash","text"], ["","algorithm","text"], ["","failed_login_attempts","int"], ["","locked_until","timestamptz"]
  ]},
  { id: "user_sessions", h: "h-auth", sub: "Revogável", x: 278, y: 215, cols: [
    ["PK","id","uuid"], ["FK","user_id","uuid"], ["UK","token_hash","text"], ["","expires_at","timestamptz"], ["","revoked_at","timestamptz"]
  ]},
  { id: "auth_tokens", h: "h-auth", sub: "Uso único", x: 278, y: 382, cols: [
    ["PK","id","uuid"], ["FK","user_id","uuid"], ["UK","token_hash","text"], ["","token_type","text"], ["","consumed_at","timestamptz"]
  ]},

  // ZONA 2: CORE
  { id: "events", h: "h-core", sub: "Principal", x: 554, y: 48, cols: [
    ["PK","id","uuid"], ["FK","user_id","uuid"], ["","title / type","text"], ["","financial_mode","text"], ["","start_date / time","date"], ["","budget_estimated","numeric"], ["UK","public_invite_token","text"], ["UK","host_view_token","text"]
  ]},
  { id: "guests", h: "h-core", sub: "RSVP", x: 806, y: 48, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["","contact_id (snap)","text"], ["UK","token","text"], ["","status","text"], ["","source","text"], ["FK","approved_by","uuid"]
  ]},
  { id: "guest_companions", h: "h-core", sub: "Acompanhantes", x: 1054, y: 48, cols: [
    ["PK","id","uuid"], ["FK","guest_id","uuid"], ["","name","text"], ["","status","text"], ["FK","approved_by","uuid"]
  ]},
  { id: "items", h: "h-core", sub: "Financeiro", x: 806, y: 315, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["","name / supplier","text"], ["","price / unit_price","numeric"], ["","quantity","int"], ["","payment_status","text"], ["","assigned_to","jsonb"]
  ]},
  { id: "event_photos", h: "h-core", sub: "Galeria", x: 1054, y: 315, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["","url / filename","text"], ["","uploaded_by","text"], ["","tags","text[]"]
  ]},
  { id: "contacts", h: "h-core", sub: "Agenda", x: 554, y: 350, cols: [
    ["PK","id","uuid"], ["FK","user_id","uuid"], ["","name / email","text"], ["","phone","text"], ["","lists","text[]"]
  ]},
  { id: "contact_lists", h: "h-core", sub: "Listas", x: 554, y: 540, cols: [
    ["PK","id","uuid"], ["FK","user_id","uuid"], ["","name","text"], ["","contacts","text[]"]
  ]},

  // ZONA 3: RBAC
  { id: "event_roles", h: "h-rbac", sub: "Hierarquia", x: 1332, y: 48, cols: [
    ["PK","code","text"], ["","name","text"], ["","hierarchy_level","10..100"]
  ]},
  { id: "event_permissions", h: "h-rbac", sub: "Catálogo", x: 1592, y: 48, cols: [
    ["PK","id","uuid"], ["UK","module","text"], ["UK","action","text"]
  ]},
  { id: "event_members", h: "h-rbac", sub: "RN-002", x: 1332, y: 215, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["FK","user_id","uuid"], ["FK","role","text"], ["","status / preset","text"], ["","permissions","jsonb"], ["FK","invited_by","uuid"]
  ]},
  { id: "event_member_permissions", h: "h-rbac", sub: "Matriz", x: 1592, y: 215, cols: [
    ["PK","id","uuid"], ["FK","member_id","uuid"], ["UK","module","text"], ["UK","action","text"], ["","allowed","bool"]
  ]},
  { id: "event_invitations", h: "h-rbac", sub: "Convites", x: 1592, y: 430, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["FK","member_id","uuid"], ["FK","role","text"], ["UK","token_hash","text"], ["","expires_at","timestamptz"]
  ]},
  { id: "event_audit_logs", h: "h-rbac", sub: "Auditoria", x: 1332, y: 510, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["FK","actor_user_id","uuid"], ["FK","target_user_id","uuid"], ["","action / module","text"], ["","allowed","bool"]
  ]},

  // ZONA 4A: INFRA
  { id: "stored_files", h: "h-infra", sub: "SHA-256", x: 30, y: 562, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["FK","user_id","uuid"], ["","bucket","text"], ["","checksum_sha256","text"]
  ]},
  { id: "email_outbox", h: "h-infra", sub: "SMTP/Mailpit", x: 278, y: 562, cols: [
    ["PK","id","uuid"], ["","to_email","text"], ["","template","text"], ["","status","text"], ["","retry_count","int"]
  ]},

  // ZONA 4B: JOBS & DW
  { id: "job_runs", h: "h-infra", sub: "Cron", x: 30, y: 825, cols: [
    ["PK","id","uuid"], ["","job_name","varchar"], ["","status","varchar"], ["","duration_ms","int"]
  ]},
  { id: "job_logs", h: "h-infra", sub: "Execução", x: 330, y: 825, cols: [
    ["PK","id","uuid"], ["FK","job_run_id","uuid"], ["","level","varchar"], ["","message","text"]
  ]},
  { id: "stg_event_costs", h: "h-infra", sub: "Staging", x: 650, y: 825, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["","total_cost","numeric"], ["","items_count","int"]
  ]},
  { id: "stg_rsvp_stats", h: "h-infra", sub: "Staging", x: 960, y: 825, cols: [
    ["PK","id","uuid"], ["FK","event_id","uuid"], ["","confirmed_count","int"], ["","pending / declined","int"]
  ]},
  { id: "facts_daily_events", h: "h-infra", sub: "Fato DW", x: 1270, y: 825, cols: [
    ["PK","date","date"], ["","total_events","int"], ["","total_guests","int"], ["","total_cost","numeric"]
  ]},
  { id: "mv_event_costs / mv_rsvp_stats", h: "h-infra", sub: "Mat. Views", x: 1580, y: 825, cols: [
    ["UK","id (event_id)","uuid"], ["","total_cost","numeric"], ["","confirmed_count","int"], ["","refresh_view()","plpgsql"]
  ]}
];

const RELS = [
  ["users","auth.users","trigger","1:1"],
  ["user_credentials","users","security","1:1"],
  ["user_sessions","users","security","N:1"],
  ["auth_tokens","users","security","N:1"],
  ["events","users","domain","N:1"],
  ["contacts","users","domain","N:1"],
  ["contact_lists","users","domain","N:1"],
  ["guests","events","domain","N:1"],
  ["guest_companions","guests","domain","N:1"],
  ["items","events","domain","N:1"],
  ["event_photos","events","domain","N:1"],
  ["events","event_members","trigger","1:N"],
  ["event_members","event_roles","security","N:1"],
  ["event_member_permissions","event_members","security","N:1"],
  ["event_invitations","event_members","security","N:1"],
  ["event_audit_logs","events","security","N:1"],
  ["stored_files","events","domain","N:1"],
  ["job_logs","job_runs","trigger","N:1"],
  ["stg_event_costs","events","trigger","N:1"],
  ["stg_rsvp_stats","events","trigger","N:1"]
];

const nodes = document.getElementById("nodes");
TABLES.forEach(t => {
  const d = document.createElement("div");
  d.className = "tbl";
  d.id = "t-" + t.id;
  d.style.left = t.x + "px";
  d.style.top = t.y + "px";
  d.innerHTML = '<div class="tbl-h ' + t.h + '"><span>' + t.id + '</span><span class="tbl-sub">' + t.sub + '</span></div>' +
    '<ul class="cols">' + t.cols.map(c => {
      const k = c[0] ? '<span class="tag ' + (c[0]==="PK"?"pk":c[0]==="FK"?"fk":"uk") + '">' + c[0] + '</span>' : '';
      return '<li class="col"><span class="c-left">' + k + c[1] + '</span><span class="c-type">' + c[2] + '</span></li>';
    }).join("") + '</ul>';
  nodes.appendChild(d);
});

const svg = document.getElementById("svg");
const colors = { domain: "#0F5C46", security: "#B5552F", trigger: "#B45309" };
RELS.forEach(([fromId, toId, kind, card]) => {
  const aEl = document.getElementById("t-" + fromId);
  const bEl = document.getElementById("t-" + toId);
  if (!aEl || !bEl) return;
  const ax0 = aEl.offsetLeft, ay0 = aEl.offsetTop, aw = aEl.offsetWidth, ah = aEl.offsetHeight;
  const bx0 = bEl.offsetLeft, by0 = bEl.offsetTop, bw = bEl.offsetWidth, bh = bEl.offsetHeight;
  let ax, ay = ay0 + ah/2, bx, by = by0 + bh/2;
  if (ax0 + aw < bx0) { ax = ax0 + aw; bx = bx0; }
  else if (bx0 + bw < ax0) { ax = ax0; bx = bx0 + bw; }
  else { ax = ax0 + aw/2; bx = bx0 + bw/2; ay = ay0 < by0 ? ay0 + ah : ay0; by = ay0 < by0 ? by0 : by0 + bh; }
  const dx = (bx - ax) * 0.45;
  const p = document.createElementNS("http://www.w3.org/2000/svg","path");
  const d = (Math.abs(ay - by) > 40 && Math.abs(ax - bx) < 40)
    ? \`M \${ax} \${ay} C \${ax} \${(ay+by)/2}, \${bx} \${(ay+by)/2}, \${bx} \${by}\`
    : \`M \${ax} \${ay} C \${ax+dx} \${ay}, \${bx-dx} \${by}, \${bx} \${by}\`;
  p.setAttribute("d", d);
  p.setAttribute("fill", "none");
  p.setAttribute("stroke", colors[kind]);
  p.setAttribute("stroke-width", "1.9");
  if (kind === "trigger") p.setAttribute("stroke-dasharray", "5 4");
  svg.appendChild(p);
});
</script>
</body>
</html>`;

const seqHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1700px;
    height: 780px;
    background: #FFFFFF;
    color: #1C1A17;
    font-family: "Segoe UI", system-ui, sans-serif;
    padding: 26px 34px;
  }
  .header {
    border-bottom: 2px solid #0F5C46;
    padding-bottom: 10px;
    margin-bottom: 16px;
  }
  .header h1 { font-size: 22px; font-weight: 800; color: #141210; }
  .header p { font-size: 13px; color: #544E46; margin-top: 2px; }
  .board {
    position: relative;
    width: 1632px;
    height: 662px;
    background: #FBF8F2;
    border: 1.5px solid #DCD3C1;
    border-radius: 14px;
    padding: 20px 24px;
  }
  .actors {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 18px;
    position: relative;
    z-index: 5;
  }
  .actor {
    background: #FFFFFF;
    border: 1.5px solid #0F5C46;
    border-radius: 10px;
    padding: 10px 12px;
    text-align: center;
    box-shadow: 0 4px 12px -6px rgba(28,26,23,0.14);
  }
  .actor.sec { border-color: #B5552F; background: #FFF8F5; }
  .actor.db { border-color: #141210; background: #141210; color: #F2EDE3; }
  .actor strong { display: block; font-size: 13px; }
  .actor span { display: block; font-family: Consolas, monospace; font-size: 10.5px; opacity: 0.8; margin-top: 2px; }
  .lifelines {
    position: absolute;
    top: 84px;
    bottom: 24px;
    left: 24px;
    right: 24px;
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 18px;
    pointer-events: none;
  }
  .line-col { display: flex; justify-content: center; }
  .line-col div { width: 2px; height: 100%; border-left: 2px dashed #CFC6B4; }
  .steps {
    position: relative;
    z-index: 6;
    margin-top: 26px;
    display: flex;
    flex-direction: column;
    gap: 17px;
  }
  .step-row {
    position: relative;
    height: 54px;
  }
  .msg {
    position: absolute;
    height: 44px;
    background: #FFFFFF;
    border: 1.5px solid #0F5C46;
    border-radius: 8px;
    padding: 6px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    box-shadow: 0 3px 10px -5px rgba(28,26,23,0.15);
  }
  .msg.sec { border-color: #B5552F; background: #FFF8F5; }
  .msg.ret { border-style: dashed; background: #F2EDE3; border-color: #6F685E; }
  .num {
    display: inline-grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #0F5C46;
    color: #FBF8F2;
    font-family: Consolas, monospace;
    font-size: 11px;
    font-weight: 700;
    margin-right: 9px;
    flex-shrink: 0;
  }
  .msg.sec .num { background: #B5552F; }
  .msg.ret .num { background: #141210; color: #C8F169; }
  .msg code { font-family: Consolas, monospace; font-size: 10.5px; color: #0F5C46; font-weight: 700; margin-left: 10px; }
</style>
</head>
<body>
  <div class="header">
    <h1>Planeja+ — Fluxo de Sequência: Autenticação, RBAC (RN-002), Convite, RSVP e Persistência PostgreSQL 16</h1>
    <p>Caminho completo protegido por JWT HMAC-SHA256, Rate Limiting por IP, Guarda RBAC, Trilha de Auditoria e Transação ACID</p>
  </div>
  <div class="board">
    <div class="actors">
      <div class="actor"><strong>1. Organizador / Equipe</strong><span>Chefe, Coord. ou Aux. RH</span></div>
      <div class="actor"><strong>2. Convidado Externo</strong><span>Sem necessidade de conta</span></div>
      <div class="actor sec"><strong>3. Edge Middleware</strong><span>edge-jwt.ts + Rate Limit</span></div>
      <div class="actor sec"><strong>4. API & RBAC Guard</strong><span>checkBackendEventPermission</span></div>
      <div class="actor db"><strong>5. PostgreSQL 16</strong><span>planeja_plus (Triggers/RLS)</span></div>
      <div class="actor"><strong>6. Outbox & Analytics</strong><span>SMTP/Mailpit + mv_rsvp_stats</span></div>
    </div>
    <div class="lifelines">
      <div class="line-col"><div></div></div><div class="line-col"><div></div></div><div class="line-col"><div></div></div>
      <div class="line-col"><div></div></div><div class="line-col"><div></div></div><div class="line-col"><div></div></div>
    </div>
    <div class="steps">
      <div class="step-row">
        <div class="msg sec" style="left:6%; width:56%;">
          <div style="display:flex;align-items:center;"><span class="num">1</span><span><strong>Login Scrypt/Argon2id + Sessão JWT:</strong> Organizador autentica e recebe cookie HttpOnly</span></div>
          <code>user_credentials + user_sessions</code>
        </div>
      </div>
      <div class="step-row">
        <div class="msg" style="left:6%; width:71%;">
          <div style="display:flex;align-items:center;"><span class="num">2</span><span><strong>Cria Evento & Equipe RBAC:</strong> Middleware valida JWT → RBAC valida papel → Trigger grava owner</span></div>
          <code>trg_ensure_event_owner_member</code>
        </div>
      </div>
      <div class="step-row">
        <div class="msg sec" style="left:6%; width:56%;">
          <div style="display:flex;align-items:center;"><span class="num">3</span><span><strong>Gera Links Seguros (128 bits CSPRNG):</strong> Convite público ou individual com token único e expiração</span></div>
          <code>guests.token + event_audit_logs</code>
        </div>
      </div>
      <div class="step-row">
        <div class="msg" style="left:55%; width:41%;">
          <div style="display:flex;align-items:center;"><span class="num">4</span><span><strong>Disparo SMTP / Mailpit:</strong> E-mail de convite enviado e auditado na fila</span></div>
          <code>email_outbox</code>
        </div>
      </div>
      <div class="step-row">
        <div class="msg sec" style="left:22%; width:40%;">
          <div style="display:flex;align-items:center;"><span class="num">5</span><span><strong>Acesso ao Link de RSVP (/confirm/[token]):</strong> Edge aplica Rate Limit (10 req/min/IP)</span></div>
          <code>HTTP 429 se abuso</code>
        </div>
      </div>
      <div class="step-row">
        <div class="msg" style="left:22%; width:56%;">
          <div style="display:flex;align-items:center;"><span class="num">6</span><span><strong>Confirmação + Acompanhantes + Restrições:</strong> Validação Zod (RNF-006) e gravação ACID</span></div>
          <code>guests + guest_companions</code>
        </div>
      </div>
      <div class="step-row">
        <div class="msg" style="left:55%; width:41%;">
          <div style="display:flex;align-items:center;"><span class="num">7</span><span><strong>Atualização de Indicadores & Views:</strong> Triggers e Views consolidam presença e rateio</span></div>
          <code>mv_rsvp_stats + mv_event_costs</code>
        </div>
      </div>
      <div class="step-row">
        <div class="msg ret" style="left:6%; width:71%;">
          <div style="display:flex;align-items:center;"><span class="num">8</span><span><strong>Retorno Reativo (Dashboard, Host View & PDF):</strong> Números atualizados com discrepância 0.00</span></div>
          <code>SET LOCAL app.current_user_id</code>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1180 }, deviceScaleFactor: 2 })
await page.setContent(erHtml, { waitUntil: "load" })
await page.waitForTimeout(150)
await page.screenshot({ path: path.resolve("docs/arquitetura/figura-17-modelo-er-planeja-plus.png"), fullPage: true })
console.log("✓ Figura 17 salva")

await page.setViewportSize({ width: 1700, height: 780 })
await page.setContent(seqHtml, { waitUntil: "load" })
await page.waitForTimeout(150)
await page.screenshot({ path: path.resolve("docs/arquitetura/figura-18-diagrama-sequencia-planeja-plus.png"), fullPage: true })
console.log("✓ Figura 18 salva")

await browser.close()
