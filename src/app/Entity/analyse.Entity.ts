import { Laboratoire } from "./laboratoire.Entity";
import { Medecin } from "./medecin.Entity";
import { Patient } from "./patient.Entity";

export class Analyse{
 id: number;
  patient: Patient;
  medecin: Medecin;
  laboratoire?: Laboratoire;
  testMedecin: string;
  testLabo?: string;
  dateAnalyse?: Date;
  resultatPdfPath?: string;
  envoyeAuMedecin?: boolean;
  
}