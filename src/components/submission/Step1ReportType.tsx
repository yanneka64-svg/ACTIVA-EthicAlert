// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
/**
 * === AMÉLIORATION AJOUTÉE (Refactor AlertSubmissionFlow — extraction par
 * étape) ===
 *
 * Étape 1 — type de signalement (cartes de catégorie).
 *
 * Code strictement déplacé depuis AlertSubmissionFlow.tsx, pas réécrit —
 * aucun changement de comportement. Tout l'état du formulaire (brouillon
 * auto-sauvegardé, validations, soumission) reste possédé par
 * AlertSubmissionFlow.tsx et est passé en props tel quel.
 * `CATEGORY_VISUALS`/`getCategoryVisual` déplacés ici avec elle (seule
 * utilisatrice).
 */
import React from 'react';
import { Info, ArrowRight, Briefcase, Coins, Users, Leaf, MoreHorizontal, Check } from 'lucide-react';
import { Language } from '../../types';
import { CategoryDef } from '../../data/activaConfig';
import { Button } from '../ui';
import { trData } from '../../i18n/dataLabels';

// === AMÉLIORATION AJOUTÉE (Phase 26 — visuel des cartes de catégorie, maquette
// de référence) === Association icône/couleur par mot-clé plutôt que par index
// figé, pour rester cohérent même si un administrateur renomme/ajoute une
// catégorie (Phase 7 — catégories éditables) : une catégorie inconnue retombe
// simplement sur l'icône/couleur par défaut au lieu de planter.
// === AMÉLIORATION AJOUTÉE (formulaire — design modernisé) === `solid` :
// teinte pleine qui remplit la tuile d'icône au survol et à la sélection ;
// `ring` : contour fin de la tuile au repos.
const CATEGORY_VISUALS: { match: RegExp; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; bg: string; text: string; solid?: string; ring?: string }[] = [
  // === AMÉLIORATION AJOUTÉE (sobriété visuelle) === une seule couleur (bleu ACTIVA)
  // pour toutes les catégories, sans contour.
  { match: /fraude|corruption/i, icon: Coins, bg: 'bg-[#EEF3FB]', text: 'text-[#1449B0]', solid: 'bg-[#1449B0] ', ring: '' },
  { match: /ressources humaines|diversit/i, icon: Users, bg: 'bg-[#EEF3FB]', text: 'text-[#1449B0]', solid: 'bg-[#1449B0] ', ring: '' },
  { match: /environnement|sant[ée]|s[ée]curit[ée]/i, icon: Leaf, bg: 'bg-[#EEF3FB]', text: 'text-[#1449B0]', solid: 'bg-[#1449B0] ', ring: '' },
  { match: /autres/i, icon: MoreHorizontal, bg: 'bg-[#EEF3FB]', text: 'text-[#1449B0]', solid: 'bg-[#1449B0] ', ring: '' },
];
function getCategoryVisual(name: string) {
  const found = CATEGORY_VISUALS.find((v) => v.match.test(name));
  return found || { icon: Briefcase, bg: 'bg-[#EEF3FB]', text: 'text-[#1449B0]', solid: 'bg-[#1449B0] ', ring: '' };
}

interface Step1ReportTypeProps {
  t: Record<string, string>;
  lang: Language;
  categories: CategoryDef[];
  selectedCategory: string;
  setSelectedCategory: (v: string) => void;
  onCancel: () => void;
  setCurrentStep: (v: number) => void;
}

export const Step1ReportType: React.FC<Step1ReportTypeProps> = ({
  t,
  lang,
  categories,
  selectedCategory,
  setSelectedCategory,
  onCancel,
  setCurrentStep,
}) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <span className="text-xs font-bold text-[#1449B0] ">{t.wizard_step_of.replace('{n}', '1')}</span>
        <h2 className="text-2xl font-extrabold text-slate-900 mt-1">{t.wizard_step1_title}</h2>
        <p className="text-sm text-slate-600 mt-1">{t.wizard_step1_hint}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:[&>label:last-child:nth-child(odd)]:col-span-2">
        {categories.map((cat, i) => {
          const visual = getCategoryVisual(cat.name);
          const Icon = visual.icon;
          const active = selectedCategory === cat.name;
          return (
            // === AMÉLIORATION AJOUTÉE (formulaire — design modernisé) ===
            // apparition décalée, soulèvement au survol, halo bleu et tuile
            // remplie quand la catégorie est choisie.
            <label
              key={cat.id}
              className={`activa-enter group p-4 rounded cursor-pointer transition-all duration-300 ease-out flex items-start gap-3 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#EEF3FB] ${
                active
                  ? 'bg-[#EEF3FB] shadow-[inset_3px_0_0_#1449B0]'
                  : 'bg-slate-50 hover:bg-[#EEF3FB]'
              }`}
              style={{ '--d': `${i * 60}ms` } as React.CSSProperties}
            >
              <input
                type="radio"
                name="alert_category"
                className="sr-only"
                checked={active}
                onChange={() => setSelectedCategory(cat.name)}
              />
              <span
                className={`relative overflow-hidden w-11 h-11 rounded flex items-center justify-center shrink-0 transition-all duration-500 ease-out ${visual.bg} ${visual.ring ?? ''} ${
                  active ? 'text-white' : `${visual.text} group-hover:text-white`
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${visual.solid ?? ''} ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                />
                <Icon className="relative w-5 h-5" strokeWidth={1.75} />
              </span>
              <span className="flex-1">
                <span className="block font-bold text-slate-900 text-sm">{trData(cat.name, lang)}</span>
                <span className="block text-xs text-slate-500 mt-1">{cat.subCategories.map((s) => trData(s, lang)).join(', ')}.</span>
              </span>
              <span
                className={`mt-1 w-5 h-5 rounded border-2 shrink-0 flex items-center justify-center transition-colors duration-300 ${
                  active ? 'border-[#1449B0] bg-[#1449B0]' : 'border-slate-300 group-hover:border-[#1449B0]'
                }`}
              >
                {active && <Check className="activa-pop w-3 h-3 text-white" strokeWidth={3.5} />}
              </span>
            </label>
          );
        })}
      </div>

      <div className="p-4 rounded bg-[#EEF3FB] text-xs text-[#0B2545] flex items-start gap-3">
        <span className="w-8 h-8 rounded bg-white text-[#1449B0] ring-[#EEF3FB]/70 shadow-sm flex items-center justify-center shrink-0">
          <Info className="w-4 h-4" strokeWidth={1.75} />
        </span>
        <div>
          <strong className="font-semibold">{t.choice_anonymous}</strong>
          <p className="mt-0.5 text-[#1449B0]">{t.wizard_step2_hint}</p>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t.btn_cancel}
        </Button>
        <Button type="button" id="btn-step1-next" onClick={() => setCurrentStep(2)}>
          <span>{t.common_next}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
