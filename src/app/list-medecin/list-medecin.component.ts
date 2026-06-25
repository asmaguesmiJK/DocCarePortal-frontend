import { Component } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Medecin } from '../Entity/medecin.Entity';
import { CrudService } from '../serviece/crud.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Feedback } from '../Entity/Feedback .Entity';

@Component({
  selector: 'app-list-medecin',
  templateUrl: './list-medecin.component.html',
  styleUrls: ['./list-medecin.component.css']
})
export class ListMedecinComponent {
listeMedecin: Medecin[] = [];
 feedbackForm: FormGroup;
  
  loading = true;
  errorMessage = '';
  selectedMedecinId: number | null = null;
  
  
  IsMedecinIn: boolean = false;
 showFeedbackForm = false;

  selectedNote = 0;          // ✅ remplace feedbackForm.get('noteEtoiles')
  hoverNote = 0;             // ✅ pour l'effet hover
  formSubmitAttempted = false;

  feedbacksMap: { [medecinId: number]: Feedback[] } = {};
searchMedecin: string = '';
allMedecins: Medecin[] = [];


constructor(private fb: FormBuilder, public service: CrudService) {
    this.feedbackForm = this.fb.group({
      commentaire: ['', [Validators.required, Validators.maxLength(500)]]
      // ✅ noteEtoiles retiré du FormGroup — géré séparément via selectedNote
    });
  }



  ngOnInit(): void {
    this.chargerMedecins();
  }

  chargerMedecins(): void {
    this.service.getMedecin().subscribe({
      next: (medecins: Medecin[]) => {
        this.listeMedecin = medecins;
      this.allMedecins = medecins;
        console.log('DATA FROM BACKEND:', medecins);
        this.listeMedecin = medecins;
        medecins.forEach(m => this.chargerFeedbacks(m.id));
      },
      error: (err: any) => {
        console.error('ERROR:', err);
      }
    });
  }
 chargerFeedbacks(medecinId: number): void {
  this.service.getFeedbackByMedecin(medecinId).subscribe({
    next: (feedbacks) => {
      console.log('RAW JSON:', JSON.stringify(feedbacks));  // ← vérifiez ici
      this.feedbacksMap[medecinId] = feedbacks.map(f => ({
  ...f,
  noteEtoiles: +f.noteEtoiles   // "+" au lieu de Number()
}));
    }
  });
}


  DeleteMedecin(medecin: Medecin): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: `Voulez-vous vraiment supprimer le médecin "${medecin.nom} ${medecin.prenom}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
       
      }
    });
  }
  updatemedecinEtat(medcin: Medecin): void {
    
   

    Swal.fire({
      title: 'Êtes-vous sûr ?',
      
      icon: 'warning',
      showCancelButton: true,
      
      cancelButtonColor: '#3085d6',
      
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
      
        this.service.updateEtatMedecin(medcin.id, medcin).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Succès !',
             
              timer: 2000,
              showConfirmButton: false
            });
          },
          error: (err) => {
            console.error('Erreur lors de la mise à jour:', err);
          
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la mise à jour du statut du formateur.'
            });
          }
        });
      }
    });
  }
 openFeedbackForm(medecinId: number): void {
    this.selectedMedecinId = medecinId;
    this.showFeedbackForm = true;
    this.selectedNote = 0;
    this.hoverNote = 0;
    this.formSubmitAttempted = false;
    this.feedbackForm.reset();
  }

  // ---- Fermer le modal ----
  cancelFeedback(): void {
    this.showFeedbackForm = false;
    this.selectedMedecinId = null;
    this.selectedNote = 0;
    this.hoverNote = 0;
    this.formSubmitAttempted = false;
  }

  // ✅ Nouvelle méthode appelée au clic sur une étoile
 setNote(star: number): void {
  this.selectedNote = Number(star);
}

  // ---- Soumettre ----
 submitFeedback(): void {
    this.formSubmitAttempted = true;
    if (this.feedbackForm.invalid || this.selectedNote === 0 || !this.selectedMedecinId) return;

    const savedMedecinId = this.selectedMedecinId;
    const patientInfo = this.service.userDetailsPatient(); // ✅ userDetailsPatient et non userDetailsPharmacie

    const feedbackData = {
      noteEtoiles: this.selectedNote,
      commentaire: this.feedbackForm.get('commentaire')?.value,
      medecin: { id: savedMedecinId },
      patient: { id: patientInfo?.id ?? 1 }
    };

    this.service.addFeedback(feedbackData).subscribe({
      next: () => {
        this.cancelFeedback();
        this.chargerFeedbacks(savedMedecinId);
      },
      error: (err) => console.error('Erreur:', err.status, err.error)
    });
  }

  // ---- Charger les feedbacks d'un médecin ----
 

  // ✅ Méthode utilitaire conservée mais plus nécessaire avec le nouveau template
  getStarsArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < rating);
  }
  deleteFeedback(feedbackId: number, medecinId: number): void {
  Swal.fire({
    title: 'Supprimer votre avis ?',
    text: 'Cette action est irréversible.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Oui, supprimer',
    cancelButtonText: 'Annuler'
  }).then((result) => {
    if (result.isConfirmed) {
      this.service.deleteFeedback(feedbackId).subscribe({
        next: () => {
          this.chargerFeedbacks(medecinId);
          Swal.fire({ icon: 'success', title: 'Avis supprimé', timer: 1500, showConfirmButton: false });
        },
        error: (err) => console.error('Erreur suppression:', err)
      });
    }
  });
}
filterMedecins(): void {
  if (!this.searchMedecin) {
    this.listeMedecin = this.allMedecins;
    return;
  }

  this.listeMedecin = this.allMedecins.filter(m =>
    (m.nom + ' ' + m.prenom)
      .toLowerCase()
      .includes(this.searchMedecin.toLowerCase())
  );
}
// Map pour gérer l'affichage des avis par médecin
showAvisMap: { [medecinId: number]: boolean } = {};

toggleAvis(medecinId: number): void {
  this.showAvisMap[medecinId] = !this.showAvisMap[medecinId];
}
}


