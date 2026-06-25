import { Livreur } from './Livreur.Entity';

export class LivraisonPharmacie {
  id?: number;
  adresseLivraison?: string;
  telephone?: string;
  statut?: string;
  dateCreation?: string;
  dateLivraison?: string;
  prixLivraison?: number;
  remarque?: string;

  patient?: any;
  pharmacie?: any;
  ordonnance?: any;
  livreur?: Livreur;
}
