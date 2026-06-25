export class Assurance {
    constructor(
        public id?: number,
        public nom?: string,
        public typeContrat?: string,
        public plafondCouverture?: string,
         public email?: string,      // Ajouté pour login
        public mdp?: string,        // Ajouté pour login
              // Ajouté pour autorisation
        

    ) {}
}
