import { StatutRendezVous } from "./statusrendezvous.Entity";

export class CreneauDTO {
  id:number;
   dateHeure: string;
  reserve: boolean;
  statutRendezVous: StatutRendezVous;
  patientId?: number; // ID du patient qui a réservé ce créneau
  nomPatient?: string; // Nom du patient qui a réservé ce créneau
  prenomPatient?: string; // Prénom du patient qui a réservé ce créneau
 paye: boolean;
  constructor( id:number,dateHeure: string, reserve: boolean, statutRendezVous:StatutRendezVous, patientId?: number, nomPatient?: string, prenomPatient?: string, paye: boolean = false ) {
    this.id = id;
    this.dateHeure = dateHeure;
    this.reserve = reserve;
    this.statutRendezVous = statutRendezVous;
    this.patientId = patientId;
    this.nomPatient = nomPatient;
    this.prenomPatient = prenomPatient;
      this.paye = paye;
  }
}