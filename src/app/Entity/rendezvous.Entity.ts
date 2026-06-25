import { Patient } from "./patient.Entity";

export interface Rendezvous {
  id?: number;
  date?: Date;
  dateHeure: Date;
  statutRendezVous?: string;
  medecinId: number;
  patientId: number;
   patient?: Patient;
paye?: boolean;
  // ✅ هذا المهم
  isRead?: boolean;
}