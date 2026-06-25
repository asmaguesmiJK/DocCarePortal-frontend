import { Component, OnInit } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-liste-patient',
  templateUrl: './liste-patient.component.html',
  styleUrls: ['./liste-patient.component.css']
})
export class ListePatientComponent implements OnInit {
  medecinId: number | null = null;
  patientsConfirmes: any[] = [];
  loading = true;
searchText: string = '';
allPatients: any[] = [];

  constructor(
    private service: CrudService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Récupération sécurisée des détails du médecin via le service
    const user = this.service.userDetailsMedecin();
    this.medecinId = user?.id;

    if (this.medecinId) {
      this.loadPatientsConfirmes();
    } else {
      this.loading = false;
    }
  }

loadPatientsConfirmes() {
  this.service.getRendezvousByMedecin(this.medecinId!).subscribe({
    next: (response: any) => {

      console.log('Response:', response);

      // 1. normalisation
      const rdvs: any[] = Array.isArray(response) ? response : [];

      // 2. filtrage confirmé
      const confirmes = rdvs.filter(
        rdv => rdv.statutRendezVous === 'CONFIRME'
      );

      // 3. map pour éviter doublons patients
      const patientsMap = new Map();

      confirmes.forEach(rdv => {
        if (rdv.patient && !patientsMap.has(rdv.patient.id)) {
          patientsMap.set(rdv.patient.id, {
            ...rdv.patient,
            dernierRDV: rdv.dateHeure,
            avatar: rdv.patient.nom?.charAt(0) || 'P'
          });
        }
      });

      // 4. assignation finale
      this.patientsConfirmes = Array.from(patientsMap.values());
      this.allPatients = [...this.patientsConfirmes];

      this.loading = false;
    },
    error: (err) => {
      console.error('Erreur chargement patients', err);
      this.loading = false;
    }
  });
}

  // Fonction de redirection vers la création d'ordonnance avec les deux paramètres d'URL
 ouvrirEnvoiOrdonnance(patientId: number) {
  if (this.medecinId && patientId) {
    // Passer les IDs via queryParams au lieu de route params
    this.router.navigate(['/ajouterordonnace'], { 
      queryParams: { medecinId: this.medecinId, patientId: patientId } 
    });
  }
}


  goToChat(patientId: number) {
    this.router.navigate(['/messagerie-medecin', this.medecinId, patientId]);
  }
  
 ouvrirAnalyse(patientId: number) {
  this.router.navigate(['/ajouter-analyse'], { 
    queryParams: { patientId: patientId } 
  });
}

  // NOUVELLE MÉTHODE - OUVERTURE DU DOSSIER PATIENT
 ouvrirDossierPatient(patientId: number) {
  this.router.navigate(['/fiche-patient', patientId]);
}
filterPatients(): void {
  if (!this.searchText) {
    this.patientsConfirmes = this.allPatients;
    return;
  }

  this.patientsConfirmes = this.allPatients.filter(p =>
    (p.nom + ' ' + p.prenom)
      .toLowerCase()
      .includes(this.searchText.toLowerCase())
  );
}
}