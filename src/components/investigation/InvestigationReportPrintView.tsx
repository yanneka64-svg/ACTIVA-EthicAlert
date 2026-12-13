/**
 * === AMÉLIORATION AJOUTÉE (rapport d'investigation structuré) ===
 *
 * Version imprimée (et « Enregistrer au format PDF ») du rapport
 * d'investigation, au format des rapports de la DARC :
 * - en-tête de chaque page : « ACTIVA INSURANCE GROUP – DARC | Strictement
 *   confidentiel – Diffusion restreinte » ;
 * - titre (préliminaire / final) puis cartouche : référence, objet,
 *   destinataires, auteur, statut, date ;
 * - sections 1 à 8 numérotées, constatations 5.1, 5.2…, conclusion à
 *   intitulés en gras, tableau des recommandations, annexes ;
 * - pied de chaque page : « référence – objet » et « Page n / total ».
 *
 * Même mécanisme d'impression que CaseReportPrintView (`.print-only`,
 * index.css) : seul ce contenu est imprimé.
 */
import React from 'react';
import { ActivaLogo } from '../ui/ActivaLogo';
import { findingNumber, sectionNumber, type StructuredInvestigationReport } from '../../domain/investigationReport';

interface InvestigationReportPrintViewProps {
  report: StructuredInvestigationReport;
  t: Record<string, string>;
  locale: string;
}

/** Texte saisi → paragraphes (lignes vides = nouveau paragraphe). */
const Paragraphs: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p, i) => (
        <p key={i} className="mb-2 text-justify whitespace-pre-line">
          {p}
        </p>
      ))}
  </>
);

const Bullets: React.FC<{ items: string[] }> = ({ items }) =>
  items.length ? (
    <ul className="mb-2 ml-5 list-disc space-y-1">
      {items.map((x, i) => (
        <li key={i} className="pl-1">
          {x}
        </li>
      ))}
    </ul>
  ) : null;

const H1: React.FC<{ n?: string; children: React.ReactNode }> = ({ n, children }) => (
  <h2 className="mt-6 mb-2 text-[13px] font-bold text-[#0B2545] break-after-avoid">
    {n && <span className="mr-1">{n}</span>}
    {children}
  </h2>
);

/** Échappement d'une valeur placée dans une chaîne CSS (`content: "…"`). */
const cssString = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]+/g, ' ')}"`;

const formatDate = (iso: string, locale: string) => {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};
const formatShortDate = (iso: string, locale: string) => {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(locale, { timeZone: 'UTC' });
};

export const InvestigationReportPrintView: React.FC<InvestigationReportPrintViewProps> = ({ report: r, t, locale }) => {
  const title = r.status === 'final' ? t.irpt_title_final : t.irpt_title_preliminary;
  const footer = [r.reference, r.subject].filter(Boolean).join(' – ');
  const person = (p: { name: string; title: string }) => [p.name, p.title].filter(Boolean).join(' – ');
  const rows: [string, string][] = [
    [t.irpt_reference, r.reference],
    [t.irpt_subject, r.subject],
    ...r.recipients.map((p) => [t.irpt_to, person(p)] as [string, string]),
    [t.irpt_from, person(r.author)],
    [t.irpt_status, r.status === 'final' ? t.irpt_status_final : t.irpt_status_preliminary],
    [t.irpt_date, formatDate(r.date, locale)],
  ];

  return (
    <div className="print-only irpt-print bg-white text-slate-900 text-[11px] leading-relaxed">
      {/* En-tête et pied de page répétés sur chaque page imprimée. */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 2cm 1.8cm 2cm 1.8cm;
            @top-center { content: ${cssString(t.irpt_band)}; font-size: 8pt; color: #475569; }
            @bottom-left { content: ${cssString(footer)}; font-size: 8pt; color: #475569; }
            @bottom-right { content: ${cssString(t.irpt_page)} " " counter(page) " / " counter(pages); font-size: 8pt; color: #475569; }
          }
          .irpt-print h2, .irpt-print h3 { break-after: avoid; }
          .irpt-print tr { break-inside: avoid; }
        }
      `}</style>

      <header className="flex items-start justify-between gap-6 mb-6">
        <ActivaLogo className="h-10" />
        {/* Bandeau déjà imprimé en en-tête de chaque page (@top-center) : masqué ici pour éviter le doublon. */}
        <p hidden className="text-[8pt] text-slate-500 text-right max-w-[60%]">{t.irpt_band}</p>
      </header>

      <h1 className="text-center text-[18px] font-extrabold text-[#0B2545] mb-5">{title}</h1>

      <table className="w-full border-collapse mb-6">
        <tbody>
          {rows.map(([k, v], i) => (
            <tr key={i} className="border-b border-slate-300">
              <th scope="row" className="w-40 py-1.5 pr-3 text-left align-top font-semibold bg-slate-50 pl-2">{k}</th>
              <td className="py-1.5 pl-3 align-top">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <H1 n={sectionNumber('background')}>{t.irpt_s1}</H1>
      <Paragraphs text={r.background} />

      {/* === AMÉLIORATION AJOUTÉE (résumé synoptique / executive summary) === */}
      <H1 n={sectionNumber('summary')}>{t.irpt_summary}</H1>
      <Paragraphs text={r.executiveSummary} />

      <H1 n={sectionNumber('objectives')}>{t.irpt_s2}</H1>
      {r.objectives.length > 0 && <p className="mb-1">{t.irpt_s2_objectives}</p>}
      <Bullets items={r.objectives} />
      {r.workPerformed.length > 0 && <p className="mb-1 mt-2">{t.irpt_s2_work}</p>}
      <Bullets items={r.workPerformed} />

      <H1 n={sectionNumber('scope')}>{t.irpt_s3}</H1>
      <Paragraphs text={r.scope} />

      <H1 n={sectionNumber('limitations')}>{t.irpt_s4}</H1>
      <Bullets items={r.limitations} />

      <H1 n={sectionNumber('findings')}>{t.irpt_s5}</H1>
      {r.findings.map((f, i) => (
        <section key={i}>
          <h3 className="mt-4 mb-1.5 text-[12px] font-bold text-[#0B2545]">
            <span className="mr-1">{findingNumber(i)}</span>
            {f.title}
          </h3>
          <Paragraphs text={f.body} />
        </section>
      ))}

      <H1 n={sectionNumber('conclusion')}>{t.irpt_s6}</H1>
      {r.conclusions.map((c, i) => (
        <p key={i} className="mb-2 text-justify whitespace-pre-line">
          {c.lead && <strong className="font-bold">{c.lead} : </strong>}
          {c.body}
        </p>
      ))}

      <H1 n={sectionNumber('recommendations')}>{t.irpt_s7}</H1>
      {r.recommendations.length > 0 && (
        <table className="w-full border-collapse mb-2">
          <thead>
            <tr className="border-b-2 border-slate-400 bg-slate-50 text-left">
              <th className="py-1.5 px-2 font-semibold">{t.irpt_s7}</th>
              <th className="py-1.5 px-2 font-semibold w-44">{t.irpt_s7_owner}</th>
              <th className="py-1.5 px-2 font-semibold w-24">{t.irpt_s7_deadline}</th>
            </tr>
          </thead>
          <tbody>
            {r.recommendations.map((x, i) => (
              <tr key={i} className="border-b border-slate-300 align-top">
                <td className="py-1.5 px-2">{x.text}</td>
                <td className="py-1.5 px-2">{x.owner}</td>
                <td className="py-1.5 px-2 tabular-nums">{formatShortDate(x.deadline, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <H1 n={sectionNumber('outstandingWork')}>{t.irpt_s8}</H1>
      <Bullets items={r.outstandingWork} />

      {r.annexes.length > 0 && (
        <>
          <H1>{t.irpt_annexes}</H1>
          <ul className="space-y-1">
            {r.annexes.map((a, i) => (
              <li key={i}>
                {t.irpt_annex} {String(i + 1).padStart(2, '0')} – {a}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};
