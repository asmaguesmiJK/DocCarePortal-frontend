import { Feedback } from "./Feedback .Entity";

export class Patient {
    constructor(
        public id?: number,
        public nom?: string,
        public prenom?: string,
        public email?: string,
        public mdp?: string,
        public age?: number,
        public telephone?: string,
        // "PATIENT"
          public feedbacks?:Feedback[],
          public  groupeSanguin?: string,
         public  allergies?: string,
           public traitements?: string,

              public poids?: number,
  public taille?: number,

  public diabete?: boolean,
  public tension?: boolean,

  public operationsMedicales?: string,
  public vaccins?: string,
  public image?: string,
    ) {}
}
