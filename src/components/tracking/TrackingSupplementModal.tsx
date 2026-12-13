// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
/**
 * === AMÉLIORATION AJOUTÉE (Refactor AlertTrackingView — extraction par
 * section) ===
 * (=== AMÉLIORATION AJOUTÉE (revue PR #139) === accessibilité ajoutée
 * ensuite : rôle dialog, étiquettes, focus initial et piégé, Échap.)
 *
 * Modale « Compléter sa déclaration ».
 *
 * Code strictement déplacé depuis AlertTrackingView.tsx, pas réécrit —
 * aucun changement de comportement. L'état, la connexion (hash salé +
 * verrou anti-brute-force) et tous les handlers restent possédés par
 * AlertTrackingView.tsx et sont passés en props tels quels.
 */
import React, { useEffect, useRef } from 'react';
import { Send, FileText, X, Info } from 'lucide-react';

interface TrackingSupplementModalProps {
  t: Record<string, string>;
  supplementText: string;
  setSupplementText: React.Dispatch<React.SetStateAction<string>>;
  setShowSupplementModal: React.Dispatch<React.SetStateAction<boolean>>;
  handleAddSupplement: () => void;
}

export const TrackingSupplementModal: React.FC<TrackingSupplementModalProps> = ({
  t,
  supplementText,
  setSupplementText,
  setShowSupplementModal,
  handleAddSupplement,
}) => {
  // === AMÉLIORATION AJOUTÉE (revue PR #139 — accessibilité) === sémantique
  // de dialogue, focus initial sur la zone de saisie, focus maintenu dans
  // la modale (Tab / Maj+Tab) et fermeture par Échap. Rendu visuel inchangé.
  const dialogRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    textareaRef.current?.focus();
    return () => previouslyFocused?.focus?.();
  }, []);
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      setShowSupplementModal(false);
      return;
    }
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusable = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), textarea, [href], input, select, [tabindex]:not([tabindex="-1"])')
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tracking-supplement-title"
        aria-describedby="tracking-supplement-desc"
        onKeyDown={handleKeyDown}
        className="relative bg-white rounded shadow-2xl max-w-lg w-full p-6 space-y-4"
      >
        <button
          type="button"
          onClick={() => setShowSupplementModal(false)}
          aria-label={t.btn_cancel}
          title={t.btn_cancel}
          className="absolute right-4 top-4 p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center pb-3 space-y-2">
          <div className="w-12 h-12 rounded bg-[#EEF3FB] text-[#1449B0] flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 id="tracking-supplement-title" className="text-base font-bold text-slate-900">{t.track_supplement_title}</h3>
          <p id="tracking-supplement-desc" className="text-xs text-slate-500 max-w-sm mx-auto">{t.track_supplement_desc}</p>
        </div>

        <div>
          <label htmlFor="tracking-supplement-text" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.track_supplement_label} *
          </label>
          <textarea
            id="tracking-supplement-text"
            ref={textareaRef}
            rows={5}
            maxLength={2000}
            value={supplementText}
            onChange={(e) => setSupplementText(e.target.value)}
            placeholder={t.track_supplement_placeholder}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded focus:ring-2 focus:ring-[#1449B0] focus:outline-none"
          />
          <div className="text-right text-[10px] text-slate-400 mt-0.5">{supplementText.length} / 2000</div>
        </div>

        <div className="p-3 rounded bg-[#EEF3FB] text-[11px] text-[#0B2545] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1449B0] shrink-0 mt-0.5" />
          <p>{t.track_supplement_warning}</p>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-slate-100">
          <button
            type="button"
            onClick={() => setShowSupplementModal(false)}
            className="px-3 py-1.5 text-xs text-slate-600 rounded hover:bg-slate-100"
          >
            {t.btn_cancel}
          </button>
          <button
            type="button"
            onClick={handleAddSupplement}
            disabled={!supplementText.trim()}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#0B2545] hover:bg-[#0B2545] disabled:opacity-40 text-white text-xs font-bold"
          >
            <Send className="w-3.5 h-3.5" />
            {t.track_supplement_submit}
          </button>
        </div>
      </div>
    </div>
  );
};
