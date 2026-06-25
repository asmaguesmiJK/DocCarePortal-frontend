// radio-patient.component.ts
import { Component, OnInit } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import { DemandeRadiologie, RadiologieService } from '../serviece/radiologie.service';

@Component({
  selector: 'app-radio-patient',
  templateUrl: './radio-patient.component.html',
  styleUrls: ['./radio-patient.component.css']
})
export class RadioPatientComponent implements OnInit {

  laboratoires: any[] = [];
  demandes: DemandeRadiologie[] = [];
  demandesEnCours: DemandeRadiologie[] = [];
  demandesTerminees: DemandeRadiologie[] = [];
  patientId: number | null = null;
  loading = false;
  message = '';
  messageType: 'success' | 'error' | 'info' = 'info';
  filtre = 'tous';
  demandeSelectionnee: DemandeRadiologie | null = null;
  showModal = false;
  loadingAction: { [key: number]: boolean } = {};

  constructor(
    private radioService: RadiologieService,
    private crudService: CrudService,
    
  ) {}

  ngOnInit(): void {
    const patient = this.crudService.userDetailsPatient();
    if (patient?.id) {
      this.patientId = patient.id;
      this.chargerDemandes();
      this.chargerLaboratoires();
      
    }
  }

  // ✅ Utilise CrudService existant
  chargerLaboratoires(): void {
    this.crudService.getLaboratoire().subscribe({
      next: (data: any[]) => {
        console.log('Laboratoires reçus :', data);
        this.laboratoires = data;
      },
      error: (err) => {
        console.error('Erreur laboratoires :', err);
        this.afficherMessage('Erreur chargement laboratoires', 'error');
      }
    });
  }

  // ✅ Utilise radioService
  assignerLabo(demande: DemandeRadiologie, laboId: number): void {
    if (!laboId) return;
    this.radioService.assignerLaboratoire(demande.id, laboId).subscribe({
      next: () => {
        this.afficherMessage('Laboratoire assigné avec succès', 'success');
        this.chargerDemandes();
        this.fermerModal();
      },
      error: () => this.afficherMessage('Erreur assignation labo', 'error')
    });
  }

  chargerDemandes(): void {
    if (!this.patientId) return;
    this.loading = true;
    this.radioService.getDemandesPatient(this.patientId).subscribe({
      next: (data) => {
        this.demandes = data;
        this.organiser();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.afficherMessage('Erreur lors du chargement des demandes', 'error');
      }
    });
  }

  organiser(): void {
    this.demandesEnCours   = this.demandes.filter(d => d.statut !== 'COMPLETED');
    this.demandesTerminees = this.demandes.filter(d => d.statut === 'COMPLETED');
  }

  getFiltrees(): DemandeRadiologie[] {
    if (this.filtre === 'en_cours')  return this.demandesEnCours;
    if (this.filtre === 'terminees') return this.demandesTerminees;
    return this.demandes;
  }

  telechargerOrdonnance(demande: DemandeRadiologie): void {
    this.loadingAction[demande.id] = true;
    this.radioService.telechargerPdfDemande(demande.id).subscribe({
      next: (blob) => {
        this.radioService.declencherTelechargement(
          blob, demande.nomFichierPdf || `demande_radio_${demande.id}.pdf`
        );
        this.loadingAction[demande.id] = false;
      },
      error: () => {
        this.loadingAction[demande.id] = false;
        this.afficherMessage('Erreur lors du téléchargement', 'error');
      }
    });
  }

  previsualiserResultat(demande: DemandeRadiologie): void {
    if (!demande.resultat) return;
    this.loadingAction[demande.id] = true;
    this.radioService.telechargerResultat(demande.resultat.id).subscribe({
      next: (blob) => {
        this.radioService.previsualiserFichier(blob);
        this.loadingAction[demande.id] = false;
      },
      error: () => {
        this.loadingAction[demande.id] = false;
        this.afficherMessage('Erreur lors de la prévisualisation', 'error');
      }
    });
  }

  telechargerResultat(demande: DemandeRadiologie): void {
    if (!demande.resultat) return;
    this.loadingAction[demande.id] = true;
    this.radioService.telechargerResultat(demande.resultat.id).subscribe({
      next: (blob) => {
        this.radioService.declencherTelechargement(
          blob, demande.resultat!.nomFichierOriginal
        );
        this.loadingAction[demande.id] = false;
      },
      error: () => {
        this.loadingAction[demande.id] = false;
        this.afficherMessage('Erreur lors du téléchargement', 'error');
      }
    });
  }

  envoyerAuMedecin(demande: DemandeRadiologie): void {
    if (!demande.resultat || !this.patientId) return;
    if (!confirm('Envoyer ce résultat à votre médecin ?')) return;
    this.loadingAction[demande.id] = true;
    this.radioService.envoyerResultatAuMedecin(demande.resultat.id, this.patientId).subscribe({
      next: () => {
        this.loadingAction[demande.id] = false;
        this.afficherMessage('Résultat envoyé au médecin avec succès !', 'success');
        this.chargerDemandes();
      },
      error: (err) => {
        this.loadingAction[demande.id] = false;
        this.afficherMessage(err.error?.message || 'Erreur lors de l\'envoi', 'error');
      }
    });
  }

  voirDetails(demande: DemandeRadiologie): void {
    this.demandeSelectionnee = demande;
    this.showModal = true;
  }

  fermerModal(): void {
    this.demandeSelectionnee = null;
    this.showModal = false;
  }

  getStatutBadgeClass(statut: string): string {
    const map: { [k: string]: string } = {
      'CREATED':         'badge bg-secondary',
      'SENT_TO_PATIENT': 'badge bg-primary',
      'IN_PROGRESS':     'badge bg-warning text-dark',
      'COMPLETED':       'badge bg-success'
    };
    return map[statut] || 'badge bg-secondary';
  }

  getStatutLabel(statut: string): string {
    const map: { [k: string]: string } = {
      'CREATED':         'Créée',
      'SENT_TO_PATIENT': 'À réaliser',
      'IN_PROGRESS':     'En cours',
      'COMPLETED':       'Résultat disponible'
    };
    return map[statut] || statut;
  }

  afficherMessage(msg: string, type: 'success' | 'error' | 'info'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => this.message = '', 5000);
  }
}