import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { BehaviorSubject, catchError, interval, Observable, switchMap, throwError } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Assurance } from '../Entity/assurance.Entity';
import { Medecin } from '../Entity/medecin.Entity';
import { Laboratoire } from '../Entity/laboratoire.Entity';
import { Patient } from '../Entity/patient.Entity';
import { Pharmacie } from '../Entity/Phrmacie.Entity';
import { Contact } from '../Entity/contact.Entity';
import { Ordonnance } from '../Entity/ordonnance';
import { CreneauDTO } from '../Entity/CreneauDTO.Entity';
import { Rendezvous } from '../Entity/rendezvous.Entity';
import { Analyse } from '../Entity/analyse.Entity';
import { Consultation } from '../Entity/consultation.Entity';
import { Message } from '../Entity/message.entity';
import { LivraisonPharmacie } from '../Entity/LivraisonPharmacie.Entity';
import { Livreur } from '../Entity/Livreur.Entity';
export interface DevisLaboratoire {
  id: number;
  laboratoire: { id: number; nom: string; adresse: string };
  prix: number;
  dureeHeures: number;
  remarque: string;
  statut: 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE';
}
export interface Notification {
  id: number;
  recipientId: number;
  recipientType: 'PATIENT' | 'MEDECIN' | 'PHARMACIEN' | 'LABORATOIRE' | 'RADIOLOGIE';
  type: string;
  message: string;
  relatedEntityId?: number;
  isRead: boolean;
  createdAt: string;
}
@Injectable({
  providedIn: 'root'
})
export class CrudService {
  getRadiosByPatient(patientId: number) {
    throw new Error('Method not implemented.');
  }
  userDetails() {
    throw new Error('Method not implemented.');
    
  }
  GoogleUrl = 'http://localhost:8081/api/laboratoire/login-google';

  helper = new JwtHelperService();
  apiUrl = 'http://localhost:8081/api';
  private unreadContactsSubject = new BehaviorSubject<Rendezvous[]>([]);
  public unreadContacts$ = this.unreadContactsSubject.asObservable();

  constructor(private http: HttpClient) {}

 

  // ✅ CHECK IF LOGGED
  isLoggedIn(){
    let token = localStorage.getItem("myToken");

    if (token ) {
      return true;
    } else {
      return false;
    }
  }
  // ✅ REGISTER PATIENT


 
  
   

  // ✅ LOGOUT
  logout() {
    localStorage.removeItem("myToken");
  }
  
  addLaboratoire(laboratoire: Laboratoire) {
    return this.http.post<any>(this.apiUrl + "/laboratoire", laboratoire);
  }
  getLaboratoire(): Observable<Laboratoire[]> {
    return this.http.get<Laboratoire[]>(this.apiUrl + "/laboratoire");
  }
loginLaboratoire(laboratoire: Laboratoire) {
  return this.http.post<any>(this.apiUrl + '/laboratoire/login', laboratoire);
}

  addAssurance(assurance: Assurance) {
    return this.http.post<any>(this.apiUrl + "/assurance", assurance);
  }
  getAssurance(): Observable<Assurance[]> {
    return this.http.get<Assurance[]>(this.apiUrl + "/assurance");
  }
    loginAssurance(assurance: Assurance) {
    return this.http.post<any>(this.apiUrl + '/assurance', assurance);
  }
 
   addMedecin(medecin: Medecin) {
    return this.http.post<any>(this.apiUrl + "/medecin", medecin);
  }
   getMedecins(): Observable<Medecin[]> {
    return this.http.get<Medecin[]>(this.apiUrl + "/medecin");
  }
    loginMedecin(medecin: Medecin) {
    return this.http.post<any>(this.apiUrl + '/medecin/login', medecin);
  }

  addPatient(patient: Patient) {
    return this.http.post<any>(this.apiUrl + "/patient", patient);
  }
  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.apiUrl + "/patient");
  }

 loginPatient(patient: Patient) {
    return this.http.post<any>(this.apiUrl + '/patient/login', patient);
}
getPatientsByMedecin(medecinId: number): Observable<Patient[]> {
  return this.http.get<Patient[]>(`${this.apiUrl}/medecin/${medecinId}/patients`);
}


  addPharmacie(pharmacie: Pharmacie) {
    return this.http.post<any>(this.apiUrl + "/pharmacie", pharmacie);
  }
   getPharmacies(): Observable<Pharmacie[]> {
    return this.http.get<Pharmacie[]>(this.apiUrl + "/pharmacie");
  }
    loginPharmacie(pharmacie: Pharmacie) {
    return this.http.post<any>(this.apiUrl + '/pharmacie/login', pharmacie);
  }
  /*contact*/
    addContact(cn:Contact) {
    return this.http.post<any>(this.apiUrl + '/contact', cn);
  }

  getContacts(): Observable<Contact[]> {
    return this.http.get<Contact[]>(this.apiUrl + '/contact');
  }
  signInWithGoogle(idToken: string): Observable<any> {
  const params = new HttpParams().set('id_token', idToken);
  return this.http.post(this.GoogleUrl, null, { params });

}
ajouterAnalyse(analyse: any, medecinId: number, patientId: number) {
  return this.http.post(
    `${this.apiUrl}/analyse/add?medecinId=${medecinId}&patientId=${patientId}`,
    analyse
  );
}
getAnalyses() {
  return this.http.get<any[]>(`${this.apiUrl}/analyse/all`);
}

getOrdonnances(): Observable<Ordonnance[]> {
  return this.http.get<Ordonnance[]>(this.apiUrl + '/ordonnance/all');
}

onDeleteOrdonnance(id: number) {
  return this.http.delete(`${this.apiUrl}/Ordonnance/OrdonnanceId/${id}`);
}
creerOrdonnance(medecinId: number, patientId: number, ordonnance: Ordonnance): Observable<Analyse> {
    return this.http.post<Analyse>(`${this.apiUrl}/ordonnance/medecin/${medecinId}/patient/${patientId}`, ordonnance);
  }
updateEtatMedecin(id:number,medecin: Medecin) {
    const url = `${this.apiUrl}/medecin/updateetat/${id}`;
    return this.http.put<any>(url,medecin);
   }
   updateEtatLaboratoire(id:number,laboratoire: Laboratoire) {
    const url = `${this.apiUrl}/laboratoire/updateetat/${id}`;
    return this.http.put<any>(url,laboratoire);
   }
   getMedecin() {
  return this.http.get<Medecin[]>(this.apiUrl + "/medecin");
}
findMedecinById(id: number): Observable<Medecin> {
  // Exemple : http://localhost:3000/medecin/1
  const url = `${this.apiUrl}/medecin/${id}`;
  return this.http.get<Medecin>(url);
}
findLaboratoireById(id: number): Observable<Laboratoire> {
  // Exemple : http://localhost:3000/laboratoire/1
  const url = `${this.apiUrl}/laboratoire/${id}`;
  return this.http.get<Laboratoire>(url);
}
findPharmacieById(id: number): Observable<Pharmacie> {
  // Exemple : http://localhost:3000/pharmacie/1
  const url = `${this.apiUrl}/pharmacie/${id}`;
  return this.http.get<Pharmacie>(url);
}
findPatientById(id: number): Observable<Patient> {
  // Exemple : http://localhost:3000/patient/1
  const url = `${this.apiUrl}/patient/${id}`;
  return this.http.get<Patient>(url);
}
getAnalysesByMedecin(medecinId: number): Observable<Analyse[]> {
  return this.http.get<Analyse[]>(`${this.apiUrl}/analyse/medecin/${medecinId}`);
}

isMedecinIn(){

  let token = localStorage.getItem("myTokenMedecin");
  if (token) {
    return true ;
  } else {
    return false;
  }
}
isPatientIn(){

  let token = localStorage.getItem("myTokenPatient");
  if (token) {
    return true ;
  } else {
    return false;
  }
}
isPharmacierIn(){

  let token = localStorage.getItem("myTokenPharmacie");
  if (token) {
    return true ;
  } else {
    return false;
  }
}
islaboratoireIn() {
  let token = localStorage.getItem("myTokenLaboratoire"); // ✅ L majuscule
  return !!token;
}
isassuranceIn(){

  let token = localStorage.getItem("myTokenassurance");
  if (token) {
    return true ;
  } else {
    return false;
  }
}
getMedecinById(id: number): Observable<Medecin> {
        return this.http.get<Medecin>(`${this.apiUrl}/medecin/${id}`);
    }

getCreneaux(medecinId: number, date: string): Observable<CreneauDTO[]> {
        return this.http.get<CreneauDTO[]>(`${this.apiUrl}/rendezvous/medecin/${medecinId}/creneaux/${date}`);
    }

    getCreneauxDisponibles(medecinId: number, date: string): Observable<CreneauDTO[]> {
        return this.http.get<CreneauDTO[]>(`${this.apiUrl}/rendezvous/medecin/${medecinId}/creneaux/${date}`);
    }

    // Create an appointment
    // Maps to: POST /rendezvous/creer
    creerRendezVous(rendezvous: any): Observable<any> {
        if (!rendezvous.medecinId || !rendezvous.patientId || !rendezvous.dateHeure) {
            console.error("⚠️ Paramètres manquants", rendezvous);
            throw new Error("Paramètres manquants pour créer le rendez-vous !");
        }

        const params = new HttpParams()
            .set('medecinId', rendezvous.medecinId.toString())
            .set('patientId', rendezvous.patientId.toString())
            .set('dateHeure', rendezvous.dateHeure)
            .set('modeConsultation', rendezvous.modeConsultation || 'EN_PERSONNE');

        return this.http.post(`${this.apiUrl}/rendezvous/creer`, {}, { params });
    }
annulerRendezVous(id: number): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/rendezvous/${id}/annuler`,
    {},
    { responseType: 'text' }
  );
}

userDetailsPatient() {
        let token: any = localStorage.getItem('myTokenPatient');
        if (token) {
            let decodeToken = this.helper.decodeToken(token);
            return decodeToken?.data;
            
   
        }
        return null;
    }
    
    userDetailsMedecin() {
        let token: any = localStorage.getItem('myTokenMedecin');
        let decodeToken = this.helper.decodeToken(token);
        return decodeToken?.data;
    }
    getTousCreneaux(medecinId: number, date: string): Observable<CreneauDTO[]> {
    return this.http.get<CreneauDTO[]>(`${this.apiUrl}/rendezvous/medecin/${medecinId}/tous-creneaux/${date}`);
  }
  private handleError(error: HttpErrorResponse) {
  let errorMessage = 'Une erreur est survenue';
  
  if (error.error instanceof ErrorEvent) {
    // Erreur client
    errorMessage = 'Erreur: ${error.error.message}';
  } else {
    // Erreur serveur
    errorMessage = 'Code: ${error.status}, Message: ${error.message}';
  }
  
  console.error(errorMessage);
  return throwError(() => new Error(errorMessage));
}


bloquerCreneauParDate(medecinId: number, dateHeure: string) {
  return this.http.post<void>(
    `${this.apiUrl}/rendezvous/${medecinId}/bloquer`,  // ← ajout de /rendezvous
    { dateHeure }
  );
}
debloquerCreneau(medecinId: number, request: { dateHeure: string }): Observable<string> {
  return this.http.put(
   `${this.apiUrl}/rendezvous/${medecinId}/debloquer`,
    request,
    { responseType: 'text' } // ← on indique que le backend renvoie du texte
  );
}


// 🔹 Bloquer une journée entière
bloquerJournee(medecinId: number, date: string): Observable<string> {
  return this.http.post(`${this.apiUrl}/rendezvous/bloquer-journee?medecinId=${medecinId}&date=${date}`, {}, { responseType: 'text' });
}


debloquerJournee(medecinId: number, date: string) {
  return this.http.put(`${this.apiUrl}/rendezvous/debloquer-journee?medecinId=${medecinId}&date=${date}`, {}, { responseType: 'text' });
}
toggleCreneau(medecinId: number, dateHeure: string) {
  return this.http.put<void>(`${this.apiUrl}/rendezvous/${medecinId}/creneaux/${dateHeure}/toggle`, {});
}
getTousRendezVousParMedecin(medecinId: number): Observable<Rendezvous[]> {
  return this.http.get<Rendezvous[]>(`${this.apiUrl}/rendezvous/medecin/${medecinId}`);

}
  getRendezvousByPatient(patientId: number): Observable<any[]> {
         return this.http.get<any[]>(`${this.apiUrl}/rendezvous/patient/${patientId}`);
     }
  // Récupérer analyses par patient
  getAnalysesByPatient(patientId: number): Observable<Analyse[]> {
    return this.http.get<Analyse[]>(`${this.apiUrl}/analyse/patient/${patientId}`);
  }
  getOrdonnancesByPatient(patientId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/ordonnance/patient/${patientId}`);
  }
  envoyerAnalyseAuLaboratoire(analyseId: number, laboratoireId: number, patientId: number): Observable<Analyse> {
    const params = new HttpParams()
      .set('analyseId', analyseId)
      .set('laboratoireId', laboratoireId)
      .set('patientId', patientId)
      .set('testLabo', '');
    return this.http.put<Analyse>(`${this.apiUrl}/analyse/modifier-labo`, null, { params });
  }
  deleteAnalyse(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/analyse/${id}`);
  }
  supprimerOrdonnance(ordonnanceId: number): Observable<any> {
    const url = `${this.apiUrl}/ordonnance/${ordonnanceId}`;
    return this.http.delete(url);
  }
  envoyerOrdonnanceAPharmacie(ordonnanceId: number, pharmacieId: number, patientId: number): Observable<Ordonnance> {
  const params = new HttpParams()
    .set('ordonnanceId', ordonnanceId)
    .set('pharmacieId', pharmacieId)
    .set('patientId', patientId)
    .set('traitement', '');
  return this.http.put<Ordonnance>(`${this.apiUrl}/ordonnance/choisir-pharmacie`, null, { params });
}// ❌ WRONG - fetches a single Medecin object, not rendezvous list
getRendezvousByMedecin(medecinId: number): Observable<Rendezvous[]> {
  return this.http.get<Rendezvous[]>(`${this.apiUrl}/rendezvous/medecin/${medecinId}`);
}
generateOrdonnancePDF(ordonnance: Ordonnance) {
  import('jspdf').then(({ default: jsPDF }) => {
    const doc = new jsPDF();

    // En-tête
    doc.setFontSize(18);
    doc.setTextColor(37, 99, 235);
    doc.text('ORDONNANCE MÉDICALE', 105, 20, { align: 'center' });
    doc.setDrawColor(37, 99, 235);
    doc.line(10, 25, 200, 25);

    // Contenu
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Ordonnance #' + ordonnance.id, 10, 35);
    doc.text('Médecin: Dr. ' + (ordonnance.medecin?.nom || '') + ' ' + (ordonnance.medecin?.prenom || ''), 10, 45);
    doc.text('Patient: ' + (ordonnance.patient?.nom || '') + ' ' + (ordonnance.patient?.prenom || ''), 10, 55);
    doc.text('Date émission: ' + (ordonnance.dateEmission || 'Non spécifiée'), 10, 65);
    doc.text('Prescription: ' + (ordonnance.fiche || '---'), 10, 75);
    doc.text('Statut: ' + (ordonnance.statu || '---'), 10, 85);

    const pharmacieText = ordonnance.pharmacie?.nom || 'Non encore délivrée';
    doc.text('Pharmacie: ' + pharmacieText, 10, 95);

    // Signature
    if (ordonnance.medecin?.singature) {
      const sig = ordonnance.medecin.singature;
      if (sig && sig.startsWith('data:image')) {
        doc.setFontSize(11);
        doc.setTextColor(80, 80, 80);
        doc.text('Signature du médecin :', 10, 115);
        doc.addImage(sig, 'PNG', 10, 120, 60, 25);
      }
    }

    // Pied de page
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('Généré le ' + new Date().toLocaleDateString('fr-FR'), 105, 285, { align: 'center' });

    doc.save(`Ordonnance_${ordonnance.id}_${new Date().toISOString().split('T')[0]}.pdf`);
  }).catch(err => {
    console.error('Erreur génération PDF ordonnance:', err);
  });
}
ajouterOrdonnance(ordonnance: any, medecinId: number, patientId: number): Observable<Ordonnance> {
  return this.http.post<Ordonnance>(
    `${this.apiUrl}/ordonnance/ajouter?medecinId=${medecinId}&patientId=${patientId}`,
    ordonnance
  );
}
getOrdonnancesByMedecin(medecinId: number): Observable<Ordonnance[]> {
return this.http.get<Ordonnance[]>(`${this.apiUrl}/ordonnance/medecin/${medecinId}`);
}
getOrdonnancesByPharmacie(pharmacieId: number): Observable<Ordonnance[]> {
  return this.http.get<Ordonnance[]>(`${this.apiUrl}/ordonnance/pharmacie/${pharmacieId}`);
}

mettreAJourTraitementPharmacie(
  ordonnanceId: number,
  pharmacieId: number,
  patientId: number,
  traitement: string,
  statut: string
): Observable<Ordonnance> {

  const params = new HttpParams()
    .set('ordonnanceId', ordonnanceId)
    .set('pharmacieId', pharmacieId)
    .set('patientId', patientId)
    .set('traitement', traitement)
    .set('statut', statut);

  return this.http.put<Ordonnance>(`${this.apiUrl}/ordonnance/modifier-pharmacie`, null, { params });
}
userDetailsPharmacie() {
  let token: any = localStorage.getItem('myTokenPharmacie');
  if (!token) return null; // ← ADD THIS
  let decodeToken = this.helper.decodeToken(token);
  return decodeToken?.data;
}
    userDetailsLaboratoire() {
  const token = localStorage.getItem('myTokenLaboratoire');

  if (!token) return null;

  return this.helper.decodeToken(token)?.data;
}
   
  mettreAJourResultatLabo(analyseId: number, laboratoireId: number, patientId: number, testLabo: string): Observable<Analyse> {
    const params = new HttpParams()
      .set('analyseId', analyseId)
      .set('laboratoireId', laboratoireId)
      .set('patientId', patientId)
      .set('testLabo', testLabo);
    return this.http.put<Analyse>(`${this.apiUrl}/analyse/modifier-labo`, null, { params });
  }

 generatePDF(analyse: Analyse) {
  import('jspdf').then(({ default: jsPDF }) => {
    const doc = new jsPDF();

    // En-tête
    doc.setFontSize(18);
    doc.setTextColor(37, 99, 235);
    doc.text('RAPPORT D\'ANALYSE MÉDICALE', 105, 20, { align: 'center' });
    doc.setDrawColor(37, 99, 235);
    doc.line(10, 25, 200, 25);

    // Contenu
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Analyse #' + analyse.id, 10, 35);
    doc.text('Médecin: Dr. ' + (analyse.medecin?.nom || '') + ' ' + (analyse.medecin?.prenom || ''), 10, 45);
    doc.text('Patient: ' + (analyse.patient?.nom || '') + ' ' + (analyse.patient?.prenom || ''), 10, 55);
    doc.text('Test prescrit: ' + (analyse.testMedecin || '---'), 10, 65);

    if (analyse.testLabo) {
      doc.text('Résultat laboratoire: ' + analyse.testLabo, 10, 75);
    }

    if (analyse.laboratoire?.nom) {
      doc.text('Laboratoire: ' + analyse.laboratoire.nom, 10, 85);
    }

    // Signature
    if (analyse.medecin?.singature) {
      const sig = analyse.medecin.singature;
      if (sig && sig.startsWith('data:image')) {
        doc.setFontSize(11);
        doc.setTextColor(80, 80, 80);
        doc.text('Signature du médecin :', 10, 105);
        doc.addImage(sig, 'PNG', 10, 110, 60, 25);
      }
    }

    // Pied de page
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('Généré le ' + new Date().toLocaleDateString('fr-FR'), 105, 285, { align: 'center' });

    doc.save(`Analyse_${analyse.id}_${new Date().toISOString().split('T')[0]}.pdf`);
  }).catch(err => {
    console.error('Erreur génération PDF analyse:', err);
  });
}
  fetchUnreadContacts(): Observable<Rendezvous[]> {
    return this.http.get<Rendezvous[]>(`${this.apiUrl}/rendezvous/unread`);
  }

  startPolling(intervalMs: number): void {
    interval(intervalMs).pipe(
      switchMap(() => this.fetchUnreadContacts())
    ).subscribe({
      next: contacts => this.unreadContactsSubject.next(contacts),
      error: err => console.error('Erreur lors du polling :', err)
    });
  }

  markAsRead(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/rendezvous/${id}/mark-as-read`, {});
  }
  markAllAsRead(): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/rendezvous/mark-all-read`,
      {},
      { headers: { 'Content-Type': 'application/json' } }
    ).pipe(
      catchError(err => {
        console.error('API Error:', err);
        return throwError(() => err);
      })
    );
  }
 confirmerRendezVous(id: number) {
  return this.http.put(
    `${this.apiUrl}/rendezvous/${id}/confirmer`,
    {},
    { responseType: 'text' } // 🔥 LA SOLUTION
  );
}








ajouterConsultation(patientId: number, medecinId: number, motif: string) {
  return this.http.post<Consultation>(
    `${this.apiUrl}/consultation/add`,
    null,
    {
      params: {
        patientId,
        medecinId,
        motif
      } as any
    }
  );
}

getConsultationById(id: number) {
  return this.http.get<Consultation>(
    `${this.apiUrl}/consultation/${id}`
  );
}

getConsultationsByPatient(patientId: number) {
  return this.http.get<Consultation[]>(
    `${this.apiUrl}/consultation/patient/${patientId}`
  );
}

getConsultationsByMedecin(medecinId: number) {
  return this.http.get<Consultation[]>(
    `${this.apiUrl}/consultation/medecin/${medecinId}`
  );
}

getMessagesByConsultation(consultationId: number) {
  return this.http.get<Message[]>(
    `${this.apiUrl}/message/consultation/${consultationId}`
  );
}

envoyerMessageConsultation(
  consultationId: number,
  contenu: string,
  expediteurType: 'PATIENT' | 'MEDECIN',
  expediteurId: number
) {
  return this.http.post<Message>(
    `${this.apiUrl}/message/consultation/${consultationId}`,
    null,
    {
      params: {
        contenu,
        expediteurType,
        expediteurId
      } as any
    }
  );
}

envoyerMessageFichierConsultation(
  consultationId: number,
  expediteurType: 'PATIENT' | 'MEDECIN',
  expediteurId: number,
  file: File,
  contenu: string
) {
  const formData = new FormData();

  formData.append('expediteurType', expediteurType);
  formData.append('expediteurId', expediteurId.toString());
  formData.append('file', file);
  formData.append('contenu', contenu);

  return this.http.post<Message>(
    `${this.apiUrl}/message/consultation/${consultationId}/fichier`,
    formData
  );
}

markMessagesReadByConsultation(
  consultationId: number,
  expediteurType: 'PATIENT' | 'MEDECIN'
) {
  return this.http.patch<void>(
    `${this.apiUrl}/message/consultation/${consultationId}/mark-read`,
    null,
    {
      params: {
        expediteurType
      }
    }
  );
}

supprimerMessage(id: number | undefined) {
  return this.http.delete<void>(
    `${this.apiUrl}/message/${id}`
  );
}

supprimerConversationConsultation(consultationId: number) {
  return this.http.delete<void>(
    `${this.apiUrl}/message/consultation/${consultationId}`
  );
}

getConsultationsByPatientAndMedecin(patientId: number, medecinId: number) {
  return this.http.get<Consultation[]>(
    `${this.apiUrl}/consultation/patient/${patientId}/medecin/${medecinId}`
  );
}
addFeedback(feedbackData: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/feedback`, feedbackData, {
    headers: { 'Content-Type': 'application/json' }
  });
}

deleteFeedback(feedbackId: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}/feedback/${feedbackId}`);
}
getpatientMedecins(medecinId: number): Observable<Medecin[]> {
    return this.http.get<Medecin[]>(`${this.apiUrl}/medecin/medecin/${medecinId}`);
  }
  getFeedbackByMedecin(medecinId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/feedback/medecin/${medecinId}`);
}
getFeedbackByPharmacie(pharmacieId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/feedback/pharmacie/${pharmacieId}`);
}
uploadImageMedical(formData: FormData) {
  return this.http.post(`${this.apiUrl}/images/upload`, formData);
}

getAllImages() {
  return this.http.get<any[]>(`${this.apiUrl}/images`);
}

getImagesByPatient(patientId: number) {
  return this.http.get<any[]>(`${this.apiUrl}/images/patient/${patientId}`);
}

updateImage(id: number, data: any) {
  return this.http.put(`${this.apiUrl}/images/${id}`, data);
}

deleteImage(id: number) {
  return this.http.delete(`${this.apiUrl}/images/${id}`);
}
demanderLivraisonPharmacie(
  patientId: number,
  pharmacieId: number,
  ordonnanceId: number,
  adresseLivraison: string,
  telephone: string
): Observable<LivraisonPharmacie> {
  const params = new HttpParams()
    .set('patientId', patientId.toString())
    .set('pharmacieId', pharmacieId.toString())
    .set('ordonnanceId', ordonnanceId.toString())
    .set('adresseLivraison', adresseLivraison)
    .set('telephone', telephone);

  return this.http.post<LivraisonPharmacie>(
    `${this.apiUrl}/livraison-pharmacie/demander`,
    null,
    { params }
  );
}



// ✅ CORRECT - $ devant les accolades
getLivraisonsByPharmacie(pharmacieId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/livraison-pharmacie/pharmacie/${pharmacieId}`);
  //                                                                          ↑ ajouter le $
}

getLivreurs(): Observable<Livreur[]> {
  return this.http.get<Livreur[]>(
    `${this.apiUrl}/livreur/all`
  );
}

assignerLivreur(
  livraisonId: number,
  livreurId: number
): Observable<LivraisonPharmacie> {
  const params = new HttpParams()
    .set('livraisonId', livraisonId.toString())
    .set('livreurId', livreurId.toString());

  return this.http.put<LivraisonPharmacie>(
    `${this.apiUrl}/livraison-pharmacie/assigner-livreur`,
    null,
    { params }
  );
}

changerStatutLivraison(
  livraisonId: number,
  statut: string
): Observable<LivraisonPharmacie> {
  const params = new HttpParams()
    .set('livraisonId', livraisonId.toString())
    .set('statut', statut);

  return this.http.put<LivraisonPharmacie>(
    `${this.apiUrl}/livraison-pharmacie/changer-statut`,
    null,
    { params }
  );
}
updatePatient(id: number, patient: Patient){

 return this.http.put<Patient>(
  `${this.apiUrl}/patient/full/${id}`,
  patient
);

}
updateMedecin(id: number, medecin: Medecin): Observable<Medecin> {
  return this.http.put<Medecin>(
    `${this.apiUrl}/medecin/profile/${id}`,
    medecin
  );
}
marquerPaye(rdvId: number) {
  return this.http.put(
    `http://localhost:8081/api/rendezvous/${rdvId}/payer`,  // ✅ /api ajouté
    {},
    { responseType: 'text' }
  );
}
getDevisPourAnalyse(analyseId: number): Observable<DevisLaboratoire[]> {
  return this.http.get<DevisLaboratoire[]>(`${this.apiUrl}/devis/analyse/${analyseId}`);
}

choisirLaboratoire(analyseId: number, laboId: number): Observable<DevisLaboratoire> {
  return this.http.put<DevisLaboratoire>(
    `${this.apiUrl}/devis/choisir?analyseId=${analyseId}&laboId=${laboId}`, {}
  );
}


// Dans crud.service.ts

accepterDevis(analyseId: number, laboratoireId: number): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/analyses/${analyseId}/accepter-devis/${laboratoireId}`,
    {}
  );
}
getAnalyseById(id: number): Observable<Analyse> {
  return this.http.get<Analyse>(`${this.apiUrl}/analyse/${id}`);
}
envoyerAuxLaboratoires(analyseId: number, laboIds: number[]): Observable<any[]> {
  return this.http.post<any[]>(
    `${this.apiUrl}/devis/envoyer-labos?analyseId=${analyseId}`,
    laboIds
  );
}
// Labo uploade le PDF résultat
uploadResultatPDF(analyseId: number, laboratoireId: number,
                  file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);
  return this.http.post(
    `${this.apiUrl}/analyse/upload-resultat-pdf?analyseId=${analyseId}&laboratoireId=${laboratoireId}`,
    formData
  );
}

// Patient télécharge le PDF
downloadResultatPDF(analyseId: number): void {
  this.http.get(
    `${this.apiUrl}/analyse/download-pdf/${analyseId}`,
    { responseType: 'blob' }
  ).subscribe(blob => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resultat_analyse_${analyseId}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  });
}
// Remplacer l'ancienne méthode par celle-ci dans CrudService
// Remplacer l'ancienne méthode par celle-ci dans CrudService
// Remplacer complètement cette méthode
getAnalysesByLaboratoire(laboId: number): Observable<any[]> {
  // Utilise le nouvel endpoint qui cherche via les devis
  return this.http.get<any[]>(
    `${this.apiUrl}/analyse/labo-devis/${laboId}`
  );
}
getDevisParLabo(laboId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/devis/labo/${laboId}`);
}
soumettreDevis(analyseId: number, laboId: number, prix: number,
               dureeHeures: number, remarque: string): Observable<any> {
  return this.http.put<any>(   // ← PUT pas POST
    `${this.apiUrl}/devis/soumettre?analyseId=${analyseId}&laboId=${laboId}&prix=${prix}&dureeHeures=${dureeHeures}&remarque=${encodeURIComponent(remarque)}`,
    {}
  );
}

getLivraisonById(livraisonId: number): Observable<any> {
  return this.http.get<any>(`${this.apiUrl}/livraison-pharmacie/${livraisonId}`);
}
 
// Marquer une livraison comme payée
marquerLivraisonPayee(livraisonId: number): Observable<any> {
  return this.http.put<any>(
    `${this.apiUrl}/livraison-pharmacie/marquer-payee?livraisonId=${livraisonId}`,
    null
  );
}
 
// Récupérer les livraisons d'un patient
getLivraisonsByPatient(patientId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/livraison-pharmacie/patient/${patientId}`);
}

demanderLivraison(body: any): Observable<any> {
  const params = new HttpParams()
    .set('patientId', body.patientId)
    .set('pharmacieId', body.pharmacieId)
    .set('ordonnanceId', body.ordonnanceId)
    .set('adresseLivraison', body.adresseLivraison)
    .set('telephone', body.telephone)
    .set('typeReception', body.typeReception)
    .set('modePaiement', body.modePaiement);

  return this.http.post<any>(
    `${this.apiUrl}/livraison-pharmacie/demander`,
    null,
    { params }
  );
}
terminerLivraison(livraisonId: number): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/livraison-pharmacie/terminer?livraisonId=${livraisonId}`,
    {}
  );
}
// ═══════════════════════════════════════════════
  //              NOTIFICATIONS
  // ═══════════════════════════════════════════════

  getUnreadNotifications(recipientId: number, type: string): Observable<Notification[]> {
    const params = new HttpParams()
      .set('recipientId', recipientId)
      .set('type', type);
    return this.http.get<Notification[]>(`${this.apiUrl}/notifications/unread`, { params });
  }

  markNotificationAsRead(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/notifications/${id}/read`, {});
  }

  markAllNotificationsAsRead(recipientId: number, type: string): Observable<void> {
    const params = new HttpParams()
      .set('recipientId', recipientId)
      .set('type', type);
    return this.http.patch<void>(`${this.apiUrl}/notifications/read-all`, {}, { params });
  }
  uploadPatientImage(id: number, file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post(`${this.apiUrl}/patient/uploadPhoto/${id}`, formData);
}
uploadMedecinImage(id: number, file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post(`${this.apiUrl}/medecin/uploadPhoto/${id}`, formData);
}
uploadPharmacieImage(id: number, file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post(`${this.apiUrl}/pharmacie/uploadPhoto/${id}`, formData);

}
updatePharmacie(id: number, pharmacie: Pharmacie): Observable<Pharmacie> {
  return this.http.put<Pharmacie>(
    `${this.apiUrl}/pharmacie/full/${id}`,
    pharmacie
  );
}

uploadLaboImage(id: number, file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);
  // ✅ Bien pointer vers /photo/{id} et non /{id}
  return this.http.post(`http://localhost:8081/api/laboratoire/photo/${id}`, formData);
}



updateLaboratoire(id: number, laboratoire: Laboratoire): Observable<Laboratoire> {
  return this.http.put<Laboratoire>(
    `${this.apiUrl}/laboratoire/full/${id}`,  // ← change "profile" to "full"
    laboratoire
  );
}

// Envoyer ordonnance aux pharmacies
envoyerOrdonnanceAuxPharmacies(ordonnanceId: number, pharmacieIds: number[]): Observable<any> {
  return this.http.post(`${this.apiUrl}/devis-pharmacie/envoyer?ordonnanceId=${ordonnanceId}`, pharmacieIds);
}

// Récupérer devis pour une ordonnance
getDevisPourOrdonnance(ordonnanceId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/devis-pharmacie/ordonnance/${ordonnanceId}`);
}

// Choisir une pharmacie
choisirPharmacie(ordonnanceId: number, pharmacieId: number): Observable<any> {
  return this.http.put(`${this.apiUrl}/devis-pharmacie/choisir?ordonnanceId=${ordonnanceId}&pharmacieId=${pharmacieId}`, {});
}

// Côté pharmacie : soumettre un devis
soumettreDevisPharmacie(ordonnanceId: number, pharmacieId: number, data: any): Observable<any> {
  const params = `ordonnanceId=${ordonnanceId}&pharmacieId=${pharmacieId}&prixTotal=${data.prixTotal}&delaiJours=${data.delaiJours}&disponible=${data.disponible}&remarque=${data.remarque || ''}`;
  return this.http.put(`${this.apiUrl}/devis-pharmacie/soumettre?${params}`, {});
}
getDevisPourPharmacie(pharmacieId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/devis-pharmacie/pharmacie/${pharmacieId}`);
}
envoyerAnalyseAuMedecin(analyseId: number): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/analyse/envoyer-au-medecin/${analyseId}`, 
    {}
  );
}
// Dans CrudService

forgotPassword(email: string, role: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/auth/password/forgot`, { email, role });
}

resetPassword(token: string, nouveauMdp: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/auth/password/reset`, { token, nouveauMdp });
}
}
