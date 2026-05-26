const fs = require('fs');
const path = require('path');
const { loadFlowSpec, prepareFlowSpecForKnowledgeBase } = require('../../registry/agents/intakeAgent');
const { buildFlowModel } = require('../../registry/agents/flowArchitectAgent');
const { validateFlowSpec } = require('../../registry/agents/validationAgent');
const { buildSite } = require('../../registry/agents/siteBuilderAgent');
const { createPublishPlan } = require('../../registry/agents/publisherAgent');
const { generateInsights } = require('../../registry/agents/insightAgent');
const { saveFlowToKnowledgeBase } = require('../../registry/agents/knowledgeBaseAgent');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DEFAULT_FLOW_SPEC_PATH = path.join(ROOT_DIR, 'projects', 'flow-site-factory', 'demos', 'logistics-demo', 'flowspec.json');
const DEFAULT_SITE_PATH = path.join(ROOT_DIR, 'projects', 'flow-site-factory', 'demos', 'logistics-demo', 'index.html');
const EXECUTIONS_DIR = path.join(ROOT_DIR, 'runtime-data', 'flow-site-factory', 'executions');
const VALIDATION_REPORTS_DIR = path.join(ROOT_DIR, 'runtime-data', 'flow-site-factory', 'validation-reports');
const PUBLISHED_SITES_DIR = path.join(ROOT_DIR, 'runtime-data', 'flow-site-factory', 'published-sites');
const MEMORY_DIR = path.join(ROOT_DIR, 'memory', 'flow-site-factory');
const IMPROVEMENT_HISTORY_PATH = path.join(MEMORY_DIR, 'improvement-history.json');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function readJsonIfExists(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveImprovementHistory(entry) {
  ensureDir(MEMORY_DIR);
  const history = readJsonIfExists(IMPROVEMENT_HISTORY_PATH, []);
  history.push(entry);
  writeJson(IMPROVEMENT_HISTORY_PATH, history);
  return IMPROVEMENT_HISTORY_PATH;
}

function runFlowSiteFactory(options = {}) {
  const startedAt = new Date().toISOString();
  const flowSpecPath = options.flowSpecPath || DEFAULT_FLOW_SPEC_PATH;
  const sitePath = options.sitePath || DEFAULT_SITE_PATH;

  const intake = loadFlowSpec(flowSpecPath);
  const validationReport = {
    generatedAt: new Date().toISOString(),
    flowSpecPath,
    ...validateFlowSpec(intake.flowSpec)
  };

  const validationReportPath = path.join(VALIDATION_REPORTS_DIR, `validation-${Date.now()}.json`);
  writeJson(validationReportPath, validationReport);

  if (!validationReport.ok) {
    const executionLog = {
      startedAt,
      finishedAt: new Date().toISOString(),
      status: 'failed',
      reason: 'FlowSpec validation failed.',
      validationReportPath,
      errors: validationReport.errors
    };
    const executionLogPath = path.join(EXECUTIONS_DIR, `execution-${Date.now()}.json`);
    writeJson(executionLogPath, executionLog);
    const error = new Error(`FlowSpec validation failed: ${validationReport.errors.join('; ')}`);
    error.executionLogPath = executionLogPath;
    throw error;
  }

  const flowModel = buildFlowModel(intake.flowSpec);
  const knowledgeBaseResult = saveFlowToKnowledgeBase(prepareFlowSpecForKnowledgeBase(intake.flowSpec));
  const insightsReport = generateInsights(flowModel, validationReport);
  const siteResult = buildSite({ flowModel, insightsReport, outputPath: sitePath });
  const publishPlan = createPublishPlan({ sitePath, outputDir: PUBLISHED_SITES_DIR, dryRun: true });

  const memoryPath = saveImprovementHistory({
    generatedAt: insightsReport.generatedAt,
    title: flowModel.summary.title,
    insights: insightsReport.insights,
    recommendedNextActions: insightsReport.recommendedNextActions
  });

  const executionLog = {
    startedAt,
    finishedAt: new Date().toISOString(),
    status: 'success',
    mode: options.mode || 'demo',
    flowSpecPath,
    sitePath,
    validationReportPath,
    memoryPath,
    knowledgeBaseFlowPath: knowledgeBaseResult.flowPath,
    knowledgeBaseIndexPath: knowledgeBaseResult.indexPath,
    publishPlanPath: publishPlan.recordPath,
    site: siteResult
  };
  const executionLogPath = path.join(EXECUTIONS_DIR, `execution-${Date.now()}.json`);
  writeJson(executionLogPath, executionLog);

  return {
    executionLogPath,
    validationReportPath,
    memoryPath,
    knowledgeBaseFlowPath: knowledgeBaseResult.flowPath,
    knowledgeBaseIndexPath: knowledgeBaseResult.indexPath,
    publishPlanPath: publishPlan.recordPath,
    sitePath,
    validationReport,
    insightsReport
  };
}

module.exports = {
  runFlowSiteFactory,
  paths: {
    ROOT_DIR,
    DEFAULT_FLOW_SPEC_PATH,
    DEFAULT_SITE_PATH,
    EXECUTIONS_DIR,
    VALIDATION_REPORTS_DIR,
    PUBLISHED_SITES_DIR,
    IMPROVEMENT_HISTORY_PATH
  }
};

if (require.main === module) {
  const result = runFlowSiteFactory({ mode: 'demo' });
  console.log(`FlowSite demo generated: ${path.relative(ROOT_DIR, result.sitePath)}`);
  console.log(`Validation report: ${path.relative(ROOT_DIR, result.validationReportPath)}`);
  console.log(`Execution log: ${path.relative(ROOT_DIR, result.executionLogPath)}`);
}
