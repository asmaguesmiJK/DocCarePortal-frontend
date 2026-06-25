import { Component } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import { DemandeRadiologie, RadiologieService } from '../serviece/radiologie.service';

@Component({
  selector: 'app-upload-resultat-labo-component',
  templateUrl: './upload-resultat-labo-component.component.html',
  styleUrls: ['./upload-resultat-labo-component.component.css']
})
export class UploadResultatLaboComponentComponent {

 demandes: DemandeRadiologie[] = [];
  demandeSelectionnee: DemandeRadiologie | null = null;
  fichierSelectionne: File | null = null;
  commentaire = '';
  previewUrl: string | null = null;
  laboratoireId: number | null = null;
  loading = false;
  uploading = false;
  message = '';
  messageType: 'success' | 'error' = 'success';
  filtre = 'pending'; // 'all' | 'pending' | 'completed'
  dragOver = false;
 
  readonly MAX_SIZE_MB = 20;
  readonly TYPES_ACCEPTES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
 
  constructor(
    private radioService: RadiologieService,
    private crudService: CrudService
  ) {}
 
  ngOnInit(): void {
    const labo = this.crudService.userDetailsLaboratoire();
    if (labo?.id) {
      this.laboratoireId = labo.id;
      this.chargerDemandes();
    }
  }
 
  chargerDemandes(): void {
    if (!this.laboratoireId) return;
    this.loading = true;
    this.radioService.getDemandesLaboratoire(this.laboratoireId).subscribe({
      next: (data) => {
        this.demandes = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.afficherMessage('Erreur lors du chargement', 'error');
      }
    });
  }
 
  getFiltrees(): DemandeRadiologie[] {
    if (this.filtre === 'pending')    return this.demandes.filter(d => d.statut !== 'COMPLETED');
    if (this.filtre === 'completed')  return this.demandes.filter(d => d.statut === 'COMPLETED');
    return this.demandes;
  }
 
  selectionnerDemande(demande: DemandeRadiologie): void {
    this.demandeSelectionnee = demande;
    this.fichierSelectionne = null;
    this.previewUrl = null;
    this.commentaire = '';
    this.message = '';
  }
 
  // Drag & Drop
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = true;
  }
 
  onDragLeave(): void {
    this.dragOver = false;
  }
 
  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.traiterFichier(files[0]);
    }
  }
 
  onFichierChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.traiterFichier(input.files[0]);
    }
  }
 
  traiterFichier(fichier: File): void {
    // Validation type
    if (!this.TYPES_ACCEPTES.includes(fichier.type)) {
      this.afficherMessage(`Type non supporté. Acceptés : JPEG, PNG, WebP, PDF`, 'error');
      return;
    }
 
    // Validation taille
    if (fichier.size > this.MAX_SIZE_MB * 1024 * 1024) {
      this.afficherMessage(`Fichier trop volumineux (max ${this.MAX_SIZE_MB} MB)`, 'error');
      return;
    }
 
    this.fichierSelectionne = fichier;
 
    // Prévisualisation
    if (fichier.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => this.previewUrl = e.target?.result as string;
      reader.readAsDataURL(fichier);
    } else {
      this.previewUrl = null;
    }
 
    this.message = '';
  }
 
  supprimerFichier(): void {
    this.fichierSelectionne = null;
    this.previewUrl = null;
  }
 
  soumettre(): void {
    if (!this.fichierSelectionne || !this.demandeSelectionnee || !this.laboratoireId) return;
 
    this.uploading = true;
    this.radioService.uploadResultat(
      this.demandeSelectionnee.id,
      this.laboratoireId,
      this.fichierSelectionne,
      this.commentaire
    ).subscribe({
      next: () => {
        this.uploading = false;
        this.afficherMessage('Résultat uploadé avec succès ! Le patient peut maintenant le consulter.', 'success');
        this.demandeSelectionnee = null;
        this.fichierSelectionne = null;
        this.previewUrl = null;
        this.commentaire = '';
        this.chargerDemandes();
      },
      error: (err) => {
        this.uploading = false;
        this.afficherMessage(err.error?.message || 'Erreur lors de l\'upload', 'error');
      }
    });
  }
 
  formatTaille(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
 
  afficherMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => this.message = '', 6000);
  }
   getCompletedradio(): number {
    return this.demandes.filter(r => r.statut === 'COMPLETED').length;
  }

  getPendingradio(): number {
    return this.demandes.filter(r => r.statut !== 'COMPLETED').length;
  }
}