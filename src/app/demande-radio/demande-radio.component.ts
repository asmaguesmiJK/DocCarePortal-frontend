// demande-radio.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { CrudService } from '../serviece/crud.service';
import { RadiologieService } from '../serviece/radiologie.service';
// Ajouter dans les imports du service

@Component({
  selector: 'app-demande-radio',
  templateUrl: './demande-radio.component.html',
  styleUrls: ['./demande-radio.component.css']
})
export class DemandeRadioComponent implements OnInit {

  form: FormGroup;
  patients: any[] = [];
  loading = false;
  message = '';
  messageType: 'success' | 'error' = 'success';
  demandesRecentes: any[] = [];
  medecinId: number | null = null;

  typesRadio = [
    'IRM cerveau', 'IRM colonne vertébrale', 'IRM genou', 'IRM épaule',
    'Radio thorax', 'Radio abdomen', 'Radio bassin',
    'Scanner thorax', 'Scanner abdomen-pelvis', 'Scanner crânien',
    'Échographie abdominale', 'Échographie pelvienne', 'Échographie thyroïde',
    'Mammographie', 'Ostéodensitométrie',
    'Autre (saisir manuellement)'
  ];

  autreTypeRadio = false;

  constructor(
    private fb: FormBuilder,
    private radioService: RadiologieService,
    private crudService: CrudService
  ) {
    this.form = this.fb.group({
      patientId:       ['', Validators.required],
      typeRadio:       ['', Validators.required],
      typeRadioManuel: [''],
      instructions:    [''],
      priorite:        ['NORMAL', Validators.required]
    });
  }

  ngOnInit(): void {
    const medecin = this.crudService.userDetailsMedecin();
    if (medecin?.id) {
      this.medecinId = medecin.id;
      this.chargerPatients();           // ← utilise maintenant medecinId
      this.chargerDemandesRecentes();
    }
  }

  // ✅ MODIFIÉ : filtre les patients par médecin connecté
  chargerPatients(): void {
    if (!this.medecinId) return;
    this.crudService.getPatientsByMedecin(this.medecinId).subscribe({
      next: (data) => this.patients = data,
      error: (err) => console.error('Erreur chargement patients', err)
    });
  }

  chargerDemandesRecentes(): void {
    if (!this.medecinId) return;
    this.radioService.getDemandesMedecin(this.medecinId).subscribe({
      next: (data) => this.demandesRecentes = data.slice(0, 10),
      error: (err) => console.error(err)
    });
  }

  onTypeRadioChange(value: string): void {
    this.autreTypeRadio = value === 'Autre (saisir manuellement)';
    if (this.autreTypeRadio) {
      this.form.get('typeRadioManuel')?.setValidators([Validators.required]);
    } else {
      this.form.get('typeRadioManuel')?.clearValidators();
    }
    this.form.get('typeRadioManuel')?.updateValueAndValidity();
  }

  soumettre(): void {
    if (this.form.invalid || !this.medecinId) return;

    const typeRadioFinal = this.autreTypeRadio
      ? this.form.value.typeRadioManuel
      : this.form.value.typeRadio;

    this.loading = true;
    this.radioService.creerDemande({
      medecinId:    this.medecinId,
      patientId:    +this.form.value.patientId,
      typeRadio:    typeRadioFinal,
      instructions: this.form.value.instructions,
      priorite:     this.form.value.priorite
    }).subscribe({
      next: (demande) => {
        this.loading = false;
        this.afficherMessage('Demande créée avec succès ! Le PDF est disponible.', 'success');
        this.form.reset({ priorite: 'NORMAL' });
        this.autreTypeRadio = false;
        this.chargerDemandesRecentes();
        this.telechargerPdf(demande.id, demande.nomFichierPdf || 'demande_radio.pdf');
      },
      error: (err) => {
        this.loading = false;
        this.afficherMessage(err.error?.message || 'Erreur lors de la création', 'error');
      }
    });
  }

  telechargerPdf(demandeId: number, nomFichier: string): void {
    this.radioService.telechargerPdfDemande(demandeId).subscribe({
      next: (blob) => this.radioService.declencherTelechargement(blob, nomFichier),
      error: () => this.afficherMessage('Erreur lors du téléchargement du PDF', 'error')
    });
  }

  getStatutBadgeClass(statut: string): string {
    const map: { [k: string]: string } = {
      'CREATED':          'badge bg-secondary',
      'SENT_TO_PATIENT':  'badge bg-primary',
      'IN_PROGRESS':      'badge bg-warning text-dark',
      'COMPLETED':        'badge bg-success'
    };
    return map[statut] || 'badge bg-secondary';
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

  afficherMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => this.message = '', 5000);
  }
  previsualiserResultat(demande: any): void {
  if (!demande.resultat) return;
  this.radioService.telechargerResultat(demande.resultat.id).subscribe({
    next: (blob) => this.radioService.previsualiserFichier(blob),
    error: () => this.afficherMessage('Erreur lors de la prévisualisation', 'error')
  });
}
telechargerResultat(demande: any): void {
  if (!demande.resultat) return;
  this.radioService.telechargerResultat(demande.resultat.id).subscribe({
    next: (blob) => this.radioService.declencherTelechargement(
      blob, demande.resultat.nomFichierOriginal
    ),
    error: () => this.afficherMessage('Erreur lors du téléchargement du résultat', 'error')
  });
}
}