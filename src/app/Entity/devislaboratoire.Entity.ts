// devis.model.ts
export interface DevisLaboratoire {
  id: number;
  laboratoire: { id: number; nom: string; adresse: string };
  prix: number;
  dureeHeures: number;
  remarque: string;
  statut: 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE';
}