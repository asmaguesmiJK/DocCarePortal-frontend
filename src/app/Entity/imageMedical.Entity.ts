export interface ImageMedical {
  id?: number;
  imageUrl: string;
  type: string;
  commentaireMedecin: string;
  conclusion: string;
  createdAt?: string;

  patient?: any;
  medecin?: any;
}