// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
import React, { useState, useEffect, useRef } from 'react';
// === AMÉLIORATION AJOUTÉE (Refactor AlertSubmissionFlow — extraction par
// étape) === les icônes de chaque étape sont désormais importées par leur
// composant respectif (src/components/submission/*). Seule l'icône du
// bandeau d'erreur, resté ici, est encore utilisée dans ce fichier.
import { AlertTriangle } from 'lucide-react';
import {
  Language,
  AlertRecord,
  InvolvedPerson,
  Witness,
  EvidenceFile,
  WhistleblowerInfo
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  IMPACT_TYPES,
  computeRiskEvaluation
} from '../data/activaConfig';
import { storage } from '../services/storage';
// === AMÉLIORATION AJOUTÉE (Brancher le vrai backend — Phase 4) ===
import { mirrorSubmissionToRealBackend } from '../services/casesCloudSync';
// === AMÉLIORATION AJOUTÉE (dépôt confirmé par le serveur) ===
import { submitReportToBackend } from '../services/casesCloudSync';
import type { CaseMirrorInput, CaseMirrorResult } from '../services/casesCloudSync';
import { isPhase4Configured } from '../services/firebaseClient';
import { enqueueSubmission, flushSubmissionOutbox } from '../services/submissionOutbox';
// === AMÉLIORATION AJOUTÉE (signalement enregistré EN ENTIER) ===
import { buildReporterCaseDetails } from '../domain/alertToReporterSubmission';
// === AMÉLIORATION AJOUTÉE (formulaire sur portable — évolution du remplissage) ===
import { WizardMobileProgress } from './submission/WizardMobileProgress';

/** Identifiant unique d'un dépôt (rend les nouveaux essais d'envoi sans doublon). */
function newSubmissionId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    /* repli ci-dessous */
  }
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}
// === AMÉLIORATION AJOUTÉE : hachage salé côté client du mot de passe de suivi (jamais stocké en clair) ===
// === AMÉLIORATION AJOUTÉE (Phase 26) === generateAccessPassword génère
// désormais le mot de passe lui-même (voir plus bas) ; hashPassword/generateSalt
// continuent de le saler et le hacher exactement comme avant.
import { generateSalt, hashPassword, generateAccessPassword } from '../services/crypto';
// === AMÉLIORATION AJOUTÉE (Notifications e-mail) ===
import { isGlobalCaseViewer } from '../services/authz';
import { notifyNewAlertToOperators } from '../services/emailNotify';
// === AMÉLIORATION AJOUTÉE : données par défaut (catégories, pays…) traduites à l'affichage ===
import { trData } from '../i18n/dataLabels';
// === AMÉLIORATION AJOUTÉE (Refactor AlertSubmissionFlow — extraction par
// étape) === chaque bloc de rendu de l'assistant vit désormais dans son
// propre composant ; ce fichier garde tout l'état, le brouillon
// auto-sauvegardé, les validations et la soumission.
// === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) ===
import { BrandBlueBackdrop } from './ui/BrandBlue';
import { ConfidentialityGate } from './submission/ConfidentialityGate';
import { WizardSidebar } from './submission/WizardSidebar';
import { AcknowledgmentStep } from './submission/AcknowledgmentStep';
import { Step1ReportType } from './submission/Step1ReportType';
import { Step2Declarant } from './submission/Step2Declarant';
import { Step3Incident } from './submission/Step3Incident';
import { Step4Evidence } from './submission/Step4Evidence';
import { Step5Review } from './submission/Step5Review';
// === AMÉLIORATION AJOUTÉE (envoi garanti depuis tous les appareils) ===
import { PendingTransmissionNotice } from './submission/PendingTransmissionNotice';
import { provisionalTrackingNumber } from '../domain/reporterCaseInput';

interface AlertSubmissionFlowProps {
  lang: Language;
  onSuccessNavigateToTrack: (trackingNumber: string) => void;
  onCancel: () => void;
}

// === AMÉLIORATION AJOUTÉE (Refactor AlertSubmissionFlow — extraction par
// étape) === `CATEGORY_VISUALS`/`getCategoryVisual` déplacés tels quels dans
// src/components/submission/Step1ReportType.tsx (seule utilisatrice).

export const AlertSubmissionFlow: React.FC<AlertSubmissionFlowProps> = ({
  lang,
  onSuccessNavigateToTrack,
  onCancel,
}) => {
  const t = TRANSLATIONS[lang];

  // Auto-save draft loading
  const savedDraft = storage.getDraft();
  // === AMÉLIORATION AJOUTÉE (Phase 7 — Administration CRUD) === real,
  // editable entity/category lists instead of the static activaConfig
  // imports, so a category or entity an admin adds/renames/removes shows
  // up (or disappears) here too — the actual reporting form, not just the
  // admin screen's own display.
  const entities = storage.getEntities();
  const categories = storage.getCategories();
  // === AMÉLIORATION AJOUTÉE (Phase 7 — configuration SLA éditable) === real,
  // admin-editable NOCA→delay thresholds instead of hardcoded 30/15/7/2 days.
  const slaConfig = storage.getSlaConfig();

  // Step control (1 to 5 = form, 6 = acknowledgment)
  const [currentStep, setCurrentStep] = useState<number>(1);
  // === AMÉLIORATION AJOUTÉE (formulaire sur portable — évolution du
  // remplissage) === à chaque changement d'étape (bouton « Suivant » en bas
  // d'un long formulaire, ou segment touché), le haut de la nouvelle étape
  // revient à l'écran au lieu de laisser l'utilisateur au milieu de la page.
  const formTopRef = useRef<HTMLDivElement>(null);
  const isFirstStepRender = useRef(true);
  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false;
      return;
    }
    const el = formTopRef.current;
    if (!el || typeof el.getBoundingClientRect !== 'function') return;
    if (el.getBoundingClientRect().top < 0) {
      const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }, [currentStep]);

  // === AMÉLIORATION AJOUTÉE (Phase 33 — modale de confidentialité avant le
  // formulaire) === Affichée systématiquement à l'ouverture du formulaire de
  // signalement (quel que soit le point d'entrée — accueil, FAQ, écran de
  // suivi...), tant que l'utilisateur n'a pas cliqué sur "J'ai compris et je
  // souhaite poursuivre". "Annuler" ramène à l'écran précédent via `onCancel`,
  // déjà utilisé ailleurs dans ce composant.
  const [confidentialityConfirmed, setConfidentialityConfirmed] = useState(false);

  // 1. Whistleblower identity
  // === AMÉLIORATION AJOUTÉE (Phase 26) === isAnonymous n'est plus choisi via
  // un bouton radio explicite (retiré de la maquette de référence) : il est
  // désormais dérivé automatiquement du fait que le déclarant ait renseigné
  // ou non des informations d'identification — la capacité de rester
  // anonyme OU de s'identifier est intégralement conservée, seul le geste
  // UI pour l'exprimer change (remplir les champs optionnels, ou les
  // laisser vides).
  const [isAnonymous, setIsAnonymous] = useState<boolean>(
    savedDraft ? savedDraft.isAnonymous : true
  );
  const initialNameParts = (savedDraft?.declarantName || '').trim().split(/\s+/);
  const [declarantFirstName, setDeclarantFirstName] = useState(
    savedDraft?.declarantFirstName ?? (initialNameParts[0] || '')
  );
  const [declarantLastName, setDeclarantLastName] = useState(
    savedDraft?.declarantLastName ?? (initialNameParts.slice(1).join(' ') || '')
  );
  const [declarantName, setDeclarantName] = useState(savedDraft?.declarantName || '');
  const [declarantJob, setDeclarantJob] = useState(savedDraft?.declarantJob || '');
  const [declarantDept, setDeclarantDept] = useState(savedDraft?.declarantDept || '');
  const [declarantType, setDeclarantType] = useState<WhistleblowerInfo['declarantType']>(
    savedDraft?.declarantType || 'Employé'
  );
  const [declarantEntity, setDeclarantEntity] = useState(
    savedDraft?.declarantEntity || entities[0].name
  );
  // === AMÉLIORATION AJOUTÉE (Phase 26 — champ additif « Pays ») ===
  const [declarantCountry, setDeclarantCountry] = useState(savedDraft?.declarantCountry || '');
  const [declarantEmail, setDeclarantEmail] = useState(savedDraft?.declarantEmail || '');
  const [declarantPhone, setDeclarantPhone] = useState(savedDraft?.declarantPhone || '');

  // Recompose the single fullName field from the two visual inputs (Prénom/
  // Nom) — the record's data model keeps a single string, unchanged.
  useEffect(() => {
    setDeclarantName(`${declarantFirstName} ${declarantLastName}`.trim());
  }, [declarantFirstName, declarantLastName]);

  // Derive anonymity automatically from whether any identifying field is filled.
  useEffect(() => {
    const hasIdentity =
      declarantFirstName.trim() !== '' || declarantLastName.trim() !== '' || declarantEmail.trim() !== '';
    setIsAnonymous(!hasIdentity);
  }, [declarantFirstName, declarantLastName, declarantEmail]);

  // 2. Incident & Category
  // === AMÉLIORATION AJOUTÉE (Phase 26) === la catégorie par défaut suit
  // désormais l'ordre de la maquette de référence (la 1ère carte,
  // « Intégrité des affaires… », est présélectionnée) au lieu de la 2e.
  const [selectedCategory, setSelectedCategory] = useState<string>(
    savedDraft?.selectedCategory || categories[0].name
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>(
    savedDraft?.selectedSubCategory || categories[0].subCategories[0]
  );
  const [customViolation, setCustomViolation] = useState(savedDraft?.customViolation || '');
  const [detailedDescription, setDetailedDescription] = useState(
    savedDraft?.detailedDescription || ''
  );
  const [incidentDates, setIncidentDates] = useState(savedDraft?.incidentDates || '');
  const [incidentLocation, setIncidentLocation] = useState(savedDraft?.incidentLocation || '');
  const [concernedEntity, setConcernedEntity] = useState(
    savedDraft?.concernedEntity || entities[0].name
  );
  const [customEntityInput, setCustomEntityInput] = useState('');
  // === AMÉLIORATION AJOUTÉE (Phase 26 — champ additif « situation en cours ») ===
  const [isOngoing, setIsOngoing] = useState<boolean>(savedDraft?.isOngoing || false);

  // 3. Implicated & Witnesses
  const [involvedPersons, setInvolvedPersons] = useState<InvolvedPerson[]>(
    savedDraft?.involvedPersons || []
  );
  const [witnesses, setWitnesses] = useState<Witness[]>(
    savedDraft?.witnesses || []
  );

  // 4. Evidence & Impact & Risk Matrix (Annexe 9)
  const [evidences, setEvidences] = useState<EvidenceFile[]>(
    savedDraft?.evidences || []
  );
  const [impactType, setImpactType] = useState(savedDraft?.impactType || IMPACT_TYPES[0]);
  const [customImpact, setCustomImpact] = useState('');
  const [estimatedImpactValue, setEstimatedImpactValue] = useState(
    savedDraft?.estimatedImpactValue || ''
  );

  // Risk matrix factors (Annexe 9)
  const [finFactor, setFinFactor] = useState<1 | 2 | 3 | 4>(savedDraft?.finFactor || 2);
  const [hierFactor, setHierFactor] = useState<1 | 2 | 3 | 4>(savedDraft?.hierFactor || 2);
  const [recidFactor, setRecidFactor] = useState<1 | 2 | 3 | 4>(savedDraft?.recidFactor || 1);
  const [reputFactor, setReputFactor] = useState<1 | 2 | 3 | 4>(savedDraft?.reputFactor || 2);

  // 5. Security
  // === AMÉLIORATION AJOUTÉE (Phase 26) === `password` ne provient plus d'une
  // saisie manuelle : il est généré automatiquement à la soumission (voir
  // handleSubmit) et affiché sur l'écran d'accusé de réception, exactement
  // comme le numéro de suivi. Le hachage salé (generateSalt/hashPassword)
  // continue de s'appliquer à ce mot de passe sans aucun changement.
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  // === AMÉLIORATION AJOUTÉE (champs obligatoires signalés) ===
  const [showMissing, setShowMissing] = useState(false);

  // Submission result
  const [submittedAlert, setSubmittedAlert] = useState<AlertRecord | null>(null);
  // === AMÉLIORATION AJOUTÉE (envoi garanti depuis tous les appareils) ===
  const [pendingTransmission, setPendingTransmission] = useState(false);
  // === AMÉLIORATION AJOUTÉE (formulaire sur portable) === l'accusé de
  // réception s'affiche depuis le haut (numéro de suivi et code visibles).
  useEffect(() => {
    if (!submittedAlert) return;
    const el = formTopRef.current;
    if (el && typeof el.getBoundingClientRect === 'function' && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }, [submittedAlert]);
  const [copiedTracking, setCopiedTracking] = useState(false);

  // Update subcategories when category changes
  const currentCategoryDef = categories.find(c => c.name === selectedCategory);
  useEffect(() => {
    if (currentCategoryDef && !currentCategoryDef.subCategories.includes(selectedSubCategory)) {
      setSelectedSubCategory(currentCategoryDef.subCategories[0] || '');
    }
  }, [selectedCategory]);

  // Real-time risk evaluation calculation
  const liveRisk = computeRiskEvaluation(finFactor, hierFactor, recidFactor, reputFactor, slaConfig);

  // === AMÉLIORATION AJOUTÉE (Phase 26) === factorisé pour être réutilisé à la
  // fois par la sauvegarde automatique (debounce ci-dessous) et par le
  // nouveau bouton « Enregistrer et quitter » de l'étape 2.
  const buildDraftObject = () => ({
    isAnonymous,
    declarantName,
    declarantFirstName,
    declarantLastName,
    declarantJob,
    declarantDept,
    declarantType,
    declarantEntity,
    declarantCountry,
    declarantEmail,
    declarantPhone,
    selectedCategory,
    selectedSubCategory,
    customViolation,
    detailedDescription,
    incidentDates,
    incidentLocation,
    concernedEntity,
    isOngoing,
    involvedPersons,
    witnesses,
    impactType,
    estimatedImpactValue,
    finFactor,
    hierFactor,
    recidFactor,
    reputFactor,
  });

  // Auto-save form changes
  // === AMÉLIORATION AJOUTÉE (sauvegarde silencieuse du brouillon) === Sur
  // demande explicite : l'enregistrement automatique du brouillon reste
  // réel (storage.saveDraft), mais ne s'affiche plus à l'écran — plus de
  // badge "Brouillon sauvegardé" dans la barre latérale.
  useEffect(() => {
    if (submittedAlert) return;
    const timer = setTimeout(() => {
      storage.saveDraft(buildDraftObject());
    }, 1000);

    return () => clearTimeout(timer);
  }, [
    isAnonymous, declarantName, declarantFirstName, declarantLastName, declarantJob, declarantDept, declarantType,
    declarantEntity, declarantCountry, declarantEmail, declarantPhone, selectedCategory,
    selectedSubCategory, customViolation, detailedDescription, incidentDates,
    incidentLocation, concernedEntity, isOngoing, involvedPersons, witnesses,
    impactType, estimatedImpactValue, finFactor, hierFactor, recidFactor, reputFactor,
    submittedAlert
  ]);

  // === AMÉLIORATION AJOUTÉE (nettoyage du code mort) === `todayStr`
  // (plafond "pas de date future", CDC 3.1.1) retiré : il n'était plus lu
  // depuis que la date de l'incident est un champ texte libre ; la règle
  // reste rappelée à l'utilisateur sous le champ (t.no_future_dates_warning).

  // Involved person handlers
  const addInvolvedPerson = () => {
    setInvolvedPersons([
      ...involvedPersons,
      {
        id: 'inv-' + Date.now(),
        name: '',
        position: '',
        hierarchyRole: 'Cadre',
      },
    ]);
  };

  const updateInvolvedPerson = (id: string, field: keyof InvolvedPerson, val: any) => {
    setInvolvedPersons(involvedPersons.map(p => p.id === id ? { ...p, [field]: val } : p));
  };

  const removeInvolvedPerson = (id: string) => {
    setInvolvedPersons(involvedPersons.filter(p => p.id !== id));
  };

  // Witness handlers
  const addWitness = () => {
    setWitnesses([
      ...witnesses,
      {
        id: 'wit-' + Date.now(),
        name: '',
        position: '',
        hierarchyRole: 'Employé',
      },
    ]);
  };

  const updateWitness = (id: string, field: keyof Witness, val: any) => {
    setWitnesses(witnesses.map(w => w.id === id ? { ...w, [field]: val } : w));
  };

  const removeWitness = (id: string) => {
    setWitnesses(witnesses.filter(w => w.id !== id));
  };

  // === AMÉLIORATION AJOUTÉE (pièces jointes du formulaire transmises) ===
  // fichiers choisis (contenu), indexés par l'identifiant de la pièce.
  const evidenceFilesRef = useRef<Map<string, File>>(new Map());

  // Evidence file upload handler (simulated client-side storage via dataUrl)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles: EvidenceFile[] = [];
    Array.from(files).forEach((file: File) => {
      const fileId = 'file-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      // === AMÉLIORATION AJOUTÉE (pièces jointes du formulaire transmises) ===
      // contenu du fichier gardé en mémoire jusqu'au dépôt (auparavant
      // seuls le nom et la taille étaient conservés : l'équipe ne recevait
      // jamais le fichier).
      evidenceFilesRef.current.set(fileId, file);
      newFiles.push({
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type || 'document',
        uploadedAt: new Date().toISOString(),
      });
    });

    setEvidences([...evidences, ...newFiles]);
  };

  const removeEvidence = (id: string) => {
    evidenceFilesRef.current.delete(id); // === AMÉLIORATION AJOUTÉE ===
    setEvidences(evidences.filter(f => f.id !== id));
  };

  // Save the current draft immediately and leave the wizard (Phase 26 —
  // "Enregistrer et quitter", matches the reference mockup's step 2 footer).
  const handleSaveAndExit = () => {
    storage.saveDraft(buildDraftObject());
    onCancel();
  };

  // Submit Alert Handler
  // === AMÉLIORATION AJOUTÉE : handler asynchrone pour permettre le hachage salé du mot de passe ===
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Validations
    if (!detailedDescription.trim()) {
      setErrorMsg(t.err_missing_description);
      setCurrentStep(3);
      setShowMissing(true); // === AMÉLIORATION AJOUTÉE (champs obligatoires signalés) ===
      return;
    }

    if (!incidentDates.trim()) {
      setErrorMsg(t.err_missing_date);
      setCurrentStep(3);
      setShowMissing(true); // === AMÉLIORATION AJOUTÉE (champs obligatoires signalés) ===
      return;
    }

    if (!incidentLocation.trim()) {
      setErrorMsg(t.err_missing_location);
      setCurrentStep(3);
      setShowMissing(true); // === AMÉLIORATION AJOUTÉE (champs obligatoires signalés) ===
      return;
    }

    setIsSubmitting(true);

    // Concerned entity & country
    const matchedEntity = entities.find(e => e.name === concernedEntity);
    const country = matchedEntity ? matchedEntity.country : 'Groupe ACTIVA';

    // === AMÉLIORATION AJOUTÉE (numérotation officielle des dossiers) ===
    // Remplace l'ancien suffixe aléatoire ACT-2026-XXXX (Phase 26) par le
    // schéma officiel Groupe fourni par la DARC : XX(code entité)-
    // YY(année)-MM(mois)-XXXX(n° séquentiel, remis à 0001 chaque début de
    // mois, par entité). `matchedEntity` provient toujours du menu
    // déroulant (jamais du champ libre "Autre entité"), donc son `code`
    // est toujours celui de EntityDef — jamais deviné ici.
    // === AMÉLIORATION AJOUTÉE (numéro de suivi attribué par le serveur) ===
    // Numéro local calculé comme avant, mais remplacé par celui attribué par
    // Firebase dès que le serveur confirme l'enregistrement (unique entre
    // tous les appareils) ; le numéro local ne sert plus que si le serveur
    // est injoignable (signalement alors mis en file d'attente, voir plus bas).
    const entityCode = matchedEntity?.code ?? 'GRP';
    let trackingNumber = storage.generateCaseNumber(entityCode);

    // === AMÉLIORATION AJOUTÉE (Phase 26) === le mot de passe d'accès est
    // désormais généré automatiquement (conforme à la maquette de référence,
    // qui l'affiche déjà tout formé sur l'écran d'accusé de réception, au
    // même titre que le numéro de suivi) au lieu d'être saisi/confirmé
    // manuellement. Il n'est jamais stocké en clair : le salage et le
    // hachage ci-dessous sont strictement identiques à avant.
    const generatedPassword = generateAccessPassword();
    const accessCodeSalt = generateSalt();
    const accessCodeHash = await hashPassword(generatedPassword, accessCodeSalt);

    // Target completion date based on SLA — === AMÉLIORATION AJOUTÉE (Phase 7)
    // === now reads the real, admin-editable thresholds instead of hardcoded
    // 30/15/7/2 days (defaults to the exact same values when unedited).
    let daysToAdd = slaConfig.noca1Days;
    if (liveRisk.nocaThreshold === 'NOCA 4') daysToAdd = slaConfig.noca4Days;
    else if (liveRisk.nocaThreshold === 'NOCA 3') daysToAdd = slaConfig.noca3Days;
    else if (liveRisk.nocaThreshold === 'NOCA 2') daysToAdd = slaConfig.noca2Days;

    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + daysToAdd);

    // === AMÉLIORATION AJOUTÉE (Phase 12.5 — niveau de confidentialité) ===
    // Dérivé du niveau de risque NOCA déjà calculé (jamais une valeur
    // inventée séparément) : plus le risque est élevé, plus le dossier est
    // classé sensible — cohérent avec domain/permissions.ts
    // ROLE_MAX_CONFIDENTIALITY (seuls les rôles habilités le verront).
    const confidentialityLevel: AlertRecord['confidentialityLevel'] =
      liveRisk.nocaThreshold === 'NOCA 4' || liveRisk.nocaThreshold === 'NOCA 3'
        ? 'highly_confidential'
        : liveRisk.nocaThreshold === 'NOCA 2'
        ? 'confidential'
        : 'restricted';

    // === AMÉLIORATION AJOUTÉE (dépôt confirmé par le serveur) ===
    // Le signalement est envoyé à Firebase et la confirmation n'est affichée
    // qu'après sa réponse (quelques secondes au plus) : un dépôt n'est plus
    // jamais « perdu » sans qu'on le sache. Si le serveur est injoignable,
    // le signalement est enregistré sur l'appareil comme avant et placé en
    // file d'attente : il sera renvoyé automatiquement (submissionOutbox.ts),
    // sans doublon grâce à `submissionId`.
    const submissionId = newSubmissionId();
    // === AMÉLIORATION AJOUTÉE (signalement enregistré EN ENTIER) === même
    // objet que celui enregistré sur l'appareil (newRecord ci-dessous).
    const whistleblowerInfo: AlertRecord['whistleblower'] = {
      isAnonymous,
      fullName: isAnonymous ? undefined : declarantName,
      jobTitle: isAnonymous ? undefined : declarantJob,
      department: isAnonymous ? undefined : declarantDept,
      declarantType,
      entity: isAnonymous ? undefined : declarantEntity,
      email: isAnonymous ? undefined : declarantEmail,
      phone: isAnonymous ? undefined : declarantPhone,
      declarantCountry: isAnonymous ? undefined : declarantCountry,
    };
    const mirrorInput: CaseMirrorInput = {
      category: selectedCategory,
      subcategory: selectedSubCategory,
      country,
      entity: customEntityInput.trim() || concernedEntity,
      description: detailedDescription,
      reportingMode: isAnonymous ? 'anonymous' : 'identified',
      confidentialityLevel,
      accessCode: generatedPassword,
      submissionId,
      // === AMÉLIORATION AJOUTÉE (signalement enregistré EN ENTIER) === tout
      // le reste du formulaire (dates, lieu, personnes, témoins, impact,
      // risque, identité en mode identifié, liste des pièces jointes).
      details: buildReporterCaseDetails({
        whistleblower: whistleblowerInfo,
        incidentDates,
        incidentLocation,
        isOngoing,
        impactType: customImpact.trim() || impactType,
        estimatedImpactValue: estimatedImpactValue || undefined,
        customViolationType: customViolation || undefined,
        riskEvaluation: liveRisk,
        involvedPersons,
        witnesses,
        evidences,
        targetCompletionDate: targetDate.toISOString(),
      }),
    };
    let serverResult: CaseMirrorResult | null = null;
    let queueForRetry = false;
    // === AMÉLIORATION AJOUTÉE (diagnostic des dépôts retardés) ===
    let firstError: string | undefined;
    if (isPhase4Configured()) {
      const res = await submitReportToBackend({ ...mirrorInput, entityCode });
      if (res.ok === true) {
        serverResult = res.result;
        if (res.result.trackingNumber) trackingNumber = res.result.trackingNumber;
      } else if (res.retryable) {
        queueForRetry = true;
        firstError = res.reason;
      } else {
        // === AMÉLIORATION AJOUTÉE (aucun signalement perdu) === même refusé,
        // le signalement est mis en file : la file le renvoie sans ses détails,
        // puis le conserve et le renvoie chaque jour (submissionOutbox.ts).
        queueForRetry = true;
      }
    }
    // === AMÉLIORATION AJOUTÉE (numéro provisoire unique hors ligne) ===
    // Dépôt non confirmé par le serveur : numéro provisoire unique au lieu du
    // compteur de l'appareil (qui donnait le même numéro sur chaque téléphone).
    if (!serverResult && queueForRetry) trackingNumber = provisionalTrackingNumber(entityCode);
    setPendingTransmission(!serverResult && queueForRetry);

    const newRecord: AlertRecord = {
      id: 'alt-' + Date.now(),
      trackingNumber,
      accessCodeHash,
      accessCodeSalt,
      channel: 'web',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      targetCompletionDate: targetDate.toISOString(),
      confidentialityLevel,
      // === AMÉLIORATION AJOUTÉE (signalement enregistré EN ENTIER) === mêmes valeurs, définies plus haut.
      whistleblower: whistleblowerInfo,
      category: selectedCategory,
      subCategory: selectedSubCategory,
      customViolationType: customViolation || undefined,
      detailedDescription,
      incidentDates,
      incidentLocation,
      concernedEntity: customEntityInput.trim() || concernedEntity,
      country,
      isOngoing,
      riskEvaluation: liveRisk,
      impactType: customImpact.trim() || impactType,
      estimatedImpactValue: estimatedImpactValue || undefined,
      involvedPersons,
      witnesses,
      evidences,
      status: 'new',
      assignedInvestigators: [],
      assignedInvestigatorNames: [],
      internalNotes: [],
      messages: [
        {
          id: 'msg-init',
          sender: 'admin',
          senderDisplayName: 'DARC Groupe ACTIVA',
          // === AMÉLIORATION AJOUTÉE : premier message rédigé dans la langue du déclarant ===
          content: t.sub_auto_first_message.replace('{tracking}', trackingNumber).replace('{level}', liveRisk.nocaThreshold).replace('{treatment}', trData(liveRisk.expectedTreatment, lang)),
          createdAt: new Date().toISOString(),
        }
      ],
      correctiveMeasures: [],
    };

    // Save to storage
    storage.saveAlert(newRecord);

    // === AMÉLIORATION AJOUTÉE (Brancher le vrai backend — Phase 4, puis
    // Phase 7 : lien dossier local ↔ dossier réel) ===
    // Écriture miroir best-effort vers le vrai backend (Case/Firestore/
    // Cloud Functions) — jamais attendue, jamais capable de bloquer ou
    // d'altérer la suite de la soumission (déjà enregistrée localement
    // juste au-dessus, seule source de vérité pour cet écran). No-op
    // silencieux tant que les Cloud Functions ne sont pas déployées — voir
    // services/casesCloudSync.ts. En cas de succès, persiste l'identifiant
    // réel renvoyé sur l'AlertRecord local (storage.linkMirroredCase) —
    // préalable à toute future mise en miroir des mutations ultérieures.
    // === AMÉLIORATION AJOUTÉE (dépôt confirmé par le serveur) === remplace
    // l'ancien envoi en arrière-plan sans retour (mirrorSubmissionToRealBackend,
    // toujours disponible dans casesCloudSync.ts) : lien avec le dossier
    // Firebase déjà confirmé, ou mise en file d'attente avec le numéro remis.
    // === AMÉLIORATION AJOUTÉE (pièces jointes du formulaire transmises) ===
    // contenu des fichiers conservé sur l'appareil jusqu'à son envoi.
    const chosenFiles = evidences
      .map((e) => ({ id: e.id, name: e.name, type: e.type, blob: evidenceFilesRef.current.get(e.id) }))
      .filter((f): f is { id: string; name: string; type: string; blob: File } => Boolean(f.blob));
    const filesSaved = chosenFiles.length
      ? import('../services/pendingUploads')
          .then(({ savePendingUpload }) => Promise.all(chosenFiles.map((f) => savePendingUpload({ ...f, trackingNumber }))))
          .catch(() => undefined)
      : Promise.resolve(undefined);
    if (serverResult?.sessionToken && chosenFiles.length) {
      const token = serverResult.sessionToken;
      const finalTracking = trackingNumber;
      void filesSaved
        .then(() => import('../services/evidenceUpload'))
        .then(({ uploadPendingSubmissionBlobs }) => uploadPendingSubmissionBlobs(token, finalTracking, chosenFiles));
    }

    if (serverResult) {
      storage.linkMirroredCase(newRecord.id, serverResult.caseId, serverResult.caseNumber);
      // === AMÉLIORATION AJOUTÉE (Brancher tout le portail au serveur — Phase 2) ===
      // les fichiers joints au formulaire sont transmis à l'équipe (jusqu'ici
      // seule leur liste l'était) ; sinon, à la prochaine connexion au suivi.
      if (serverResult.sessionToken && evidences.some((e) => e.dataUrl)) {
        const token = serverResult.sessionToken;
        const toSend = { trackingNumber, evidences };
        void import('../services/evidenceUpload').then(({ uploadSubmissionFiles }) => uploadSubmissionFiles(token, toSend));
      }
    } else if (queueForRetry) {
      enqueueSubmission(newRecord.id, { ...mirrorInput, externalReference: trackingNumber }, firstError);
      void flushSubmissionOutbox();
    }

    storage.logAudit(
      'ALERT_SUBMITTED',
      `Nouvelle alerte enregistrée : ${trackingNumber} (${newRecord.category} - ${newRecord.concernedEntity}). Classification : ${liveRisk.nocaThreshold}. Mode : ${isAnonymous ? 'Anonyme' : 'Identifié'}.`,
      { id: newRecord.id, trackingNumber: newRecord.trackingNumber },
      {
        id: 'whistleblower-anonymous',
        name: isAnonymous ? 'Lanceur d’alerte (Anonyme)' : (declarantName || 'Lanceur d’alerte'),
        email: isAnonymous ? 'anonyme@declare.activa' : declarantEmail,
        username: 'whistleblower-anonymous',
        role: 'reporter',
        roleTitle: isAnonymous ? 'Déclarant Anonyme' : 'Déclarant Identifié',
        entity: newRecord.concernedEntity,
        country: newRecord.country,
      }
    );

    // === AMÉLIORATION AJOUTÉE (Notifications e-mail) === Boîte de
    // réception : notifie chaque compte Opérateur (vision globale — ce
    // sont eux qui voient la Boîte de réception) qu'un nouveau signalement
    // attend le tri. Best-effort, ne bloque jamais la suite de la
    // soumission (déjà enregistrée juste au-dessus) — chaque tentative est
    // journalisée dans l'Audit Trail par emailNotify.ts lui-même.
    const operators = storage.getUsers().filter(isGlobalCaseViewer);
    notifyNewAlertToOperators(operators, { id: newRecord.id, trackingNumber: newRecord.trackingNumber });

    // Clear draft
    storage.clearDraft();
    setPassword(generatedPassword);
    setSubmittedAlert(newRecord);
    setIsSubmitting(false);
  };

  // Formal Acknowledgment Print/Download Simulation
  const handlePrintReceipt = () => {
    // === AMÉLIORATION AJOUTÉE (accusé de réception en vrai fichier PDF) ===
    // fichier PDF généré et téléchargé directement ; impression en repli.
    if (!submittedAlert) {
      window.print();
      return;
    }
    void import('../services/receiptPdf')
      .then(({ downloadReceiptPdf }) => downloadReceiptPdf(t, submittedAlert, password))
      .then((ok) => {
        if (!ok) window.print();
      })
      .catch(() => window.print());
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTracking(true);
    setTimeout(() => setCopiedTracking(false), 2500);
  };

  // === AMÉLIORATION AJOUTÉE (Phase 33 — modale de confidentialité avant le
  // formulaire de signalement, conforme à la maquette fournie) ===
  if (!confidentialityConfirmed) {
    return (
      <ConfidentialityGate
        t={t}
        lang={lang}
        onCancel={onCancel}
        setConfidentialityConfirmed={setConfidentialityConfirmed}
      />
    );
  }

  // === AMÉLIORATION AJOUTÉE (Refactor AlertSubmissionFlow — extraction par
  // étape) === `wizardSteps`/`displayStep` déplacés dans
  // src/components/submission/WizardSidebar.tsx, `notProvided` dans
  // Step5Review.tsx (seuls utilisateurs respectifs).

  return (
    // === AMÉLIORATION AJOUTÉE (formulaire — design modernisé) === classe
    // `activa-form` : styles et animations propres au formulaire (index.css).
    // === AMÉLIORATION AJOUTÉE (formulaire sur portable) === `formTopRef` :
    // ramène le haut du formulaire à l'écran à chaque changement d'étape ;
    // marge haute réduite sur mobile (la barre d'avancement prend le relais).
    // === AMÉLIORATION AJOUTÉE (bleu ACTIVA sur toutes les fenêtres) === bandeau
    // bleu derrière le haut du formulaire ; les cartes blanches (contour
    // neutre) le chevauchent.
    <div className="relative">
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[260px] lg:h-[320px]"><BrandBlueBackdrop /></div>
    <div ref={formTopRef} className="relative activa-form max-w-6xl mx-auto pt-0 pb-8 lg:pt-12 lg:pb-8 px-4 sm:px-6 lg:px-8 scroll-mt-2">
      {/* === AMÉLIORATION AJOUTÉE (formulaire sur portable — évolution du
          remplissage) === barre d'avancement compacte et collante, à la
          place de la liste des étapes sous `lg`. */}
      <WizardMobileProgress t={t} currentStep={currentStep} submittedAlert={submittedAlert} setCurrentStep={setCurrentStep} />
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
        {/* Sidebar — === AMÉLIORATION AJOUTÉE === masquée sur mobile (remplacée par WizardMobileProgress) */}
        <div className="hidden lg:block activa-enter lg:sticky lg:top-6" style={{ '--d': '0ms' } as React.CSSProperties}>
        <WizardSidebar
          t={t}
          currentStep={currentStep}
          submittedAlert={submittedAlert}
          setCurrentStep={setCurrentStep}
        />
        </div>

        {/* Main content */}
        <div className="activa-enter" style={{ '--d': '120ms' } as React.CSSProperties}>
          {errorMsg && (
            <div className="activa-enter mb-6 p-4 rounded bg-rose-50 border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* === AMÉLIORATION AJOUTÉE (formulaire — design modernisé) ===
              carte à ombre douce et fine barre de progression en haut,
              qui avance à chaque étape (6 étapes au total). */}
          <div className="relative overflow-hidden bg-white rounded shadow-[0_30px_60px_-34px_rgb(3_16_48/0.6)] p-6 sm:p-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-slate-100" aria-hidden="true">
              <div
                className="h-full rounded-r bg-[#1449B0] transition-[width] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                style={{ width: `${((submittedAlert ? 6 : currentStep) / 6) * 100}%` }}
              />
            </div>
            {submittedAlert ? (
              /* STEP 6: ACKNOWLEDGMENT */
              <>
              {/* === AMÉLIORATION AJOUTÉE (envoi garanti depuis tous les appareils) === */}
              {pendingTransmission && <PendingTransmissionNotice t={t} alertId={submittedAlert.id} />}
              <AcknowledgmentStep
                t={t}
                submittedAlert={submittedAlert}
                password={password}
                copiedTracking={copiedTracking}
                copyToClipboard={copyToClipboard}
                handlePrintReceipt={handlePrintReceipt}
                // === AMÉLIORATION AJOUTÉE (messagerie déclarant ↔ équipe) === le
                // suivi s'ouvre sur la version du serveur (code gardé en mémoire).
                onSuccessNavigateToTrack={(tracking: string) => {
                  void import('../services/reporterCloudAccess').then(({ rememberReporterAccess }) => {
                    rememberReporterAccess(tracking, password);
                    onSuccessNavigateToTrack(tracking);
                  }).catch(() => onSuccessNavigateToTrack(tracking));
                }}
              />
              </>
            ) : (
              <form onSubmit={handleSubmit} className="activa-caret-blink space-y-6">
                {/* STEP 1: REPORT TYPE */}
                {currentStep === 1 && (
                  <Step1ReportType
                    t={t}
                    lang={lang}
                    categories={categories}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    onCancel={onCancel}
                    setCurrentStep={setCurrentStep}
                  />
                )}

                {/* STEP 2: WHISTLEBLOWER INFORMATION (OPTIONAL) */}
                {currentStep === 2 && (
                  <Step2Declarant
                    t={t}
                    lang={lang}
                    entities={entities}
                    declarantFirstName={declarantFirstName}
                    setDeclarantFirstName={setDeclarantFirstName}
                    declarantLastName={declarantLastName}
                    setDeclarantLastName={setDeclarantLastName}
                    declarantJob={declarantJob}
                    setDeclarantJob={setDeclarantJob}
                    declarantDept={declarantDept}
                    setDeclarantDept={setDeclarantDept}
                    declarantType={declarantType}
                    setDeclarantType={setDeclarantType}
                    declarantEntity={declarantEntity}
                    setDeclarantEntity={setDeclarantEntity}
                    declarantCountry={declarantCountry}
                    setDeclarantCountry={setDeclarantCountry}
                    declarantEmail={declarantEmail}
                    setDeclarantEmail={setDeclarantEmail}
                    declarantPhone={declarantPhone}
                    setDeclarantPhone={setDeclarantPhone}
                    setCurrentStep={setCurrentStep}
                    handleSaveAndExit={handleSaveAndExit}
                  />
                )}

                {/* STEP 3: INCIDENT INFORMATION */}
                {currentStep === 3 && (
                  <Step3Incident
                    t={t}
                    lang={lang}
                    entities={entities}
                    incidentDates={incidentDates}
                    setIncidentDates={setIncidentDates}
                    incidentLocation={incidentLocation}
                    setIncidentLocation={setIncidentLocation}
                    concernedEntity={concernedEntity}
                    setConcernedEntity={setConcernedEntity}
                    customEntityInput={customEntityInput}
                    setCustomEntityInput={setCustomEntityInput}
                    involvedPersons={involvedPersons}
                    addInvolvedPerson={addInvolvedPerson}
                    updateInvolvedPerson={updateInvolvedPerson}
                    removeInvolvedPerson={removeInvolvedPerson}
                    witnesses={witnesses}
                    addWitness={addWitness}
                    updateWitness={updateWitness}
                    removeWitness={removeWitness}
                    detailedDescription={detailedDescription}
                    setDetailedDescription={setDetailedDescription}
                    selectedSubCategory={selectedSubCategory}
                    setSelectedSubCategory={setSelectedSubCategory}
                    currentCategoryDef={currentCategoryDef}
                    impactType={impactType}
                    setImpactType={setImpactType}
                    selectedCategory={selectedCategory}
                    customViolation={customViolation}
                    setCustomViolation={setCustomViolation}
                    estimatedImpactValue={estimatedImpactValue}
                    setEstimatedImpactValue={setEstimatedImpactValue}
                    isOngoing={isOngoing}
                    setIsOngoing={setIsOngoing}
                    setErrorMsg={setErrorMsg}
                    showMissing={showMissing}
                    setCurrentStep={setCurrentStep}
                  />
                )}

                {/* STEP 4: ATTACHMENTS (OPTIONAL) */}
                {currentStep === 4 && (
                  <Step4Evidence
                    t={t}
                    evidences={evidences}
                    handleFileUpload={handleFileUpload}
                    removeEvidence={removeEvidence}
                    setCurrentStep={setCurrentStep}
                  />
                )}

                {/* STEP 5: REVIEW & CONFIRMATION */}
                {currentStep === 5 && (
                  <Step5Review
                    t={t}
                    lang={lang}
                    selectedCategory={selectedCategory}
                    declarantName={declarantName}
                    declarantJob={declarantJob}
                    declarantDept={declarantDept}
                    declarantCountry={declarantCountry}
                    isAnonymous={isAnonymous}
                    declarantEntity={declarantEntity}
                    declarantEmail={declarantEmail}
                    declarantPhone={declarantPhone}
                    incidentDates={incidentDates}
                    incidentLocation={incidentLocation}
                    involvedPersons={involvedPersons}
                    witnesses={witnesses}
                    selectedSubCategory={selectedSubCategory}
                    impactType={impactType}
                    isOngoing={isOngoing}
                    detailedDescription={detailedDescription}
                    liveRisk={liveRisk}
                    evidences={evidences}
                    isSubmitting={isSubmitting}
                    setCurrentStep={setCurrentStep}
                  />
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};
