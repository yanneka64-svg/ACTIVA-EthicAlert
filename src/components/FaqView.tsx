// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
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
          className="activa-enter w-12 h-12 rounded bg-white shadow-[0_10px_24px_-14px_rgb(15_23_42/0.35)] flex items-center justify-center text-black"
          style={{ '--d': '0ms' } as React.CSSProperties}
        >
          <HelpCircle className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h1 className="activa-enter text-3xl sm:text-4xl font-extrabold text-slate-900 " style={{ '--d': '100ms' } as React.CSSProperties}>
          {t.faq_title}
        </h1>
        <div className="activa-draw-x w-12 h-1 rounded bg-[#1449B0] " style={{ '--d': '250ms' } as React.CSSProperties} />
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
              // === AMÉLIORATION AJOUTÉE (sobriété visuelle) === sans cadre ni ombre.
              className={`activa-enter group rounded bg-white transition-colors duration-300 ${open ? '' : 'hover:bg-[#EEF3FB]'}`}
              style={{ '--d': `${250 + idx * 70}ms` } as React.CSSProperties}
            >
              <button
                onClick={() => setOpenFaqIndex(open ? null : idx)}
                aria-expanded={open}
                aria-controls={panelId}
                className="w-full flex items-center gap-4 px-5 py-4 text-left rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EEF3FB]"
              >
                {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === numéros « 01, 02… » masqués. */}
                <span
                  hidden
                  className={`text-[11px] font-semibold tabular-nums shrink-0 transition-colors duration-300 ${
                    open ? 'text-[#1449B0]' : 'text-slate-300 group-hover:text-slate-400'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className={`flex-1 text-[15px] font-semibold transition-colors duration-300 ${open ? 'text-slate-900' : 'text-slate-800'}`}>{item.q}</span>
                <span
                  className={`w-8 h-8 rounded flex items-center justify-center shrink-0 transition-all duration-300 ${
                    open
                      ? 'bg-[#1449B0] text-white shadow-md shadow-[#1449B0]/30 rotate-180'
                      : 'bg-slate-50 text-slate-400 group-hover:text-[#1449B0] group-hover:ring-[#EEF3FB]'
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
                  <div className="mx-5 mb-5 text-sm text-slate-600 leading-relaxed">
                    {item.a}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <aside className="activa-enter lg:sticky lg:top-6 rounded bg-white p-6" style={{ '--d': '450ms' } as React.CSSProperties}>
        <p className="text-[17px] font-extrabold text-[#0B2545]">{t.faq_aside_title}</p>
        <p className="mt-1.5 text-[13px] text-slate-600 leading-relaxed">{t.faq_aside_desc}</p>
        <div className="mt-5 space-y-2.5">
          <a href="https://wa.me/237687454545" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded bg-[#E8F8EF] px-4 py-3 text-[13.5px] font-bold text-[#128C5E] transition-colors hover:bg-[#E8F8EF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8F8EF]">
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span className="flex-1">{t.helpline_whatsapp_btn}</span>
            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
          </a>
          <a href="mailto:activa.whistleblowing@group-activa.com" className="group flex items-center gap-3 rounded bg-[#EEF3FB] px-4 py-3 text-[13.5px] font-bold text-[#1449B0] transition-colors hover:bg-[#EEF3FB] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EEF3FB]">
            <Mail className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span className="flex-1">{t.helpline_email_btn}</span>
            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
          </a>
          {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === masqué : « Suivre mon signalement »
              figure déjà dans l'en-tête (« texte qui se répète »). */}
          {false && onGoToTrack && (
            <button type="button" onClick={onGoToTrack} className="group w-full flex items-center gap-3 rounded bg-[#EEF3FB] px-4 py-3 text-left text-[13.5px] font-bold text-[#1449B0] transition-colors hover:bg-[#EEF3FB] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1449B0]/20">
              <Search className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span className="flex-1">{t.btn_track_existing}</span>
              <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} />
            </button>
          )}
        </div>
      </aside>
      </div>

      {/* Même appel à l'action qu'ailleurs sur le site — jamais un cul-de-sac. */}
      {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === bandeau masqué : dégradé, et
          texte répété de l'accueil ; « Signaler une préoccupation » reste dans l'en-tête. */}
      <div
        hidden
        className="activa-enter relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded bg-[radial-gradient(900px_400px_at_85%_0%,#5A86D4_0%,#3463B6_48%,#2A5299_100%)] p-6 sm:p-7 shadow-[0_24px_50px_-26px_rgb(11_37_69/0.7)]"
        style={{ '--d': '700ms' } as React.CSSProperties}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 w-64 h-64 rounded bg-[#1449B0]/20 blur-3xl" />
        <p className="relative text-base sm:text-lg text-white font-semibold ">{t.cta_band_desc}</p>
        <button
          onClick={onStartNewAlert}
          className="group relative flex items-center justify-center gap-2 px-5 py-3 rounded bg-white text-[#1449B0] hover:text-[#1449B0] font-bold text-xs sm:text-sm shadow-lg shadow-black/20 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EEF3FB]"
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
