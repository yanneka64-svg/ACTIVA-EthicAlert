// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
import React, { useState } from 'react';
import { MessageCircle, Mail, CheckCircle2, Copy, ExternalLink, Info, ShieldCheck, Check } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
// === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) ===
import { BrandPageHero } from './ui/BrandBlue';

interface ContactViewProps {
  lang: Language;
  // === AMÉLIORATION AJOUTÉE (pages « Ligne d'assistance » et « Nous contacter »
  // fusionnées) === `embedded` : rendu sans bandeau de titre, comme une section
  // de la page fusionnée (HelplineView). Absent : page autonome, inchangée.
  embedded?: boolean;
}

// === AMÉLIORATION AJOUTÉE (Phase 27 — onglet Contact réel) ===
// Coordonnées réelles du Groupe ACTIVA pour ce canal — à mettre à jour
// depuis un seul endroit si le numéro/l'adresse change un jour.
const WHATSAPP_DISPLAY = '00237 687 45 45 45';
const WHATSAPP_LINK = 'https://wa.me/237687454545';
const CONTACT_EMAIL = 'activa.whistleblowing@group-activa.com';

/**
 * === AMÉLIORATION AJOUTÉE (Phase 27 — onglet Contact réel, maquette de
 * référence) ===
 *
 * Remplace l'ancien lien "Contact" qui se contentait de faire défiler
 * jusqu'au pied de page : devient un vrai onglet public (`/contact`, voir
 * routing/routes.ts et App.tsx) présentant les deux canaux réels du Groupe
 * (WhatsApp Business, e-mail dédié), fidèle à la capture fournie.
 */
export const ContactView: React.FC<ContactViewProps> = ({ lang, embedded = false }) => {
  const t = TRANSLATIONS[lang];
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

  const copy = (text: string, field: 'phone' | 'email') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const whatsappTips = [
    t.contact_whatsapp_tip1,
    t.contact_whatsapp_tip2,
    t.contact_whatsapp_tip3,
    t.contact_whatsapp_tip4,
  // === AMÉLIORATION AJOUTÉE (sobriété visuelle) === « Disponible 24/7 » est déjà
  // affiché sous le titre du canal : la puce en double est retirée.
  ].filter((tip) => tip !== t.contact_whatsapp_available);

  // === AMÉLIORATION AJOUTÉE (Contact — design modernisé) ===
  // En-tête animé, cartes de canal blanches à halo coloré qui apparaissent en
  // cascade et se soulèvent au survol, tuiles d'icône en dégradé, point
  // « disponible » pulsé pour WhatsApp, bouton de copie dont l'icône devient
  // une coche animée, boutons avec flèche/lien qui avance, conseils en
  // cascade, encart confidentialité en dégradé. Mêmes canaux, mêmes liens,
  // même comportement de copie. Animations coupées si l'utilisateur limite
  // les animations (index.css).
  const cardBase =
    'activa-enter relative overflow-hidden grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-6 sm:gap-8 p-6 sm:p-8 rounded bg-white';
  const copyBtn =
    'w-8 h-8 rounded flex items-center justify-center transition-colors duration-300';

  // === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) === bandeau
  // bleu avec titre blanc ; cartes à contour neutre qui chevauchent le bas du
  // bandeau. L'ancien en-tête reste dans le code, masqué.
  return (
    <>
    {!embedded && <BrandPageHero Icon={MessageCircle} title={t.contact_title} subtitle={t.contact_subtitle} />}
    <div className={embedded ? 'relative space-y-5' : 'relative z-10 -mt-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 space-y-5'}>
      <div className="hidden max-w-2xl space-y-3">
        <h1 className="activa-enter text-3xl sm:text-4xl font-extrabold text-slate-900 " style={{ '--d': '0ms' } as React.CSSProperties}>{t.contact_title}</h1>
        <div className="activa-draw-x w-12 h-1 rounded bg-[#1449B0] " style={{ '--d': '150ms' } as React.CSSProperties} />
        <p className="activa-enter text-sm text-slate-600" style={{ '--d': '120ms' } as React.CSSProperties}>{t.contact_subtitle}</p>
      </div>

      {/* WhatsApp Business */}
      <div
        className={cardBase}
        style={{ '--d': '200ms' } as React.CSSProperties}
      >
        <span aria-hidden="true" hidden className="pointer-events-none absolute -left-20 -top-24 w-72 h-72 rounded bg-[#E8F8EF]/20 blur-3xl" />
        <div className="relative space-y-4">
          <div className="flex items-center gap-3.5">
            <span className="w-14 h-14 rounded bg-[#128C5E] text-white flex items-center justify-center shrink-0">
              <MessageCircle className="w-7 h-7" strokeWidth={1.75} />
            </span>
            <div>
              <div className="text-base font-bold text-slate-900 ">{t.contact_whatsapp_title}</div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#128C5E]">
                <span aria-hidden="true" className="relative flex w-2 h-2">
                  <span className="absolute inline-flex h-full w-full rounded bg-[#128C5E] opacity-75 animate-ping motion-reduce:animate-none" />
                  <span className="relative inline-flex w-2 h-2 rounded bg-[#128C5E]" />
                </span>
                {t.contact_whatsapp_available}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-extrabold text-slate-900 tabular-nums">{WHATSAPP_DISPLAY}</span>
            <button
              type="button"
              id="btn-copy-whatsapp"
              onClick={() => copy(WHATSAPP_DISPLAY.replace(/\s+/g, ''), 'phone')}
              className={`${copyBtn} ${copiedField === 'phone' ? 'bg-[#128C5E] text-white ring-[#128C5E]' : 'bg-slate-100 text-slate-500 hover:text-[#128C5E]'}`}
              title={t.btn_copy}
            >
              {copiedField === 'phone' ? <Check key="ok" className="activa-pop w-4 h-4" strokeWidth={3} /> : <Copy className="w-4 h-4" strokeWidth={1.75} />}
            </button>
            {copiedField === 'phone' && <span className="activa-fade-in text-xs text-[#128C5E] font-semibold">{t.btn_copy} ✓</span>}
          </div>

          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            id="btn-open-whatsapp"
            className="group inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded bg-[#128C5E] hover:bg-[#0B2545] text-white font-bold text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8F8EF]"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
            <span>{t.contact_whatsapp_btn}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
          </a>
        </div>

        <div className="hidden sm:block w-px bg-transparent " />

        <ul className="relative space-y-3 self-center">
          {whatsappTips.map((tip, idx) => (
            <li
              key={idx}
              className="activa-enter flex items-start gap-3 text-sm text-slate-700"
              style={{ '--d': `${350 + idx * 80}ms` } as React.CSSProperties}
            >
              <span className="w-5 h-5 rounded bg-[#E8F8EF] text-[#128C5E] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3" strokeWidth={3} />
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Dedicated email */}
      <div
        className={cardBase}
        style={{ '--d': '320ms' } as React.CSSProperties}
      >
        <span aria-hidden="true" hidden className="pointer-events-none absolute -left-20 -top-24 w-72 h-72 rounded bg-[#EEF3FB]/20 blur-3xl" />
        <div className="relative space-y-4">
          <div className="flex items-center gap-3.5">
            <span className="w-14 h-14 rounded bg-[#1449B0] text-white flex items-center justify-center shrink-0">
              <Mail className="w-7 h-7" strokeWidth={1.75} />
            </span>
            <div>
              <div className="text-base font-bold text-slate-900 ">{t.contact_email_title}</div>
              <div className="mt-0.5 text-sm text-slate-600">
                {t.contact_email_recommended}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Retour à la ligne autorisé juste après « @ » (au lieu de couper
                n'importe où, ex. « .c / om » sur mobile). */}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-base sm:text-xl font-bold text-[#1449B0] hover:text-[#1449B0] underline-offset-4 hover:underline break-words">
              {CONTACT_EMAIL.split('@')[0]}@<wbr />{CONTACT_EMAIL.split('@')[1]}
            </a>
            <button
              type="button"
              id="btn-copy-email"
              onClick={() => copy(CONTACT_EMAIL, 'email')}
              className={`${copyBtn} ${copiedField === 'email' ? 'bg-[#1449B0] text-white ring-[#1449B0]' : 'bg-slate-100 text-slate-500 hover:text-[#1449B0]'}`}
              title={t.btn_copy}
            >
              {copiedField === 'email' ? <Check key="ok" className="activa-pop w-4 h-4" strokeWidth={3} /> : <Copy className="w-4 h-4" strokeWidth={1.75} />}
            </button>
            {copiedField === 'email' && <span className="activa-fade-in text-xs text-[#1449B0] font-semibold">{t.btn_copy} ✓</span>}
          </div>

          <a
            href={`mailto:${CONTACT_EMAIL}`}
            id="btn-send-email"
            className="group inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded bg-[#EEF3FB] hover:bg-[#1449B0] text-[#1449B0] hover:text-white font-bold text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#EEF3FB]"
          >
            <Mail className="w-4 h-4" strokeWidth={1.75} />
            <span>{t.contact_email_btn}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
          </a>
        </div>

        <div className="hidden sm:block w-px bg-transparent " />

        <div className="relative flex items-start gap-3 self-center text-sm text-slate-700">
          <span className="w-8 h-8 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" strokeWidth={1.75} />
          </span>
          <div className="space-y-2.5">
            <p>{t.contact_email_info1}</p>
            <p>{t.contact_email_info2}</p>
            <p>{t.contact_email_info3}</p>
          </div>
        </div>
      </div>

      {/* Confidentiality note — même motif que le formulaire de signalement */}
      <div
        className="activa-enter flex items-center gap-4 p-5 rounded bg-white"
        style={{ '--d': '440ms' } as React.CSSProperties}
      >
        <span className="w-11 h-11 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
        </span>
        <div>
          <div className="font-bold text-base text-[#0B2545] ">{t.sidebar_confidentiality_title}</div>
          <p className="text-sm text-slate-600">{t.contact_confidentiality_desc}</p>
        </div>
      </div>
    </div>
    </>
  );
};
