import React, { useState } from 'react';
import { HelpCircle, ChevronDown, Send, ChevronRight } from 'lucide-react';
// === AMÉLIORATION AJOUTÉE (FAQ en une colonne + encadré d'aide) ===
import { MessageCircle, Mail, Search } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
// === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) ===
import { BrandPageHero } from './ui/BrandBlue';

interface FaqViewProps {
  lang: Language;
  onStartNewAlert: () => void;
  // === AMÉLIORATION AJOUTÉE (encadré d'aide) === facultatif : lien « Suivre mon signalement ».
  onGoToTrack?: () => void;
}

/**
 * === AMÉLIORATION AJOUTÉE (Phase 18 — FAQ sortie de l'accueil) ===
 *
 * Extrait de la page d'accueil (WhistleblowerHome.tsx) vers son propre
 * onglet public, sur demande explicite. Même contenu, mêmes clés de
 * traduction, même comportement d'accordéon (une question ouverte par
 * défaut) — seule la page qui l'héberge change : `/faq` plutôt qu'une
 * ancre de défilement sur `/`. Style cohérent avec la refonte Phase 17
 * (coins nets, mêmes couleurs).
 */
export const FaqView: React.FC<FaqViewProps> = ({ lang, onStartNewAlert, onGoToTrack }) => {
  const t = TRANSLATIONS[lang];
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const faqItems: { q: string; a: string }[] = [
    { q: t.faq_q1, a: t.faq_a1 },
    { q: t.faq_q2, a: t.faq_a2 },
    { q: t.faq_q3, a: t.faq_a3 },
    { q: t.faq_q4, a: t.faq_a4 },
    { q: t.faq_q5, a: t.faq_a5 },
    { q: t.faq_q6, a: t.faq_a6 },
  ];

  // === AMÉLIORATION AJOUTÉE (FAQ — design modernisé) ===
  // En-tête animé (tuile « ? » noire sur fond blanc conservée, variante B),
  // questions présentées en cartes qui s'ouvrent/se ferment en douceur
  // (hauteur animée via `grid-template-rows`), numéro de question discret,
  // apparition en cascade, et bandeau d'appel à l'action en dégradé de
  // marque. Même contenu, même comportement (une question ouverte à la fois,
  // la première par défaut). Animations coupées si l'utilisateur limite les
  // animations (index.css).
  // === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) === bandeau
  // bleu avec titre blanc ; les questions (contour neutre) chevauchent le bas
  // du bandeau. L'ancien en-tête reste dans le code, masqué.
  return (
    <>
    <BrandPageHero Icon={HelpCircle} title={t.faq_title} subtitle={t.faq_subtitle} />
    <div className="relative z-10 -mt-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 space-y-8">
      <div className="hidden max-w-2xl space-y-3">
        {/* === AMÉLIORATION AJOUTÉE === point d'interrogation noir sur fond
            blanc (variante « B » choisie par l'utilisateur) */}
        <div
          className="activa-enter w-12 h-12 rounded-2xl bg-white ring-1 ring-slate-200 shadow-[0_10px_24px_-14px_rgb(15_23_42/0.35)] flex items-center justify-center text-black"
          style={{ '--d': '0ms' } as React.CSSProperties}
        >
          <HelpCircle className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h1 className="activa-enter text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight" style={{ '--d': '100ms' } as React.CSSProperties}>
          {t.faq_title}
        </h1>
        <div className="activa-draw-x w-12 h-1 rounded-full bg-gradient-to-r from-blue-600 to-sky-400" style={{ '--d': '250ms' } as React.CSSProperties} />
        <p className="activa-enter text-sm text-slate-600" style={{ '--d': '200ms' } as React.CSSProperties}>{t.faq_subtitle}</p>
      </div>

      {/* === AMÉLIORATION AJOUTÉE (FAQ en une colonne + encadré d'aide) ===
          Sur demande explicite (organisation revue selon les standards des
          centres d'aide modernes) : les questions s'empilent sur une seule
          colonne de lecture (les deux colonnes se décalaient à l'ouverture
          d'une réponse) et un encadré fixe à droite propose les canaux de
          contact quand la réponse n'y est pas. Même accordéon, mêmes textes. */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 lg:gap-8 items-start">
      <div className="grid grid-cols-1 gap-3 sm:gap-4 items-start">
        {faqItems.map((item, idx) => {
          const open = openFaqIndex === idx;
          const panelId = `faq-panel-${idx}`;
          return (
            <div
              key={idx}
              className={`activa-enter group rounded-[22px] border bg-white transition-all duration-300 ${
                open
                  ? 'border-slate-200/90 shadow-[0_24px_48px_-28px_rgb(15_23_42/0.5)]'
                  : 'border-slate-200/90 shadow-[0_18px_36px_-30px_rgb(15_23_42/0.45)] hover:border-slate-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-20px_rgb(15_23_42/0.3)]'
              }`}
              style={{ '--d': `${250 + idx * 70}ms` } as React.CSSProperties}
            >
              <button
                onClick={() => setOpenFaqIndex(open ? null : idx)}
                aria-expanded={open}
                aria-controls={panelId}
                className="w-full flex items-center gap-4 px-5 py-4 text-left rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
              >
                <span
                  className={`text-[11px] font-semibold tabular-nums tracking-[0.12em] shrink-0 transition-colors duration-300 ${
                    open ? 'text-blue-600' : 'text-slate-300 group-hover:text-slate-400'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className={`flex-1 text-[15px] font-semibold transition-colors duration-300 ${open ? 'text-slate-900' : 'text-slate-800'}`}>{item.q}</span>
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                    open
                      ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md shadow-blue-600/30 rotate-180'
                      : 'bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200 group-hover:text-blue-600 group-hover:ring-blue-200'
                  }`}
                >
                  <ChevronDown className="w-4 h-4" strokeWidth={2} />
                </span>
              </button>
              <div
                id={panelId}
                role="region"
                aria-hidden={!open}
                className={`grid transition-[grid-template-rows,opacity] motion-reduce:transition-none duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
                  open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="mx-5 mb-5 pt-3 border-t border-slate-100 pl-[calc(1.5rem+0.25rem)] text-sm text-slate-600 leading-relaxed">
                    {item.a}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <aside className="activa-enter lg:sticky lg:top-6 rounded-[24px] bg-white ring-1 ring-slate-200/90 shadow-[0_24px_48px_-30px_rgb(15_23_42/0.5)] p-6" style={{ '--d': '450ms' } as React.CSSProperties}>
        <p className="text-[17px] font-extrabold tracking-tight text-[#12305F]">{t.faq_aside_title}</p>
        <p className="mt-1.5 text-[13px] text-slate-600 leading-relaxed">{t.faq_aside_desc}</p>
        <div className="mt-5 space-y-2.5">
          <a href="https://wa.me/237687454545" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-2xl bg-[#E8F8EF] px-4 py-3 text-[13.5px] font-bold text-[#0E7A57] transition-colors hover:bg-[#D6F2E2] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200">
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span className="flex-1">{t.helpline_whatsapp_btn}</span>
            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
          </a>
          <a href="mailto:activa.whistleblowing@group-activa.com" className="group flex items-center gap-3 rounded-2xl bg-[#EEF0FF] px-4 py-3 text-[13.5px] font-bold text-[#3341C4] transition-colors hover:bg-[#E2E6FF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200">
            <Mail className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span className="flex-1">{t.helpline_email_btn}</span>
            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
          </a>
          {onGoToTrack && (
            <button type="button" onClick={onGoToTrack} className="group w-full flex items-center gap-3 rounded-2xl bg-[#EAF0FA] px-4 py-3 text-left text-[13.5px] font-bold text-[#1449B0] transition-colors hover:bg-[#DCE7FA] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1449B0]/20">
              <Search className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span className="flex-1">{t.btn_track_existing}</span>
              <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
            </button>
          )}
        </div>
      </aside>
      </div>

      {/* Même appel à l'action qu'ailleurs sur le site — jamais un cul-de-sac. */}
      <div
        className="activa-enter relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[24px] bg-[radial-gradient(900px_400px_at_85%_0%,#5A86D4_0%,#3463B6_48%,#2A5299_100%)] p-6 sm:p-7 shadow-[0_24px_50px_-26px_rgb(11_37_69/0.7)]"
        style={{ '--d': '700ms' } as React.CSSProperties}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 w-64 h-64 rounded-full bg-sky-400/20 blur-3xl" />
        <p className="relative text-base sm:text-lg text-white font-semibold tracking-tight">{t.cta_band_desc}</p>
        <button
          onClick={onStartNewAlert}
          className="group relative flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 hover:text-blue-800 font-bold text-xs sm:text-sm shadow-lg shadow-black/20 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          <Send className="w-4 h-4" strokeWidth={1.75} />
          {/* === AMÉLIORATION AJOUTÉE (moins de répétitions) === même action, libellé différent de l'en-tête. */}
          <span>{t.cta_start_report}</span>
          <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
        </button>
      </div>
    </div>
    </>
  );
};
