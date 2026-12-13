/**
 * === AMÉLIORATION AJOUTÉE (Refactor InvestigationDesk — extraction par
 * section) ===
 *
 * Modale « Rédiger le rapport d'investigation » (texte et/ou fichier importé).
 *
 * État de la modale et gestionnaire(s) déplacés TELS QUELS depuis
 * InvestigationDesk.tsx (mêmes `useState`, mêmes valeurs initiales, mêmes
 * corps de fonctions, mêmes noms). InvestigationDesk.tsx appelle ce hook à
 * chaque rendu et déstructure exactement les mêmes identifiants qu'avant :
 * menu Actions, modales et sections qui les reçoivent sont inchangés.
 */
import React, { useState, useRef } from 'react';
import { storage } from '../../../services/storage';
import { AlertRecord, UserProfile, EvidenceFile } from '../../../types';
// === AMÉLIORATION AJOUTÉE (rapport d'investigation structuré) ===
import { reportToPlainText, serializeReport, type ReportSectionLabels, type StructuredInvestigationReport } from '../../../domain/investigationReport';

/** Libellés des sections du rapport, tirés des traductions de l'interface. */
export function reportLabelsFrom(t: Record<string, string>): ReportSectionLabels {
  const k = (key: string) => t[`irpt_${key}`] ?? key;
  return {
    title_preliminary: k('title_preliminary'), title_final: k('title_final'), reference: k('reference'), subject: k('subject'),
    to: k('to'), from: k('from'), status: k('status'), date: k('date'), s1: k('s1'), summary: k('summary'), s2: k('s2'),
    s2_objectives: k('s2_objectives'), s2_work: k('s2_work'), s3: k('s3'), s4: k('s4'), s5: k('s5'), s6: k('s6'),
    s7: k('s7'), s7_owner: k('s7_owner'), s7_deadline: k('s7_deadline'), s8: k('s8'), annexes: k('annexes'), annex: k('annex'),
  };
}

export function useInvestigationReportForm(selectedAlert: AlertRecord | null, activeUser: UserProfile) {
  // === AMÉLIORATION AJOUTÉE (Rapport d'investigation obligatoire avant
  // l'envoi en revue) === "Envoyer en revue" n'apparaît dans le menu
  // Actions qu'une fois ce rapport renseigné (texte ET/OU fichier importé —
  // selectedAlert.investigationReport / investigationReportFile).
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportDraft, setReportDraft] = useState('');
  const [reportFile, setReportFile] = useState<EvidenceFile | undefined>(undefined);
  const reportFileInputRef = useRef<HTMLInputElement>(null);

  // === AMÉLIORATION AJOUTÉE (Rapport d'investigation obligatoire avant
  // l'envoi en revue) === "Rédiger le rapport d'investigation" — texte et/ou
  // fichier importé (au moins l'un des deux), horodaté/attribué (pas de
  // statut ni de transition, juste du contenu documentant le dossier),
  // condition d'apparition de "Envoyer en revue" dans le menu Actions
  // ci-dessous. Toujours le même libellé "Rédiger", qu'un rapport existe
  // déjà ou non — rédiger de nouveau REMPLACE le contenu précédent plutôt
  // que de prétendre à une distinction "création"/"modification" qui
  // n'apporte rien ici (pas d'historique de versions).
  const handleSaveInvestigationReport = () => {
    if (!selectedAlert || (!reportDraft.trim() && !reportFile)) return;
    storage.saveAlert({
      ...selectedAlert,
      investigationReport: reportDraft.trim() || undefined,
      investigationReportFile: reportFile,
      // === AMÉLIORATION AJOUTÉE (Brancher tout le portail au serveur — Phase 2) ===
      investigationReportFileId: reportFile?.id,
      investigationReportBy: activeUser.name,
      investigationReportAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    storage.logAudit(
      'INVESTIGATION_REPORT_SAVED',
      `Rapport d'investigation rédigé pour le dossier ${selectedAlert.trackingNumber} par ${activeUser.name}.`,
      { id: selectedAlert.id, trackingNumber: selectedAlert.trackingNumber },
      activeUser
    );
    // === AMÉLIORATION AJOUTÉE (Brancher tout le portail au serveur — Phase 2) ===
    // fichier du rapport enregistré sur le serveur (le texte part par applyPortalUpdate).
    const caseId = selectedAlert.mirroredCaseId;
    const alertId = selectedAlert.id;
    const file = reportFile;
    if (caseId && file?.dataUrl && !file.cloudCaseId) {
      void import('../../../services/evidenceUpload')
        .then(({ uploadStaffEvidence }) => uploadStaffEvidence(caseId, file, 'Rapport d’investigation'))
        .then((ok) => ok && storage.markEvidenceStoredOnServer(alertId, file.id, caseId));
    }
    setShowReportModal(false);
    setReportDraft('');
    setReportFile(undefined);
  };

  // === AMÉLIORATION AJOUTÉE (rapport d'investigation structuré) === même
  // enregistrement que ci-dessus (fichier compris), avec en plus le rapport
  // au format DARC (JSON) ; sa version texte remplit `investigationReport`.
  const handleSaveStructuredReport = (report: StructuredInvestigationReport, t: Record<string, string>) => {
    if (!selectedAlert) return;
    const text = reportToPlainText(report, reportLabelsFrom(t));
    storage.saveAlert({
      ...selectedAlert,
      investigationReportData: serializeReport(report),
      investigationReport: text || undefined,
      investigationReportFile: reportFile,
      investigationReportFileId: reportFile?.id,
      investigationReportBy: activeUser.name,
      investigationReportAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    storage.logAudit(
      'INVESTIGATION_REPORT_SAVED',
      `Rapport d'investigation (${report.status === 'final' ? 'final' : 'préliminaire'}) rédigé pour le dossier ${selectedAlert.trackingNumber} par ${activeUser.name}.`,
      { id: selectedAlert.id, trackingNumber: selectedAlert.trackingNumber },
      activeUser
    );
    const caseId = selectedAlert.mirroredCaseId;
    const alertId = selectedAlert.id;
    const file = reportFile;
    if (caseId && file?.dataUrl && !file.cloudCaseId) {
      void import('../../../services/evidenceUpload')
        .then(({ uploadStaffEvidence }) => uploadStaffEvidence(caseId, file, 'Rapport d’investigation'))
        .then((ok) => ok && storage.markEvidenceStoredOnServer(alertId, file.id, caseId));
    }
    setShowReportModal(false);
    setReportDraft('');
    setReportFile(undefined);
  };

  // === AMÉLIORATION AJOUTÉE (Import d'un rapport d'investigation en
  // fichier) === Même mécanique de lecture que handleAddEvidenceFile
  // ci-dessus (FileReader → dataUrl) mais reste local à la modale
  // (`reportFile`, pas storage.saveAlert direct) : le fichier n'est
  // persisté qu'au clic sur "Enregistrer le rapport", comme le texte.
  const handleImportReportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setReportFile({
        id: 'ev-report-' + Date.now(),
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        uploadedBy: activeUser.name,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return {
    showReportModal,
    setShowReportModal,
    reportDraft,
    setReportDraft,
    reportFile,
    setReportFile,
    reportFileInputRef,
    handleSaveInvestigationReport,
    handleImportReportFile,
    // === AMÉLIORATION AJOUTÉE (rapport d'investigation structuré) ===
    handleSaveStructuredReport,
  };
}
