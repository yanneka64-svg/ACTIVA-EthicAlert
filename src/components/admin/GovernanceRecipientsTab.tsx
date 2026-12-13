// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
/**
 * === AMÉLIORATION AJOUTÉE (Refactor AdminConfigView — extraction par
 * onglet) ===
 *
 * Cinquième étape du refactor InvestigationDesk.tsx/AdminConfigView.tsx —
 * voir les PR précédentes (#90-#93) pour le contexte général et les étapes
 * déjà faites. Extraction de l'onglet "Gouvernance" (registre des
 * destinataires d'escalade et de routage) hors du composant monolithique
 * AdminConfigView.tsx, sans aucun changement de comportement.
 *
 * Code strictement déplacé, pas réécrit : mêmes state/handlers/JSX (tableau
 * CRUD + modale Ajouter/Modifier) que l'ancien bloc
 * `{configTab === 'governance' && (...)}` + la modale `showRecipientModal`
 * qui lui était associée. `escalationRecipients`/`users` (lus depuis
 * storage.ts par AdminConfigView, qui alimente aussi d'autres onglets avec
 * les mêmes données) et `activeUser` deviennent des props ; `flashBanner`
 * devient la prop `onSaved`. `slugify`, partagé par 2 autres onglets pas
 * encore extraits (catégories/utilisateurs), reste défini dans
 * AdminConfigView et est passé en prop plutôt que dupliqué.
 */
import React, { useState } from 'react';
import { Mail, Plus, Pencil, Trash2 } from 'lucide-react';
import { Language, UserProfile, EscalationRecipient } from '../../types';
// === AMÉLIORATION AJOUTÉE : onglet traduit (FR/EN/PT) ===
import { TRANSLATIONS } from '../../i18n/translations';
import { storage } from '../../services/storage';

interface GovernanceRecipientsTabProps {
  escalationRecipients: EscalationRecipient[];
  users: UserProfile[];
  activeUser: UserProfile;
  onSaved: (msg: string) => void;
  slugify: (name: string) => string;
  lang?: Language;
}

export const GovernanceRecipientsTab: React.FC<GovernanceRecipientsTabProps> = ({ escalationRecipients, users, activeUser, onSaved, slugify, lang = 'fr' }) => {
  const t = TRANSLATIONS[lang];
  // === AMÉLIORATION AJOUTÉE (Registre des destinataires d'escalade et de
  // routage) === --- Escalation Recipients CRUD state --- même motif que
  // les Entités d'AdminConfigView.
  const [showRecipientModal, setShowRecipientModal] = useState(false);
  const [editingRecipientId, setEditingRecipientId] = useState<string | null>(null);
  const [recipientIdentifiant, setRecipientIdentifiant] = useState('');
  const [recipientNom, setRecipientNom] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientFonction, setRecipientFonction] = useState('');
  const [recipientGrade, setRecipientGrade] = useState(1);
  const [recipientLinkedUserId, setRecipientLinkedUserId] = useState('');
  const [recipientActive, setRecipientActive] = useState(true);
  const [deleteRecipientConfirmId, setDeleteRecipientConfirmId] = useState<string | null>(null);

  // === AMÉLIORATION AJOUTÉE (Registre des destinataires d'escalade et de
  // routage) === --- Escalation Recipients handlers --- même motif que
  // les Entités d'AdminConfigView.
  const resetRecipientForm = () => {
    setEditingRecipientId(null);
    setRecipientIdentifiant('');
    setRecipientNom('');
    setRecipientEmail('');
    setRecipientFonction('');
    setRecipientGrade(1);
    setRecipientLinkedUserId('');
    setRecipientActive(true);
  };
  const openAddRecipient = () => { resetRecipientForm(); setShowRecipientModal(true); };
  const openEditRecipient = (r: EscalationRecipient) => {
    setEditingRecipientId(r.id);
    setRecipientIdentifiant(r.identifiant);
    setRecipientNom(r.nom);
    setRecipientEmail(r.email);
    setRecipientFonction(r.fonction);
    setRecipientGrade(r.grade);
    setRecipientLinkedUserId(r.linkedUserId ?? '');
    setRecipientActive(r.active);
    setShowRecipientModal(true);
  };
  const handleSaveRecipient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientIdentifiant.trim() || !recipientNom.trim() || !recipientEmail.trim() || !recipientFonction.trim()) return;
    const payload = {
      identifiant: recipientIdentifiant.trim(),
      nom: recipientNom.trim(),
      email: recipientEmail.trim(),
      fonction: recipientFonction.trim(),
      grade: recipientGrade,
      linkedUserId: recipientLinkedUserId || undefined,
      active: recipientActive,
    };
    if (editingRecipientId) {
      storage.updateEscalationRecipient(editingRecipientId, payload, activeUser);
      onSaved(t.gov_updated.replace('{name}', recipientNom.trim()));
    } else {
      const id = `rec-${slugify(recipientNom)}-${Date.now().toString(36)}`;
      storage.addEscalationRecipient({ id, ...payload }, activeUser);
      onSaved(t.gov_added.replace('{name}', recipientNom.trim()));
    }
    setShowRecipientModal(false);
  };
  const handleDeleteRecipient = (r: EscalationRecipient) => {
    storage.deleteEscalationRecipient(r.id, activeUser);
    setDeleteRecipientConfirmId(null);
    onSaved(t.gov_deleted.replace('{name}', r.nom));
  };

  return (
    <>
      <div className="bg-white rounded shadow-sm p-6 space-y-6 text-xs">
        {/* === AMÉLIORATION AJOUTÉE (Registre des destinataires d'escalade
            et de routage) === Source réelle des destinataires proposés
            par "Escalader le dossier" (InvestigationDesk.tsx) et du
            dernier recours notifié quand le routage indépendant
            ne trouve aucune autorité interne (grade le plus
            élevé, actif) — REMPLACE le filtre par rôle codé en dur
            (senior_investigator/darc_compliance uniquement) qui
            existait avant. Un destinataire "Compte lié" obtient un
            accès in-app réel au dossier ; sans compte, seule une vraie
            notification e-mail est envoyée — jamais d'accès fictif. */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#1449B0]" />
                {t.gov_registry_title.replace('{n}', String(escalationRecipients.length))}
              </h4>
            </div>
            <button
              onClick={openAddRecipient}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1449B0] hover:bg-[#1449B0] text-white font-bold shadow-xs transition shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> {t.gov_add_recipient}
            </button>
          </div>

          {escalationRecipients.length === 0 ? (
            <p className="text-slate-400 text-center py-8">{t.gov_none}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  {/* === AMÉLIORATION AJOUTÉE (écran aéré) === colonnes regroupées :
                      nom + identifiant, fonction + e-mail (mêmes données). */}
                  <tr className="text-[10px] font-bold text-slate-500 border-slate-200">
                    <th className="py-2.5 pr-3">{t.gov_col_name}</th>
                    <th className="py-2.5 pr-3">{t.gov_col_function} · {t.gov_col_email}</th>
                    <th className="py-2.5 pr-3 text-center">{t.gov_col_grade}</th>
                    <th className="py-2.5 pr-3">{t.gov_col_linked}</th>
                    <th className="py-2.5 pr-3">{t.gov_col_active}</th>
                    <th className="py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {[...escalationRecipients].sort((a, b) => b.grade - a.grade).map((r) => {
                    const linkedUser = r.linkedUserId ? users.find((u) => u.id === r.linkedUserId) : undefined;
                    return (
                      <tr key={r.id} className=" hover:bg-slate-50/70">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded bg-[#EEF3FB] text-[#1449B0] text-[10px] font-extrabold flex items-center justify-center shrink-0">
                              {r.nom.split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 whitespace-nowrap">{r.nom}</div>
                              <div className="text-[10px] text-slate-400 tabular-nums whitespace-nowrap">{r.identifiant}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="text-slate-700">{r.fonction}</div>
                          <div className="text-[11px] text-slate-500">{r.email}</div>
                        </td>
                        <td className="py-3 pr-3 text-center">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-slate-100 text-slate-700 font-bold tabular-nums">{r.grade}</span>
                        </td>
                        <td className="py-3 pr-3">
                          {linkedUser ? (
                            <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-emerald-50 border-emerald-200 text-emerald-800 whitespace-nowrap">{linkedUser.name}</span>
                          ) : (
                            <span className="px-2.5 py-1 rounded text-[10px] font-semibold bg-slate-50 text-slate-500 whitespace-nowrap">{t.gov_email_only}</span>
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold whitespace-nowrap ${r.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                            <span className={`w-1.5 h-1.5 rounded ${r.active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            {r.active ? t.gov_col_active : t.common_inactive}
                          </span>
                        </td>
                        <td className="py-2">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => openEditRecipient(r)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title={t.btn_modify}>
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {deleteRecipientConfirmId === r.id ? (
                              <div className="flex items-center gap-1">
                                <button onClick={() => handleDeleteRecipient(r)} className="px-1.5 py-1 rounded bg-rose-600 text-white font-bold text-[10px]">{t.common_confirm}</button>
                                <button onClick={() => setDeleteRecipientConfirmId(null)} className="px-1.5 py-1 rounded bg-slate-200 text-slate-700 text-[10px]">{t.btn_cancel}</button>
                              </div>
                            ) : (
                              <button onClick={() => setDeleteRecipientConfirmId(r.id)} className="p-1.5 rounded hover:bg-rose-100 text-rose-600" title={t.common_delete}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* === AMÉLIORATION AJOUTÉE (carte "État des notifications e-mail"
            retirée de l'affichage, sur demande explicite) === Le suivi
            continue normalement en arrière-plan : chaque tentative d'envoi
            (nouveau signalement, attribution, escalade, repli de routage)
            reste journalisée dans la base (Audit Trail,
            EMAIL_NOTIFICATION_SENT/FAILED, services/emailNotify.ts) — rien
            n'est désactivé, seule cette carte de lecture n'est plus
            rendue ici. */}
      </div>

      {/* === AMÉLIORATION AJOUTÉE (Registre des destinataires d'escalade et
          de routage) === MODAL: ADD/EDIT RECIPIENT — même structure que la
          modale Entité. */}
      {showRecipientModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className=" pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {editingRecipientId ? t.gov_edit_recipient : t.gov_add_recipient}
              </h3>
            </div>
            <form onSubmit={handleSaveRecipient} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t.gov_name_req}</label>
                  <input type="text" value={recipientNom} onChange={(e) => setRecipientNom(e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded" required />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t.gov_identifier_req}</label>
                  <input type="text" value={recipientIdentifiant} onChange={(e) => setRecipientIdentifiant(e.target.value)} /* === AMÉLIORATION AJOUTÉE : exemple de saisie retiré (était placeholder={t.gov_identifier_ph}) */ className="w-full px-3 py-1.5 border border-slate-300 rounded" required />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t.users_email}</label>
                  <input type="email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded" required />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t.gov_grade_req}</label>
                  <input
                    type="number"
                    min={1}
                    value={recipientGrade}
                    onChange={(e) => setRecipientGrade(Number(e.target.value) || 1)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded tabular-nums"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">{t.gov_function_req}</label>
                  <input type="text" value={recipientFonction} onChange={(e) => setRecipientFonction(e.target.value)} /* === AMÉLIORATION AJOUTÉE : exemple de saisie retiré (était placeholder={t.gov_function_ph}) */ className="w-full px-3 py-1.5 border border-slate-300 rounded" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">{t.gov_linked_account}</label>
                  <select value={recipientLinkedUserId} onChange={(e) => setRecipientLinkedUserId(e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white">
                    <option value="">{t.gov_none_email_only}</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} — {u.roleTitle}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 font-semibold text-slate-700">
                    <input type="checkbox" checked={recipientActive} onChange={(e) => setRecipientActive(e.target.checked)} className="rounded border-slate-300" />
                    {t.gov_col_active}
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-slate-100">
                <button type="button" onClick={() => setShowRecipientModal(false)} className="px-3 py-1.5 text-slate-600 rounded hover:bg-slate-100">{t.btn_cancel}</button>
                <button type="submit" className="px-4 py-1.5 rounded bg-[#0B2545] hover:bg-[#0B2545] text-white font-bold">
                  {editingRecipientId ? t.users_save : t.users_add}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
