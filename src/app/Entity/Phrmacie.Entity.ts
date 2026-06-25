import { Feedback } from "./Feedback .Entity";

export class Pharmacie {
    constructor(
        public id?: number,
        public nom?: string,
        public adresse?: string,
        public telephone?: string,
         public email?: string,      // Ajouté pour login
        public mdp?: string, 
        public etat?: boolean,          // ✅ position 7
        public emailVerified?: boolean,
         public status?: string,
         public dateEmission?: string,   
         public description?: string ,  // Ajouté pour login
         public image?: string,  // Ajouté pour l'image de la pharmacie
         // Ajouté pour autorisation
         public feedbacks?:Feedback[],
         public type?: string,
public numeroAutorisation?: string,
public anneesActivite?: number,
public nombrePharmaciens?: number,
public horaires?: string,
public gardeNuit?: boolean,
public livraisonDomicile?: boolean,
public preparationsMagistrales?: boolean,
public specialites?: string,
public langues?: string,
    ) {}
}
