import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Pharmacie } from '../Entity/Phrmacie.Entity';
import { CrudService } from '../serviece/crud.service';
import { Feedback } from '../Entity/Feedback .Entity';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-list-pharmacier',
  templateUrl: './list-pharmacier.component.html',
  styleUrls: ['./list-pharmacier.component.css']
})
export class ListPharmacierComponent implements OnInit {

  listePharmacier: Pharmacie[] = [];
  feedbackForm: FormGroup;

  loading = true;
  errorMessage = '';
  IsPharmacierIn: boolean = false;

  showFeedbackForm = false;
  selectedPharmacieId: number | null = null;
  selectedNote = 0;
  hoverNote = 0;
  formSubmitAttempted = false;

  feedbacksMap: { [pharmacieId: number]: Feedback[] } = {};
searchPharmacie: string = '';
allPharmacies: any[] = [];
  constructor(
    private fb: FormBuilder,
    public service: CrudService,
    private router: Router
  ) {
    this.feedbackForm = this.fb.group({
      commentaire: ['', [Validators.required, Validators.maxLength(500)]]
    });
  }

  ngOnInit(): void {
    
     console.log('USER PATIENT:', this.service.userDetailsPatient());
  this.chargerPharmacier();

  }

  // ✅ CORRIGÉ — charge les feedbacks après avoir récupéré les pharmacies
  chargerPharmacier(): void {
    this.service.getPharmacies().subscribe({
      next: (pharmacies: Pharmacie[]) => {
         this.allPharmacies = pharmacies;
        this.listePharmacier = pharmacies;
        // ✅ charger les feedbacks pour chaque pharmacie
        pharmacies.forEach(p => {
          if (p.id) this.chargerFeedbacks(p.id);
        });
      },
      error: (err: any) => console.error('ERROR:', err)
    });
  }

  // ✅ CORRIGÉ — force noteEtoiles en number + gère l'objet patient
  chargerFeedbacks(pharmacieId: number): void {
    this.service.getFeedbackByPharmacie(pharmacieId).subscribe({
      next: (feedbacks: any[]) => {
        this.feedbacksMap[pharmacieId] = feedbacks.map(f => ({
          ...f,
          noteEtoiles: +f.noteEtoiles
        }));
      },
      error: (err) => console.error('Erreur feedbacks:', err)
    });
  }

  openFeedbackForm(pharmacieId: number): void {
    this.selectedPharmacieId = pharmacieId;
    this.showFeedbackForm = true;
    this.selectedNote = 0;
    this.hoverNote = 0;
    this.formSubmitAttempted = false;
    this.feedbackForm.reset();
  }

  cancelFeedback(): void {
    this.showFeedbackForm = false;
    this.selectedPharmacieId = null;
    this.selectedNote = 0;
    this.hoverNote = 0;
    this.formSubmitAttempted = false;
  }

  setNote(star: number): void {
    this.selectedNote = star;
  }

  submitFeedback(): void {
    this.formSubmitAttempted = true;
    if (this.feedbackForm.invalid || this.selectedNote === 0 || !this.selectedPharmacieId) return;

    const savedPharmacieId = this.selectedPharmacieId;
    const patientInfo = this.service.userDetailsPatient(); // ✅ userDetailsPatient et non userDetailsPharmacie

    const feedbackData = {
      noteEtoiles: this.selectedNote,
      commentaire: this.feedbackForm.get('commentaire')?.value,
      pharmacie: { id: savedPharmacieId },
      patient: { id: patientInfo?.id ?? 1 }
    };

    this.service.addFeedback(feedbackData).subscribe({
      next: () => {
        this.cancelFeedback();
        this.chargerFeedbacks(savedPharmacieId);
      },
      error: (err) => console.error('Erreur:', err.status, err.error)
    });
  }

  deleteFeedback(feedbackId: number, pharmacieId: number): void {
    Swal.fire({
      title: 'Supprimer votre avis ?',
      text: 'Cette action est irréversible.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.service.deleteFeedback(feedbackId).subscribe({
          next: () => {
            this.chargerFeedbacks(pharmacieId);
            Swal.fire({ icon: 'success', title: 'Avis supprimé', timer: 1500, showConfirmButton: false });
          },
          error: (err) => console.error('Erreur suppression:', err)
        });
      }
    });
  }

  DeletePharmacier(pharmacier: Pharmacie): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: `Voulez-vous vraiment supprimer "${pharmacier.nom}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        // votre logique ici
      }
    });
  }

  updatePharmacierEtat(pharmacier: Pharmacie): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      icon: 'warning',
      showCancelButton: true,
      cancelButtonColor: '#3085d6',
      cancelButtonText: 'Annuler'
    }).then(result => {
      if (result.isConfirmed) {
        this.service.updateEtatLaboratoire(pharmacier.id, pharmacier).subscribe({
          next: () => Swal.fire({ icon: 'success', title: 'Succès !', timer: 2000, showConfirmButton: false }),
          error: (err) => {
            console.error(err);
            Swal.fire({ icon: 'error', title: 'Erreur', text: 'Une erreur est survenue.' });
          }
        });
      }
    });
  }

  getStarsArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < rating);
  }
  // Map pour gérer l'affichage des avis par pharmacie
showAvisMap: { [pharmacieId: number]: boolean } = {};

toggleAvis(pharmacieId: number): void {
  this.showAvisMap[pharmacieId] = !this.showAvisMap[pharmacieId];
}
filterPharmacies(): void {
  if (!this.searchPharmacie) {
    this.listePharmacier = this.allPharmacies;
    return;
  }

  const term = this.searchPharmacie.toLowerCase();

  this.listePharmacier = this.allPharmacies.filter(p =>
    (p.nom + ' ' + (p.adresse || '') + ' ' + (p.ville || ''))
      .toLowerCase()
      .includes(term)
  );
}
}