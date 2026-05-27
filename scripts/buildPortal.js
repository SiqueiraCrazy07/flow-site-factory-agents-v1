const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const publicConsoleDir = path.join(publicDir, 'console');
const publicDemoDir = path.join(publicDir, 'demo');
const publicKnowledgeBaseDir = path.join(publicDir, 'knowledge-base');
const publicAssetsDir = path.join(publicDir, 'assets');

const sourceConsolePath = path.join(rootDir, 'projects', 'flow-site-factory', 'console', 'index.html');
const sourceDemoPath = path.join(rootDir, 'projects', 'flow-site-factory', 'demos', 'logistics-demo', 'index.html');
const knowledgeBaseIndexPath = path.join(rootDir, 'memory', 'flow-site-factory', 'knowledge-base', 'index.json');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyFile(sourcePath, targetPath) {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Required source file does not exist: ${path.relative(rootDir, sourcePath)}`);
  }
  ensureDir(path.dirname(targetPath));
  fs.copyFileSync(sourcePath, targetPath);
}

function readJsonIfExists(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function writeFile(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, 'utf8');
}

function buildPortalIndexHtml() {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>FlowSite Factory Agents</title>
  <script>
    window.tailwind = window.tailwind || {};
    window.tailwind.config = { darkMode: 'class' };
  </script>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
  <header class="relative overflow-hidden bg-slate-950 text-white">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(16,185,129,0.34),transparent_26%),radial-gradient(circle_at_88%_10%,rgba(14,165,233,0.24),transparent_24%),linear-gradient(125deg,#020617_0%,#0f172a_48%,#064e3b_100%)]"></div>
    <div class="relative mx-auto max-w-7xl px-5 py-10">
      <div class="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">Web Portal Publicavel</p>
          <h1 class="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">FlowSite Factory Agents</h1>
          <p class="mt-4 max-w-3xl text-lg leading-8 text-slate-200">Ferramenta estatica para criar fluxogramas operacionais, manual tecnico e fluxo executivo no padrao UX Envios.</p>
        </div>
        <button id="theme-toggle" type="button" class="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-sm backdrop-blur">Modo escuro</button>
      </div>
    </div>
  </header>
  <main class="mx-auto max-w-7xl px-5 py-8">
    <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <a href="console/index.html" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <p class="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">Criacao</p>
        <h2 class="mt-2 text-xl font-semibold">Criar Fluxograma</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Abra a Factory Console para preencher campos guiados e gerar um FlowSpec JSON.</p>
      </a>
      <a href="demo/index.html" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <p class="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">Apresentacao</p>
        <h2 class="mt-2 text-xl font-semibold">Ver Demo Gerada</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Veja o site gerado com o Standard UX Envios Layout Template.</p>
      </a>
      <a href="knowledge-base/index.html" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <p class="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">Memoria</p>
        <h2 class="mt-2 text-xl font-semibold">Base de Conhecimento</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Consulte fluxos validados salvos localmente para reutilizacao futura.</p>
      </a>
      <a href="#documentacao-rapida" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <p class="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">Guia</p>
        <h2 class="mt-2 text-xl font-semibold">Documentação Rápida</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Entenda o que cada pagina gerada entrega para operacao e tecnologia.</p>
      </a>
    </section>

    <section class="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p class="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-300">Padrao UX Envios</p>
      <h2 class="mt-2 text-2xl font-semibold">As 3 páginas geradas pelo site padrão</h2>
      <div class="mt-5 grid gap-4 md:grid-cols-3">
        <div class="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><h3 class="font-semibold">Fluxo Executivo</h3><p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Visao para reuniao com objetivo, publico, raias, etapas numeradas, sistemas, atores e SLAs.</p></div>
        <div class="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><h3 class="font-semibold">Manual Operacional</h3><p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Regras, SLAs, riscos, boas praticas, responsabilidades e sistemas envolvidos.</p></div>
        <div class="rounded-xl bg-slate-50 p-4 dark:bg-slate-950"><h3 class="font-semibold">Fluxo Técnico</h3><p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Canvas visual com nos, conexoes, labels e painel de detalhes para leitura tecnica.</p></div>
      </div>
      <p class="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-100">Insights e uma aba complementar pos-entrega com sugestoes, perguntas de melhoria, proximos passos, gargalos e alertas.</p>
    </section>

    <section id="documentacao-rapida" class="mt-8 grid gap-4 lg:grid-cols-3">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 class="text-lg font-semibold">Factory Console</h2><p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Use para criar o FlowSpec no navegador, copiar ou baixar o JSON.</p></div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 class="text-lg font-semibold">Generated Flow Site</h2><p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Pagina executiva gerada a partir de um FlowSpec validado.</p></div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 class="text-lg font-semibold">Web Portal</h2><p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Camada estatica publicavel que reune Console, Demo e Knowledge Base.</p></div>
    </section>
  </main>
  <footer class="border-t border-slate-200 bg-white px-5 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">Gerado pelo FlowSite Factory Agents V1.</footer>
  <script>
    const button = document.getElementById('theme-toggle');
    button.addEventListener('click', function () {
      document.documentElement.classList.toggle('dark');
      button.textContent = document.documentElement.classList.contains('dark') ? 'Modo claro' : 'Modo escuro';
    });
  </script>
</body>
</html>`;
}

function buildKnowledgeBaseHtml() {
  const index = readJsonIfExists(knowledgeBaseIndexPath, { flows: [] });
  const flows = Array.isArray(index.flows) ? index.flows.slice().sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt))) : [];
  const cards = flows.length > 0
    ? flows.map((flow) => `<article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p class="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-300">${escapeHtml(flow.savedAt || 'Sem data')}</p>
        <h2 class="mt-2 text-xl font-semibold">${escapeHtml(flow.title || 'Untitled FlowSpec')}</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">${escapeHtml(flow.subtitle || 'Sem subtitulo registrado.')}</p>
        <p class="mt-3 text-xs text-slate-500 dark:text-slate-400">${escapeHtml(flow.path || '')}</p>
        <div class="mt-4 flex flex-wrap gap-2">${(flow.tags || []).map((tag) => `<span class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-400/20">${escapeHtml(tag)}</span>`).join('')}</div>
      </article>`).join('\n')
    : '<div class="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">Nenhum fluxo salvo na base de conhecimento ainda. Rode npm run build:demo para validar e registrar a demo.</div>';

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Base de Conhecimento - FlowSite Factory Agents</title>
  <script>
    window.tailwind = window.tailwind || {};
    window.tailwind.config = { darkMode: 'class' };
  </script>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
  <header class="bg-slate-950 text-white">
    <div class="mx-auto max-w-7xl px-5 py-8">
      <a href="../index.html" class="text-sm font-semibold text-emerald-300">Voltar ao portal</a>
      <h1 class="mt-3 text-4xl font-semibold">Base de Conhecimento</h1>
      <p class="mt-3 max-w-3xl text-base leading-7 text-slate-200">Fluxos validados e salvos localmente para reutilizacao futura.</p>
    </div>
  </header>
  <main class="mx-auto max-w-7xl px-5 py-8">
    <div class="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p class="text-sm text-slate-600 dark:text-slate-300">Total de fluxos indexados: <strong>${flows.length}</strong></p>
    </div>
    <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">${cards}</section>
  </main>
</body>
</html>`;
}

function buildPortal() {
  ensureDir(publicDir);
  ensureDir(publicConsoleDir);
  ensureDir(publicDemoDir);
  ensureDir(publicKnowledgeBaseDir);
  ensureDir(publicAssetsDir);

  copyFile(sourceConsolePath, path.join(publicConsoleDir, 'index.html'));
  copyFile(sourceDemoPath, path.join(publicDemoDir, 'index.html'));
  writeFile(path.join(publicDir, 'index.html'), buildPortalIndexHtml());
  writeFile(path.join(publicKnowledgeBaseDir, 'index.html'), buildKnowledgeBaseHtml());
  writeFile(path.join(publicDir, '.nojekyll'), '');
  writeFile(path.join(publicAssetsDir, 'README.md'), '# Public Assets\\n\\nPasta reservada para assets estaticos do portal publicavel.\\n');

  return {
    publicDir,
    files: [
      path.join(publicDir, 'index.html'),
      path.join(publicDir, '.nojekyll'),
      path.join(publicConsoleDir, 'index.html'),
      path.join(publicDemoDir, 'index.html'),
      path.join(publicKnowledgeBaseDir, 'index.html'),
      path.join(publicAssetsDir, 'README.md')
    ]
  };
}

const result = buildPortal();
console.log('Portal built.');
for (const filePath of result.files) {
  console.log(`- ${path.relative(rootDir, filePath)}`);
}
