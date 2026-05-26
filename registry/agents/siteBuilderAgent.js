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
  <script src="https://cdn.tailwindcss.com"></script>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    body { background: #f6f7f9; }
    .flow-scroll { scrollbar-width: thin; }
  </style>
</head>
<body class="min-h-screen text-slate-900">
  <div id="root"></div>
  <script type="application/json" id="flow-site-data">${payload}</script>
  <script type="text/babel">
    const { flow, insightsReport } = JSON.parse(document.getElementById('flow-site-data').textContent);
    const tabs = ['Fluxo Executivo', 'Manual Operacional', 'Fluxo Tecnico', 'Insights'];

    function Badge({ children }) {
      return <span className="inline-flex items-center rounded-md bg-white px-2 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">{children}</span>;
    }

    function Header() {
      return (
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">FlowSite Factory Agents V1</p>
                <h1 className="mt-2 text-3xl font-semibold text-slate-950 md:text-4xl">{flow.summary.title}</h1>
                <p className="mt-2 max-w-3xl text-base text-slate-600">{flow.summary.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {flow.summary.audience.map((item) => <Badge key={item}>{item}</Badge>)}
              </div>
            </div>
          </div>
        </header>
      );
    }

    function StepCards() {
      return (
        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {flow.nodes.map((node, index) => (
            <article key={node.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Etapa {index + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-950">{node.label}</h3>
                </div>
                <Badge>{node.type}</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{node.description}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <Badge>Sistema: {node.system}</Badge>
                <Badge>Ator: {node.actor}</Badge>
              </div>
            </article>
          ))}
        </section>
      );
    }

    function LaneFlow() {
      return (
        <section className="flow-scroll overflow-x-auto rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="min-w-[980px] space-y-3">
            {flow.lanes.map((lane) => (
              <div key={lane.id} className="grid grid-cols-[160px_1fr] gap-3">
                <div className="rounded-md bg-slate-100 px-3 py-3 text-sm font-semibold text-slate-700">{lane.name}</div>
                <div className="flex min-h-16 items-center gap-3 rounded-md border border-slate-100 bg-slate-50 px-3 py-3">
                  {lane.nodes.length === 0 ? (
                    <span className="text-sm text-slate-400">Sem etapas nesta raia</span>
                  ) : lane.nodes.map((node) => (
                    <div key={node.id} className="min-w-36 rounded-md border border-emerald-200 bg-white px-3 py-2 shadow-sm">
                      <p className="text-sm font-semibold text-slate-900">{node.label}</p>
                      <p className="mt-1 text-xs text-slate-500">{node.system}</p>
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
        <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold">Nos tecnicos e conexoes</h2>
            <div className="mt-4 space-y-3">
              {flow.connections.map((connection) => (
                <div key={connection.id} className="grid gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
                  <div className="rounded-md bg-white p-3">
                    <p className="text-sm font-semibold">{connection.fromNode.label}</p>
                    <p className="text-xs text-slate-500">{connection.from}</p>
                  </div>
                  <div className="text-center text-sm font-medium text-emerald-700">→ {connection.label}</div>
                  <div className="rounded-md bg-white p-3">
                    <p className="text-sm font-semibold">{connection.toNode.label}</p>
                    <p className="text-xs text-slate-500">{connection.to}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold">Sistemas</h2>
            <div className="mt-4 space-y-3">
              {flow.systems.map((system) => (
                <div key={system.id} className="rounded-md border border-slate-200 p-3">
                  <p className="font-semibold">{system.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{system.purpose}</p>
                  <p className="mt-2 text-xs text-slate-500">Owner: {system.owner}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    function Manual() {
      return (
        <section className="grid gap-4 lg:grid-cols-3">
          <Panel title="Regras operacionais" items={flow.rules} render={(item) => <><p className="font-semibold">{item.title}</p><p className="mt-1 text-sm text-slate-600">{item.description}</p></>} />
          <Panel title="SLAs" items={flow.slas} render={(item) => <><p className="font-semibold">{item.name}</p><p className="mt-1 text-sm text-slate-600">{item.target}</p><p className="mt-2 text-xs text-slate-500">Owner: {item.owner}</p></>} />
          <Panel title="Riscos" items={flow.risks} render={(item) => <><p className="font-semibold">{item.title}</p><p className="mt-1 text-sm text-slate-600">{item.impact}</p><p className="mt-2 text-xs text-emerald-700">{item.mitigation}</p></>} />
        </section>
      );
    }

    function Panel({ title, items, render }) {
      return (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold">{title}</h2>
          <div className="mt-4 space-y-3">
            {items.map((item) => <div key={item.id || item.title || item.name} className="rounded-md border border-slate-200 p-3">{render(item)}</div>)}
          </div>
        </div>
      );
    }

    function Insights() {
      return (
        <section className="grid gap-4 lg:grid-cols-[1fr_420px]">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold">Insights pos-entrega</h2>
            <div className="mt-4 space-y-3">
              {insightsReport.insights.map((insight) => (
                <div key={insight.title} className="rounded-md border border-slate-200 p-3">
                  <p className="font-semibold">{insight.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{insight.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold">Perguntas de melhoria</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700">
              {flow.improvementQuestions.map((question) => <li key={question}>{question}</li>)}
            </ol>
            <h3 className="mt-6 text-sm font-semibold uppercase text-slate-500">Proximas acoes recomendadas</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {insightsReport.recommendedNextActions.map((action) => <li key={action} className="rounded-md bg-slate-50 p-2">{action}</li>)}
            </ul>
          </div>
        </section>
      );
    }

    function App() {
      const [activeTab, setActiveTab] = React.useState(tabs[0]);
      return (
        <>
          <Header />
          <main className="mx-auto max-w-7xl px-5 py-6">
            <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold uppercase text-slate-500">Objetivo</p>
              <p className="mt-2 text-slate-700">{flow.summary.objective}</p>
            </section>
            <nav className="mb-6 flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={(activeTab === tab ? 'bg-slate-950 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200') + ' rounded-md px-4 py-2 text-sm font-semibold shadow-sm'}>
                  {tab}
                </button>
              ))}
            </nav>
            {activeTab === 'Fluxo Executivo' && <div className="space-y-6"><StepCards /><LaneFlow /></div>}
            {activeTab === 'Manual Operacional' && <Manual />}
            {activeTab === 'Fluxo Tecnico' && <TechnicalFlow />}
            {activeTab === 'Insights' && <Insights />}
          </main>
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
