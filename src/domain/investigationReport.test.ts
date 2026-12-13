/** === AMÉLIORATION AJOUTÉE (rapport d'investigation structuré) === */
import { describe, expect, it } from 'vitest';
import type { AlertRecord } from '../types';
import {
  createDefaultReport,
  isReportDraftEmpty,
  parseReport,
  reportToPlainText,
  serializeReport,
  suggestRecipients,
  type ReportSectionLabels,
} from './investigationReport';
import { sanitizePortalPatch } from './portalUpdate';

const alert = {
  id: 'a1',
  trackingNumber: 'AIIL-26-11-0001',
  channel: 'web',
  createdAt: '2026-10-15T09:00:00.000Z',
  category: 'Fraude, Corruption et pots-de-vin',
  subCategory: 'Fraude sur les sinistres',
  concernedEntity: 'Activa International Insurance Liberia',
  country: 'Libéria',
  involvedPersons: [],
  evidences: [{ id: 'e1', name: 'Factures Syriana.pdf' }],
  interviews: [{ id: 'i1' }, { id: 'i2' }],
  correctiveMeasures: [{ id: 'm1', title: 'Formaliser la procédure', description: '', responsiblePerson: 'H. Nzesseu', dueDate: '2027-01-31', status: 'planned' }],
} as unknown as AlertRecord;

const L: ReportSectionLabels = {
  title_preliminary: 'Rapport d’investigation préliminaire', title_final: 'Rapport d’investigation final',
  reference: 'Référence du dossier', subject: 'Objet', to: 'À', from: 'De', status: 'Statut', date: 'Date',
  s1: 'Contexte', summary: 'Résumé synoptique', s2: 'Objectifs et méthodologie', s2_objectives: 'Objectifs', s2_work: 'Travaux réalisés',
  s3: 'Périmètre', s4: 'Limites', s5: 'Constatations', s6: 'Conclusion', s7: 'Recommandations',
  s7_owner: 'Responsable', s7_deadline: 'Échéance', s8: 'Travaux restant à réaliser', annexes: 'Annexes', annex: 'Annexe',
};

describe('destinataires selon la nature et l’origine de l’alerte', () => {
  it('DGA du Groupe + Direction Générale de l’entité d’origine', () => {
    expect(suggestRecipients(alert, 'fr').map((r) => r.title)).toEqual([
      'Directeur Général Adjoint du Groupe ACTIVA',
      'Directeur Général – Activa International Insurance Liberia',
    ]);
  });
  it('alerte RH : DRH Groupe en plus', () => {
    const r = suggestRecipients({ ...alert, category: 'Ressources Humaines et diversité' }, 'fr');
    expect(r.map((x) => x.title)).toContain('Directeur des Ressources Humaines du Groupe');
  });
  it('dirigeant mis en cause ou dossier escaladé : Direction Générale du Groupe en tête', () => {
    const r = suggestRecipients({ ...alert, involvedPersons: [{ id: 'p', name: 'X', position: 'Directeur', hierarchyRole: 'Directeur+' }] as AlertRecord['involvedPersons'] }, 'en');
    expect(r[0].title).toBe('Group General Manager, ACTIVA Group');
  });
  it('alerte au niveau Groupe : pas de Direction Générale d’entité', () => {
    expect(suggestRecipients({ ...alert, concernedEntity: 'Groupe ACTIVA' }, 'fr')).toHaveLength(1);
  });
});

describe('rapport prérempli', () => {
  const r = createDefaultReport(alert, { name: 'E. Donson', title: 'Directrice DARC' }, 'fr', '2026-12-06');
  it('cartouche et sections tirées du dossier', () => {
    expect(r.reference).toBe('AIIL-26-11-0001');
    expect(r.status).toBe('preliminary');
    expect(r.date).toBe('2026-12-06');
    expect(r.background).toContain('15 octobre 2026');
    expect(r.workPerformed).toEqual(['Examen des 1 pièce(s) transmise(s) au dossier', 'Conduite de 2 entretien(s)']);
    expect(r.recommendations).toEqual([{ text: 'Formaliser la procédure', owner: 'H. Nzesseu', deadline: '2027-01-31' }]);
    expect(r.annexes).toEqual(['Factures Syriana.pdf']);
    expect(isReportDraftEmpty(r)).toBe(true);
  });
  it('aller-retour JSON sans perte ; lignes vides retirées', () => {
    const filled = { ...r, findings: [{ title: 'Revue des demandes', body: 'Constat.' }, { title: '', body: '' }], limitations: ['', 'Explications attendues'] };
    const back = parseReport(serializeReport(filled))!;
    expect(back.findings).toEqual([{ title: 'Revue des demandes', body: 'Constat.' }]);
    expect(back.limitations).toEqual(['Explications attendues']);
    expect(isReportDraftEmpty(back)).toBe(false);
  });
  it('rapport enregistré avant le résumé synoptique : relu sans erreur', () => {
    const old = parseReport('{"background":"Contexte.","findings":[]}')!;
    expect(old.executiveSummary).toBe('');
    expect(old.background).toBe('Contexte.');
    const withSummary = parseReport(serializeReport({ ...r, executiveSummary: 'Synthèse.' }))!;
    expect(withSummary.executiveSummary).toBe('Synthèse.');
  });
  it('JSON illisible ou inattendu : jamais d’erreur', () => {
    expect(parseReport('pas du json')).toBeNull();
    expect(parseReport('{"findings":"x","recipients":[1]}')!.findings).toEqual([]);
  });
  it('version texte : même plan numéroté', () => {
    const txt = reportToPlainText({ ...r, findings: [{ title: 'Revue des demandes', body: 'Constat.' }] }, L);
    expect(txt).toContain('1. Contexte');
    expect(txt).toContain('2. Résumé synoptique');
    expect(txt).toContain('6.1. Revue des demandes');
    expect(txt).toContain('8. Recommandations');
    expect(txt.indexOf('1. Contexte')).toBeLessThan(txt.indexOf('2. Résumé synoptique'));
    expect(txt.indexOf('2. Résumé synoptique')).toBeLessThan(txt.indexOf('3. Objectifs'));
    expect(txt).toContain('Annexe 01 – Factures Syriana.pdf');
  });
});

describe('validation serveur du rapport', () => {
  it('JSON accepté ; texte quelconque refusé', () => {
    expect(sanitizePortalPatch({ portal: { investigationReportData: '{"a":1}' } }).portal?.investigationReportData).toBe('{"a":1}');
    expect(() => sanitizePortalPatch({ portal: { investigationReportData: 'nope' } })).toThrow();
  });
});
