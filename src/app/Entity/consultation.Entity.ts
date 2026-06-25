export class Consultation {
  constructor(
    public id?: number,
    public dateConsultation?: string,
    public motif?: string,
    public statut?: string,
    public patient?: any,
    public medecin?: any
  ) {}
}