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
    body { background: #eef2f7; }
    .flow-scroll { scrollbar-width: thin; }
    .flow-scroll::-webkit-scrollbar { height: 8px; }
    .flow-scroll::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 999px; }
  </style>
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
  <div id="root"></div>
  <script type="application/json" id="flow-site-data">${payload}</script>
  <script type="text/babel">
    const { flow, insightsReport } = JSON.parse(document.getElementById('flow-site-data').textContent);
    const tabs = [
      { id: 'executive', label: 'Fluxo Executivo', icon: 'route' },
      { id: 'manual', label: 'Manual Operacional', icon: 'manual' },
      { id: 'technical', label: 'Fluxo Tecnico', icon: 'nodes' },
      { id: 'insights', label: 'Insights', icon: 'spark' }
    ];

    const systemById = Object.fromEntries(flow.systems.map((system) => [system.id, system]));
    const actorById = Object.fromEntries(flow.actors.map((actor) => [actor.id, actor]));

    function systemName(id) {
      return systemById[id] ? systemById[id].name : id;
    }

    function actorName(id) {
      return actorById[id] ? actorById[id].name : id;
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
        slate: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'
      };
      return <span className={'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ' + (tones[tone] || tones.slate)}>{children}</span>;
    }

    function SectionTitle({ eyebrow, title, description }) {
      return (
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-300">{eyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{title}</h2>
          {description && <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>}
        </div>
      );
    }

    function Header({ darkMode, onToggleTheme }) {
      return (
        <header className="relative overflow-hidden border-b border-slate-900 bg-slate-950 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.35),transparent_28%),linear-gradient(120deg,#020617_0%,#0f172a_48%,#064e3b_100%)]"></div>
          <div className="relative mx-auto max-w-7xl px-5 py-8 md:py-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-4xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="dark">FlowSite Factory Agents V1</Badge>
                  <Badge tone="dark">HTML standalone</Badge>
                  <Badge tone="dark">Apresentacao executiva</Badge>
                </div>
                <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">{flow.summary.title}</h1>
                <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">{flow.summary.subtitle}</p>
              </div>
              <button type="button" onClick={onToggleTheme} className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white shadow-sm backdrop-blur transition hover:bg-white/20">
                <Icon name={darkMode ? 'sun' : 'moon'} />
                {darkMode ? 'Modo claro' : 'Modo escuro'}
              </button>
            </div>
            <div className="mt-8 grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Objetivo operacional</p>
                <p className="mt-3 text-sm leading-6 text-slate-100 md:text-base">{flow.summary.objective}</p>
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {flow.summary.audience.map((item) => <Badge key={item} tone="dark">{item}</Badge>)}
              </div>
            </div>
          </div>
        </header>
      );
    }

    function StepCards() {
      return (
        <section>
          <SectionTitle eyebrow="Visao executiva" title="Etapas principais do fluxo" description="Sequencia de ponta a ponta com responsaveis, sistemas e leitura rapida para reuniao." />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {flow.nodes.map((node, index) => (
              <article key={node.id} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white shadow-sm dark:bg-emerald-400 dark:text-slate-950">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{node.type}</p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-950 dark:text-white">{node.label}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{node.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Badge tone="emerald">Sistema: {systemName(node.system)}</Badge>
                  <Badge>Ator: {actorName(node.actor)}</Badge>
                </div>
              </article>
            ))}
          </div>
        </section>
      );
    }

    function LaneFlow() {
      return (
        <section className="flow-scroll overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="min-w-[1040px] space-y-3">
            {flow.lanes.map((lane) => (
              <div key={lane.id} className="grid grid-cols-[170px_1fr] gap-3">
                <div className="rounded-xl bg-slate-950 px-4 py-4 text-sm font-semibold text-white dark:bg-slate-800">{lane.name}</div>
                <div className="flex min-h-20 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-slate-950">
                  {lane.nodes.length === 0 ? (
                    <span className="text-sm text-slate-400 dark:text-slate-500">Sem etapas nesta raia</span>
                  ) : lane.nodes.map((node) => (
                    <div key={node.id} className="min-w-44 rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-sm dark:border-emerald-400/30 dark:bg-slate-900">
                      <p className="text-sm font-semibold text-slate-950 dark:text-white">{node.label}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{systemName(node.system)}</p>
                      <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">{actorName(node.actor)}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    function TechnicalFlow() {
      return (
        <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <SectionTitle eyebrow="Arquitetura do fluxo" title="Nos tecnicos conectados" description="Cada conexao preserva o label do FlowSpec e mostra origem, destino, sistema e descricao curta." />
            <div className="flow-scroll overflow-x-auto pb-2">
              <div className="flex min-w-[1100px] items-stretch">
                {flow.nodes.map((node, index) => {
                  const outgoing = flow.connections.find((connection) => connection.from === node.id);
                  return (
                    <React.Fragment key={node.id}>
                      <div className="w-48 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">{index + 1}</span>
                          <Badge>{node.type}</Badge>
                        </div>
                        <h3 className="mt-4 text-sm font-semibold text-slate-950 dark:text-white">{node.label}</h3>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">{systemName(node.system)}</p>
                        <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-600 dark:text-slate-300">{node.description}</p>
                      </div>
                      {outgoing && (
                        <div className="flex w-32 shrink-0 flex-col items-center justify-center px-3">
                          <span className="mb-2 max-w-28 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">{outgoing.label}</span>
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
            <div className="mt-5 space-y-3">
              {flow.connections.map((connection) => (
                <div key={connection.id} className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1fr_auto_1fr] md:items-center dark:border-slate-800 dark:bg-slate-950">
                  <div className="rounded-lg bg-white p-3 dark:bg-slate-900">
                    <p className="text-sm font-semibold">{connection.fromNode.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{systemName(connection.fromNode.system)}</p>
                  </div>
                  <div className="text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300">-&gt; {connection.label}</div>
                  <div className="rounded-lg bg-white p-3 dark:bg-slate-900">
                    <p className="text-sm font-semibold">{connection.toNode.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{systemName(connection.toNode.system)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold">Sistemas envolvidos</h2>
            <div className="mt-4 space-y-3">
              {flow.systems.map((system) => (
                <div key={system.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <p className="font-semibold text-slate-950 dark:text-white">{system.name}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{system.purpose}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Owner: {system.owner}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    function Manual() {
      return (
        <section>
          <SectionTitle eyebrow="Manual operacional" title="Regras, SLAs e riscos" description="Blocos separados para orientar operacao, governanca e escalonamento." />
          <div className="grid gap-4 lg:grid-cols-3">
            <Panel tone="emerald" title="Regras operacionais" items={flow.rules} render={(item) => <><p className="font-semibold text-slate-950 dark:text-white">{item.title}</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p></>} />
            <Panel tone="amber" title="SLAs" items={flow.slas} render={(item) => <><p className="font-semibold text-slate-950 dark:text-white">{item.name}</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.target}</p><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">Owner: {item.owner}</p></>} />
            <Panel tone="rose" title="Riscos" items={flow.risks} render={(item) => <><p className="font-semibold text-slate-950 dark:text-white">{item.title}</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.impact}</p><p className="mt-3 text-xs font-semibold text-rose-700 dark:text-rose-300">Mitigacao: {item.mitigation}</p></>} />
          </div>
        </section>
      );
    }

    function Panel({ title, items, render, tone }) {
      const toneClasses = {
        emerald: 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-400/20 dark:bg-emerald-400/5',
        amber: 'border-amber-200 bg-amber-50/70 dark:border-amber-400/20 dark:bg-amber-400/5',
        rose: 'border-rose-200 bg-rose-50/70 dark:border-rose-400/20 dark:bg-rose-400/5'
      };
      return (
        <div className={'rounded-2xl border p-5 shadow-sm ' + (toneClasses[tone] || 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900')}>
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{title}</h2>
          <div className="mt-4 space-y-3">
            {items.map((item) => <div key={item.id || item.title || item.name} className="rounded-xl border border-white/70 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">{render(item)}</div>)}
          </div>
        </div>
      );
    }

    function Insights() {
      return (
        <section>
          <SectionTitle eyebrow="Pos-entrega" title="Insights e proximos passos" description="Recomendacoes, perguntas de melhoria e acoes para a proxima iteracao operacional." />
          <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-semibold">Recomendacoes geradas</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-3 lg:grid-cols-1">
                {insightsReport.insights.map((insight) => (
                  <div key={insight.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <p className="font-semibold text-slate-950 dark:text-white">{insight.title}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{insight.detail}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-semibold">Perguntas de melhoria</h2>
              <ol className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                {flow.improvementQuestions.map((question, index) => <li key={question} className="flex gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><span className="font-bold text-emerald-600 dark:text-emerald-300">{index + 1}</span><span>{question}</span></li>)}
              </ol>
              <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Proximas acoes recomendadas</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {insightsReport.recommendedNextActions.map((action) => <li key={action} className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 dark:border-emerald-400/20 dark:bg-emerald-400/10">{action}</li>)}
              </ul>
            </div>
          </div>
        </section>
      );
    }

    function App() {
      const [activeTab, setActiveTab] = React.useState(tabs[0].id);
      const [darkMode, setDarkMode] = React.useState(false);

      React.useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
      }, [darkMode]);

      return (
        <>
          <Header darkMode={darkMode} onToggleTheme={() => setDarkMode(!darkMode)} />
          <main className="mx-auto max-w-7xl px-5 py-7">
            <nav className="sticky top-0 z-10 mb-7 -mx-5 border-b border-slate-200 bg-slate-100/90 px-5 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
              <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                  <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={cx('inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition', activeTab === tab.id ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800 dark:hover:bg-slate-800')}>
                    <Icon name={tab.icon} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </nav>
            {activeTab === 'executive' && <div className="space-y-7"><StepCards /><LaneFlow /></div>}
            {activeTab === 'manual' && <Manual />}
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
