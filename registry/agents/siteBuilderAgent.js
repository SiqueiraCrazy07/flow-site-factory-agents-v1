const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function escapeScriptJson(value) {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
}

function buildStandaloneHtml(flowModel, insightsReport) {
  const payload = escapeScriptJson({
    flow: flowModel,
    insightsReport
  });

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${flowModel.summary.title}</title>
  <script>
    window.tailwind = window.tailwind || {};
    window.tailwind.config = { darkMode: 'class' };
  </script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    body { background: #edf2f7; }
    .flow-scroll { scrollbar-width: thin; }
    .flow-scroll::-webkit-scrollbar { height: 8px; width: 8px; }
    .flow-scroll::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 999px; }
  </style>
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
  <div id="root"></div>
  <script type="application/json" id="flow-site-data">${payload}</script>
  <script type="text/babel">
    const parsedPayload = JSON.parse(document.getElementById('flow-site-data').textContent);
    const flow = parsedPayload.flow || {};
    const insightsReport = parsedPayload.insightsReport || {};

    const tabs = [
      { id: 'executive', label: 'Fluxo Executivo', icon: 'route', required: true },
      { id: 'manual', label: 'Manual Operacional', icon: 'manual', required: true },
      { id: 'technical', label: 'Fluxo Técnico', icon: 'nodes', required: true },
      { id: 'insights', label: 'Insights', icon: 'spark', required: false }
    ];

    function asArray(value) {
      return Array.isArray(value) ? value : [];
    }

    function fallback(value, emptyText) {
      return value || emptyText || 'Nao informado';
    }

    const summary = flow.summary || {};
    const lanes = asArray(flow.lanes);
    const nodes = asArray(flow.nodes);
    const systems = asArray(flow.systems);
    const actors = asArray(flow.actors);
    const rules = asArray(flow.rules);
    const slas = asArray(flow.slas);
    const risks = asArray(flow.risks);
    const connections = asArray(flow.connections);
    const improvementQuestions = asArray(flow.improvementQuestions);
    const systemById = Object.fromEntries(systems.map((system) => [system.id, system]));
    const actorById = Object.fromEntries(actors.map((actor) => [actor.id, actor]));

    function systemName(id) {
      return systemById[id] ? systemById[id].name : fallback(id, 'Sistema nao informado');
    }

    function actorName(id) {
      return actorById[id] ? actorById[id].name : fallback(id, 'Responsavel nao informado');
    }

    function cx() {
      return Array.from(arguments).filter(Boolean).join(' ');
    }

    function Icon({ name, className }) {
      const common = { className: className || 'h-4 w-4', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' };
      if (name === 'manual') {
        return <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15Z" /><path d="M8 7h7" /><path d="M8 11h8" /></svg>;
      }
      if (name === 'nodes') {
        return <svg {...common}><circle cx="6" cy="7" r="3" /><circle cx="18" cy="17" r="3" /><path d="M8.5 9.5 15.5 14.5" /><path d="M15 7h3v3" /><path d="M9 17H6v-3" /></svg>;
      }
      if (name === 'spark') {
        return <svg {...common}><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></svg>;
      }
      if (name === 'moon') {
        return <svg {...common}><path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>;
      }
      if (name === 'sun') {
        return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></svg>;
      }
      return <svg {...common}><path d="M4 7h10a6 6 0 0 1 0 12H8" /><path d="m8 15-4 4 4 4" /><path d="M20 5h-7" /><path d="m16 2 4 3-4 3" /></svg>;
    }

    function Badge({ children, tone }) {
      const tones = {
        dark: 'bg-white/10 text-white ring-white/20',
        emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-400/20',
        amber: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/20',
        rose: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-400/10 dark:text-rose-200 dark:ring-rose-400/20',
        sky: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-400/10 dark:text-sky-200 dark:ring-sky-400/20',
        slate: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'
      };
      return <span className={'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ' + (tones[tone] || tones.slate)}>{children}</span>;
    }

    function EmptyState({ text }) {
      return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">{text}</div>;
    }

    function PageTitle({ eyebrow, title, description }) {
      return (
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-300">{eyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">{title}</h2>
          {description && <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>}
        </div>
      );
    }

    function SectionCard({ title, eyebrow, tone, children, className }) {
      const tones = {
        emerald: 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-400/20 dark:bg-emerald-400/5',
        amber: 'border-amber-200 bg-amber-50/70 dark:border-amber-400/20 dark:bg-amber-400/5',
        rose: 'border-rose-200 bg-rose-50/70 dark:border-rose-400/20 dark:bg-rose-400/5',
        sky: 'border-sky-200 bg-sky-50/70 dark:border-sky-400/20 dark:bg-sky-400/5',
        slate: 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
      };
      return (
        <section className={cx('rounded-2xl border p-5 shadow-sm', tones[tone] || tones.slate, className)}>
          {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{eyebrow}</p>}
          <h3 className="text-lg font-semibold text-slate-950 dark:text-white">{title}</h3>
          <div className="mt-4">{children}</div>
        </section>
      );
    }

    function Header({ darkMode, onToggleTheme }) {
      return (
        <header className="relative overflow-hidden border-b border-slate-900 bg-slate-950 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(16,185,129,0.34),transparent_26%),radial-gradient(circle_at_88%_10%,rgba(14,165,233,0.24),transparent_24%),linear-gradient(125deg,#020617_0%,#0f172a_48%,#064e3b_100%)]"></div>
          <div className="relative mx-auto max-w-7xl px-5 py-9 md:py-11">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-4xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="dark">Standard UX Envios Layout</Badge>
                  <Badge tone="dark">FlowSite Factory Agents V1</Badge>
                  <Badge tone="dark">HTML standalone</Badge>
                </div>
                <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">{fallback(summary.title, 'Fluxo operacional')}</h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">{fallback(summary.subtitle, 'Pagina executiva gerada a partir de um FlowSpec declarativo.')}</p>
              </div>
              <button type="button" onClick={onToggleTheme} className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white shadow-sm backdrop-blur transition hover:bg-white/20">
                <Icon name={darkMode ? 'sun' : 'moon'} />
                {darkMode ? 'Modo claro' : 'Modo escuro'}
              </button>
            </div>
            <div className="mt-8 grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-end">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Objetivo</p>
                <p className="mt-3 text-sm leading-6 text-slate-100 md:text-base">{fallback(summary.objective, 'Objetivo nao informado no FlowSpec.')}</p>
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {asArray(summary.audience).length > 0 ? asArray(summary.audience).map((item) => <Badge key={item} tone="dark">{item}</Badge>) : <Badge tone="dark">Publico-alvo nao informado</Badge>}
              </div>
            </div>
          </div>
        </header>
      );
    }

    function Tabs({ activeTab, onChange }) {
      return (
        <nav className="sticky top-0 z-10 border-b border-slate-200 bg-slate-100/92 px-5 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/92">
          <div className="mx-auto flex max-w-7xl flex-wrap gap-2">
            {tabs.map((tab) => (
              <button key={tab.id} type="button" onClick={() => onChange(tab.id)} className={cx('inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition', activeTab === tab.id ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800 dark:hover:bg-slate-800')}>
                <Icon name={tab.icon} />
                {tab.label}
                {tab.required && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>}
              </button>
            ))}
          </div>
        </nav>
      );
    }

    function NodeCard({ node, index, compact, selected, onClick }) {
      return (
        <button type="button" onClick={onClick} className={cx('block h-full w-full rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-900', selected ? 'border-emerald-400 ring-2 ring-emerald-200 dark:ring-emerald-400/20' : 'border-slate-200 dark:border-slate-800')}>
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-950 text-xs font-bold text-white dark:bg-emerald-400 dark:text-slate-950">{String(index + 1).padStart(2, '0')}</span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{fallback(node.type, 'process')}</p>
              <h3 className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">{fallback(node.label, node.id || 'Etapa')}</h3>
            </div>
          </div>
          {!compact && <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(node.description, 'Descricao nao informada.')}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="emerald">{systemName(node.system)}</Badge>
            <Badge>{actorName(node.actor)}</Badge>
          </div>
        </button>
      );
    }

    function ExecutiveFlow() {
      const orderedLanes = lanes.length > 0 ? lanes : [{ id: 'operacao', name: 'Operacao', nodes }];
      return (
        <section>
          <PageTitle eyebrow="Pagina 1" title="Fluxo Executivo" description="Visao de apresentacao para entender objetivo, publico, sequencia operacional, sistemas, atores e pontos de monitoramento." />
          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
            <SectionCard title="Resumo executivo" tone="slate">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-xs font-bold uppercase text-slate-500">Etapas</p><p className="mt-2 text-3xl font-semibold">{nodes.length}</p></div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-xs font-bold uppercase text-slate-500">Sistemas</p><p className="mt-2 text-3xl font-semibold">{systems.length}</p></div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="text-xs font-bold uppercase text-slate-500">SLAs</p><p className="mt-2 text-3xl font-semibold">{slas.length}</p></div>
              </div>
            </SectionCard>
            <SectionCard title="Publico-alvo" tone="emerald">
              <div className="flex flex-wrap gap-2">
                {asArray(summary.audience).length > 0 ? asArray(summary.audience).map((item) => <Badge key={item} tone="emerald">{item}</Badge>) : <EmptyState text="Publico-alvo nao informado." />}
              </div>
            </SectionCard>
          </div>

          {slas.length > 0 && (
            <SectionCard title="Camada transversal de monitoramento/SLA" tone="sky" className="mt-5">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {slas.map((sla) => (
                  <div key={sla.id || sla.name} className="rounded-xl border border-white/70 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <p className="font-semibold text-slate-950 dark:text-white">{fallback(sla.name, 'SLA')}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(sla.target, 'Meta nao informada')}</p>
                    <p className="mt-3 text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">Owner: {fallback(sla.owner, 'A definir')}</p>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard title="Sequencia operacional em raias" tone="slate" className="mt-5">
            <div className="flow-scroll overflow-x-auto pb-2">
              <div className="min-w-[1060px] space-y-3">
                {orderedLanes.map((lane) => {
                  const laneNodes = asArray(lane.nodes);
                  return (
                    <div key={lane.id || lane.name} className="grid grid-cols-[180px_1fr] gap-3">
                      <div className="rounded-xl bg-slate-950 px-4 py-4 text-sm font-semibold text-white dark:bg-slate-800">{fallback(lane.name, lane.id || 'Raia')}</div>
                      <div className="flex min-h-28 items-stretch gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-slate-950">
                        {laneNodes.length > 0 ? laneNodes.map((node) => {
                          const nodeIndex = nodes.findIndex((item) => item.id === node.id);
                          return <div key={node.id} className="w-56 shrink-0"><NodeCard node={node} index={nodeIndex >= 0 ? nodeIndex : 0} compact /></div>;
                        }) : <EmptyState text="Sem etapas nesta raia." />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </SectionCard>
        </section>
      );
    }

    function deriveBestPractices() {
      const practices = [];
      rules.slice(0, 3).forEach((rule) => practices.push('Aplicar a regra "' + fallback(rule.title, 'operacional') + '" antes de avancar etapas criticas.'));
      slas.slice(0, 3).forEach((sla) => practices.push('Monitorar "' + fallback(sla.name, 'SLA') + '" com owner definido e alerta de desvio.'));
      risks.slice(0, 3).forEach((risk) => practices.push('Manter mitigacao ativa para "' + fallback(risk.title, 'risco') + '".'));
      return practices.length > 0 ? practices : ['Definir owners por etapa.', 'Medir SLAs diariamente.', 'Registrar excecoes com causa, impacto e proximo passo.'];
    }

    function OperationalManual() {
      const responsibilities = actors.map((actor) => ({
        title: fallback(actor.name, actor.id || 'Responsavel'),
        description: fallback(actor.responsibility, 'Responsabilidade nao informada.')
      }));
      const bestPractices = deriveBestPractices();

      return (
        <section>
          <PageTitle eyebrow="Pagina 2" title="Manual Operacional" description="Guia pratico para operacao: regras, SLAs, riscos, boas praticas, responsabilidades e sistemas envolvidos." />
          <div className="grid gap-4 lg:grid-cols-3">
            <SectionCard title="Regras operacionais" tone="emerald">
              <div className="space-y-3">
                {rules.length > 0 ? rules.map((item) => <div key={item.id || item.title} className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900"><p className="font-semibold">{fallback(item.title, 'Regra')}</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(item.description, 'Descricao nao informada.')}</p></div>) : <EmptyState text="Nenhuma regra operacional informada." />}
              </div>
            </SectionCard>
            <SectionCard title="SLAs" tone="amber">
              <div className="space-y-3">
                {slas.length > 0 ? slas.map((item) => <div key={item.id || item.name} className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900"><p className="font-semibold">{fallback(item.name, 'SLA')}</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(item.target, 'Meta nao informada.')}</p><p className="mt-3 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">Owner: {fallback(item.owner, 'A definir')}</p></div>) : <EmptyState text="Nenhum SLA informado." />}
              </div>
            </SectionCard>
            <SectionCard title="Riscos" tone="rose">
              <div className="space-y-3">
                {risks.length > 0 ? risks.map((item) => <div key={item.id || item.title} className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900"><p className="font-semibold">{fallback(item.title, 'Risco')}</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(item.impact, 'Impacto nao informado.')}</p><p className="mt-3 text-xs font-semibold text-rose-700 dark:text-rose-300">Mitigacao: {fallback(item.mitigation, 'A definir')}</p></div>) : <EmptyState text="Nenhum risco informado." />}
              </div>
            </SectionCard>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <SectionCard title="Boas praticas derivadas" tone="sky">
              <ul className="space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                {bestPractices.map((practice) => <li key={practice} className="rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900">{practice}</li>)}
              </ul>
            </SectionCard>
            <SectionCard title="Responsabilidades" tone="slate">
              <div className="space-y-3">
                {responsibilities.length > 0 ? responsibilities.map((item) => <div key={item.title} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="font-semibold">{item.title}</p><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p></div>) : <EmptyState text="Nenhum ator/responsavel informado." />}
              </div>
            </SectionCard>
            <SectionCard title="Sistemas envolvidos" tone="slate">
              <div className="space-y-3">
                {systems.length > 0 ? systems.map((system) => <div key={system.id || system.name} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="font-semibold">{fallback(system.name, system.id || 'Sistema')}</p><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(system.purpose, 'Finalidade nao informada.')}</p><p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Owner: {fallback(system.owner, 'A definir')}</p></div>) : <EmptyState text="Nenhum sistema informado." />}
              </div>
            </SectionCard>
          </div>
        </section>
      );
    }

    function DetailPanel({ node }) {
      return (
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">Painel de detalhes</p>
          {node ? (
            <div className="mt-4">
              <h3 className="text-xl font-semibold text-slate-950 dark:text-white">{fallback(node.label, node.id || 'No tecnico')}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(node.description, 'Descricao nao informada.')}</p>
              <div className="mt-5 grid gap-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-xs font-bold uppercase text-slate-500">Sistema</p><p className="mt-1 font-semibold">{systemName(node.system)}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-xs font-bold uppercase text-slate-500">Ator</p><p className="mt-1 font-semibold">{actorName(node.actor)}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-xs font-bold uppercase text-slate-500">Tipo</p><p className="mt-1 font-semibold">{fallback(node.type, 'process')}</p></div>
              </div>
            </div>
          ) : <EmptyState text="Selecione um no no canvas para ver os detalhes." />}
        </aside>
      );
    }

    function TechnicalFlow() {
      const [selectedNodeId, setSelectedNodeId] = React.useState(nodes[0] ? nodes[0].id : null);
      const selectedNode = nodes.find((node) => node.id === selectedNodeId) || nodes[0];

      return (
        <section>
          <PageTitle eyebrow="Pagina 3" title="Fluxo Técnico" description="Canvas tecnico com nos clicaveis, conexoes rotuladas e painel lateral de detalhes para leitura operacional e tecnica." />
          <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
            <SectionCard title="Canvas visual" tone="slate">
              {nodes.length === 0 ? <EmptyState text="Nenhum no tecnico informado." /> : (
                <div className="flow-scroll overflow-x-auto pb-2">
                  <div className="flex min-w-[1100px] items-stretch">
                    {nodes.map((node, index) => {
                      const outgoing = connections.find((connection) => connection.from === node.id);
                      return (
                        <React.Fragment key={node.id || index}>
                          <div className="w-56 shrink-0">
                            <NodeCard node={node} index={index} selected={selectedNode && selectedNode.id === node.id} onClick={() => setSelectedNodeId(node.id)} />
                          </div>
                          {outgoing && (
                            <div className="flex w-36 shrink-0 flex-col items-center justify-center px-3">
                              <span className="mb-2 max-w-32 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">{fallback(outgoing.label, 'conecta')}</span>
                              <div className="flex w-full items-center">
                                <div className="h-px flex-1 bg-emerald-300 dark:bg-emerald-500/50"></div>
                                <div className="h-2 w-2 rotate-45 border-r border-t border-emerald-500"></div>
                              </div>
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="mt-5 grid gap-3">
                {connections.length > 0 ? connections.map((connection) => {
                  const fromNode = connection.fromNode || nodes.find((node) => node.id === connection.from) || {};
                  const toNode = connection.toNode || nodes.find((node) => node.id === connection.to) || {};
                  return (
                    <div key={connection.id || connection.from + '-' + connection.to} className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1fr_auto_1fr] md:items-center dark:border-slate-800 dark:bg-slate-950">
                      <div className="rounded-lg bg-white p-3 dark:bg-slate-900"><p className="text-sm font-semibold">{fallback(fromNode.label, connection.from)}</p><p className="text-xs text-slate-500">{systemName(fromNode.system)}</p></div>
                      <div className="text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300">-&gt; {fallback(connection.label, 'conecta')}</div>
                      <div className="rounded-lg bg-white p-3 dark:bg-slate-900"><p className="text-sm font-semibold">{fallback(toNode.label, connection.to)}</p><p className="text-xs text-slate-500">{systemName(toNode.system)}</p></div>
                    </div>
                  );
                }) : <EmptyState text="Nenhuma conexao tecnica informada." />}
              </div>
            </SectionCard>
            <DetailPanel node={selectedNode} />
          </div>
        </section>
      );
    }

    function Insights() {
      const reportInsights = asArray(insightsReport.insights);
      const nextActions = asArray(insightsReport.recommendedNextActions);
      const bottlenecks = lanes.slice().sort((a, b) => asArray(b.nodes).length - asArray(a.nodes).length).slice(0, 3);
      const alerts = risks.slice(0, 3);

      return (
        <section>
          <PageTitle eyebrow="Complementar" title="Insights" description="Sugestoes pos-entrega, perguntas de melhoria, proximos passos, gargalos e alertas para evolucao do fluxo." />
          <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
            <SectionCard title="Sugestoes pos-entrega" tone="slate">
              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-1">
                {reportInsights.length > 0 ? reportInsights.map((insight) => <div key={insight.title} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><p className="font-semibold">{fallback(insight.title, 'Insight')}</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{fallback(insight.detail, 'Detalhe nao informado.')}</p></div>) : <EmptyState text="Nenhum insight gerado." />}
              </div>
            </SectionCard>
            <SectionCard title="Perguntas e proximos passos" tone="emerald">
              <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                {improvementQuestions.length > 0 ? improvementQuestions.map((question, index) => <li key={question} className="flex gap-3 rounded-xl bg-white p-3 dark:bg-slate-900"><span className="font-bold text-emerald-600 dark:text-emerald-300">{index + 1}</span><span>{question}</span></li>) : <EmptyState text="Nenhuma pergunta de melhoria informada." />}
              </ol>
              <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Proximos passos</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {nextActions.length > 0 ? nextActions.map((action) => <li key={action} className="rounded-xl border border-emerald-100 bg-white p-3 dark:border-emerald-400/20 dark:bg-slate-900">{action}</li>) : <li className="rounded-xl border border-emerald-100 bg-white p-3 dark:border-emerald-400/20 dark:bg-slate-900">Definir metricas reais por etapa e revisar owners.</li>}
              </ul>
            </SectionCard>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <SectionCard title="Gargalos potenciais" tone="amber">
              <div className="space-y-3">
                {bottlenecks.length > 0 ? bottlenecks.map((lane) => <div key={lane.id || lane.name} className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900"><p className="font-semibold">{fallback(lane.name, lane.id || 'Raia')}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{asArray(lane.nodes).length} etapa(s) concentrada(s).</p></div>) : <EmptyState text="Sem dados de raias para identificar gargalos." />}
              </div>
            </SectionCard>
            <SectionCard title="Alertas" tone="rose">
              <div className="space-y-3">
                {alerts.length > 0 ? alerts.map((risk) => <div key={risk.id || risk.title} className="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-900"><p className="font-semibold">{fallback(risk.title, 'Risco')}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{fallback(risk.impact, 'Impacto nao informado.')}</p></div>) : <EmptyState text="Nenhum alerta derivado de riscos." />}
              </div>
            </SectionCard>
          </div>
        </section>
      );
    }

    function App() {
      const [activeTab, setActiveTab] = React.useState('executive');
      const [darkMode, setDarkMode] = React.useState(false);

      React.useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
      }, [darkMode]);

      return (
        <>
          <Header darkMode={darkMode} onToggleTheme={() => setDarkMode(!darkMode)} />
          <Tabs activeTab={activeTab} onChange={setActiveTab} />
          <main className="mx-auto max-w-7xl px-5 py-7">
            {activeTab === 'executive' && <ExecutiveFlow />}
            {activeTab === 'manual' && <OperationalManual />}
            {activeTab === 'technical' && <TechnicalFlow />}
            {activeTab === 'insights' && <Insights />}
          </main>
          <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            Gerado pelo FlowSite Factory Agents V1.
          </footer>
        </>
      );
    }

    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>
`;
}

function buildSite({ flowModel, insightsReport, outputPath }) {
  ensureDir(path.dirname(outputPath));
  const html = buildStandaloneHtml(flowModel, insightsReport);
  fs.writeFileSync(outputPath, html, 'utf8');

  return {
    outputPath,
    bytes: Buffer.byteLength(html, 'utf8'),
    generatedAt: new Date().toISOString()
  };
}

module.exports = {
  buildSite,
  buildStandaloneHtml
};
