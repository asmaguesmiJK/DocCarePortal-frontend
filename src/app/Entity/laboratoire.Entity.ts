import { Feedback } from "./Feedback .Entity";

export class Laboratoire {
    constructor(
        public id?: number,
        public nom?: string,
        public adresse?: string,
        public telephone?: string,
        public email?: string,  // Ajouter pour login
        public mdp?: string,
         public etat?: boolean,
        public feedbacks?:Feedback[],
        public image?: string,
        
public type?: string,
public numeroAgrement?: string,
public anneesActivite?: number,
public capaciteJournaliere?: number,
public siteWeb?: string,
public resultatsEnLigne?: boolean,
public prelevementDomicile?: boolean,
public conventionne?: boolean,
public urgences?: boolean,
public description?: string,
public analysesProposees?: string,
public equipements?: string,
    ) {}
}
