
export class Contact{
    constructor(
        public id?: number,
        public nom?: string,
         public email?: string,      // Ajouté pour login
        public sujet?:string,
        public msg?: string,
          ) {}
}