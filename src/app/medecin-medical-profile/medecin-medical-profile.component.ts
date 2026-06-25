import { Component, OnInit } from '@angular/core';
import { Medecin } from '../Entity/medecin.Entity';
import { CrudService } from '../serviece/crud.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-medecin-medical-profile',
  templateUrl: './medecin-medical-profile.component.html',
  styleUrls: ['./medecin-medical-profile.component.css']
})
export class MedecinMedicalProfileComponent implements OnInit {

  medecin: Medecin = {};

  userDetailsMedecin: any;

  loading = false;
  successMessage = '';
  profileSaved = false;
  lastSaved = '';

  imageTimestamp: number = Date.now();

  selectedFile: File | null = null;
  previewImage: string | ArrayBuffer | null = null;
  isUploadingImage: boolean = false;

 

  constructor(private crudService: CrudService) {

    this.userDetailsMedecin = this.crudService.userDetailsMedecin();

    const imageOverride = localStorage.getItem('image_override');

    if (imageOverride) {
      this.userDetailsMedecin.image = imageOverride;
    }
  }

  ngOnInit(): void {

    const user = this.crudService.userDetailsMedecin();

    if (user?.id) {

      this.crudService.findMedecinById(user.id).subscribe({

        next: (data) => {

          this.medecin = data;

          this.imageTimestamp = Date.now();

        },

        error: (err) => console.error(err)

      });
    }
  }

  // ✅ SAVE PROFILE
  saveDoctorProfile(): void {

    this.loading = true;

    this.crudService.updateMedecin(this.medecin.id!, this.medecin).subscribe({

      next: (data) => {

        this.medecin = data;

        this.profileSaved = true;

        this.lastSaved = new Date().toLocaleString('fr-FR');

        this.successMessage = 'Profil médecin mis à jour avec succès ✔';

        this.loading = false;

        setTimeout(() => {

          this.successMessage = '';

        }, 3000);

      },

      error: (err) => {

        console.error(err);

        this.loading = false;

      }

    });
  }

  // ✅ Upload Image
 // ✅ Upload Image
uploadImage(): void {
  if (!this.selectedFile || !this.medecin.id) return;

  this.isUploadingImage = true;

  this.crudService.uploadMedecinImage(this.medecin.id, this.selectedFile)
    .subscribe({
      next: () => {
        this.crudService.findMedecinById(this.medecin.id!)
          .subscribe((medecin) => {
            this.medecin = medecin;
            this.isUploadingImage = false;

            localStorage.setItem(
              'image_override',
              medecin.image + '?t=' + Date.now()  // ← lowercase .image like patient
            );

            this.imageTimestamp = Date.now();
          });

        this.selectedFile = null;
        this.previewImage = null;

        Swal.fire({ icon: 'success', title: 'Succès', text: 'Image mise à jour !' });
      },

      error: () => {
        this.isUploadingImage = false;
        Swal.fire({ icon: 'error', title: 'Erreur', text: "Échec de l'upload." });
      }
    });
}

// ✅ Select Image — identical to patient
onFileSelected(event: any): void {
  const file: File = event.target.files[0];

  if (file) {
    const validImageTypes = ['image/jpeg', 'image/png'];
    const maxSizeInMB = 5;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

    if (!validImageTypes.includes(file.type)) {
      Swal.fire({ icon: 'error', title: 'Erreur', text: 'Seuls les fichiers JPG et PNG sont autorisés.' });
      return;
    }

    if (file.size > maxSizeInBytes) {
      Swal.fire({ icon: 'error', title: 'Erreur', text: `La taille du fichier ne doit pas dépasser ${maxSizeInMB} MB.` });
      return;
    }

    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.previewImage = e.target.result;  // ← use e.target.result like patient
    };
    reader.readAsDataURL(file);
  }
}

  // ===== UTIL =====

  getInitials(): string {

    if (!this.medecin.nom) return '?';

    return this.medecin.nom
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getExperienceLabel(): string {

    const ans = this.medecin.anneesExperience;

    if (!ans) return '';

    if (ans < 5) return 'Jeune praticien';

    if (ans < 15) return 'Praticien confirmé';

    return 'Expert senior';
  }

  getExperienceClass(): string {

    const ans = this.medecin.anneesExperience;

    if (!ans) return '';

    if (ans < 5) return 'exp-junior';

    if (ans < 15) return 'exp-mid';

    return 'exp-senior';
  }

}