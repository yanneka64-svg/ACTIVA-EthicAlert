// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
import React from 'react';
import { UserCog, Database, Target, Clock, Users, ShieldCheck, Lock, Mail, UserCheck } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
// === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) ===
import { BrandPageHero } from './ui/BrandBlue';

interface PrivacyPolicyViewProps {
  lang: Language;
}

const CONTACT_EMAIL = 'activa.whistleblowing@group-activa.com';
// === AMÉLIORATION AJOUTÉE (Audit frontend — contact DPO dédié, coordonnées
// réelles communiquées par l'utilisateur) ===
const DPO_EMAIL = 'it.security@group-activa.com';

/**
 * === AMÉLIORATION AJOUTÉE (page "Politique de confidentialité" réelle) ===
 *
 * Remplace le bouton décoratif du pied de page (sans destination) par un
 * vrai onglet public (`/privacy-policy`, voir routing/routes.ts et
 * App.tsx), sur le même modèle que ContactView.tsx / LegalNoticeView.tsx.
 * Contenu-type de départ, à faire relire/adapter par le Groupe ACTIVA
 * (durées de conservation exactes, etc.).
 */
export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  const sections = [
    { icon: UserCog, heading: t.privacy_controller_heading, body: t.privacy_controller_body },
    { icon: Database, heading: t.privacy_data_heading, body: t.privacy_data_body },
    { icon: Target, heading: t.privacy_purpose_heading, body: t.privacy_purpose_body },
    { icon: Clock, heading: t.privacy_retention_heading, body: t.privacy_retention_body },
    { icon: Users, heading: t.privacy_recipients_heading, body: t.privacy_recipients_body },
    { icon: Lock, heading: t.privacy_security_heading, body: t.privacy_security_body },
  ];

  // === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) === bandeau
  // bleu avec titre blanc ; les cartes (contour neutre) chevauchent le bas du
  // bandeau. L'ancien titre reste dans le code, masqué.
  return (
    <>
    <BrandPageHero Icon={ShieldCheck} title={t.privacy_title} subtitle={t.privacy_subtitle} maxWidth="max-w-4xl" />
    <div className="relative z-10 -mt-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 space-y-5">
      <div className="hidden space-y-1.5">
        <h1 className="text-3xl font-bold text-slate-900 ">{t.privacy_title}</h1>
        <p className="text-sm text-slate-600">{t.privacy_subtitle}</p>
      </div>

      {sections.map((section, idx) => {
        const Icon = section.icon;
        return (
          <div key={idx} className="flex items-start gap-4 p-6 rounded bg-white shadow-[0_24px_48px_-34px_rgb(15_23_42/0.45)]">
            <span className="w-11 h-11 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </span>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900">{section.heading}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{section.body}</p>
            </div>
          </div>
        );
      })}

      <div className="flex items-start gap-4 p-6 rounded bg-white shadow-[0_24px_48px_-34px_rgb(15_23_42/0.45)]">
        <span className="w-11 h-11 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </span>
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">{t.privacy_rights_heading}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.privacy_rights_body}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1449B0] hover:underline break-all">
            <Mail className="w-4 h-4 shrink-0" />
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>

      {/* === AMÉLIORATION AJOUTÉE (Audit frontend — contact DPO dédié) === */}
      <div className="flex items-start gap-4 p-6 rounded bg-white shadow-[0_24px_48px_-34px_rgb(15_23_42/0.45)]">
        <span className="w-11 h-11 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center shrink-0">
          <UserCheck className="w-5 h-5" />
        </span>
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900">{t.privacy_dpo_heading}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.privacy_dpo_body}</p>
          <a href={`mailto:${DPO_EMAIL}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1449B0] hover:underline break-all">
            <Mail className="w-4 h-4 shrink-0" />
            {DPO_EMAIL}
          </a>
        </div>
      </div>
    </div>
    </>
  );
};
