import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { Laboratoire } from '../Entity/laboratoire.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-laboratoire-profile',
  templateUrl: './laboratoire-profile.component.html',
  styleUrls: ['./laboratoire-profile.component.css']
})
export class LaboratoireProfileComponent implements OnInit {

  laboratoire: Laboratoire = new Laboratoire();
  userDetailsLabo: any;

  loading = false;
  successMessage = '';
  profileSaved = false;
  lastSaved = '';

  imageTimestamp: number = Date.now();

  selectedFile: File | null = null;
  previewImage: string | ArrayBuffer | null = null;
  isUploadingImage: boolean = false;

  readonly API = 'http://localhost:8081/api';

  typesLaboratoire = [
    'Analyses médicales', 'Biologie clinique', 'Anatomopathologie',
    'Bactériologie', 'Virologie', 'Immunologie', 'Biochimie',
    'Hématologie', 'Génétique médicale', 'Radiologie & Imagerie',
    'Toxicologie', 'Microbiologie'
  ];

  constructor(private crudService: CrudService) {
    this.userDetailsLabo = this.crudService.userDetailsLaboratoire();
    const imageOverride = localStorage.getItem('labo_image_override');
    if (imageOverride && imageOverride !== 'undefined') {
      this.userDetailsLabo.image = imageOverride;
    }
  }

  ngOnInit(): void {
    const user = this.crudService.userDetailsLaboratoire();
    if (user?.id) {
      this.crudService.findLaboratoireById(user.id).subscribe({
        next: (data) => {
          this.laboratoire = data;
          console.log('IMAGE FROM DB:', data.image);
          this.imageTimestamp = Date.now();
        },
        error: (err) => console.error(err)
      });
    }
  }

  getImageUrl(): string {
    if (this.previewImage) {
      return this.previewImage as string;
    }
    if (this.laboratoire?.image) {
      return `${this.API}/laboratoire/upload/${this.laboratoire.image}?t=${this.imageTimestamp}`;
    }
    return 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjM1IiByPSIyMCIgZmlsbD0iI2NjYyIvPjxlbGxpcHNlIGN4PSI1MCIgY3k9IjgwIiByeD0iMzAiIHJ5PSIyMCIgZmlsbD0iI2NjYyIvPjwvc3ZnPg==';
  }

saveLaboProfile(): void {
  this.loading = true;

  const payload: Laboratoire = new Laboratoire(
    this.laboratoire.id,
    this.laboratoire.nom,
    this.laboratoire.adresse,
    this.laboratoire.telephone,
    this.laboratoire.email,
    undefined,
    this.laboratoire.etat,   
    undefined,
    this.laboratoire.image ?? undefined, // ✅ ne jamais envoyer null
    this.laboratoire.type,
    this.laboratoire.numeroAgrement,
    this.laboratoire.anneesActivite,
    this.laboratoire.capaciteJournaliere,
    this.laboratoire.siteWeb,
    this.laboratoire.resultatsEnLigne,
    this.laboratoire.prelevementDomicile,
    this.laboratoire.conventionne,
    this.laboratoire.urgences,
    this.laboratoire.description,
    this.laboratoire.analysesProposees,
    this.laboratoire.equipements
  );

    this.crudService.updateLaboratoire(this.laboratoire.id!, payload).subscribe({
      next: (data) => {
        this.laboratoire = data;
        this.profileSaved = true;
        this.lastSaved = new Date().toLocaleString('fr-FR');
        this.successMessage = 'Profil laboratoire mis à jour avec succès ✔';
        this.loading = false;
        setTimeout(() => { this.successMessage = ''; }, 3000);
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

uploadImage(): void {
  if (!this.selectedFile || !this.laboratoire.id) return;
  this.isUploadingImage = true;

  this.crudService.uploadLaboImage(this.laboratoire.id, this.selectedFile).subscribe({
    next: (labo: any) => {
      console.log('Upload response:', labo); // ✅ Vérifier la réponse
      
      // ✅ Après le fix, labo.image aura la valeur
      this.laboratoire.image = labo.image;
      this.imageTimestamp = Date.now();
      this.isUploadingImage = false;
      this.selectedFile = null;
      this.previewImage = null;

      if (labo.image) {
        localStorage.setItem('labo_image_override', labo.image);
      }

      Swal.fire({ icon: 'success', title: 'Succès', text: 'Image mise à jour !' });
    },
    error: () => {
      this.isUploadingImage = false;
      Swal.fire({ icon: 'error', title: 'Erreur', text: "Échec de l'upload." });
    }
  });
}

  onImageError(event: any): void {
    event.target.style.display = 'none';
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      const validImageTypes = ['image/jpeg', 'image/png'];
      const maxSizeInBytes = 5 * 1024 * 1024;

      if (!validImageTypes.includes(file.type)) {
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'Seuls les fichiers JPG et PNG sont autorisés.' });
        return;
      }
      if (file.size > maxSizeInBytes) {
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'La taille du fichier ne doit pas dépasser 5 MB.' });
        return;
      }

      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => { this.previewImage = e.target.result; };
      reader.readAsDataURL(file);
    }
  }

  getInitials(): string {
    if (!this.laboratoire.nom) return '?';
    return this.laboratoire.nom
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getAncienneteClass(): string {
    const ans = this.laboratoire.anneesActivite;
    if (!ans) return '';
    if (ans < 5)  return 'exp-junior';
    if (ans < 15) return 'exp-mid';
    return 'exp-senior';
  }

  getAncienneteLabel(): string {
    const ans = this.laboratoire.anneesActivite;
    if (!ans) return '';
    if (ans < 5)  return 'Nouveau laboratoire';
    if (ans < 15) return 'Laboratoire établi';
    return 'Laboratoire de référence';
  }
}