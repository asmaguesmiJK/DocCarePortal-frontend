export class Feedback {
  id!: number;
  noteEtoiles!: number;        // 1 à 5
  commentaire!: string;
  dateCreation!: string;       // ISO string depuis le backend (LocalDateTime)

  medecin?: {
    id: number;
    titre?: string;
  };

  patient?: {
    id: number;
    nom?: string;
    prenom?: string;
    email?: string;
  };
  pharmacien?: {
    id: number;
   titre?: string;
  };
  laboratoire?: {
    id: number;
   titre?: string;
  };
}

