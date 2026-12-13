// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
/**
 * === AMÉLIORATION AJOUTÉE (Refactor InvestigationDesk — extraction par
 * section) ===
 *
 * Quatorzième étape du refactor par section d'InvestigationDesk.tsx — voir
 * #90/#99/#100/#101/#103/#104/#105/#106/#107/#108/#109/#110 pour les
 * étapes précédentes (voir aussi AddPersonModal.tsx, extrait dans la même
 * série). Extraction de la modale "Lier à un compte" pour une personne/
 * témoin déjà enregistré·e, hors du composant monolithique, sans aucun
 * changement de comportement. Code strictement déplacé, pas réécrit.
 *
 * `handleLinkPerson` reste possédé par InvestigationDesk.tsx (ferme sur
 * selectedAlert/activeUser/le routage indépendant) : passé en prop tel
 * quel.
 */
import React from 'react';
import { UserProfile } from '../../types';
import { LinkedAccountSelect } from './LinkedAccountSelect';
import { currentT } from '../../i18n/currentLang';

interface LinkPersonModalProps {
  allUsers: UserProfile[];
  linkingPerson: { kind: 'subject' | 'witness'; id: string; currentName: string };
  setLinkingPerson: (v: { kind: 'subject' | 'witness'; id: string; currentName: string } | null) => void;
  handleLinkPerson: (e: React.FormEvent) => void;
  linkingUserId: string;
  setLinkingUserId: (v: string) => void;
}

export const LinkPersonModal: React.FC<LinkPersonModalProps> = ({
  allUsers,
  linkingPerson,
  setLinkingPerson,
  handleLinkPerson,
  linkingUserId,
  setLinkingUserId,
}) => {
  // === AMÉLIORATION AJOUTÉE : libellés traduits (FR/EN/PT) ===
  const t = currentT();
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleLinkPerson} className="bg-white rounded shadow-2xl max-w-sm w-full p-6 space-y-3 text-xs">
        <h3 className="text-sm font-bold text-slate-900">
          {t.inv_link_title.replace('{name}', linkingPerson.currentName || t.desk_confidential)}
        </h3>
        <p className="text-slate-500">
          {t.inv_link_hint}
        </p>
        <LinkedAccountSelect users={allUsers} value={linkingUserId} onChange={setLinkingUserId} />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => setLinkingPerson(null)} className="px-3 py-1.5 text-slate-600 rounded hover:bg-slate-100">{t.btn_cancel}</button>
          <button type="submit" className="px-3 py-1.5 rounded bg-[#1449B0] hover:bg-[#1449B0] text-white font-bold">{t.users_save}</button>
        </div>
      </form>
    </div>
  );
};
