export class Message {
  constructor(
    public id?: number,
    public contenu?: string,
    public dateEnvoi?: string,
    public expediteurType?: 'PATIENT' | 'MEDECIN',
    public expediteurId?: number,
    public lu?: boolean,
    public consultation?: any,
    public fileUrl?: string,
    public typeMedia?: 'IMAGE' | 'VIDEO' | 'PDF' | 'LINK'
  ) {}
}