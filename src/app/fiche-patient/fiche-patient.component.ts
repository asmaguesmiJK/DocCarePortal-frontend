import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Analyse } from '../Entity/analyse.Entity';
import { Ordonnance } from '../Entity/ordonnance';
import { Patient } from '../Entity/patient.Entity';
import { CrudService } from '../serviece/crud.service';
import { DemandeRadiologie, RadiologieService } from '../serviece/radiologie.service'; 
@Component({
  selector: 'app-fiche-patient',
  templateUrl: './fiche-patient.component.html',
  styleUrls: ['./fiche-patient.component.css']
})
export class FichePatientComponent {
patientId!: number;
  medecinId!: number;

  patient: Patient | null = null;
  analyses: Analyse[] = [];
  ordonnances: Ordonnance[] = [];
  loading: boolean = true;
  demandesRadio: DemandeRadiologie[] = [];
  qrDATA: string = '';
  constructor(
    private route: ActivatedRoute,
    private crudService: CrudService,
      private radioService: RadiologieService
  ) {}

  ngOnInit(): void {
    const user = this.crudService.userDetailsMedecin();

    if (!user || !user.id) {
      console.warn('Médecin non authentifié');
      this.loading = false;
      return;
    }

    this.medecinId = user.id;

    this.route.paramMap.subscribe(params => {
      const id = params.get('patientId');

      if (id) {
        this.patientId = +id;
        this.loadPatientData();
      }
    });
  }

  loadPatientData(): void {
    this.loading = true;

    this.crudService.findPatientById(this.patientId).subscribe({
      next: (patientData) => {

  this.patient = patientData;

  // ✅ QR CODE DATA
  this.qrDATA = `
🚨 DOSSIER MEDICAL 🚨

Nom: ${patientData.nom || ''}

Prénom: ${patientData.prenom || ''}

Téléphone:
${patientData.telephone || 'Non renseigné'}

🩸 Groupe sanguin:
${patientData.groupeSanguin || 'Non renseigné'}

⚠ Allergies:
${patientData.allergies || 'Aucune'}

💊 Traitements:
${patientData.traitements || 'Aucun'}

⚖ Poids:
${patientData.poids || 'Non renseigné'} kg

📏 Taille:
${patientData.taille || 'Non renseignée'} cm

🩺 Diabète:
${patientData.diabete ? 'Oui' : 'Non'}

❤️ Hypertension:
${patientData.tension ? 'Oui' : 'Non'}

🏥 Opérations:
${patientData.operationsMedicales || 'Aucune'}

💉 Vaccins:
${patientData.vaccins || 'Non renseigné'}
`;


        this.crudService.getAnalysesByMedecin(this.medecinId).subscribe({
          next: (analysesData) => {
            this.analyses = analysesData.filter(a => a.patient?.id === this.patientId);

            this.crudService.getOrdonnancesByMedecin(this.medecinId).subscribe({
              next: (ordonnancesData) => {
                this.ordonnances = ordonnancesData.filter(o => o.patient?.id === this.patientId);

                // ✅ Charger les demandes radio du patient
                this.radioService.getDemandesMedecin(this.medecinId).subscribe({
                  next: (radioData) => {
                    this.demandesRadio = radioData.filter(d => d.patient?.id === this.patientId);
                    this.loading = false;
                  },
                  error: () => this.loading = false
                });
              },
              error: () => this.loading = false
            });
          },
          error: () => this.loading = false
        });
      },
      error: () => this.loading = false
    });
  }

   previsualiserResultat(demande: DemandeRadiologie): void {
    if (!demande.resultat) return;
    this.radioService.telechargerResultat(demande.resultat.id).subscribe({
      next: (blob) => this.radioService.previsualiserFichier(blob),
      error: () => console.error('Erreur prévisualisation')
    });
  }
  telechargerResultat(demande: DemandeRadiologie): void {
    if (!demande.resultat) return;
    this.radioService.telechargerResultat(demande.resultat.id).subscribe({
      next: (blob) => this.radioService.declencherTelechargement(
        blob, demande.resultat!.nomFichierOriginal
      ),
      error: () => console.error('Erreur téléchargement')
    });
  }
getStatutBadgeClass(statut: string): string {
  const map: { [k: string]: string } = {
    'CREATED':         'statut-badge bg-secondary',
    'SENT_TO_PATIENT': 'statut-badge bg-primary',
    'IN_PROGRESS':     'statut-badge bg-warning',
    'COMPLETED':       'statut-badge bg-success'
  };
  return map[statut] || 'statut-badge bg-secondary';
}

  getStatutLabel(statut: string): string {
    const map: { [k: string]: string } = {
      'CREATED':         'Créée',
      'SENT_TO_PATIENT': 'Envoyée au patient',
      'IN_PROGRESS':     'En cours',
      'COMPLETED':       'Terminée'
    };
    return map[statut] || statut;
  }
  telechargerResultatAnalyse(analyse: Analyse): void {
  const url = `http://localhost:8081/api/analyse/download-pdf/${analyse.id}`;
  window.open(url, '_blank');
}
  
}
