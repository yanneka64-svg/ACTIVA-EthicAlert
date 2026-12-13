// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === surtitres masqués (attribut `hidden`).
/**
 * === AMÉLIORATION AJOUTÉE (accueil réorganisé — standards des plateformes
 * d'alerte de référence) ===
 *
 * Sur demande explicite (« revoir toutes les pages et l'organisation des
 * informations »), la page d'accueil suit désormais le parcours qu'on
 * retrouve sur les plateformes d'alerte éthique les plus abouties :
 *
 *   1. Signaler / suivre (haut de page, inchangé)
 *   2. Garanties (inchangé)
 *   3. Comment ça marche ? (inchangé)
 *   4. Que pouvez-vous signaler ?   ← `HomeTopicsSection`
 *   5. Les réponses essentielles     ← `HomeFaqPreview`
 *   6. Bandeau de clôture            ← `HomeClosingBand`
 *
 * Le visiteur trouve ainsi, dans l'ordre, l'action, la confiance, le
 * déroulé, le périmètre, les réponses aux doutes, puis une dernière
 * invitation à agir. Aucun texte existant n'est retiré ; les sections
 * réutilisent les clés de la FAQ et du bandeau d'appel à l'action.
 */
import React from 'react';
import {
  ArrowRight,
  ChevronDown,
  Send,
  Search,
  Banknote,
  HandCoins,
  Scale,
  Users,
  HardHat,
  DatabaseZap,
  Info,
} from 'lucide-react';

type T = Record<string, string>;

/* ------------------------------------------------------------------ */
/* 4. Que pouvez-vous signaler ?                                        */
/* ------------------------------------------------------------------ */

export function HomeTopicsSection({ t }: { t: T }) {
  const topics = [
    { Icon: Banknote, title: t.home_topic_1_title, desc: t.home_topic_1_desc },
    { Icon: HandCoins, title: t.home_topic_2_title, desc: t.home_topic_2_desc },
    { Icon: Scale, title: t.home_topic_3_title, desc: t.home_topic_3_desc },
    { Icon: Users, title: t.home_topic_4_title, desc: t.home_topic_4_desc },
    { Icon: HardHat, title: t.home_topic_5_title, desc: t.home_topic_5_desc },
    { Icon: DatabaseZap, title: t.home_topic_6_title, desc: t.home_topic_6_desc },
  ];
  return (
    <section id="home-topics-section" aria-labelledby="home-topics-heading" className="space-y-6 pt-6">
      <div data-reveal className="max-w-2xl">
        <span hidden className="text-xs font-bold text-[#1449B0]">{t.home_topics_label}</span>
        <h2 id="home-topics-heading" className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">{t.home_topics_heading}</h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{t.home_topics_subtitle}</p>
      </div>
      {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cases espacées, sans filets ni cadre. */}
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {topics.map(({ Icon, title, desc }, i) => (
          <li
            key={title}
            data-reveal
            style={{ '--rd': `${i * 70}ms` } as React.CSSProperties}
            className="group relative rounded bg-white p-5 sm:p-6 flex items-start gap-4 transition-colors duration-300 hover:bg-[#EEF3FB]"
          >
            <span className="w-11 h-11 shrink-0 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center transition-all duration-300 group-hover:bg-[#1449B0] group-hover:text-white">
              <Icon className="w-5 h-5" strokeWidth={1.75} />
            </span>
            <span className="min-w-0">
              <span className="block font-bold text-[15px] text-[#0B2545]">{title}</span>
              <span className="block mt-0.5 text-[13px] text-slate-500 leading-relaxed">{desc}</span>
            </span>
          </li>
        ))}
      </ul>
      <p data-reveal className="flex items-start gap-2 text-[13px] text-slate-600">
        <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#1449B0]" strokeWidth={2} />
        {t.home_topics_note}
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Les réponses essentielles (aperçu de la FAQ)                      */
/* ------------------------------------------------------------------ */

export function HomeFaqPreview({ t, onGoToFaq }: { t: T; onGoToFaq: () => void }) {
  const items = [
    { q: t.faq_q1, a: t.faq_a1 },
    { q: t.faq_q3, a: t.faq_a3 },
    { q: t.faq_q2, a: t.faq_a2 },
  ];
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section id="home-faq-preview" aria-labelledby="home-faq-heading" className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-6 lg:gap-12 pt-6">
      <div data-reveal className="lg:sticky lg:top-6 self-start">
        <span hidden className="text-xs font-bold text-[#1449B0]">{t.home_faq_label}</span>
        <h2 id="home-faq-heading" className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">{t.home_faq_heading}</h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-sm">{t.home_faq_desc}</p>
        <button
          type="button"
          onClick={onGoToFaq}
          className="group mt-5 inline-flex items-center gap-2 rounded bg-[#EEF3FB] px-4 py-2.5 text-sm font-bold text-[#1449B0] transition-colors hover:bg-[#EEF3FB] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1449B0]/20"
        >
          {t.home_faq_all}
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
        </button>
      </div>
      {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === questions espacées, sans filets ni cadre. */}
      <div className="space-y-2">
        {items.map((it, i) => {
          const isOpen = open === i;
          const panelId = `home-faq-panel-${i}`;
          return (
            <div key={it.q} data-reveal className="rounded bg-white px-5 sm:px-7" style={{ '--rd': `${i * 90}ms` } as React.CSSProperties}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group w-full flex items-center justify-between gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1449B0]/30 rounded"
              >
                <span className={`text-[15px] font-bold transition-colors ${isOpen ? 'text-[#1449B0]' : 'text-[#0B2545] group-hover:text-[#1449B0]'}`}>{it.q}</span>
                <span className={`w-8 h-8 shrink-0 rounded flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-[#1449B0] text-white rotate-180' : 'bg-slate-100 text-slate-500 group-hover:text-[#1449B0]'}`}>
                  <ChevronDown className="w-4 h-4" strokeWidth={2} />
                </span>
              </button>
              <div id={panelId} role="region" className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`} inert={!isOpen}>
                <div className="overflow-hidden">
                  <p className="pb-5 pr-10 text-sm text-slate-600 leading-relaxed">{it.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Bandeau de clôture                                                */
/* ------------------------------------------------------------------ */

export function HomeClosingBand({ t, onStartNewAlert, onGoToTrack }: { t: T; onStartNewAlert: () => void; onGoToTrack: () => void }) {
  return (
    <section
      data-reveal
      aria-label={t.cta_band_desc}
      className="relative overflow-hidden rounded bg-[radial-gradient(900px_420px_at_88%_0%,#5A86D4_0%,#3463B6_48%,#2A5299_100%)] px-6 py-10 sm:px-12 sm:py-12 shadow-[0_30px_60px_-30px_rgb(11_37_69/0.8)]"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded bg-[#EEF3FB]/20 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -left-20 -bottom-28 w-72 h-72 rounded bg-[#7FBC0A]/15 blur-3xl" />
      <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="max-w-xl">
          <p className="text-2xl sm:text-[32px] font-extrabold leading-tight text-white">{t.cta_band_desc}</p>
          <p className="mt-3 text-[15px] text-[#EEF3FB] leading-relaxed">{t.home_close_desc}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartNewAlert}
            className="group flex items-center justify-center gap-2.5 px-6 py-3.5 rounded bg-white text-[#1449B0] font-bold text-[15px] shadow-[0_14px_28px_-14px_rgb(0_0_0/0.6)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 whitespace-nowrap"
          >
            <Send className="w-4 h-4" strokeWidth={1.75} />
            {/* === AMÉLIORATION AJOUTÉE (moins de répétitions) === */}
            {t.cta_start_report}
          </button>
          <button
            type="button"
            onClick={onGoToTrack}
            className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded bg-white/10 text-white font-bold text-[15px] ring-1 ring-inset ring-white/30 transition-colors duration-300 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 whitespace-nowrap"
          >
            <Search className="w-4 h-4" strokeWidth={1.75} />
            {t.btn_track_existing}
          </button>
        </div>
      </div>
    </section>
  );
}

