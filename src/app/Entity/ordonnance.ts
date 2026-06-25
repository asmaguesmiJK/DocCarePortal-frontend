import { Medecin } from "./medecin.Entity";
import { Patient } from "./patient.Entity";
import { Pharmacie } from "./Phrmacie.Entity";

export class Ordonnance {
  constructor(
    public id?: number,
    
    public fiche?: string,
    public medecin?: Medecin,
    public patient?: Patient,
    public dateEmission?: string,
    public pharmacie?: Pharmacie,
    public statu?: string,    // ← vrai champ backend
    public status?: string  ,
    public prix?: number,
    public methodePaiement?: string,
 // ← garder pour compatibilité
  ) {}
}