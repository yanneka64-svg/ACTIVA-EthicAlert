// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
/**
 * === AMÉLIORATION AJOUTÉE (Refactor Navbar — extraction par section) ===
 *
 * Boutons publics « Suivre mon signalement » / « Signaler une
 * préoccupation » + séparateur. Rendu dans un fragment, comme avant.
 *
 * Code strictement déplacé depuis Navbar.tsx, pas réécrit — aucun
 * changement de comportement. L'état des menus déroulants, les `ref`
 * utilisés par l'écouteur « clic extérieur » (passés ici comme props
 * ordinaires et reposés sur le même élément), la recherche et les
 * callbacks de navigation restent possédés par Navbar.tsx.
 */
import React from 'react';
import { Search, Send } from 'lucide-react';

interface PublicActionButtonsProps {
  t: Record<string, string>;
  setCurrentTab: (tab: string) => void;
}

// === AMÉLIORATION AJOUTÉE (barre du haut au bleu ACTIVA) === même bleu que le corps de page (#1449B0). Contour du bouton « Suivre » neutre.
/**
 * === AMÉLIORATION AJOUTÉE (moins de répétitions de « Signaler une préoccupation ») ===
 * Vrai tant que le bouton principal du haut de l'accueil (#hero-btn-new-alert)
 * est visible à l'écran. Le bouton de l'en-tête se replie alors, pour ne pas
 * afficher deux fois la même action côte à côte ; il revient dès que le
 * visiteur fait défiler la page, et sur toutes les autres pages. Un
 * MutationObserver suit l'apparition/disparition du bouton au changement de
 * page ; sans IntersectionObserver (très vieux navigateurs), rien ne change.
 */
function useHeroCtaVisible(): boolean {
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    let watched: Element | null = null;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) setVisible(e.isIntersecting);
    });
    const sync = () => {
      const el = document.getElementById('hero-btn-new-alert');
      if (el === watched) return;
      if (watched) io.unobserve(watched);
      watched = el;
      if (el) io.observe(el);
      else setVisible(false);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);
  return visible;
}

export const PublicActionButtons: React.FC<PublicActionButtonsProps> = ({
  t,
  setCurrentTab,
}) => {
  const heroCtaVisible = useHeroCtaVisible();
  return (
    <>
      {/* === AMÉLIORATION AJOUTÉE (correctif débordement en-tête)
          === `sm` (640px) → `md` (768px) : entre 640 et ~728px, ce
          bouton + le séparateur redevenaient visibles alors que le
          nav desktop était déjà masqué, mais la largeur cumulée
          (logo + bouton + séparateur + reste du cluster droit) ne
          tenait toujours pas dans le viewport, coupant
          "Connexion" à droite. */}
      <button
        id="nav-btn-track"
        onClick={() => setCurrentTab('track')}
        aria-label={t.btn_track_existing}
        title={t.btn_track_existing}
        // === AMÉLIORATION AJOUTÉE (sobriété visuelle) === replié lui aussi tant que les
        // boutons du haut de l'accueil sont à l'écran (« texte qui se répète ») ; sans bordure.
        aria-hidden={heroCtaVisible || undefined}
        tabIndex={heroCtaVisible ? -1 : undefined}
        className={`hidden md:flex items-center gap-2 py-2.5 rounded bg-[#EEF3FB] text-[#1449B0] hover:bg-[#EEF3FB] text-xs font-bold whitespace-nowrap overflow-hidden transition-all duration-500 ease-out ${
          heroCtaVisible ? 'max-w-0 px-0 opacity-0 pointer-events-none -ml-2' : 'max-w-[280px] px-4 lg:px-3 xl:px-4 opacity-100'
        }`}
      >
        <Search className="w-4 h-4 shrink-0" />
        {/* === AMÉLIORATION AJOUTÉE (en-tête sans débordement) === icône seule
            entre 1024 et 1280 px, où le menu agrandi prend la place. */}
        <span className="lg:hidden xl:inline">{t.btn_track_existing}</span>
      </button>
      {/* === AMÉLIORATION AJOUTÉE (correctif débordement en-tête)
          === Libellé masqué sous `sm` (comme "Connexion" juste en
          dessous) : seul bouton toujours visible sans repli
          icône-seule, son texte long ("Signaler une
          préoccupation") restait le dernier responsable du
          débordement sur mobile étroit (ex. 390px). */}
      {/* === AMÉLIORATION AJOUTÉE (langue/connexion à l'extrême
          gauche du cluster droit sur mobile) === Sur demande
          explicite : `order-3 lg:order-none` repousse ce bouton
          après le sélecteur de langue et Connexion sur mobile
          (`lg:hidden` étant déjà le seuil où ce cluster droit
          devient visuellement le "haut de page" mobile) —
          inchangé à partir de `lg` (ordre naturel du DOM,
          cohérent avec le repositionnement desktop existant
          ci-dessous). */}
      <button
        id="nav-btn-new-alert"
        onClick={() => setCurrentTab('new_alert')}
        // === AMÉLIORATION AJOUTÉE (moins de répétitions) === replié (largeur 0,
        // invisible, hors tabulation) tant que le bouton principal de l'accueil est à l'écran.
        aria-hidden={heroCtaVisible || undefined}
        tabIndex={heroCtaVisible ? -1 : undefined}
        className={`order-3 lg:order-none flex items-center gap-1.5 py-2 rounded bg-[#1449B0] hover:bg-[#1449B0] text-white text-xs font-bold shadow-sm whitespace-nowrap overflow-hidden transition-all duration-500 ease-out ${
          heroCtaVisible ? 'max-w-0 px-0 opacity-0 pointer-events-none -ml-2' : 'max-w-[280px] px-2.5 xl:px-3.5 opacity-100'
        }`}
        // === AMÉLIORATION AJOUTÉE (débordement en-tête 640–1279px) ===
        // Libellé affiché à partir de `xl` seulement : entre `sm` et
        // `xl`, le logo complet + « Suivre mon signalement » +
        // langue + Connexion ne laissaient plus la place à ce
        // libellé long, qui sortait de l'écran. Icône seule en
        // dessous, avec info-bulle et libellé accessible.
        title={t.btn_new_alert}
        aria-label={t.btn_new_alert}
      >
        <Send className="w-3.5 h-3.5" />
        <span className="hidden xl:inline">{t.btn_new_alert}</span>
      </button>
      {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === séparateur vertical masqué. */}
      <div hidden className="hidden md:block w-px h-6 bg-slate-200" />
    </>
  );
};
