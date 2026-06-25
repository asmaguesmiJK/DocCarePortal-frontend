// radiologie.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';


export interface DemandeRadiologie {
  id: number;
  typeRadio: string;
  instructions?: string;
  dateCreation: string;
  statut: string; // CREATED | SENT_TO_PATIENT | IN_PROGRESS | COMPLETED
  priorite: string; // NORMAL | URGENT
  nomFichierPdf?: string;
  medecin: any;
  patient: any;
  laboratoire?: any;
  resultat?: ResultatDocument;
}

export interface ResultatDocument {
  id: number;
  nomFichierOriginal: string;
  typeMime: string;
  tailleBytes: number;
  commentaire?: string;
  dateUpload: string;
  statut: string; // UPLOADED | SENT_TO_MEDECIN
  dateEnvoiMedecin?: string;
}

export interface CreateDemandeRequest {
  medecinId: number;
  patientId: number;
  typeRadio: string;
  instructions?: string;
  priorite?: 'NORMAL' | 'URGENT';
}

@Injectable({ providedIn: 'root' })
export class RadiologieService {

 private apiUrl = 'http://localhost:8081/api/radiologie';
 
  
  constructor(private http: HttpClient) {}

  // ── MÉDECIN : Créer une demande
  creerDemande(data: CreateDemandeRequest): Observable<DemandeRadiologie> {
    return this.http.post<DemandeRadiologie>(`${this.apiUrl}/demande`, data);
  }

  // ── PATIENT : Récupérer ses demandes
  getDemandesPatient(patientId: number): Observable<DemandeRadiologie[]> {
    return this.http.get<DemandeRadiologie[]>(`${this.apiUrl}/patient/${patientId}/demandes`);
  }

  // ── MÉDECIN : Récupérer ses demandes
  getDemandesMedecin(medecinId: number): Observable<DemandeRadiologie[]> {
    return this.http.get<DemandeRadiologie[]>(`${this.apiUrl}/medecin/${medecinId}/demandes`);
  }

  // ── LABO : Récupérer ses demandes
  getDemandesLaboratoire(labId: number): Observable<DemandeRadiologie[]> {
    return this.http.get<DemandeRadiologie[]>(`${this.apiUrl}/laboratoire/${labId}/demandes`);
  }

  // ── Télécharger le PDF de la demande
  telechargerPdfDemande(demandeId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/demande/${demandeId}/pdf`, {
      responseType: 'blob'
    });
  }

  // ── LABO : Uploader le résultat
  uploadResultat(demandeId: number, laboratoireId: number,
                 fichier: File, commentaire?: string): Observable<ResultatDocument> {
    const formData = new FormData();
    formData.append('fichier', fichier);
    formData.append('laboratoireId', laboratoireId.toString());
    if (commentaire) formData.append('commentaire', commentaire);

    return this.http.post<ResultatDocument>(
      `${this.apiUrl}/demande/${demandeId}/resultat`, formData
    );
  }

  // ── Télécharger le résultat (image/PDF)
  telechargerResultat(resultatId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/resultat/${resultatId}/fichier`, {
      responseType: 'blob'
    });
  }

  // ── PATIENT : Envoyer résultat au médecin
  envoyerResultatAuMedecin(resultatId: number, patientId: number): Observable<ResultatDocument> {
    const params = new HttpParams().set('patientId', patientId.toString());
    return this.http.put<ResultatDocument>(
      `${this.apiUrl}/resultat/${resultatId}/envoyer-medecin`, null, { params }
    );
  }

  // ── Helper : Déclencher le téléchargement dans le navigateur
  declencherTelechargement(blob: Blob, nomFichier: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomFichier;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  // ── Helper : Prévisualiser dans un nouvel onglet
  previsualiserFichier(blob: Blob): void {
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank');
    // Libérer la mémoire après 60s
    setTimeout(() => window.URL.revokeObjectURL(url), 60000);
  }
  // Récupérer tous les laboratoires
  getTousLaboratoires(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/laboratoires`);
  }


// Assigner laboratoire à une demande
assignerLaboratoire(demandeId: number, laboratoireId: number): Observable<any> {

  const params = new HttpParams()
    .set('demandeId', demandeId)
    .set('laboratoireId', laboratoireId);

  return this.http.put(
    `${this.apiUrl}/demande/assigner-laboratoire`,
    null,
    { params }
  );
}
getRadiosByPatient(patientId: number): Observable<DemandeRadiologie[]> {
  return this.http.get<DemandeRadiologie[]>(`${this.apiUrl}/patient/${patientId}/demandes`);
}
}