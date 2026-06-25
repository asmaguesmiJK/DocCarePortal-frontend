import { Component, OnInit } from '@angular/core';
import { Analyse } from '../Entity/analyse.Entity';
import { Laboratoire } from '../Entity/laboratoire.Entity';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-espacelaboratoire',
  templateUrl: './espacelaboratoire.component.html',
  styleUrls: ['./espacelaboratoire.component.css']
})
export class EspacelaboratoireComponent implements OnInit {

  EspaceLaboratoire: Laboratoire[] = [];
  analyses: Analyse[] = [];
  filteredAnalyses: Analyse[] = [];
  selectedAnalyse: Analyse | null = null;
  resultForm: FormGroup;
  message: string = '';
  loading: boolean = false;
  laboratoireId: number | null = null;
  showModal: boolean = false;
  filterStatus: string = 'all';

  // One FormGroup per analyse.id to avoid sharing state across cards
  devisForms: Map<number, FormGroup> = new Map();
  // Track which analyse IDs already have a submitted devis from this lab
  devisSubmittedIds: Set<number> = new Set();
devisParAnalyse: { [key: number]: any[] } = {};
  constructor(
    private crudService: CrudService,
    private fb: FormBuilder
  ) {
    this.resultForm = this.fb.group({
      testLabo: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.getLaboratoireId();
  }

  // Dans getLaboratoireId(), forcer le type number
getLaboratoireId(): void {
  try {
    const details = this.crudService.userDetailsLaboratoire();
    if (details?.id) {
      this.laboratoireId = Number(details.id); // ← forcer number
      this.loadAnalyses();
    } else {
      this.message = 'Erreur: Impossible de récupérer l\'ID du laboratoire';
    }
  } catch (error) {
    console.error(error);
    this.message = 'Erreur laboratoire ID';
  }
}

 

  // Create one devis FormGroup per analyse that has no lab yet
  private initDevisForms(): void {
    this.analyses.forEach(analyse => {
      if (!analyse.laboratoire && !this.devisForms.has(analyse.id)) {
        this.devisForms.set(analyse.id, this.fb.group({
          prix:        ['', [Validators.required, Validators.min(0)]],
          dureeHeures: ['', [Validators.required, Validators.min(1)]],
          remarque:    ['']
        }));
      }
    });
  }

  getDevisForm(analyseId: number): FormGroup {
    // Fallback: should always exist after initDevisForms
    if (!this.devisForms.has(analyseId)) {
      this.devisForms.set(analyseId, this.fb.group({
        prix:        ['', [Validators.required, Validators.min(0)]],
        dureeHeures: ['', [Validators.required, Validators.min(1)]],
        remarque:    ['']
      }));
    }
    return this.devisForms.get(analyseId)!;
  }

 aDejaUnDevis(analyse: Analyse): boolean {
  // Vérifie d'abord le Set local (soumis pendant cette session)
  if (this.devisSubmittedIds.has(analyse.id)) return true;
  
  // Vérifie si on a déjà les données du devis en mémoire avec un prix
  const devis = this.devisParAnalyse[analyse.id];
  if (devis && devis.length > 0 && devis[0].prix !== null) return true;
  
  return false;
}

  applyFilter(): void {
    switch (this.filterStatus) {
      case 'completed':
        this.filteredAnalyses = this.analyses.filter(a => a.testLabo);
        break;
      case 'pending':
        this.filteredAnalyses = this.analyses.filter(a => !a.testLabo);
        break;
      default:
        this.filteredAnalyses = [...this.analyses];
    }
  }

  changeFilter(status: string): void {
    this.filterStatus = status;
    this.applyFilter();
  }

  getFilterText(): string {
    switch (this.filterStatus) {
      case 'completed': return 'Terminées';
      case 'pending': return 'En attente';
      default: return 'Toutes';
    }
  }

  selectAnalyse(analyse: Analyse): void {
    this.selectedAnalyse = analyse;
    this.resultForm.patchValue({ testLabo: analyse.testLabo || '' });
    this.showModal = true;
  }

  submitResult(): void {
    if (this.resultForm.valid && this.selectedAnalyse && this.laboratoireId) {
      const testLabo = this.resultForm.get('testLabo')?.value;
      this.crudService.mettreAJourResultatLabo(
        this.selectedAnalyse.id,
        this.laboratoireId,
        this.selectedAnalyse.patient.id,
        testLabo
      ).subscribe({
        next: (updated) => {
          this.updateLocalAnalyse(updated);
          this.message = 'Résultats mis à jour avec succès';
          this.applyFilter();
          this.cancelEdit();
          this.loadAnalyses();
        },
        error: (error) => {
          console.error(error);
          this.message = 'Erreur lors de la mise à jour des résultats';
        }
      });
    }
  }

// Propriété pour stocker le fichier sélectionné par carte
pdfFiles: Map<number, File> = new Map();

// Quand le labo sélectionne un fichier
onPdfSelected(event: Event, analyseId: number): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    this.pdfFiles.set(analyseId, input.files[0]);
  }
}

// Upload du PDF
uploadPDF(analyse: Analyse): void {
  const file = this.pdfFiles.get(analyse.id);
  if (!file || !this.laboratoireId) {
    this.message = '❌ Veuillez sélectionner un fichier PDF';
    return;
  }
  this.crudService.uploadResultatPDF(
    analyse.id,
    this.laboratoireId,
    file
  ).subscribe({
    next: (updated) => {
      this.updateLocalAnalyse(updated);
      this.pdfFiles.delete(analyse.id);
      this.message = '✅ PDF envoyé avec succès !';
      this.loadAnalyses();
    },
    error: (err) => {
      console.error(err);
      this.message = '❌ Erreur lors de l\'envoi du PDF';
    }
  });
}

  soumettreDevis(analyse: Analyse): void {
    const form = this.getDevisForm(analyse.id);
    if (form.valid && this.laboratoireId) {
      const { prix, dureeHeures, remarque } = form.value;
      this.crudService.soumettreDevis(
        analyse.id,
        this.laboratoireId,
        prix,
        dureeHeures,
        remarque || ''
      ).subscribe({
        next: () => {
          form.reset();
          this.devisSubmittedIds.add(analyse.id); // mark as submitted
          this.message = '✅ Devis envoyé avec succès';
        },
        error: (err) => {
          this.message = '❌ Erreur lors de l\'envoi du devis';
          console.error(err);
        }
      });
    }
  }

  cancelEdit(): void {
    this.selectedAnalyse = null;
    this.resultForm.reset();
    this.message = '';
    this.showModal = false;
  }

 

  getStatusBadge(analyse: Analyse): string {
    return analyse.testLabo ? 'badge-success' : 'badge-warning';
  }

  getStatusText(analyse: Analyse): string {
    return analyse.testLabo ? 'Terminé' : 'En attente';
  }

  getCompletedAnalyses(): number {
    return this.analyses.filter(a => a.testLabo).length;
  }

  getPendingAnalyses(): number {
    return this.analyses.filter(a => !a.testLabo).length;
  }

  private updateLocalAnalyse(updated: Analyse): void {
    const index = this.analyses.findIndex(a => a.id === updated.id);
    if (index !== -1) this.analyses[index] = updated;
  }
  // Dans espacelaboratoire.component.ts

generatePDF(analyse: Analyse): void {
  // Recharger l'analyse pour avoir la dernière version (avec testLabo à jour)
  this.crudService.getAnalyseById(analyse.id).subscribe({
    next: (latestAnalyse) => {
      this.crudService.generatePDF(latestAnalyse);  // votre fonction PDF existante
    },
    error: (err) => {
      console.error('Erreur chargement analyse pour PDF', err);
      this.message = 'Impossible de générer le PDF, données obsolètes.';
    }
  });
}
// Charger les devis existants au chargement des analyses
loadAnalyses(): void {
  if (!this.laboratoireId) return;
  this.loading = true;
  this.crudService.getAnalysesByLaboratoire(this.laboratoireId).subscribe({
    next: (analyses) => {
      this.analyses = analyses;
      this.initDevisForms();
      this.applyFilter();
      this.loading = false;
      // ← Charger les devis existants pour chaque analyse
      this.chargerDevisExistants();
    },
    error: (error) => {
      console.error(error);
      this.message = 'Erreur lors du chargement des analyses';
      this.loading = false;
    }
  });
}
// Nouvelle méthode
chargerDevisExistants(): void {
  if (!this.laboratoireId) return;
  this.crudService.getDevisParLabo(this.laboratoireId).subscribe({
    next: (tousLesDevis: any[]) => {
      tousLesDevis.forEach(devis => {
        const analyseId = devis.analyse?.id;
        if (analyseId) {
          if (!this.devisParAnalyse[analyseId]) {
            this.devisParAnalyse[analyseId] = [];
          }
          // Éviter les doublons
          const existe = this.devisParAnalyse[analyseId]
                             .some((d: any) => d.id === devis.id);
          if (!existe) {
            this.devisParAnalyse[analyseId].push(devis);
          }
          // Si le devis a déjà un prix → marquer comme soumis
          if (devis.prix !== null) {
            this.devisSubmittedIds.add(analyseId);
          }
        }
      });
    },
    error: (err) => console.error('Erreur chargement devis existants', err)
  });
}

}