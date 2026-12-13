/**
 * === AMÉLIORATION AJOUTÉE (rapport d'investigation structuré) ===
 *
 * Sur demande explicite : rédaction du rapport d'investigation selon le
 * modèle de la DARC — en-tête (référence, objet, destinataires, auteur,
 * statut, date), puis sections 1 à 8 et annexes. Remplace à l'affichage la
 * modale « Rédiger le rapport » (zone de texte unique), conservée dans le
 * code. L'import d'un rapport en fichier reste possible.
 *
 * Sections à listes (objectifs, travaux, limites, travaux restants,
 * annexes), sous-parties de constatations (5.1, 5.2…), points de conclusion
 * à intitulé et tableau des recommandations (responsable, échéance).
 */
import React, { useState } from 'react';
import { FileText, Paperclip, Plus, Printer, Trash2, X } from 'lucide-react';
import type { AlertRecord, EvidenceFile } from '../../types';
import {
  findingNumber,
  sectionNumber,
  type ReportConclusion,
  type ReportFinding,
  type ReportPerson,
  type ReportRecommendation,
  type StructuredInvestigationReport,
} from '../../domain/investigationReport';
import { formatFileSize } from '../ui/fileSize';

interface StructuredReportEditorProps {
  t: Record<string, string>;
  selectedAlert: AlertRecord;
  initial: StructuredInvestigationReport;
  reportFile: EvidenceFile | undefined;
  setReportFile: (v: EvidenceFile | undefined) => void;
  reportFileInputRef: React.RefObject<HTMLInputElement>;
  handleImportReportFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSave: (report: StructuredInvestigationReport) => void;
  onPrint: (report: StructuredInvestigationReport) => void;
}

const input = 'w-full px-3 py-2 rounded border border-slate-300 bg-white text-[13px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1449B0]/30 focus:border-[#1449B0]';
const area = `${input} leading-relaxed`;
const addBtn = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold text-[#1449B0] hover:bg-[#EEF3FB]';
const removeBtn = 'shrink-0 w-8 h-8 rounded flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50';

/** Titre de section numéroté, comme dans le rapport imprimé. */
const SectionTitle: React.FC<{ n?: string; children: React.ReactNode }> = ({ n, children }) => (
  <h3 className="text-[15px] font-extrabold text-[#0B2545]">
    {n && <span className="tabular-nums mr-1.5">{n}</span>}
    {children}
  </h3>
);

/** Liste de lignes de texte (objectifs, limites…). */
const LineList: React.FC<{
  items: string[];
  onChange: (v: string[]) => void;
  t: Record<string, string>;
  id: string;
  multiline?: boolean;
}> = ({ items, onChange, t, id, multiline }) => (
  <div className="space-y-2">
    {items.map((v, i) => (
      <div key={i} className="flex items-start gap-2">
        <span aria-hidden="true" className="mt-2.5 w-1.5 h-1.5 rounded bg-[#1449B0] shrink-0" />
        {multiline ? (
          <textarea id={`${id}-${i}`} rows={2} className={area} value={v} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
        ) : (
          <input id={`${id}-${i}`} className={input} value={v} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
        )}
        <button type="button" className={removeBtn} onClick={() => onChange(items.filter((_, j) => j !== i))} title={t.irpt_remove} aria-label={t.irpt_remove}>
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    ))}
    <button type="button" className={addBtn} onClick={() => onChange([...items, ''])}>
      <Plus className="w-3.5 h-3.5" />
      {t.irpt_add_line}
    </button>
  </div>
);

export const StructuredReportEditor: React.FC<StructuredReportEditorProps> = ({
  t,
  selectedAlert,
  initial,
  reportFile,
  setReportFile,
  reportFileInputRef,
  handleImportReportFile,
  onCancel,
  onSave,
  onPrint,
}) => {
  const [r, setR] = useState<StructuredInvestigationReport>(initial);
  const set = <K extends keyof StructuredInvestigationReport>(k: K, v: StructuredInvestigationReport[K]) => setR((cur) => ({ ...cur, [k]: v }));
  const setAt = <T,>(list: T[], i: number, patch: Partial<T>): T[] => list.map((x, j) => (j === i ? { ...x, ...patch } : x));

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-stretch justify-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="irpt-editor-title">
      <div className="bg-[#F4F6FA] w-full max-w-4xl flex flex-col sm:rounded overflow-hidden">
        {/* Barre de titre */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 bg-white">
          <div className="min-w-0">
            <h2 id="irpt-editor-title" className="text-base font-extrabold text-[#0B2545]">
              {t.irpt_editor_title} — {selectedAlert.trackingNumber}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{t.irpt_editor_desc}</p>
          </div>
          <button type="button" onClick={onCancel} className="shrink-0 w-9 h-9 rounded flex items-center justify-center text-slate-500 hover:bg-slate-100" aria-label={t.btn_cancel}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-5">
          {/* En-tête du rapport (cartouche) */}
          <section className="rounded bg-white p-5 space-y-4">
            <SectionTitle>{t.irpt_cartouche}</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-slate-600">
                {t.irpt_reference}
                <input id="irpt-reference" className={`${input} mt-1`} value={r.reference} onChange={(e) => set('reference', e.target.value)} />
              </label>
              <label className="block text-xs font-semibold text-slate-600">
                {t.irpt_date}
                <input id="irpt-date" type="date" className={`${input} mt-1`} value={r.date} onChange={(e) => set('date', e.target.value)} />
              </label>
            </div>
            <label className="block text-xs font-semibold text-slate-600">
              {t.irpt_subject}
              <input id="irpt-subject" className={`${input} mt-1`} value={r.subject} onChange={(e) => set('subject', e.target.value)} />
            </label>
            <fieldset>
              <legend className="text-xs font-semibold text-slate-600">{t.irpt_status}</legend>
              <div className="mt-1 inline-flex rounded bg-slate-100 p-1">
                {(['preliminary', 'final'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={r.status === s}
                    onClick={() => set('status', s)}
                    className={`px-3 py-1.5 rounded text-xs font-bold ${r.status === s ? 'bg-white text-[#0B2545] shadow-sm' : 'text-slate-500 hover:text-[#0B2545]'}`}
                  >
                    {s === 'final' ? t.irpt_status_final : t.irpt_status_preliminary}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <p className="text-xs font-semibold text-slate-600">{t.irpt_to}</p>
              <p className="text-[11px] text-slate-500">{t.irpt_recipients_hint}</p>
              <div className="mt-2 space-y-2">
                {r.recipients.map((p, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1.4fr_auto] gap-2 items-center">
                    <input id={`irpt-to-name-${i}`} className={input} placeholder={t.irpt_name} aria-label={t.irpt_name} value={p.name} onChange={(e) => set('recipients', setAt<ReportPerson>(r.recipients, i, { name: e.target.value }))} />
                    <input id={`irpt-to-title-${i}`} className={input} placeholder={t.irpt_function} aria-label={t.irpt_function} value={p.title} onChange={(e) => set('recipients', setAt<ReportPerson>(r.recipients, i, { title: e.target.value }))} />
                    <button type="button" className={removeBtn} onClick={() => set('recipients', r.recipients.filter((_, j) => j !== i))} aria-label={t.irpt_remove} title={t.irpt_remove}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button type="button" className={addBtn} onClick={() => set('recipients', [...r.recipients, { name: '', title: '' }])}>
                  <Plus className="w-3.5 h-3.5" />
                  {t.irpt_add_recipient}
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600">{t.irpt_from}</p>
              <div className="mt-2 grid grid-cols-[1fr_1.4fr] gap-2">
                <input id="irpt-from-name" className={input} placeholder={t.irpt_name} aria-label={t.irpt_name} value={r.author.name} onChange={(e) => set('author', { ...r.author, name: e.target.value })} />
                <input id="irpt-from-title" className={input} placeholder={t.irpt_function} aria-label={t.irpt_function} value={r.author.title} onChange={(e) => set('author', { ...r.author, title: e.target.value })} />
              </div>
            </div>
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('background')}>{t.irpt_s1}</SectionTitle>
            <textarea id="irpt-background" rows={6} className={area} placeholder={t.irpt_bg_hint} value={r.background} onChange={(e) => set('background', e.target.value)} />
          </section>

          {/* === AMÉLIORATION AJOUTÉE (résumé synoptique / executive summary) === */}
          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('summary')}>{t.irpt_summary}</SectionTitle>
            <textarea id="irpt-summary" rows={8} className={area} placeholder={t.irpt_summary_hint} value={r.executiveSummary} onChange={(e) => set('executiveSummary', e.target.value)} />
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('objectives')}>{t.irpt_s2}</SectionTitle>
            <p className="text-xs font-semibold text-slate-600">{t.irpt_s2_objectives}</p>
            <LineList id="irpt-objective" items={r.objectives} onChange={(v) => set('objectives', v)} t={t} />
            <p className="pt-2 text-xs font-semibold text-slate-600">{t.irpt_s2_work}</p>
            <LineList id="irpt-work" items={r.workPerformed} onChange={(v) => set('workPerformed', v)} t={t} />
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('scope')}>{t.irpt_s3}</SectionTitle>
            <textarea id="irpt-scope" rows={4} className={area} placeholder={t.irpt_scope_hint} value={r.scope} onChange={(e) => set('scope', e.target.value)} />
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('limitations')}>{t.irpt_s4}</SectionTitle>
            <LineList id="irpt-limitation" items={r.limitations} onChange={(v) => set('limitations', v)} t={t} multiline />
          </section>

          <section className="rounded bg-white p-5 space-y-4">
            <SectionTitle n={sectionNumber('findings')}>{t.irpt_s5}</SectionTitle>
            {r.findings.map((f, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-10 shrink-0 text-sm font-extrabold text-[#0B2545] tabular-nums">{findingNumber(i)}</span>
                  <input id={`irpt-finding-title-${i}`} className={`${input} font-semibold`} placeholder={t.irpt_finding_title} aria-label={t.irpt_finding_title} value={f.title} onChange={(e) => set('findings', setAt<ReportFinding>(r.findings, i, { title: e.target.value }))} />
                  <button type="button" className={removeBtn} onClick={() => set('findings', r.findings.filter((_, j) => j !== i))} aria-label={t.irpt_remove} title={t.irpt_remove}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea id={`irpt-finding-body-${i}`} rows={6} className={`${area} sm:ml-12 sm:w-[calc(100%-5.5rem)]`} placeholder={t.irpt_finding_body} aria-label={t.irpt_finding_body} value={f.body} onChange={(e) => set('findings', setAt<ReportFinding>(r.findings, i, { body: e.target.value }))} />
              </div>
            ))}
            <button type="button" className={addBtn} onClick={() => set('findings', [...r.findings, { title: '', body: '' }])}>
              <Plus className="w-3.5 h-3.5" />
              {t.irpt_add_finding}
            </button>
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('conclusion')}>{t.irpt_s6}</SectionTitle>
            {r.conclusions.map((c, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="flex-1 space-y-2">
                  <input id={`irpt-conclusion-lead-${i}`} className={`${input} font-semibold`} placeholder={t.irpt_conclusion_lead} aria-label={t.irpt_conclusion_lead} value={c.lead} onChange={(e) => set('conclusions', setAt<ReportConclusion>(r.conclusions, i, { lead: e.target.value }))} />
                  <textarea id={`irpt-conclusion-body-${i}`} rows={3} className={area} placeholder={t.irpt_conclusion_body} aria-label={t.irpt_conclusion_body} value={c.body} onChange={(e) => set('conclusions', setAt<ReportConclusion>(r.conclusions, i, { body: e.target.value }))} />
                </div>
                <button type="button" className={removeBtn} onClick={() => set('conclusions', r.conclusions.filter((_, j) => j !== i))} aria-label={t.irpt_remove} title={t.irpt_remove}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button type="button" className={addBtn} onClick={() => set('conclusions', [...r.conclusions, { lead: '', body: '' }])}>
              <Plus className="w-3.5 h-3.5" />
              {t.irpt_add_conclusion}
            </button>
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('recommendations')}>{t.irpt_s7}</SectionTitle>
            {r.recommendations.length > 0 && (
              <div className="hidden sm:grid grid-cols-[2fr_1.2fr_9rem_2rem] gap-2 text-[11px] font-semibold text-slate-500">
                <span>{t.irpt_reco_text}</span>
                <span>{t.irpt_s7_owner}</span>
                <span>{t.irpt_s7_deadline}</span>
                <span />
              </div>
            )}
            {r.recommendations.map((x, i) => (
              <div key={i} className="grid grid-cols-1 sm:grid-cols-[2fr_1.2fr_9rem_2rem] gap-2 items-start">
                <textarea id={`irpt-reco-text-${i}`} rows={2} className={area} aria-label={t.irpt_reco_text} placeholder={t.irpt_reco_text} value={x.text} onChange={(e) => set('recommendations', setAt<ReportRecommendation>(r.recommendations, i, { text: e.target.value }))} />
                <input id={`irpt-reco-owner-${i}`} className={input} aria-label={t.irpt_s7_owner} placeholder={t.irpt_s7_owner} value={x.owner} onChange={(e) => set('recommendations', setAt<ReportRecommendation>(r.recommendations, i, { owner: e.target.value }))} />
                <input id={`irpt-reco-deadline-${i}`} type="date" className={input} aria-label={t.irpt_s7_deadline} value={x.deadline} onChange={(e) => set('recommendations', setAt<ReportRecommendation>(r.recommendations, i, { deadline: e.target.value }))} />
                <button type="button" className={removeBtn} onClick={() => set('recommendations', r.recommendations.filter((_, j) => j !== i))} aria-label={t.irpt_remove} title={t.irpt_remove}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button type="button" className={addBtn} onClick={() => set('recommendations', [...r.recommendations, { text: '', owner: '', deadline: '' }])}>
              <Plus className="w-3.5 h-3.5" />
              {t.irpt_add_recommendation}
            </button>
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle n={sectionNumber('outstandingWork')}>{t.irpt_s8}</SectionTitle>
            <LineList id="irpt-outstanding" items={r.outstandingWork} onChange={(v) => set('outstandingWork', v)} t={t} />
          </section>

          <section className="rounded bg-white p-5 space-y-3">
            <SectionTitle>{t.irpt_annexes}</SectionTitle>
            <LineList id="irpt-annex" items={r.annexes} onChange={(v) => set('annexes', v)} t={t} />
          </section>

          {/* Import d'un rapport en fichier (inchangé) */}
          <section className="rounded bg-white p-5 space-y-2">
            <p className="text-xs font-semibold text-slate-600">{t.irpt_file}</p>
            {reportFile ? (
              <div className="flex items-center gap-2.5 p-2.5 rounded bg-slate-50">
                <span className="w-8 h-8 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-medium text-slate-800 block truncate">{reportFile.name}</span>
                  <span className="text-[11px] text-slate-400">{formatFileSize(reportFile.size)}</span>
                </div>
                <button type="button" onClick={() => setReportFile(undefined)} className={removeBtn} title={t.report_modal_remove_file} aria-label={t.report_modal_remove_file}>
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => reportFileInputRef.current?.click()} className={addBtn}>
                <Paperclip className="w-3.5 h-3.5" />
                {t.report_modal_import_btn}
              </button>
            )}
            <input id="report-file-input" ref={reportFileInputRef} type="file" className="hidden" onChange={handleImportReportFile} />
          </section>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 px-5 sm:px-7 py-3 bg-white">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded text-sm font-semibold text-slate-600 hover:bg-slate-100">
            {t.btn_cancel}
          </button>
          <button type="button" id="btn-report-print" onClick={() => onPrint(r)} className="inline-flex items-center gap-2 px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-700">
            <Printer className="w-4 h-4" />
            {t.irpt_print}
          </button>
          <button type="button" id="btn-report-submit" onClick={() => onSave(r)} className="px-4 py-2 rounded bg-[#1449B0] hover:bg-[#0B2545] text-sm font-bold text-white">
            {t.irpt_save}
          </button>
        </div>
      </div>
    </div>
  );
};
