// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
/**
 * === AMÉLIORATION AJOUTÉE (Refactor Navbar — extraction par section) ===
 *
 * Logo + menu déroulant mobile public (Accueil / FAQ / Contact).
 *
 * Code strictement déplacé depuis Navbar.tsx, pas réécrit — aucun
 * changement de comportement. L'état des menus déroulants, les `ref`
 * utilisés par l'écouteur « clic extérieur » (passés ici comme props
 * ordinaires et reposés sur le même élément), la recherche et les
 * callbacks de navigation restent possédés par Navbar.tsx.
 */
import React from 'react';
import { ChevronDown } from 'lucide-react';
import { EthicAlertBrand } from '../ui';

interface NavbarBrandProps {
  t: Record<string, string>;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isStaffContext: boolean;
  showMobileNavMenu: boolean;
  setShowMobileNavMenu: React.Dispatch<React.SetStateAction<boolean>>;
  mobileNavMenuRef: React.RefObject<HTMLDivElement | null>;
}

export const NavbarBrand: React.FC<NavbarBrandProps> = ({
  t,
  currentTab,
  setCurrentTab,
  isStaffContext,
  showMobileNavMenu,
  setShowMobileNavMenu,
  mobileNavMenuRef,
}) => {
  return (
    <div className="relative shrink-0" ref={mobileNavMenuRef}>
      <div
        id="brand-logo"
        onClick={() => setCurrentTab('home')}
        className="flex items-center gap-3 cursor-pointer select-none group shrink-0"
      >
        {/* === AMÉLIORATION AJOUTÉE === icône EthicAlert + nom
            « activa.whistleblowing » à la place du logo corporate
            (ActivaLogo reste utilisé par les vues d'impression). */}
        <EthicAlertBrand className="h-10 shrink-0" />
        {/* === AMÉLIORATION AJOUTÉE (topbar staff sans doublon) === Le
            logo « Activa.whistleblowing » contient déjà le nom de la
            plateforme : le titre + sous-titre répétaient ce nom juste à
            côté (sous-titre de plus tronqué). Séparateur et bloc texte
            masqués visuellement ; le titre reste lisible par les
            lecteurs d'écran (`sr-only`). */}
        {isStaffContext && (
          <>
            <div className="hidden" />
            <div className="sr-only">
              <h1 className="text-[15px] font-extrabold text-[#0B2545] group-hover:text-[#1449B0] transition">
                {t.app_title}
              </h1>
              <p className="text-[11px] text-slate-500 max-w-[260px] truncate">
                {t.app_subtitle}
              </p>
            </div>
          </>
        )}
        {!isStaffContext && (
          <button
            type="button"
            aria-label={t.common_menu}
            onClick={(e) => {
              e.stopPropagation();
              setShowMobileNavMenu(!showMobileNavMenu);
            }}
            className="lg:hidden p-1.5 -ml-1.5 rounded text-slate-500 hover:bg-slate-100"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${showMobileNavMenu ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {!isStaffContext && showMobileNavMenu && (
        <div className="lg:hidden absolute left-0 top-full mt-1 w-48 bg-white text-slate-900 rounded shadow-xl py-1 z-50 text-xs flex flex-col">
          <button
            onClick={() => { setCurrentTab('home'); setShowMobileNavMenu(false); }}
            className={`order-1 w-full text-left px-3 py-2 hover:bg-slate-50 font-semibold ${currentTab === 'home' || currentTab === 'new_alert' || currentTab === 'track' ? 'text-[#1449B0]' : 'text-slate-700'}`}
          >
            {t.nav_public_home}
          </button>
          <button
            onClick={() => { setCurrentTab('faq'); setShowMobileNavMenu(false); }}
            className={`order-4 w-full text-left px-3 py-2 hover:bg-slate-50 font-semibold ${currentTab === 'faq' ? 'text-[#1449B0]' : 'text-slate-700'}`}
          >
            {t.nav_public_faq}
          </button>
          {/* === AMÉLIORATION AJOUTÉE (ligne d'assistance téléphonique) === */}
          {/* === AMÉLIORATION AJOUTÉE (pages fusionnées) === entrée masquée : la
              ligne d'assistance est désormais dans « Nous contacter ». */}
          <button
            hidden
            onClick={() => { setCurrentTab('helpline'); setShowMobileNavMenu(false); }}
            className={`order-2 w-full text-left px-3 py-2 hover:bg-slate-50 font-semibold ${currentTab === 'helpline' ? 'text-[#1449B0]' : 'text-slate-700'}`}
          >
            {t.helpline_nav}
          </button>
          <button
            onClick={() => { setCurrentTab('contact'); setShowMobileNavMenu(false); }}
            className={`order-3 w-full text-left px-3 py-2 hover:bg-slate-50 font-semibold ${currentTab === 'contact' || currentTab === 'helpline' ? 'text-[#1449B0]' : 'text-slate-700'}`}
          >
            {t.nav_public_contact}
          </button>
        </div>
      )}
    </div>
  );
};
