/**
 * === AMÉLIORATION AJOUTÉE (rapport d'investigation structuré) ===
 *
 * Sur demande explicite : les rapports d'investigation suivent désormais la
 * forme des rapports de la DARC (modèle « Preliminary Investigation Report ») :
 *
 *   Cartouche : référence du dossier, objet, destinataires (« À »), auteur
 *   (« De »), statut (préliminaire / final), date.
 *   1. Contexte              5. Constatations (sous-parties 5.1, 5.2…)
 *   2. Objectifs et méthode  6. Conclusion (points avec intitulé en gras)
 *   3. Périmètre             7. Recommandations (recommandation / responsable / échéance)
 *   4. Limites               8. Travaux restant à réaliser
 *   Annexes
 *
 * Règles PURES (sans stockage ni Firebase), testées à part. Le rapport est
 * conservé en JSON dans `AlertRecord.investigationReportData` ; une version
 * texte (`reportToPlainText`) alimente le champ historique
 * `investigationReport`, qui conditionne toujours « Envoyer en revue ».
 *
 * Les destinataires proposés dépendent de la nature et de l'origine de
 * l'alerte (`suggestRecipients`) ; ils restent modifiables dans l'éditeur.
 */
import type { AlertRecord } from '../types';

export type ReportStatus = 'preliminary' | 'final';

export interface ReportPerson {
  name: string;
  title: string;
}

export interface ReportFinding {
  title: string;
  body: string;
}

export interface ReportConclusion {
  /** Intitulé en gras (« Couverture aux dates des soins », …). */
  lead: string;
  body: string;
}

export interface ReportRecommendation {
  text: string;
  owner: string;
  /** Échéance au format AAAA-MM-JJ (ou vide). */
  deadline: string;
}

export interface StructuredInvestigationReport {
  version: 1;
  status: ReportStatus;
  reference: string;
  subject: string;
  /** Date du rapport, AAAA-MM-JJ. */
  date: string;
  recipients: ReportPerson[];
  author: ReportPerson;
  background: string;
  // === AMÉLIORATION AJOUTÉE (résumé synoptique / executive summary) ===
  // Section 2 du rapport, juste après le contexte. Absent des rapports
  // enregistrés avant son ajout : lu comme une chaîne vide.
  executiveSummary: string;
  objectives: string[];
  workPerformed: string[];
  scope: string;
  limitations: string[];
  findings: ReportFinding[];
  conclusions: ReportConclusion[];
  recommendations: ReportRecommendation[];
  outstandingWork: string[];
  annexes: string[];
}

export type ReportLang = 'fr' | 'en' | 'pt';

/** Taille maximale du rapport sérialisé (identique côté serveur). */
export const REPORT_DATA_MAX_CHARS = 200000;
const LONG = 20000;
const SHORT = 300;
const MAX_ITEMS = 60;

// Libellés par défaut (titres de destinataires, phrases d'amorce), dans la
// langue de l'interface au moment de la création du rapport.
const DEFAULTS: Record<ReportLang, {
  deputyGroupGm: string;
  groupGm: string;
  entityGm: (entity: string) => string;
  groupHr: string;
  subject: (category: string, entity: string) => string;
  background: (date: string, channel: string, category: string, entity: string, country: string) => string;
  channels: Record<AlertRecord['channel'], string>;
  objective1: string;
  objective2: string;
  objective3: string;
  workEvidence: (n: number) => string;
  workInterviews: (n: number) => string;
}> = {
  fr: {
    deputyGroupGm: 'Directeur Général Adjoint du Groupe ACTIVA',
    groupGm: 'Directeur Général du Groupe ACTIVA',
    entityGm: (e) => `Directeur Général – ${e}`,
    groupHr: 'Directeur des Ressources Humaines du Groupe',
    subject: (c, e) => `${c} – ${e}`,
    background: (d, ch, c, e, co) => `Le ${d}, un signalement a été reçu ${ch} concernant des faits relevant de la catégorie « ${c} » au sein de ${e}${co ? ` (${co})` : ''}.`,
    channels: { web: 'via la plateforme en ligne', qr_code: 'via le code QR des affiches', direct: 'directement' },
    objective1: 'Vérifier si les faits signalés sont établis.',
    objective2: 'Déterminer les circonstances dans lesquelles ils se sont produits.',
    objective3: 'Déterminer, le cas échéant, les responsabilités des personnes concernées.',
    workEvidence: (n) => `Examen des ${n} pièce(s) transmise(s) au dossier`,
    workInterviews: (n) => `Conduite de ${n} entretien(s)`,
  },
  en: {
    deputyGroupGm: 'Deputy Group General Manager, ACTIVA Group',
    groupGm: 'Group General Manager, ACTIVA Group',
    entityGm: (e) => `General Manager – ${e}`,
    groupHr: 'Group Human Resources Director',
    subject: (c, e) => `${c} – ${e}`,
    background: (d, ch, c, e, co) => `On ${d}, a report was received ${ch} concerning matters in the category "${c}" within ${e}${co ? ` (${co})` : ''}.`,
    channels: { web: 'through the online platform', qr_code: 'through the poster QR code', direct: 'directly' },
    objective1: 'Verify whether the reported facts are substantiated.',
    objective2: 'Establish the circumstances in which they occurred.',
    objective3: 'Determine, where warranted, the responsibilities of the persons involved.',
    workEvidence: (n) => `Review of the ${n} document(s) submitted to the case`,
    workInterviews: (n) => `${n} interview(s) conducted`,
  },
  pt: {
    deputyGroupGm: 'Diretor-Geral Adjunto do Grupo ACTIVA',
    groupGm: 'Diretor-Geral do Grupo ACTIVA',
    entityGm: (e) => `Diretor-Geral – ${e}`,
    groupHr: 'Diretor de Recursos Humanos do Grupo',
    subject: (c, e) => `${c} – ${e}`,
    background: (d, ch, c, e, co) => `Em ${d}, foi recebida uma denúncia ${ch} relativa a factos da categoria «${c}» na ${e}${co ? ` (${co})` : ''}.`,
    channels: { web: 'através da plataforma online', qr_code: 'através do código QR dos cartazes', direct: 'diretamente' },
    objective1: 'Verificar se os factos denunciados estão comprovados.',
    objective2: 'Apurar as circunstâncias em que ocorreram.',
    objective3: 'Determinar, se for caso disso, as responsabilidades das pessoas envolvidas.',
    workEvidence: (n) => `Análise dos ${n} documento(s) juntos ao processo`,
    workInterviews: (n) => `Realização de ${n} entrevista(s)`,
  },
};

const HR_RE = /ressources humaines|human resources|recursos humanos|harc[eè]lement|discrimin|harass/i;
const SENIOR_RE = /directeur|director|diretor|\bdg\b|ceo|g[ée]n[ée]ral/i;
const GROUP_ENTITY_RE = /^(groupe|group|grupo)\b/i;

const dateOnly = (iso: string | undefined): string => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : new Date().toISOString().slice(0, 10));

const formatLongDate = (iso: string, lang: ReportLang): string => {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'pt' ? 'pt-PT' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};

/**
 * Destinataires proposés selon la nature et l'origine de l'alerte :
 * - toujours la Direction Générale Adjointe du Groupe ;
 * - la Direction Générale de l'entité d'origine (sauf alerte « Groupe ») ;
 * - la DRH Groupe pour les alertes relevant des ressources humaines ;
 * - la Direction Générale du Groupe si un dirigeant est mis en cause ou si
 *   le dossier a été escaladé.
 * Les noms sont laissés vides : ils sont saisis dans l'éditeur.
 */
export function suggestRecipients(alert: Pick<AlertRecord, 'category' | 'subCategory' | 'concernedEntity' | 'involvedPersons' | 'escalatedAt'>, lang: ReportLang): ReportPerson[] {
  const L = DEFAULTS[lang];
  const out: ReportPerson[] = [];
  const seniorImplicated = (alert.involvedPersons ?? []).some(
    (p) => p.hierarchyRole === 'Directeur+' || SENIOR_RE.test(p.position ?? '')
  );
  if (seniorImplicated || alert.escalatedAt) out.push({ name: '', title: L.groupGm });
  out.push({ name: '', title: L.deputyGroupGm });
  const entity = (alert.concernedEntity ?? '').trim();
  if (entity && !GROUP_ENTITY_RE.test(entity)) out.push({ name: '', title: L.entityGm(entity) });
  if (HR_RE.test(`${alert.category ?? ''} ${alert.subCategory ?? ''}`)) out.push({ name: '', title: L.groupHr });
  return out;
}

/** Rapport prérempli à partir des données du dossier. */
export function createDefaultReport(
  alert: AlertRecord,
  author: ReportPerson,
  lang: ReportLang,
  today: string = new Date().toISOString().slice(0, 10)
): StructuredInvestigationReport {
  const L = DEFAULTS[lang];
  const evidences = alert.evidences ?? [];
  const interviews = alert.interviews ?? [];
  const work: string[] = [];
  if (evidences.length) work.push(L.workEvidence(evidences.length));
  if (interviews.length) work.push(L.workInterviews(interviews.length));
  return {
    version: 1,
    status: 'preliminary',
    reference: alert.trackingNumber,
    subject: L.subject(alert.category, alert.concernedEntity),
    date: today,
    recipients: suggestRecipients(alert, lang),
    author,
    background: L.background(formatLongDate(dateOnly(alert.createdAt), lang), L.channels[alert.channel] ?? '', alert.category, alert.concernedEntity, alert.country),
    executiveSummary: '',
    objectives: [L.objective1, L.objective2, L.objective3],
    workPerformed: work,
    scope: '',
    limitations: [],
    findings: [{ title: '', body: '' }],
    conclusions: [],
    recommendations: (alert.correctiveMeasures ?? []).map((m) => ({
      text: m.title + (m.description ? ` — ${m.description}` : ''),
      owner: m.responsiblePerson ?? '',
      deadline: (m.dueDate ?? '').slice(0, 10),
    })),
    outstandingWork: [],
    annexes: evidences.map((e) => e.name),
  };
}

const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.slice(0, max) : '');
const strList = (v: unknown, max = LONG): string[] =>
  Array.isArray(v) ? v.slice(0, MAX_ITEMS).map((x) => str(x, max)) : [];
const person = (v: unknown): ReportPerson => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return { name: str(o.name, SHORT), title: str(o.title, SHORT) };
};

/** Lecture tolérante d'un rapport enregistré (JSON) ; `null` si absent ou illisible. */
export function parseReport(json: string | undefined | null): StructuredInvestigationReport | null {
  if (!json) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const list = <T>(v: unknown, map: (x: Record<string, unknown>) => T): T[] =>
    Array.isArray(v) ? v.slice(0, MAX_ITEMS).map((x) => map((x && typeof x === 'object' ? x : {}) as Record<string, unknown>)) : [];
  return {
    version: 1,
    status: o.status === 'final' ? 'final' : 'preliminary',
    reference: str(o.reference, SHORT),
    subject: str(o.subject, 1000),
    date: /^\d{4}-\d{2}-\d{2}$/.test(str(o.date, 10)) ? str(o.date, 10) : '',
    recipients: Array.isArray(o.recipients) ? o.recipients.slice(0, 20).map(person) : [],
    author: person(o.author),
    background: str(o.background, LONG),
    executiveSummary: str(o.executiveSummary, LONG),
    objectives: strList(o.objectives),
    workPerformed: strList(o.workPerformed),
    scope: str(o.scope, LONG),
    limitations: strList(o.limitations),
    findings: list(o.findings, (x) => ({ title: str(x.title, 1000), body: str(x.body, LONG) })),
    conclusions: list(o.conclusions, (x) => ({ lead: str(x.lead, 1000), body: str(x.body, LONG) })),
    recommendations: list(o.recommendations, (x) => ({ text: str(x.text, 4000), owner: str(x.owner, SHORT), deadline: str(x.deadline, 10) })),
    outstandingWork: strList(o.outstandingWork),
    annexes: strList(o.annexes, 1000),
  };
}

/** Sérialisation pour l'enregistrement ; lignes vides retirées. */
export function serializeReport(r: StructuredInvestigationReport): string {
  const clean = (l: string[]) => l.map((s) => s.trim()).filter(Boolean);
  const out: StructuredInvestigationReport = {
    ...r,
    recipients: r.recipients.filter((p) => p.name.trim() || p.title.trim()),
    objectives: clean(r.objectives),
    workPerformed: clean(r.workPerformed),
    limitations: clean(r.limitations),
    findings: r.findings.filter((f) => f.title.trim() || f.body.trim()),
    conclusions: r.conclusions.filter((c) => c.lead.trim() || c.body.trim()),
    recommendations: r.recommendations.filter((x) => x.text.trim()),
    outstandingWork: clean(r.outstandingWork),
    annexes: clean(r.annexes),
  };
  return JSON.stringify(out);
}

/** Vrai si le rapport ne contient encore aucune constatation ni conclusion rédigée. */
export function isReportDraftEmpty(r: StructuredInvestigationReport): boolean {
  return !r.findings.some((f) => f.body.trim()) && !r.conclusions.some((c) => c.body.trim() || c.lead.trim());
}

/** Libellés des sections, fournis par l'interface (FR/EN/PT). */
export interface ReportSectionLabels {
  title_preliminary: string;
  title_final: string;
  reference: string;
  subject: string;
  to: string;
  from: string;
  status: string;
  date: string;
  s1: string;
  /** Résumé synoptique (executive summary). */
  summary: string;
  s2: string;
  s2_objectives: string;
  s2_work: string;
  s3: string;
  s4: string;
  s5: string;
  s6: string;
  s7: string;
  s7_owner: string;
  s7_deadline: string;
  s8: string;
  annexes: string;
  annex: string;
}

// === AMÉLIORATION AJOUTÉE (résumé synoptique) === Numéro de chaque section
// du rapport, en un seul endroit : l'éditeur, l'impression et la version texte
// partagent ainsi la même numérotation.
export const REPORT_SECTION_NUMBERS = {
  background: 1,
  summary: 2,
  objectives: 3,
  scope: 4,
  limitations: 5,
  findings: 6,
  conclusion: 7,
  recommendations: 8,
  outstandingWork: 9,
} as const;
export type ReportSectionKey = keyof typeof REPORT_SECTION_NUMBERS;
/** Libellé numéroté d'une section : « 1. », « 2. »… */
export const sectionNumber = (key: ReportSectionKey): string => `${REPORT_SECTION_NUMBERS[key]}.`;

/** Numérotation des sous-parties de constatations : « 6.1. », « 6.2. »… */
export const findingNumber = (i: number): string => `${REPORT_SECTION_NUMBERS.findings}.${i + 1}.`;

/**
 * Version texte du rapport (champ historique `investigationReport`) : même
 * plan, lisible dans l'aperçu du dossier et par les anciennes versions.
 */
export function reportToPlainText(r: StructuredInvestigationReport, L: ReportSectionLabels): string {
  const lines: string[] = [];
  const bullet = (l: string[]) => l.filter(Boolean).forEach((x) => lines.push(`• ${x}`));
  lines.push(r.status === 'final' ? L.title_final : L.title_preliminary);
  lines.push(`${L.reference} : ${r.reference}`);
  if (r.subject) lines.push(`${L.subject} : ${r.subject}`);
  r.recipients.forEach((p) => lines.push(`${L.to} : ${[p.name, p.title].filter(Boolean).join(' – ')}`));
  if (r.author.name || r.author.title) lines.push(`${L.from} : ${[r.author.name, r.author.title].filter(Boolean).join(' – ')}`);
  if (r.date) lines.push(`${L.date} : ${r.date}`);
  const section = (title: string, body?: string) => {
    lines.push('', title);
    if (body) lines.push(body);
  };
  const N = sectionNumber;
  section(`${N('background')} ${L.s1}`, r.background);
  section(`${N('summary')} ${L.summary}`, r.executiveSummary);
  section(`${N('objectives')} ${L.s2}`);
  if (r.objectives.length) {
    lines.push(L.s2_objectives);
    bullet(r.objectives);
  }
  if (r.workPerformed.length) {
    lines.push(L.s2_work);
    bullet(r.workPerformed);
  }
  section(`${N('scope')} ${L.s3}`, r.scope);
  section(`${N('limitations')} ${L.s4}`);
  bullet(r.limitations);
  section(`${N('findings')} ${L.s5}`);
  r.findings.forEach((f, i) => {
    lines.push(`${findingNumber(i)} ${f.title}`.trim());
    if (f.body) lines.push(f.body);
  });
  section(`${N('conclusion')} ${L.s6}`);
  r.conclusions.forEach((c) => lines.push(c.lead ? `${c.lead} : ${c.body}` : c.body));
  section(`${N('recommendations')} ${L.s7}`);
  r.recommendations.forEach((x) => lines.push(`• ${x.text}${x.owner ? ` — ${L.s7_owner} : ${x.owner}` : ''}${x.deadline ? ` — ${L.s7_deadline} : ${x.deadline}` : ''}`));
  section(`${N('outstandingWork')} ${L.s8}`);
  bullet(r.outstandingWork);
  if (r.annexes.length) {
    section(L.annexes);
    r.annexes.forEach((a, i) => lines.push(`${L.annex} ${String(i + 1).padStart(2, '0')} – ${a}`));
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, LONG);
}
