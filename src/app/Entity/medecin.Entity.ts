import { Feedback } from "./Feedback .Entity";

export class Medecin {
    constructor(
        public id?: number,
        public nom?: string,
        public prenom?: string,
        public email?: string,
        public mdp?: string,
        public specialite?: string,
        public telephone?: string,
         public etat?: boolean, 
         public photo?: string,
         public description ?: string,
           public singature?: string,
           
       // "MEDECIN"
      public feedbacks?:Feedback[],
      public numeroInpe?: string,
        public anneesExperience?: number,
        public tarif?: number,
        public adresse?: string,
       
        public teleconsultation?: boolean,
        public conventionne?: boolean,
        public biographie?: string,
        public formations?: string,
        public langues?: string,
        public image?: string,
    ) {}
}
