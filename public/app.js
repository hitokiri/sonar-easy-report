'use strict';

/* ============================== Estado ============================== */
const state = {
  token: sessionStorage.getItem('sonarToken') || localStorage.getItem('sonarToken') || '',
  url: localStorage.getItem('sonarUrl') || '', // URL elegida en la interfaz ('' = la de .env)
  lang: localStorage.getItem('sonarLang') === 'es' ? 'es' : 'en',
  config: { sonarUrl: '', hasEnvToken: false },
  projects: [],
  selected: new Set(),
  sort: { key: 'name', dir: 1 },
  reportKeys: [],
  reportCache: new Map(),
};

// URL efectiva del servidor SonarQube.
const sonarUrl = () => state.url || state.config.sonarUrl;
// El token de .env solo aplica si se usa la URL de .env.
const canUseEnvToken = () => state.config.hasEnvToken && sonarUrl() === state.config.sonarUrl;

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

/* ============================== Idioma (i18n) ============================== */
const I18N = {
  en: {
    notInApp: 'This interface must be opened inside the Sonar Report app.',
    apiError: 'Error querying SonarQube',
    validating: 'Validating token...',
    invalidToken: 'Invalid token',
    invalidTokenPerm: 'Invalid token or insufficient permissions.',
    loading: 'Loading...',
    loadingProjects: 'Loading projects...',
    loadingReport: 'Loading report...',
    loadingReportI: 'Loading report {i} of {n}...',
    loadingAnalysis: 'Loading analysis...',
    loadFail: 'Could not load: {e}',
    never: 'Never',
    noResults: 'No results',
    projectsCount: '{a} projects accessible with this token · {b} shown',
    pdfSummary: 'Summary PDF',
    pdfSelected: 'PDF of selected ({n})',
    pdfReport: 'Generate PDF',
    searchPh: 'Search projects...',
    qgAll: 'All Quality Gates',
    qgNoneOpt: 'No analysis',
    selAllTitle: 'Select all',
    backBtn: '← Projects',
    activityLabel: 'Analyses in activity',
    allOpt: 'All',
    logoutBtn: 'Change connection',
    loginTitle: 'Connect to SonarQube',
    loginIntro: 'Enter your SonarQube server URL and your user token. You will only see the projects that token can access. The token is used only from this machine and the application performs read-only queries.',
    urlLabel: 'SonarQube URL',
    tokenLabel: 'Token',
    remember: 'Remember on this machine',
    connectBtn: 'Connect',
    printSummaryH1: 'SonarQube Report — Projects summary',
    projectsH1: 'Projects',
    thName: 'Project',
    thLines: 'Lines',
    thDate: 'Last analysis',
    logTitle: 'Application logs',
    logClear: 'Clear',
    logClearTitle: 'Clear the console (the app.log file is kept)',
    logClose: 'Close',
    logToggleTitle: 'Show or hide the application logs',
    logEmpty: 'No entries yet.',
    logCount: '{n} entries',
    logFile: 'file: {f}',
    screenSrc: 'screen',
    promRejected: 'Rejected promise: {r}',
    langBtnTitle: 'Cambiar idioma / Switch language',
    qgOk: '✓ Passed', qgErr: '✕ Failed', qgWarn: '! Warning', qgNoData: 'No data',
    qgPassed: 'Passed', qgFailed: 'Failed', qgWarning: 'Warning', qgNotCalculated: 'Not calculated',
    ratingTitle: 'Rating {l}',
    secTitle: 'Security', relTitle: 'Reliability', mntTitle: 'Maintainability',
    openIssues: 'open issues',
    linesToCover: 'Of <b>{n}</b> lines to cover',
    linesOf: 'Of <b>{n}</b> lines',
    linesTotalSub: '{n} total lines',
    linesOfCode: 'Lines of code',
    totalIssues: 'Total issues',
    hotspotsTitle: 'Security Hotspots',
    coverageLabel: 'Coverage', duplicationsLabel: 'Duplications', issuesWord: 'Issues',
    ncAccepted: 'Accepted issues',
    ncAcceptedSub: 'Valid issues that were not fixed',
    ncLinesToCover: 'Of <b>{n}</b> new lines to cover',
    ncLinesNew: 'Of <b>{n}</b> new lines',
    histVariation: 'Issue variation',
    histVariationSub: 'Change in total issues since the start of the new code period',
    histNote: 'SonarQube does not keep the new code details of previous analyses; the values evaluated by the Quality Gate in this analysis are shown.',
    tabNew: 'New Code', tabOverall: 'Overall Code',
    reportKicker: 'SonarQube Report', histSuffix: ' — historical analysis',
    versionWord: 'version', lastAnalysis: 'last analysis', analysisWord: 'analysis', ofWord: 'of',
    histBanner: 'You are viewing analysis <b>#{n}</b> from {date} — the values correspond to that point in time.',
    histBannerFirst: ' (the first recorded)',
    qgLabel: 'Quality Gate', qgWord: 'Quality Gate:',
    noAnalyses: 'No analyses recorded.',
    firstAnalysis: '(first analysis)',
    viewing: 'Viewing', viewReport: 'View report',
    upgradeNote: 'ⓘ First analysis since the upgrade to SonarQube {v}',
    newAnalysis: 'New analysis:',
    evtProfile: 'Quality profile', evtDetection: 'Issue detection', evtDefChange: 'Definition change', evtOther: 'Event',
    meets: '✓ Met', fails: '✕ Not met',
    condTitle: 'Quality Gate conditions',
    thMetric: 'Metric', thValue: 'Value', thRequired: 'Required', thStatus: 'Status',
    required: 'Required {r}',
    mRelNew: 'New code reliability rating', mSecNew: 'New code security rating', mMntNew: 'New code maintainability rating',
    mSwRelNew: 'New code reliability', mSwSecNew: 'New code security', mSwMntNew: 'New code maintainability',
    mCovNew: 'New code coverage', mDupNew: 'New code duplicated lines', mHotReviewedNew: 'New code reviewed hotspots',
    mNewIssues: 'New issues', mCov: 'Coverage', mDupLines: 'Duplicated lines',
    mRelRating: 'Reliability rating', mSecRating: 'Security rating', mMntRating: 'Maintainability rating',
    periodPrevVersion: 'Since previous version', periodSince: 'Since {p}', periodDays: 'Last {n} days', periodBranch: 'Compared with branch {p}',
    startedAgo: 'Started {d}', startedOn: 'Started on {d}',
    today: 'today', dayAgo: '1 day ago', daysAgo: '{n} days ago',
    curSuffix: ' (current)', firstSuffix: ' (first)',
    analysisNavLabel: 'Analyses',
    firstTitle: 'First analysis', prevTitle: 'Previous analysis', nextTitle: 'Next analysis', latestTitle: 'Latest analysis',
    firstBtn: '⏮ First', prevBtn: '◀ Previous', nextBtn: 'Next ▶', latestBtn: 'Latest ⏭',
    noHistory: 'No history available for this metric.',
    ariaHistory: 'History of {l}',
    graphType: 'Chart type', activityTitle: 'Activity',
    showing: 'Showing {s} of {t} analyses', showingSuf: ' (from the selected one backwards)',
    hsClickHint: 'Click to see the detail', hsDetailSection: 'Security Hotspots detail',
    hsCount: '{n} hotspots', hsEmpty: 'No security hotspots',
    thRule: 'Rule', thFile: 'File', thProb: 'Probability', thStatus: 'Status', thMessage: 'Description',
    hsStatusToReview: 'To review', hsStatusReviewed: 'Reviewed', hsStatusFixed: 'Fixed', hsStatusAcknowledged: 'Acknowledged',
    clickDetail: 'Click to see the detail',
    issuesCount: '{n} open issues', issuesLoading: 'Loading issues…', issuesEmpty: 'No open issues',
    thSev: 'Severity', stOpen: 'Open', stConfirmed: 'Confirmed', stReopened: 'Reopened',
    printSettings: 'Print settings', printOptNew: 'New code section', printOptOverall: 'Overall code section',
    printOptHotspots: 'Hotspots detail', printOptActivity: 'Activity chart',
    kProjects: 'Projects', kQgPassed: 'Quality Gate Passed', kQgFailed: 'Quality Gate Failed', kQgNone: 'No analysis',
    kSec: 'Security issues', kRel: 'Reliability issues', kMnt: 'Maintainability issues', kAvgCov: 'Average coverage', kLines: 'Lines of code',
    generated: 'Generated on {d} · {u}',
  },
  es: {
    notInApp: 'Esta interfaz debe abrirse dentro de la aplicación Sonar Report.',
    apiError: 'Error al consultar SonarQube',
    validating: 'Validando token...',
    invalidToken: 'Token inválido',
    invalidTokenPerm: 'Token inválido o sin permisos.',
    loading: 'Cargando...',
    loadingProjects: 'Cargando proyectos...',
    loadingReport: 'Cargando reporte...',
    loadingReportI: 'Cargando reporte {i} de {n}...',
    loadingAnalysis: 'Cargando análisis...',
    loadFail: 'No se pudieron cargar: {e}',
    never: 'Nunca',
    noResults: 'Sin resultados',
    projectsCount: '{a} proyectos accesibles con este token · {b} mostrados',
    pdfSummary: 'PDF del resumen',
    pdfSelected: 'PDF de seleccionados ({n})',
    pdfReport: 'Generar PDF',
    searchPh: 'Buscar proyecto...',
    qgAll: 'Todos los Quality Gates',
    qgNoneOpt: 'Sin análisis',
    selAllTitle: 'Seleccionar todos',
    backBtn: '← Proyectos',
    activityLabel: 'Análisis en actividad',
    allOpt: 'Todos',
    logoutBtn: 'Cambiar conexión',
    loginTitle: 'Conectar con SonarQube',
    loginIntro: 'Ingresa la URL de tu servidor SonarQube y tu token de usuario. Solo verás los proyectos a los que ese token tenga acceso. El token se usa únicamente desde esta máquina y la aplicación solo realiza consultas de lectura.',
    urlLabel: 'URL de SonarQube',
    tokenLabel: 'Token',
    remember: 'Recordar en este equipo',
    connectBtn: 'Conectar',
    printSummaryH1: 'Reporte SonarQube — Resumen de proyectos',
    projectsH1: 'Proyectos',
    thName: 'Proyecto',
    thLines: 'Líneas',
    thDate: 'Último análisis',
    logTitle: 'Logs de la aplicación',
    logClear: 'Vaciar',
    logClearTitle: 'Vaciar la consola (el archivo app.log se conserva)',
    logClose: 'Cerrar',
    logToggleTitle: 'Mostrar u ocultar los logs de la aplicación',
    logEmpty: 'Aún no hay registros.',
    logCount: '{n} registros',
    logFile: 'archivo: {f}',
    screenSrc: 'pantalla',
    promRejected: 'Promesa rechazada: {r}',
    qgOk: '✓ Passed', qgErr: '✕ Failed', qgWarn: '! Warning', qgNoData: 'Sin datos',
    qgPassed: 'Passed', qgFailed: 'Failed', qgWarning: 'Warning', qgNotCalculated: 'Sin calcular',
    ratingTitle: 'Calificación {l}',
    secTitle: 'Seguridad', relTitle: 'Confiabilidad', mntTitle: 'Mantenibilidad',
    openIssues: 'issues abiertos',
    linesToCover: 'Sobre <b>{n}</b> líneas por cubrir',
    linesOf: 'Sobre <b>{n}</b> líneas',
    linesTotalSub: '{n} líneas totales',
    linesOfCode: 'Líneas de código',
    totalIssues: 'Issues totales',
    hotspotsTitle: 'Puntos de seguridad',
    coverageLabel: 'Cobertura', duplicationsLabel: 'Duplicaciones', issuesWord: 'Issues',
    ncAccepted: 'Issues aceptados',
    ncAcceptedSub: 'Issues válidos que no fueron corregidos',
    ncLinesToCover: 'Sobre <b>{n}</b> líneas nuevas por cubrir',
    ncLinesNew: 'Sobre <b>{n}</b> líneas nuevas',
    histVariation: 'Variación de issues',
    histVariationSub: 'Cambio en el total de issues desde el inicio del período de código nuevo',
    histNote: 'SonarQube no conserva el detalle de código nuevo de análisis anteriores; se muestran los valores que evaluó el Quality Gate en este análisis.',
    tabNew: 'Código nuevo', tabOverall: 'Código general',
    reportKicker: 'Reporte SonarQube', histSuffix: ' — análisis histórico',
    versionWord: 'versión', lastAnalysis: 'último análisis', analysisWord: 'análisis', ofWord: 'de',
    histBanner: 'Estás viendo el análisis <b>#{n}</b> del {date} — los valores corresponden a ese momento.',
    histBannerFirst: ' (el primero registrado)',
    qgLabel: 'Quality Gate', qgWord: 'Quality Gate:',
    noAnalyses: 'No hay análisis registrados.',
    firstAnalysis: '(primer análisis)',
    viewing: 'Viendo', viewReport: 'Ver reporte',
    upgradeNote: 'ⓘ Primer análisis desde la actualización a SonarQube {v}',
    newAnalysis: 'Nuevo análisis:',
    evtProfile: 'Perfil de calidad', evtDetection: 'Detección de issues', evtDefChange: 'Cambio de definición', evtOther: 'Evento',
    meets: '✓ Cumple', fails: '✕ No cumple',
    condTitle: 'Condiciones del Quality Gate',
    thMetric: 'Métrica', thValue: 'Valor', thRequired: 'Requerido', thStatus: 'Estado',
    required: 'Requerido {r}',
    mRelNew: 'Calificación de confiabilidad en código nuevo', mSecNew: 'Calificación de seguridad en código nuevo', mMntNew: 'Calificación de mantenibilidad en código nuevo',
    mSwRelNew: 'Confiabilidad en código nuevo', mSwSecNew: 'Seguridad en código nuevo', mSwMntNew: 'Mantenibilidad en código nuevo',
    mCovNew: 'Cobertura en código nuevo', mDupNew: 'Líneas duplicadas en código nuevo', mHotReviewedNew: 'Hotspots revisados en código nuevo',
    mNewIssues: 'Issues nuevos', mCov: 'Cobertura', mDupLines: 'Líneas duplicadas',
    mRelRating: 'Calificación de confiabilidad', mSecRating: 'Calificación de seguridad', mMntRating: 'Calificación de mantenibilidad',
    periodPrevVersion: 'Desde la versión anterior', periodSince: 'Desde {p}', periodDays: 'Últimos {n} días', periodBranch: 'Comparado con la rama {p}',
    startedAgo: 'Iniciado {d}', startedOn: 'Iniciado el {d}',
    today: 'hoy', dayAgo: 'hace 1 día', daysAgo: 'hace {n} días',
    curSuffix: ' (actual)', firstSuffix: ' (primero)',
    analysisNavLabel: 'Análisis',
    firstTitle: 'Primer análisis', prevTitle: 'Análisis anterior', nextTitle: 'Análisis siguiente', latestTitle: 'Último análisis',
    firstBtn: '⏮ Primero', prevBtn: '◀ Anterior', nextBtn: 'Siguiente ▶', latestBtn: 'Actual ⏭',
    noHistory: 'Sin historial disponible para esta métrica.',
    ariaHistory: 'Historial de {l}',
    graphType: 'Tipo de gráfico', activityTitle: 'Actividad',
    showing: 'Mostrando {s} de {t} análisis', showingSuf: ' (desde el seleccionado hacia atrás)',
    hsClickHint: 'Click para ver el detalle', hsDetailSection: 'Detalle de puntos de seguridad',
    hsCount: '{n} puntos de seguridad', hsEmpty: 'Sin puntos de seguridad',
    thRule: 'Regla', thFile: 'Archivo', thProb: 'Probabilidad', thStatus: 'Estado', thMessage: 'Descripción',
    hsStatusToReview: 'Por revisar', hsStatusReviewed: 'Revisado', hsStatusFixed: 'Corregido', hsStatusAcknowledged: 'Aceptado',
    clickDetail: 'Click para ver el detalle',
    issuesCount: '{n} issues abiertos', issuesLoading: 'Cargando issues…', issuesEmpty: 'Sin issues abiertos',
    thSev: 'Severidad', stOpen: 'Abierto', stConfirmed: 'Confirmado', stReopened: 'Reabierto',
    printSettings: 'Configuración de impresión', printOptNew: 'Sección de código nuevo', printOptOverall: 'Sección de código general',
    printOptHotspots: 'Detalle de hotspots', printOptActivity: 'Gráfico de actividad',
    kProjects: 'Proyectos', kQgPassed: 'Quality Gate Passed', kQgFailed: 'Quality Gate Failed', kQgNone: 'Sin análisis',
    kSec: 'Issues de seguridad', kRel: 'Issues de confiabilidad', kMnt: 'Issues de mantenibilidad', kAvgCov: 'Cobertura promedio', kLines: 'Líneas de código',
    generated: 'Generado el {d} · {u}',
  },
};

function t(key, vars = {}) {
  const s = I18N[state.lang][key] ?? I18N.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

function applyI18n() {
  document.documentElement.lang = state.lang;
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $$('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  $('#langBtn').textContent = state.lang === 'en' ? 'ES' : 'EN';
}

/* ============================== API ============================== */
// Todas las peticiones a SonarQube pasan por el backend de la app (comando sonar_request):
// lista blanca de solo lectura, manejo del token y errores — igual que hacía el servidor
// local anterior (server.js, ya eliminado).
const tauriApi = window.__TAURI__ ? window.__TAURI__.core : null;

function invokeTauri(cmd, args) {
  if (!tauriApi) return Promise.reject(new Error(t('notInApp')));
  return tauriApi.invoke(cmd, args);
}

async function api(path, params = {}) {
  const strParams = {};
  for (const [k, v] of Object.entries(params)) strParams[k] = String(v);
  try {
    return await invokeTauri('sonar_request', {
      path,
      params: strParams,
      token: state.token || null,
      baseUrl: state.url || null,
    });
  } catch (e) {
    const err = new Error(e?.message || t('apiError'));
    err.status = e?.status || 0;
    throw err;
  }
}

async function fetchAllProjects() {
  const all = [];
  for (let p = 1; ; p++) {
    const r = await api('/api/components/search_projects', { ps: 500, p, f: 'analysisDate,leakPeriodDate' });
    all.push(...r.components);
    if (all.length >= r.paging.total || !r.components.length) break;
  }
  return all;
}

const LIST_METRICS = [
  'alert_status', 'ncloc', 'coverage', 'duplicated_lines_density', 'security_hotspots', 'security_review_rating',
  'software_quality_security_rating', 'software_quality_reliability_rating', 'software_quality_maintainability_rating',
  'software_quality_security_issues', 'software_quality_reliability_issues', 'software_quality_maintainability_issues',
  'security_rating', 'reliability_rating', 'sqale_rating', 'vulnerabilities', 'bugs', 'code_smells',
];

async function fetchListMeasures(keys) {
  const byKey = {};
  for (let i = 0; i < keys.length; i += 50) {
    const chunk = keys.slice(i, i + 50);
    const r = await api('/api/measures/search', { projectKeys: chunk.join(','), metricKeys: LIST_METRICS.join(',') });
    for (const m of r.measures) (byKey[m.component] ||= {})[m.metric] = m.value;
  }
  return byKey;
}

const REPORT_METRICS = [
  'alert_status', 'lines', 'ncloc', 'violations', 'accepted_issues', 'coverage', 'lines_to_cover',
  'duplicated_lines_density', 'security_hotspots', 'security_review_rating',
  'security_issues', 'reliability_issues', 'maintainability_issues',
  'software_quality_security_issues', 'software_quality_reliability_issues', 'software_quality_maintainability_issues',
  'software_quality_security_rating', 'software_quality_reliability_rating', 'software_quality_maintainability_rating',
  'security_rating', 'reliability_rating', 'sqale_rating', 'vulnerabilities', 'bugs', 'code_smells',
  'new_violations', 'new_accepted_issues', 'new_coverage', 'new_lines_to_cover', 'new_duplicated_lines_density',
  'new_lines', 'new_security_hotspots', 'new_security_review_rating',
];

// Métricas generales con historial por análisis (las de código nuevo no se guardan en el historial).
const HISTORY_METRICS = REPORT_METRICS.filter((k) => !k.startsWith('new_'));

async function fetchHistory(key) {
  const out = {};
  for (let p = 1; ; p++) {
    const r = await api('/api/measures/search_history', { component: key, metrics: HISTORY_METRICS.join(','), ps: 1000, p });
    for (const m of r.measures) (out[m.metric] ||= []).push(...m.history);
    if (p * 1000 >= r.paging.total) break;
  }
  return out;
}

async function fetchAllAnalyses(key) {
  const all = [];
  for (let p = 1; ; p++) {
    const r = await api('/api/project_analyses/search', { project: key, ps: 500, p });
    all.push(...r.analyses);
    if (all.length >= r.paging.total || !r.analyses.length) break;
  }
  return all; // más reciente primero
}

async function fetchReport(key) {
  if (state.reportCache.has(key)) return state.reportCache.get(key);

  const [comp, measures, qg, analyses, history, hotspots] = await Promise.all([
    api('/api/components/show', { component: key }),
    api('/api/measures/component', { component: key, metricKeys: REPORT_METRICS.join(','), additionalFields: 'period' }),
    api('/api/qualitygates/project_status', { projectKey: key }).catch(() => null),
    fetchAllAnalyses(key).catch(() => []),
    fetchHistory(key).catch(() => ({})),
    fetchHotspots(key).catch(() => null),
  ]);

  const m = {};
  for (const x of measures.component.measures) m[x.metric] = x.period ? x.period.value : x.value;

  const data = {
    component: comp.component,
    analyses,
    history,
    hotspots,
    qgByAnalysis: new Map(),
    // Estado actual del proyecto (último análisis).
    current: {
      isLatest: true,
      measures: m,
      period: measures.period || qg?.projectStatus?.period || null,
      qg: qg?.projectStatus || null,
      version: comp.component.version,
      date: comp.component.analysisDate,
    },
  };
  state.reportCache.set(key, data);
  return data;
}

// Reconstruye el reporte tal como estaba en un análisis anterior.
const realVersion = (v) => (v && v !== 'not provided' ? v : null);

async function loadSnapshot(data, analysisKey) {
  const idx = data.analyses.findIndex((a) => a.key === analysisKey);
  if (idx <= 0) return { ...data.current, analysis: data.analyses[0] || null, number: data.analyses.length };

  const a = data.analyses[idx];
  if (!data.qgByAnalysis.has(a.key)) {
    const r = await api('/api/qualitygates/project_status', { analysisId: a.key }).catch(() => null);
    data.qgByAnalysis.set(a.key, r?.projectStatus || null);
  }
  const qg = data.qgByAnalysis.get(a.key);

  const measures = {};
  for (const [metric, list] of Object.entries(data.history)) {
    const h = list.find((x) => x.date === a.date);
    if (h && h.value != null) measures[metric] = h.value;
  }
  if (qg?.status) measures.alert_status = qg.status;

  return {
    isLatest: false,
    measures,
    period: qg?.period || null,
    qg,
    version: realVersion(a.projectVersion),
    date: a.date,
    analysis: a,
    number: data.analyses.length - idx,
  };
}

/* ============================== Formato ============================== */
const LETTERS = { 1: 'A', 2: 'B', 3: 'C', 4: 'D', 5: 'E' };
const rating = (v) => (v == null || v === '' ? null : LETTERS[Math.round(Number(v))] || null);
const num = (v) => (v == null || v === '' ? null : Number(v));
const pick = (...vals) => vals.find((v) => v != null && v !== '' && !Number.isNaN(v));

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function compact(n) {
  if (n == null) return '—';
  n = Number(n);
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e4) return Math.round(n / 1e3) + 'k';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}
const locale = () => (state.lang === 'es' ? 'es-MX' : 'en-US');
const full = (n) => (n == null ? '—' : Number(n).toLocaleString(locale()));
const pct = (v) => (v == null || v === '' ? '—' : Number(v).toFixed(1) + '%');

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};
const MONTHS_LONG = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};

function fmtDate(iso, withTime = false) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (state.lang === 'es') {
    let s = `${d.getDate()} de ${MONTHS_LONG.es[d.getMonth()]} de ${d.getFullYear()}`;
    if (withTime) s += `, ${d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`;
    return s;
  }
  const s = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  return withTime ? `${s}, ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` : s;
}
function fmtShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[state.lang][d.getMonth()]} ${d.getFullYear()}`;
}
function daysAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return t('today');
  if (days === 1) return t('dayAgo');
  return t('daysAgo', { n: days });
}

function parseSeverity(json) {
  if (!json) return null;
  try { return JSON.parse(json); } catch { return null; }
}

/* ============================== Componentes visuales ============================== */
function ratingBadge(letter, size = '') {
  if (!letter) return `<span class="rating none ${size}">—</span>`;
  return `<span class="rating r-${letter} ${size}" title="${t('ratingTitle', { l: letter })}">${letter}</span>`;
}

function qgBadge(status) {
  if (status === 'OK') return `<span class="qg-pill ok">${t('qgOk')}</span>`;
  if (status === 'ERROR') return `<span class="qg-pill err">${t('qgErr')}</span>`;
  if (status === 'WARN') return `<span class="qg-pill warn">${t('qgWarn')}</span>`;
  return `<span class="qg-pill none">${t('qgNoData')}</span>`;
}

// Indicador de cobertura: anillo verde (cubierto) sobre rojo (sin cubrir).
function coverageRing(value, size = 34) {
  if (value == null) return '';
  const r = size / 2 - 3, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, Number(value))) / 100;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#b81f1f" stroke-width="3"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#1f9d55" stroke-width="3"
      stroke-dasharray="${(c * p).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
}

// Indicador de duplicaciones al estilo SonarQube: punto central coloreado + arco proporcional.
function duplicationRing(value, size = 34) {
  if (value == null) return '';
  const v = Number(value);
  const color = v < 3 ? '#1f9d55' : v < 5 ? '#8fb31d' : v < 10 ? '#e5a612' : v < 20 ? '#e8772e' : '#c9302c';
  const r = size / 2 - 3, c = 2 * Math.PI * r, p = Math.min(1, v / 20);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e7e9ee" stroke-width="3"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="3"
      stroke-dasharray="${(c * p).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="4" fill="${color}"/>
  </svg>`;
}

const SEVERITIES = [
  ['BLOCKER', 'Blocker'], ['HIGH', 'High'], ['MEDIUM', 'Medium'], ['LOW', 'Low'], ['INFO', 'Info'],
];

function severityBar(sev) {
  if (!sev || !sev.total) return '';
  const segs = SEVERITIES.filter(([k]) => sev[k] > 0)
    .map(([k]) => `<span class="seg sev-${k}" style="flex:${sev[k]}"></span>`).join('');
  const legend = SEVERITIES.map(([k, l]) => `<span><i class="dot sev-${k}"></i>${l} <b>${full(sev[k] || 0)}</b></span>`).join('');
  return `<div class="sev"><div class="sev-bar">${segs}</div><div class="sev-legend">${legend}</div></div>`;
}

const PROBABILITIES = ['HIGH', 'MEDIUM', 'LOW'];

// /api/hotspots/search usa el parámetro "project" (verificado en el código de SonarQube).
async function fetchHotspots(key) {
  const counts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  const list = [];
  const files = {};
  for (let p = 1; ; p++) {
    const r = await api('/api/hotspots/search', { project: key, ps: 500, p });
    const batch = r.hotspots || [];
    for (const h of batch) {
      if (counts[h.vulnerabilityProbability] != null) counts[h.vulnerabilityProbability]++;
      list.push(h);
    }
    for (const c of r.components || []) files[c.key] = c.path || c.longName || c.key;
    if (!batch.length || p * 500 >= (r.paging?.total || 0)) break;
  }
  return { counts, list, files };
}

const ISSUE_TYPES = { VULNERABILITY: 'secTitle', BUG: 'relTitle', CODE_SMELL: 'mntTitle' };
const ISSUE_STATUS_KEYS = { OPEN: 'stOpen', CONFIRMED: 'stConfirmed', REOPENED: 'stReopened' };
const SEV_RANK = { BLOCKER: 0, HIGH: 1, MEDIUM: 2, LOW: 3, INFO: 4 };
const issueCache = {};

// /api/issues/search usa componentKeys + types + issueStatuses (verificado en el código de SonarQube).
async function fetchIssues(key, type) {
  const list = [];
  const files = {};
  for (let p = 1; ; p++) {
    const r = await api('/api/issues/search', { componentKeys: key, types: type, issueStatuses: 'OPEN,CONFIRMED,REOPENED', ps: 500, p });
    const batch = r.issues || [];
    for (const i of batch) list.push(i);
    for (const c of r.components || []) files[c.key] = c.path || c.longName || c.key;
    if (!batch.length || p * 500 >= (r.paging?.total || 0)) break;
  }
  return { list, files };
}

function probabilityBar(counts) {
  if (!counts) return '';
  const total = PROBABILITIES.reduce((a, k) => a + (counts[k] || 0), 0);
  if (!total) return '';
  const segs = PROBABILITIES.filter((k) => counts[k] > 0)
    .map((k) => `<span class="seg sev-${k}" style="flex:${counts[k]}"></span>`).join('');
  const legend = PROBABILITIES.map((k) => `<span><i class="dot sev-${k}"></i>${k[0] + k.slice(1).toLowerCase()} <b>${full(counts[k] || 0)}</b></span>`).join('');
  return `<div class="sev"><div class="sev-bar">${segs}</div><div class="sev-legend">${legend}</div></div>`;
}

/* ============================== Detalle de hotspots ============================== */
// Qué se incluye en la impresión/PDF; se recuerda entre sesiones.
const printOpts = { new: true, overall: true, hotspots: false, activity: true };
try { Object.assign(printOpts, JSON.parse(localStorage.getItem('sonarPrintOpts') || '{}')); } catch { /* valor inválido: se usan los predeterminados */ }

const HS_STATUS_KEYS = { TO_REVIEW: 'hsStatusToReview', REVIEWED: 'hsStatusReviewed', FIXED: 'hsStatusFixed', ACKNOWLEDGED: 'hsStatusAcknowledged' };
const hotspotLine = (h) => h.line ?? h.textRange?.startLine ?? null;

function hotspotTable(hs) {
  const rank = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const rows = [...hs.list].sort((a, b) =>
    (rank[a.vulnerabilityProbability] ?? 9) - (rank[b.vulnerabilityProbability] ?? 9)
    || String(hs.files[a.component] || a.component || '').localeCompare(String(hs.files[b.component] || b.component || '')));
  if (!rows.length) return `<p class="muted">${t('hsEmpty')}</p>`;
  return `<div class="table-wrap"><table class="hs-table">
    <thead><tr><th>${t('thRule')}</th><th>${t('thFile')}</th><th>${t('thProb')}</th><th>${t('thStatus')}</th><th>${t('thMessage')}</th></tr></thead>
    <tbody>${rows.map((h) => {
      const prob = h.vulnerabilityProbability || '';
      const file = hs.files[h.component] || h.component || '—';
      const line = hotspotLine(h);
      return `<tr>
      <td class="nowrap">${esc(h.ruleKey || h.rule?.key || '—')}</td>
      <td class="hs-file">${esc(file)}${line != null ? `:<b>${line}</b>` : ''}</td>
      <td>${prob ? `<span class="prob-badge prob-${esc(prob)}">${prob[0] + prob.slice(1).toLowerCase()}</span>` : '—'}</td>
      <td class="nowrap">${esc(HS_STATUS_KEYS[h.status] ? t(HS_STATUS_KEYS[h.status]) : h.status || '—')}</td>
      <td class="hs-msg" title="${esc(h.message || '')}">${esc(h.message || '')}</td>
    </tr>`;
    }).join('')}</tbody>
  </table></div>`;
}

function openHotspotModal(hs) {
  $('#hotspotModalTitle').textContent = `${t('hotspotsTitle')} — ${t('hsCount', { n: hs.list.length })}`;
  $('#hotspotModalBody').innerHTML = hotspotTable(hs);
  $('#hotspotModal').hidden = false;
}

function closeHotspotModal() { $('#hotspotModal').hidden = true; }

function issueTable(res) {
  const rows = [...res.list].sort((a, b) =>
    (SEV_RANK[a.severity] ?? 9) - (SEV_RANK[b.severity] ?? 9)
    || String(res.files[a.component] || a.component || '').localeCompare(String(res.files[b.component] || b.component || '')));
  if (!rows.length) return `<p class="muted">${t('issuesEmpty')}</p>`;
  return `<div class="table-wrap"><table class="hs-table">
    <thead><tr><th>${t('thRule')}</th><th>${t('thFile')}</th><th>${t('thSev')}</th><th>${t('thStatus')}</th><th>${t('thMessage')}</th></tr></thead>
    <tbody>${rows.map((i) => {
      const sev = i.severity || '';
      const file = res.files[i.component] || i.component || '—';
      const line = i.line ?? i.textRange?.startLine ?? null;
      return `<tr>
      <td class="nowrap">${esc(i.rule || '—')}</td>
      <td class="hs-file">${esc(file)}${line != null ? `:<b>${line}</b>` : ''}</td>
      <td>${sev ? `<span class="prob-badge prob-sev-${esc(sev)}">${sev[0] + sev.slice(1).toLowerCase()}</span>` : '—'}</td>
      <td class="nowrap">${esc(ISSUE_STATUS_KEYS[i.status] ? t(ISSUE_STATUS_KEYS[i.status]) : i.status || '—')}</td>
      <td class="hs-msg" title="${esc(i.message || '')}">${esc(i.message || '')}</td>
    </tr>`;
    }).join('')}</tbody>
  </table></div>`;
}

async function openIssueModal(key, type) {
  $('#hotspotModalTitle').textContent = `${t(ISSUE_TYPES[type])} — ${t('issuesLoading')}`;
  $('#hotspotModalBody').innerHTML = `<p class="muted">${t('issuesLoading')}</p>`;
  $('#hotspotModal').hidden = false;
  const ck = `${key}|${type}`;
  let res = issueCache[ck];
  if (!res) {
    res = await fetchIssues(key, type).catch(() => null);
    if (!res) { $('#hotspotModalBody').innerHTML = `<p class="muted">${esc(t('apiError'))}</p>`; return; }
    issueCache[ck] = res;
  }
  $('#hotspotModalTitle').textContent = `${t(ISSUE_TYPES[type])} — ${t('issuesCount', { n: res.list.length })}`;
  $('#hotspotModalBody').innerHTML = issueTable(res);
}

function metricCell({ title, value, unit = '', sub = '', indicator = '', extra = '', attrs = '' }) {
  return `<div class="metric" ${attrs}>
    <div class="metric-head">
      <div>
        <div class="metric-title">${title}</div>
        <div class="metric-value">${value}${unit ? ` <span class="unit">${unit}</span>` : ''}</div>
      </div>
      <div class="metric-ind">${indicator}</div>
    </div>
    ${sub ? `<div class="metric-sub">${sub}</div>` : ''}
    ${extra}
  </div>`;
}

/* ============================== Gráfico de actividad ============================== */
const GRAPH_TYPES = {
  issues: { labelKey: 'issuesWord', metric: 'violations', isPct: false },
  coverage: { labelKey: 'coverageLabel', metric: 'coverage', isPct: true },
  duplications: { labelKey: 'duplicationsLabel', metric: 'duplicated_lines_density', isPct: true },
};

function niceMax(v) {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nf * exp;
}

// selectedDate: análisis que se está viendo (marca vertical y fin del área de código nuevo).
function activityChart(history, type, leakDate, selectedDate) {
  const cfg = GRAPH_TYPES[type];
  const pts = (history[cfg.metric] || [])
    .filter((h) => h.value != null && h.value !== '')
    .map((h) => ({ t: new Date(h.date).getTime(), v: Number(h.value) }));
  if (pts.length < 1) return `<p class="muted empty">${t('noHistory')}</p>`;

  const W = 900, H = 260, L = 52, R = 14, T = 14, B = 46;
  const iw = W - L - R, ih = H - T - B;
  const tMin = pts[0].t, tMax = pts.length > 1 ? pts.at(-1).t : pts[0].t + 86400000;
  const dataMax = Math.max(...pts.map((p) => p.v), cfg.isPct ? 1 : 4);
  const tickStep = niceMax(dataMax / 4);
  const ticks = Math.ceil((dataMax * 1.05) / tickStep);
  const vMax = tickStep * ticks;
  const x = (t) => L + ((t - tMin) / (tMax - tMin || 1)) * iw;
  const y = (v) => T + ih - (v / vMax) * ih;

  let grid = '';
  for (let i = 0; i <= ticks; i++) {
    const v = tickStep * i;
    const label = cfg.isPct ? `${+v.toFixed(1)}%` : compact(v);
    grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/>
      <text x="${L - 8}" y="${y(v) + 4}" class="axis" text-anchor="end">${label}</text>`;
  }

  // Etiquetas de meses (cada N meses según el rango).
  const start = new Date(tMin), months = [];
  const d = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  while (d.getTime() <= tMax) { months.push(new Date(d)); d.setMonth(d.getMonth() + 1); }
  const step = Math.max(1, Math.ceil(months.length / 12));
  const xLabels = months.filter((_, i) => i % step === 0).map((md) => {
    const lbl = md.getMonth() === 0 ? String(md.getFullYear())
      : step > 1 ? `${MONTHS[md.getMonth()]} ${String(md.getFullYear()).slice(2)}` : MONTHS[md.getMonth()];
    const px = x(md.getTime());
    return `<text x="${px}" y="${H - B + 18}" class="axis" text-anchor="end" transform="rotate(-30 ${px} ${H - B + 18})">${lbl}</text>`;
  }).join('');

  const selT = selectedDate ? new Date(selectedDate).getTime() : tMax;
  let leak = '';
  if (leakDate) {
    const lt = new Date(leakDate).getTime();
    if (lt <= selT) {
      const lx = Math.max(L, x(lt));
      leak = `<rect x="${lx}" y="${T}" width="${Math.max(2, x(selT) - lx)}" height="${ih}" class="leak"/>`;
    }
  }
  const marker = selT < tMax
    ? `<line x1="${x(selT)}" x2="${x(selT)}" y1="${T}" y2="${T + ih}" class="sel-line"/>`
    : '';

  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const last = pts.filter((p) => p.t <= selT).at(-1) || pts[0];
  const dots = pts.length <= 40 ? pts.map((p) => `<circle cx="${x(p.t)}" cy="${y(p.v)}" r="2.5" class="pt"/>`).join('') : '';

  const label = t(cfg.labelKey);
  return `<div class="chart-legend"><span><i class="line"></i>${label}</span><span><i class="leak-box"></i>${t('tabNew')}</span></div>
  <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${t('ariaHistory', { l: label })}">
    ${leak}${grid}${marker}
    <line x1="${L}" x2="${W - R}" y1="${T + ih}" y2="${T + ih}" class="baseline"/>
    ${xLabels}
    <path d="${path}" class="series"/>
    ${dots}
    <circle cx="${x(last.t)}" cy="${y(last.v)}" r="4" class="pt-last"><title>${cfg.isPct ? pct(last.v) : full(last.v)}</title></circle>
  </svg>`;
}

/* ============================== Actividad (lista de análisis) ============================== */
function historyAt(list, date) {
  if (!list) return { cur: null, prev: null };
  const i = list.findIndex((h) => h.date === date);
  if (i < 0) return { cur: null, prev: null };
  return { cur: list[i].value, prev: i > 0 ? list[i - 1].value : null };
}

function deltaText(cur, prev, label, isPct, lowerIsBetter = true) {
  if (cur == null || prev == null || cur === '' || prev === '') return '';
  const d = Number(cur) - Number(prev);
  if (Math.abs(d) < (isPct ? 0.05 : 0.5)) return '';
  const up = d > 0;
  const good = lowerIsBetter ? !up : up;
  const val = isPct ? `${up ? '+' : ''}${d.toFixed(1)}%` : `${up ? '+' : ''}${full(Math.round(d))}`;
  return `<span class="delta ${good ? 'good' : 'bad'}">${up ? '↗' : '↘'} ${val} ${label}</span>`;
}

// Lista los análisis desde el seleccionado hacia atrás (count = 0 → todos).
function activityList(data, snap, count) {
  if (!data.analyses.length) return `<p class="muted empty">${t('noAnalyses')}</p>`;
  const h = data.history;
  const total = data.analyses.length;
  const start = Math.max(0, data.analyses.findIndex((a) => a.key === snap.analysis?.key));
  const list = data.analyses.slice(start, count ? start + count : undefined);
  return list.map((a, i) => {
    const number = total - (start + i);
    const isSel = a.key === snap.analysis?.key;
    const version = a.events.find((e) => e.category === 'VERSION' && realVersion(e.name));
    const upgrade = a.events.find((e) => e.category === 'SQ_UPGRADE');
    const others = a.events.filter((e) => !['VERSION', 'SQ_UPGRADE', 'QUALITY_GATE'].includes(e.category));
    const qgEvt = a.events.find((e) => e.category === 'QUALITY_GATE');
    const qgStatus = historyAt(h.alert_status, a.date).cur || (qgEvt ? (qgEvt.name === 'Passed' ? 'OK' : 'ERROR') : null);

    const iss = historyAt(h.violations, a.date);
    const cov = historyAt(h.coverage, a.date);
    const dup = historyAt(h.duplicated_lines_density, a.date);
    const deltas = [
      deltaText(iss.cur, iss.prev, t('issuesWord'), false, true),
      deltaText(cov.cur, cov.prev, t('coverageLabel'), true, false),
      deltaText(dup.cur, dup.prev, t('duplicationsLabel'), true, true),
    ].filter(Boolean);

    const evtLabel = { QUALITY_PROFILE: 'evtProfile', ISSUE_DETECTION: 'evtDetection', DEFINITION_CHANGE: 'evtDefChange', OTHER: 'evtOther' };
    return `<div class="analysis ${isSel ? 'selected' : ''}">
      <div class="analysis-head">
        <div>
          <div class="analysis-date"><span class="analysis-num">#${number}</span> ${esc(fmtDate(a.date, true))}${number === 1 ? ` <span class="muted small">${t('firstAnalysis')}</span>` : ''}</div>
          ${version ? `<span class="version-tag">${esc(version.name)}</span>` : ''}
        </div>
        <div class="analysis-qg">
          ${t('qgWord')} ${qgStatus ? qgBadge(qgStatus) : '<span class="muted">—</span>'}
          ${isSel ? `<span class="viewing no-print">${t('viewing')}</span>` : `<button class="btn link no-print view-analysis" data-analysis="${esc(a.key)}">${t('viewReport')}</button>`}
        </div>
      </div>
      ${upgrade ? `<div class="info-box">${t('upgradeNote', { v: esc(upgrade.name) })}</div>` : ''}
      ${others.map((e) => `<div class="evt"><b>${esc(evtLabel[e.category] ? t(evtLabel[e.category]) : e.category)}:</b> ${esc(e.name)}</div>`).join('')}
      ${deltas.length ? `<div class="evt"><b>${t('newAnalysis')}</b> ${deltas.join(' <span class="sep">•</span> ')}</div>` : ''}
    </div>`;
  }).join('');
}

/* ============================== Quality Gate ============================== */
const METRIC_NAMES = {
  new_reliability_rating: 'mRelNew',
  new_security_rating: 'mSecNew',
  new_maintainability_rating: 'mMntNew',
  new_software_quality_reliability_rating: 'mSwRelNew',
  new_software_quality_security_rating: 'mSwSecNew',
  new_software_quality_maintainability_rating: 'mSwMntNew',
  new_coverage: 'mCovNew',
  new_duplicated_lines_density: 'mDupNew',
  new_security_hotspots_reviewed: 'mHotReviewedNew',
  new_violations: 'mNewIssues',
  coverage: 'mCov',
  duplicated_lines_density: 'mDupLines',
  reliability_rating: 'mRelRating',
  security_rating: 'mSecRating',
  sqale_rating: 'mMntRating',
};

function condValue(metric, v) {
  if (v == null) return '—';
  if (/rating/.test(metric)) return ratingBadge(rating(v), 'sm');
  if (/coverage|density|reviewed/.test(metric)) return pct(v);
  return full(v);
}

function condRequired(c) {
  const op = c.comparator === 'GT' ? '≤' : c.comparator === 'LT' ? '≥' : c.comparator;
  const v = /rating/.test(c.metricKey) ? rating(c.errorThreshold) : /coverage|density|reviewed/.test(c.metricKey) ? pct(c.errorThreshold) : c.errorThreshold;
  return `${op} ${v}`;
}

function qgConditionsTable(qg) {
  if (!qg?.conditions?.length) return '';
  const rows = qg.conditions.map((c) => `<tr>
    <td>${esc((METRIC_NAMES[c.metricKey] && t(METRIC_NAMES[c.metricKey])) || c.metricKey)}</td>
    <td>${condValue(c.metricKey, c.actualValue)}</td>
    <td>${esc(condRequired(c))}</td>
    <td>${c.status === 'OK' ? `<span class="ok-txt">${t('meets')}</span>` : `<span class="err-txt">${t('fails')}</span>`}</td>
  </tr>`).join('');
  return `<div class="card section">
    <h3>${t('condTitle')}</h3>
    <table class="conds"><thead><tr><th>${t('thMetric')}</th><th>${t('thValue')}</th><th>${t('thRequired')}</th><th>${t('thStatus')}</th></tr></thead><tbody>${rows}</tbody></table>
  </div>`;
}

function requiredFor(qg, metricKey) {
  const c = qg?.conditions?.find((x) => x.metricKey === metricKey);
  return c ? t('required', { r: condRequired(c) }) : '';
}

function periodLabel(period) {
  if (!period) return t('tabNew');
  const p = period.parameter;
  switch (period.mode) {
    case 'PREVIOUS_VERSION': return p ? t('periodSince', { p }) : t('periodPrevVersion');
    case 'NUMBER_OF_DAYS': case 'days': return t('periodDays', { n: p });
    case 'REFERENCE_BRANCH': return t('periodBranch', { p });
    case 'SPECIFIC_ANALYSIS': case 'date': return t('periodSince', { p: fmtShortDate(period.date) });
    default: return p ? t('periodSince', { p }) : t('tabNew');
  }
}

/* ============================== Reporte de proyecto ============================== */
// Valor de una métrica del historial en (o justo antes de) una fecha.
function historyValueAt(list, date) {
  if (!list || !date) return null;
  const t = new Date(date).getTime();
  let val = null;
  for (const h of list) {
    if (new Date(h.date).getTime() > t) break;
    if (h.value != null && h.value !== '') val = h.value;
  }
  return val;
}

function condActual(qg, ...keys) {
  for (const k of keys) {
    const c = qg?.conditions?.find((x) => x.metricKey === k);
    if (c && c.actualValue != null) return c.actualValue;
  }
  return null;
}

// Código nuevo del análisis actual (datos completos de SonarQube).
function newCodeCurrent(m, snap, leakDate) {
  return `
    <div class="nc-period"><span class="muted">${t('tabNew')}</span> <b>${esc(periodLabel(snap.period))}</b>${leakDate ? ` &nbsp;<b>${t('startedAgo', { d: daysAgo(leakDate) })}</b> <span class="muted">(${fmtShortDate(leakDate)})</span>` : ''}</div>
    <div class="grid g3">
      ${metricCell({ title: t('mNewIssues'), value: full(num(m.new_violations)) })}
      ${metricCell({ title: t('ncAccepted'), value: full(num(m.new_accepted_issues)), sub: t('ncAcceptedSub'), indicator: '<span class="icon-circle">⏰</span>' })}
      ${metricCell({
        title: t('coverageLabel'), value: pct(m.new_coverage), indicator: coverageRing(m.new_coverage),
        sub: [requiredFor(snap.qg, 'new_coverage'), m.new_lines_to_cover != null ? t('ncLinesToCover', { n: full(m.new_lines_to_cover) }) : ''].filter(Boolean).join('<br>'),
      })}
    </div>
    <div class="grid g3 border-top">
      ${metricCell({
        title: t('duplicationsLabel'), value: pct(m.new_duplicated_lines_density), indicator: duplicationRing(m.new_duplicated_lines_density),
        sub: [requiredFor(snap.qg, 'new_duplicated_lines_density'), m.new_lines != null ? t('ncLinesNew', { n: full(m.new_lines) }) : ''].filter(Boolean).join('<br>'),
      })}
      ${metricCell({ title: t('hotspotsTitle'), value: full(num(m.new_security_hotspots)), indicator: ratingBadge(rating(m.new_security_review_rating)) })}
      <div class="metric"></div>
    </div>`;
}

// Código nuevo de un análisis anterior: SonarQube no guarda el detalle histórico de código nuevo,
// así que se usan los valores evaluados por el Quality Gate en ese análisis.
function newCodeHistorical(data, snap, leakDate) {
  const qg = snap.qg;
  const vNow = historyValueAt(data.history.violations, snap.date);
  const vBase = historyValueAt(data.history.violations, leakDate);
  const diff = vNow != null && vBase != null && leakDate ? Number(vNow) - Number(vBase) : null;
  const cov = condActual(qg, 'new_coverage');
  const dup = condActual(qg, 'new_duplicated_lines_density');
  const relR = condActual(qg, 'new_software_quality_reliability_rating', 'new_reliability_rating');
  const secR = condActual(qg, 'new_software_quality_security_rating', 'new_security_rating');
  const mntR = condActual(qg, 'new_software_quality_maintainability_rating', 'new_maintainability_rating');

  return `
    <div class="nc-period"><span class="muted">${t('tabNew')}</span> <b>${esc(periodLabel(snap.period))}</b>${leakDate ? ` &nbsp;<b>${t('startedOn', { d: fmtShortDate(leakDate) })}</b>` : ''}</div>
    <div class="grid g3">
      ${metricCell({
        title: t('histVariation'), value: diff == null ? '—' : `${diff > 0 ? '+' : ''}${full(diff)}`,
        sub: t('histVariationSub'),
      })}
      ${metricCell({ title: t('coverageLabel'), value: pct(cov), indicator: coverageRing(cov), sub: requiredFor(qg, 'new_coverage') })}
      ${metricCell({ title: t('duplicationsLabel'), value: pct(dup), indicator: duplicationRing(dup), sub: requiredFor(qg, 'new_duplicated_lines_density') })}
    </div>
    <div class="grid g3 border-top">
      ${metricCell({ title: t('relTitle'), value: rating(relR) || '—', indicator: ratingBadge(rating(relR)) })}
      ${metricCell({ title: t('secTitle'), value: rating(secR) || '—', indicator: ratingBadge(rating(secR)) })}
      ${metricCell({ title: t('mntTitle'), value: rating(mntR) || '—', indicator: ratingBadge(rating(mntR)) })}
    </div>
    <p class="note">${t('histNote')}</p>`;
}

function analysisLabel(a, number, total) {
  const v = realVersion(a.projectVersion) ? `${a.projectVersion} · ` : '';
  const tag = number === total ? t('curSuffix') : number === 1 ? t('firstSuffix') : '';
  return `#${number} · ${v}${fmtShortDate(a.date)}${tag}`;
}

function analysisNav(data, snap) {
  const total = data.analyses.length;
  if (!total) return '';
  const idx = Math.max(0, data.analyses.findIndex((a) => a.key === snap.analysis?.key));
  const options = data.analyses.map((a, i) =>
    `<option value="${esc(a.key)}" ${i === idx ? 'selected' : ''}>${esc(analysisLabel(a, total - i, total))}</option>`).join('');
  return `<div class="analysis-nav no-print">
    <label class="inline"><b>${t('analysisNavLabel')}</b> <select class="analysis-select">${options}</select></label>
    <button class="btn nav-btn" data-go="first" ${idx === total - 1 ? 'disabled' : ''} title="${t('firstTitle')}">${t('firstBtn')}</button>
    <button class="btn nav-btn" data-go="prev" ${idx === total - 1 ? 'disabled' : ''} title="${t('prevTitle')}">${t('prevBtn')}</button>
    <button class="btn nav-btn" data-go="next" ${idx === 0 ? 'disabled' : ''} title="${t('nextTitle')}">${t('nextBtn')}</button>
    <button class="btn nav-btn" data-go="latest" ${idx === 0 ? 'disabled' : ''} title="${t('latestTitle')}">${t('latestBtn')}</button>
  </div>`;
}

function buildReport(data, snap, view) {
  const m = snap.measures, c = data.component;
  const total = data.analyses.length;
  const qgStatus = snap.qg?.status || m.alert_status;
  const secSev = parseSeverity(m.security_issues);
  const relSev = parseSeverity(m.reliability_issues);
  const mntSev = parseSeverity(m.maintainability_issues);

  const secCount = pick(num(m.software_quality_security_issues), secSev?.total, num(m.vulnerabilities));
  const relCount = pick(num(m.software_quality_reliability_issues), relSev?.total, num(m.bugs));
  const mntCount = pick(num(m.software_quality_maintainability_issues), mntSev?.total, num(m.code_smells));
  const secRating = rating(pick(m.software_quality_security_rating, m.security_rating));
  const relRating = rating(pick(m.software_quality_reliability_rating, m.reliability_rating));
  const mntRating = rating(pick(m.software_quality_maintainability_rating, m.sqale_rating));
  const leakDate = snap.period?.date || (snap.isLatest ? c.leakPeriodDate : null);

  const qgClass = qgStatus === 'OK' ? 'ok' : qgStatus === 'ERROR' ? 'err' : qgStatus === 'WARN' ? 'warn' : 'none';
  const qgText = qgStatus === 'OK' ? t('qgPassed') : qgStatus === 'ERROR' ? t('qgFailed') : qgStatus === 'WARN' ? t('qgWarning') : t('qgNotCalculated');
  const qgIcon = qgStatus === 'OK' ? '✓' : qgStatus === 'ERROR' ? '✕' : '!';

  const newCode = snap.isLatest ? newCodeCurrent(m, snap, leakDate) : newCodeHistorical(data, snap, leakDate);

  const issueCard = (titleKey, count, ratingV, sev, type) => metricCell({
    title: t(titleKey), value: `<span title="${full(count)}">${compact(count)}</span>`, unit: t('openIssues'),
    indicator: ratingBadge(ratingV), extra: severityBar(sev),
    attrs: `data-issues="${type}" title="${esc(t('clickDetail'))}"`,
    sub: count ? `<span class="hs-link">${t('clickDetail')}</span>` : '',
  });
  const overall = `
    <div class="grid g3">
      ${issueCard('secTitle', secCount, secRating, secSev, 'VULNERABILITY')}
      ${issueCard('relTitle', relCount, relRating, relSev, 'BUG')}
      ${issueCard('mntTitle', mntCount, mntRating, mntSev, 'CODE_SMELL')}
    </div>
    <div class="grid g3 border-top">
      ${metricCell({ title: t('ncAccepted'), value: full(num(m.accepted_issues)), sub: t('ncAcceptedSub'), indicator: '<span class="icon-circle warn">⏰</span>' })}
      ${metricCell({ title: t('coverageLabel'), value: pct(m.coverage), indicator: coverageRing(m.coverage), sub: m.lines_to_cover != null ? t('linesToCover', { n: compact(m.lines_to_cover) }) : '' })}
      ${metricCell({ title: t('duplicationsLabel'), value: pct(m.duplicated_lines_density), indicator: duplicationRing(m.duplicated_lines_density), sub: m.lines != null ? t('linesOf', { n: compact(m.lines) }) : '' })}
    </div>
    <div class="grid g3 border-top">
      ${metricCell({ title: t('hotspotsTitle'), value: full(num(m.security_hotspots)), indicator: ratingBadge(rating(m.security_review_rating)), extra: probabilityBar(data.hotspots?.counts), attrs: data.hotspots?.list?.length ? 'data-hs="1" title="' + esc(t('hsClickHint')) + '"' : '', sub: data.hotspots?.list?.length ? `<span class="hs-link">${t('hsClickHint')}</span>` : '' })}
      ${metricCell({ title: t('linesOfCode'), value: `<span title="${full(m.ncloc)}">${compact(m.ncloc)}</span>`, sub: m.lines != null ? t('linesTotalSub', { n: full(m.lines) }) : '' })}
      ${metricCell({ title: t('totalIssues'), value: `<span title="${full(m.violations)}">${compact(m.violations)}</span>` })}
    </div>`;

  const graphOptions = Object.entries(GRAPH_TYPES).map(([k, v]) => `<option value="${k}" ${k === view.graphType ? 'selected' : ''}>${t(v.labelKey)}</option>`).join('');
  const shown = view.activityCount ? Math.min(view.activityCount, snap.number) : snap.number;

  return `<article class="report" data-key="${esc(c.key)}">
    <div class="report-title">
      <div>
        <div class="print-only print-kicker">${t('reportKicker')}${snap.isLatest ? '' : t('histSuffix')}</div>
        <h1>${esc(c.name)}</h1>
        <div class="muted small">${esc(c.key)}${snap.version ? ` · ${t('versionWord')} <b>${esc(snap.version)}</b>` : ''} · ${snap.isLatest ? t('lastAnalysis') : t('analysisWord')} ${total ? `<b>#${snap.number}</b> ${t('ofWord')} ${total} · ` : ''}${esc(fmtDate(snap.date, true))}</div>
      </div>
      <div class="print-only muted small gen-date"></div>
    </div>

    ${analysisNav(data, snap)}
    ${snap.isLatest ? '' : `<div class="hist-banner">${t('histBanner', { n: snap.number, date: esc(fmtDate(snap.date, true)) })}${snap.number === 1 ? t('histBannerFirst') : ''}</div>`}

    <div class="qg-card">
      <div class="qg-icon ${qgClass}">${qgIcon}</div>
      <div>
        <div class="qg-label">${t('qgLabel')}</div>
        <div class="qg-status">${qgText}</div>
      </div>
    </div>

    <div class="tabs no-print">
      <button class="tab ${view.tab !== 'overall' ? 'active' : ''}" data-tab="new">${t('tabNew')}</button>
      <button class="tab ${view.tab === 'overall' ? 'active' : ''}" data-tab="overall">${t('tabOverall')}</button>
    </div>
    ${printOpts.new ? `<div class="card panel" data-panel="new" ${view.tab === 'overall' ? 'hidden' : ''}>
      <h2 class="print-only panel-title">${t('tabNew')}</h2>
      ${newCode}
    </div>` : ''}
    ${printOpts.overall ? `<div class="card panel" data-panel="overall" ${view.tab === 'overall' ? '' : 'hidden'}>
      <h2 class="print-only panel-title">${t('tabOverall')}</h2>
      ${overall}
    </div>` : ''}
    ${printOpts.hotspots && data.hotspots?.list?.length ? `<h2 class="section-title">${t('hsDetailSection')}</h2>
    <div class="card section hs-details">${hotspotTable(data.hotspots)}</div>` : ''}

    ${qgConditionsTable(snap.qg)}

    ${printOpts.activity ? `<h2 class="section-title">${t('activityTitle')}</h2>
    <div class="card section activity">
      <div class="graph-head no-print">
        <label class="inline"><b>${t('graphType')}</b>
          <select class="graph-type">${graphOptions}</select>
        </label>
      </div>
      <div class="graph">${activityChart(data.history, view.graphType, leakDate, snap.isLatest ? null : snap.date)}</div>
      <div class="analyses">${activityList(data, snap, view.activityCount)}</div>
      ${total ? `<p class="muted small center">${t('showing', { s: shown, t: total })}${snap.isLatest ? '' : t('showingSuf')}</p>` : ''}
    </div>` : ''}
  </article>`;
}

// Renderiza (o vuelve a renderizar) el reporte de un proyecto en su contenedor.
async function renderReport(wrap) {
  const { data, view } = wrap._report;
  loading(true, t('loadingAnalysis'));
  try {
    const snap = await loadSnapshot(data, view.analysisKey);
    wrap.innerHTML = buildReport(data, snap, view);
    wrap._report.snap = snap;
    wireReport(wrap);
    stampPrintDate();
  } finally {
    loading(false);
  }
}

function wireReport(wrap) {
  const { data, view } = wrap._report;
  $$('.tab', wrap).forEach((btn) => btn.addEventListener('click', () => {
    view.tab = btn.dataset.tab;
    $$('.tab', wrap).forEach((b) => b.classList.toggle('active', b === btn));
    $$('.panel', wrap).forEach((p) => (p.hidden = p.dataset.panel !== btn.dataset.tab));
  }));
  const sel = $('.graph-type', wrap);
  sel?.addEventListener('change', () => {
    view.graphType = sel.value;
    const snap = wrap._report.snap;
    const leakDate = snap.period?.date || (snap.isLatest ? data.component.leakPeriodDate : null);
    $('.graph', wrap).innerHTML = activityChart(data.history, sel.value, leakDate, snap.isLatest ? null : snap.date);
  });

  const goTo = (key) => { view.analysisKey = key; renderReport(wrap); };
  $('.analysis-select', wrap)?.addEventListener('change', (e) => goTo(e.target.value));
  $$('.nav-btn', wrap).forEach((b) => b.addEventListener('click', () => {
    const list = data.analyses;
    const idx = Math.max(0, list.findIndex((a) => a.key === wrap._report.snap.analysis?.key));
    const target = { first: list.length - 1, prev: idx + 1, next: idx - 1, latest: 0 }[b.dataset.go];
    if (list[target]) goTo(list[target].key);
  }));
  $$('.view-analysis', wrap).forEach((b) => b.addEventListener('click', () => {
    goTo(b.dataset.analysis);
    wrap.scrollIntoView({ behavior: 'smooth' });
  }));
  $$('.metric[data-hs]', wrap).forEach((el) => el.addEventListener('click', () => {
    const hs = wrap._report.data.hotspots;
    if (hs?.list?.length) openHotspotModal(hs);
  }));
  $$('.metric[data-issues]', wrap).forEach((el) => el.addEventListener('click', () => {
    openIssueModal(wrap._report.data.component.key, el.dataset.issues);
  }));
}

/* ============================== Vistas ============================== */
function show(view) {
  for (const v of ['loginView', 'projectsView', 'reportView']) $('#' + v).hidden = v !== view;
  $('#logoutBtn').hidden = view === 'loginView';
  $('#serverLabel').textContent = sonarUrl() || '';
  if (view === 'loginView') $('#urlInput').value = state.url || '';
  window.scrollTo(0, 0);
}

function loading(on, text = t('loading')) {
  $('#loading').hidden = !on;
  $('#loadingText').textContent = text;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.hidden = true), 5000);
}

async function connect() {
  loading(true, t('validating'));
  try {
    const v = await api('/api/authentication/validate');
    if (!v.valid) throw Object.assign(new Error(t('invalidToken')), { status: 401 });
    await loadProjects();
    return true;
  } catch (e) {
    show('loginView');
    if (state.token) { $('#loginError').textContent = e.status === 401 ? t('invalidTokenPerm') : e.message; $('#loginError').hidden = false; }
    return false;
  } finally {
    loading(false);
  }
}

async function loadProjects() {
  loading(true, t('loadingProjects'));
  const comps = await fetchAllProjects();
  const measures = await fetchListMeasures(comps.map((c) => c.key));
  state.projects = comps.map((c) => {
    const m = measures[c.key] || {};
    return {
      key: c.key,
      name: c.name,
      analysisDate: c.analysisDate,
      qg: m.alert_status || 'NONE',
      secRating: rating(pick(m.software_quality_security_rating, m.security_rating)),
      relRating: rating(pick(m.software_quality_reliability_rating, m.reliability_rating)),
      mntRating: rating(pick(m.software_quality_maintainability_rating, m.sqale_rating)),
      sec: num(pick(m.software_quality_security_issues, m.vulnerabilities)),
      rel: num(pick(m.software_quality_reliability_issues, m.bugs)),
      mnt: num(pick(m.software_quality_maintainability_issues, m.code_smells)),
      hot: num(m.security_hotspots),
      hotRating: rating(m.security_review_rating),
      cov: num(m.coverage),
      dup: num(m.duplicated_lines_density),
      ncloc: num(m.ncloc),
    };
  });
  state.selected.clear();
  renderProjects();
  show('projectsView');
}

function renderKpis(list) {
  const passed = list.filter((p) => p.qg === 'OK').length;
  const failed = list.filter((p) => p.qg === 'ERROR').length;
  const none = list.filter((p) => p.qg === 'NONE').length;
  const sum = (k) => list.reduce((a, p) => a + (p[k] || 0), 0);
  const analysed = list.filter((p) => p.cov != null);
  const avgCov = analysed.length ? analysed.reduce((a, p) => a + p.cov, 0) / analysed.length : null;
  const tile = (label, value, cls = '') => `<div class="kpi ${cls}"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div></div>`;
  $('#kpis').innerHTML = [
    tile(t('kProjects'), list.length),
    tile(t('kQgPassed'), passed, 'ok'),
    tile(t('kQgFailed'), failed, failed ? 'err' : ''),
    tile(t('kQgNone'), none),
    tile(t('kSec'), `<span title="${full(sum('sec'))}">${compact(sum('sec'))}</span>`),
    tile(t('kRel'), `<span title="${full(sum('rel'))}">${compact(sum('rel'))}</span>`),
    tile(t('kMnt'), `<span title="${full(sum('mnt'))}">${compact(sum('mnt'))}</span>`),
    tile(t('kAvgCov'), avgCov == null ? '—' : pct(avgCov)),
    tile(t('kLines'), `<span title="${full(sum('ncloc'))}">${compact(sum('ncloc'))}</span>`),
  ].join('');
}

function filteredProjects() {
  const q = $('#searchInput').value.trim().toLowerCase();
  const qg = $('#qgFilter').value;
  const { key, dir } = state.sort;
  const val = (p) => ({ name: p.name.toLowerCase(), qg: p.qg, date: p.analysisDate || '' }[key] ?? p[key] ?? -1);
  return state.projects
    .filter((p) => (!q || p.name.toLowerCase().includes(q) || p.key.toLowerCase().includes(q)) && (!qg || p.qg === qg))
    .sort((a, b) => (val(a) > val(b) ? dir : val(a) < val(b) ? -dir : 0));
}

function renderProjects() {
  const list = filteredProjects();
  $('#projectsCount').textContent = t('projectsCount', { a: state.projects.length, b: list.length });
  renderKpis(list);
  const issueCell = (count, r) => `<div class="cell-rating">${ratingBadge(r, 'sm')}<span title="${full(count)}">${count == null ? '—' : compact(count)}</span></div>`;
  $('#projectsBody').innerHTML = list.map((p) => `<tr data-key="${esc(p.key)}">
    <td class="no-print"><input type="checkbox" class="sel" ${state.selected.has(p.key) ? 'checked' : ''} ${p.qg === 'NONE' && !p.analysisDate ? 'disabled' : ''} /></td>
    <td><a href="#" class="proj-link">${esc(p.name)}</a><div class="muted small">${esc(p.key)}</div></td>
    <td>${qgBadge(p.qg)}</td>
    <td>${issueCell(p.sec, p.secRating)}</td>
    <td>${issueCell(p.rel, p.relRating)}</td>
    <td>${issueCell(p.mnt, p.mntRating)}</td>
    <td>${issueCell(p.hot, p.hotRating)}</td>
    <td><div class="cell-rating">${p.cov != null ? coverageRing(p.cov, 20) : ''}<span>${pct(p.cov)}</span></div></td>
    <td><div class="cell-rating">${p.dup != null ? duplicationRing(p.dup, 20) : ''}<span>${pct(p.dup)}</span></div></td>
    <td title="${full(p.ncloc)}">${compact(p.ncloc)}</td>
    <td class="nowrap">${p.analysisDate ? fmtShortDate(p.analysisDate) : `<span class="muted">${t('never')}</span>`}</td>
  </tr>`).join('') || `<tr><td colspan="11" class="muted center">${t('noResults')}</td></tr>`;

  $$('th[data-sort]').forEach((th) => th.classList.toggle('sorted', th.dataset.sort === state.sort.key));
  updateSelectionUi(list);
}

function updateSelectionUi(list = filteredProjects()) {
  const n = state.selected.size;
  $('#pdfSelectedBtn').textContent = t('pdfSelected', { n });
  $('#pdfSelectedBtn').disabled = n === 0;
  const selectable = list.filter((p) => p.analysisDate);
  $('#selectAll').checked = selectable.length > 0 && selectable.every((p) => state.selected.has(p.key));
}

// analysisKey (opcional): abre directamente un análisis anterior (solo con un proyecto).
async function openReports(keys, analysisKey = null) {
  state.reportKeys = keys;
  const activityCount = Number($('#activityCount').value);
  const container = $('#reportContainer');
  container.innerHTML = '';
  show('reportView');
  const errors = [];
  for (let i = 0; i < keys.length; i++) {
    loading(true, keys.length > 1 ? t('loadingReportI', { i: i + 1, n: keys.length }) : t('loadingReport'));
    try {
      const data = await fetchReport(keys[i]);
      const wrap = document.createElement('div');
      wrap.className = 'report-page';
      wrap._report = { data, view: { analysisKey: keys.length === 1 ? analysisKey : null, graphType: 'issues', tab: 'new', activityCount } };
      container.appendChild(wrap);
      await renderReport(wrap);
    } catch (e) {
      errors.push(`${keys[i]}: ${e.message}`);
    }
  }
  loading(false);
  stampPrintDate();
  if (errors.length) toast(t('loadFail', { e: errors.join('; ') }));
}

function stampPrintDate() {
  const txt = t('generated', { d: fmtDate(new Date().toISOString(), true), u: sonarUrl() });
  $$('.gen-date, .print-meta').forEach((el) => (el.textContent = txt));
}

function printPdf(fileName) {
  stampPrintDate();
  const prev = document.title;
  document.title = fileName; // nombre sugerido del archivo PDF
  // En impresión se muestran ambos paneles (código nuevo y general).
  document.body.classList.add('printing');
  setTimeout(() => {
    window.print();
    document.title = prev;
    document.body.classList.remove('printing');
  }, 50);
}

const today = () => new Date().toISOString().slice(0, 10);

/* ============================== Eventos ============================== */
function bind() {
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#loginError').hidden = true;
    state.token = $('#tokenInput').value.trim();
    const url = $('#urlInput').value.trim().replace(/\/+$/, '');
    state.url = url === state.config.sonarUrl ? '' : url;
    state.url ? localStorage.setItem('sonarUrl', state.url) : localStorage.removeItem('sonarUrl');
    sessionStorage.setItem('sonarToken', state.token);
    if ($('#rememberToken').checked) localStorage.setItem('sonarToken', state.token);
    state.reportCache.clear();
    await connect();
  });

  $('#logoutBtn').addEventListener('click', () => {
    state.token = '';
    sessionStorage.removeItem('sonarToken');
    localStorage.removeItem('sonarToken');
    state.reportCache.clear();
    $('#tokenInput').value = '';
    show('loginView');
  });

  $('#langBtn').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'es' : 'en';
    localStorage.setItem('sonarLang', state.lang);
    applyI18n();
    if (!$('#projectsView').hidden) renderProjects();
    $$('.report-page').forEach((wrap) => renderReport(wrap));
  });

  $('#brandHome').addEventListener('click', () => { if (state.projects.length) show('projectsView'); });
  $('#backBtn').addEventListener('click', () => show('projectsView'));
  $('#searchInput').addEventListener('input', renderProjects);
  $('#qgFilter').addEventListener('change', renderProjects);

  $$('th[data-sort]').forEach((th) => th.addEventListener('click', () => {
    const k = th.dataset.sort;
    state.sort = { key: k, dir: state.sort.key === k ? -state.sort.dir : 1 };
    renderProjects();
  }));

  $('#projectsBody').addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-key]');
    if (!tr) return;
    if (e.target.classList.contains('sel')) {
      e.target.checked ? state.selected.add(tr.dataset.key) : state.selected.delete(tr.dataset.key);
      updateSelectionUi();
    } else if (e.target.closest('.proj-link')) {
      e.preventDefault();
      openReports([tr.dataset.key]);
    }
  });

  $('#selectAll').addEventListener('change', (e) => {
    filteredProjects().filter((p) => p.analysisDate).forEach((p) => (e.target.checked ? state.selected.add(p.key) : state.selected.delete(p.key)));
    renderProjects();
  });

  $('#pdfSummaryBtn').addEventListener('click', () => printPdf(`sonar-resumen-${today()}`));

  $('#pdfSelectedBtn').addEventListener('click', async () => {
    const keys = state.projects.filter((p) => state.selected.has(p.key)).map((p) => p.key);
    await openReports(keys);
    printPdf(keys.length === 1 ? `sonar-${keys[0]}-${today()}` : `sonar-reporte-${keys.length}-proyectos-${today()}`);
  });

  $('#pdfReportBtn').addEventListener('click', () => {
    const keys = state.reportKeys;
    const snap = $('.report-page')?._report?.snap;
    const suffix = keys.length === 1 && snap && !snap.isLatest
      ? `analisis-${snap.number}${snap.version ? '-v' + snap.version : ''}-${snap.date.slice(0, 10)}`
      : today();
    printPdf(keys.length === 1 ? `sonar-${keys[0]}-${suffix}` : `sonar-reporte-${keys.length}-proyectos-${today()}`);
  });

  $('#activityCount').addEventListener('change', () => {
    $$('.report-page').forEach((wrap) => {
      wrap._report.view.activityCount = Number($('#activityCount').value);
      renderReport(wrap);
    });
  });

  // Configuración de impresión/PDF (compartida entre la vista de proyectos y la de reporte)
  const syncPrintOpts = () => $$('.popt').forEach((cb) => { cb.checked = printOpts[cb.dataset.opt]; });
  syncPrintOpts();
  $$('.print-settings-toggle').forEach((btn) => btn.addEventListener('click', () => {
    const panel = btn.parentElement.querySelector('.print-settings');
    const wasHidden = panel.hidden;
    $$('.print-settings').forEach((p) => { p.hidden = true; });
    if (wasHidden) { syncPrintOpts(); panel.hidden = false; }
  }));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.print-settings-wrap')) $$('.print-settings').forEach((p) => { p.hidden = true; });
  });
  $$('.popt').forEach((cb) => cb.addEventListener('change', () => {
    printOpts[cb.dataset.opt] = cb.checked;
    localStorage.setItem('sonarPrintOpts', JSON.stringify(printOpts));
    syncPrintOpts();
    $$('.report-page').forEach((wrap) => renderReport(wrap));
  }));

  // Modal de detalle de hotspots
  $('#hotspotModalClose').addEventListener('click', closeHotspotModal);
  $('#hotspotModal').addEventListener('click', (e) => { if (e.target.id === 'hotspotModal') closeHotspotModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeHotspotModal(); $$('.print-settings').forEach((p) => { p.hidden = true; }); } });
}

/* ============================== Consola de logs ============================== */
// Los registros los produce el backend (applog.rs) y se ven en un panel desplegable;
// la pantalla también registra sus propios errores para poder diagnosticar problemas.
const logState = { open: false, entries: [], file: '', header: '', errors: 0 };

async function refreshLogs() {
  try {
    const snap = await invokeTauri('get_logs');
    logState.entries = snap.entries || [];
    logState.file = snap.file || '';
    logState.header = snap.header || '';
    const errors = logState.entries.filter((e) => e.level === 'ERROR').length;
    if (errors > logState.errors && !logState.open) $('#logToggle').classList.add('alert');
    logState.errors = errors;
    if (logState.open) renderLogs();
  } catch { /* la app aún está arrancando */ }
}

function renderLogs() {
  const rows = logState.entries.map((e) => {
    const cls = e.level === 'ERROR' ? 'log-error' : e.level === 'WARN' ? 'log-warn' : '';
    return `<div class="log-line ${cls}"><span class="log-time">${esc(e.time)}</span> <span class="log-src">[${esc(e.source)}]</span> ${esc(e.message)}</div>`;
  });
  $('#logBody').innerHTML = rows.length ? rows.join('') : `<div class="log-line muted">${t('logEmpty')}</div>`;
  $('#logCount').textContent = t('logCount', { n: logState.entries.length });
  $('#logMeta').textContent = [logState.header, logState.file && t('logFile', { f: logState.file })].filter(Boolean).join(' · ');
  $('#logBody').scrollTop = $('#logBody').scrollHeight;
}

function setLogsOpen(open) {
  logState.open = open;
  $('#logDrawer').hidden = !open;
  $('#logToggle').classList.toggle('active', open);
  if (open) {
    $('#logToggle').classList.remove('alert');
    renderLogs();
  }
}

function logFromUi(level, source, message) {
  invokeTauri('log_from_ui', { level, source, message }).then(refreshLogs).catch(() => {});
}

function initLogs() {
  $('#logToggle').addEventListener('click', () => setLogsOpen(!logState.open));
  $('#logCloseBtn').addEventListener('click', () => setLogsOpen(false));
  $('#logClearBtn').addEventListener('click', async () => {
    try { await invokeTauri('clear_logs'); } catch { /* sin app */ }
    refreshLogs();
  });
  window.addEventListener('error', (e) => {
    logFromUi('error', t('screenSrc'), `${e.message}${e.filename ? ` (${e.filename}:${e.lineno})` : ''}`);
  });
  window.addEventListener('unhandledrejection', (e) => {
    logFromUi('error', t('screenSrc'), t('promRejected', { r: e.reason?.message || e.reason }));
  });
  // Ventana de app: sin menú de clic derecho ni atajos de herramientas de desarrollo.
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    const block = k === 'f12'
      || (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(k))
      || (e.ctrlKey && k === 'u')
      || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k));
    if (block) { e.preventDefault(); e.stopPropagation(); }
  });
  refreshLogs();
  setInterval(refreshLogs, 2500);
}

/* ============================== Inicio ============================== */
(async function init() {
  applyI18n();
  initLogs();
  bind();
  try {
    state.config = await invokeTauri('get_config');
  } catch { /* usa valores por defecto */ }
  $('#serverLabel').textContent = sonarUrl() || '';
  if (state.token || canUseEnvToken()) {
    // Enlace directo: #/project/<key>[,<key2>...]
    if (await connect()) {
      // Enlace a un análisis anterior: #/project/<key>/analysis/<analysisKey>
      const m = location.hash.match(/^#\/project\/([^/]+)(?:\/analysis\/(.+))?$/);
      if (m) await openReports(decodeURIComponent(m[1]).split(','), m[2] ? decodeURIComponent(m[2]) : null);
    }
  } else {
    show('loginView');
  }
})();
