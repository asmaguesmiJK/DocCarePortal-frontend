import { Component, OnInit } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import Swal from 'sweetalert2';
import { Pharmacie } from '../Entity/Phrmacie.Entity';

@Component({
  selector: 'app-pharmacien-profile',
  templateUrl: './pharmacien-profile.component.html',
  styleUrls: ['./pharmacien-profile.component.css']
})
export class PharmacienProfileComponent implements OnInit {
// pharmacie-medical-profile.component.ts



  pharmacie: Pharmacie = {};
  userDetailsPharmacie: any;

  loading = false;
  successMessage = '';
  profileSaved = false;
  lastSaved = '';

  imageTimestamp: number = Date.now();

  selectedFile: File | null = null;
  previewImage: string | ArrayBuffer | null = null;
  isUploadingPhoto: boolean = false;

  constructor(private crudService: CrudService) {

    this.userDetailsPharmacie = this.crudService.userDetailsPharmacie();

    const photoOverride = localStorage.getItem('photo_override_pharmacie');

    if (photoOverride) {
      this.userDetailsPharmacie.image = photoOverride;
    }
  }

  ngOnInit(): void {

    const user = this.crudService.userDetailsPharmacie();

    if (user?.id) {

      this.crudService.findPharmacieById(user.id).subscribe({

        next: (data) => {

          this.pharmacie = data;

          this.imageTimestamp = Date.now();

        },

        error: (err) => console.error(err)

      });

    }
  }

  savePharmacieProfile(): void {

    this.loading = true;

    this.crudService.updatePharmacie(this.pharmacie.id!, this.pharmacie)
      .subscribe({

        next: (data) => {

          this.pharmacie = data;

          this.profileSaved = true;
          this.lastSaved = new Date().toLocaleString('fr-FR');

          this.successMessage = 'Profil pharmacie mis à jour avec succès ✔';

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

  uploadPhoto(): void {

    if (!this.selectedFile || !this.pharmacie.id) return;

    this.isUploadingPhoto = true;

    this.crudService.uploadPharmacieImage(this.pharmacie.id, this.selectedFile)
      .subscribe({

        next: () => {

          this.crudService.findPharmacieById(this.pharmacie.id!)
            .subscribe((pharmacie) => {

              this.pharmacie = pharmacie;

              this.isUploadingPhoto = false;

              localStorage.setItem(
                'photo_override_pharmacie',
                pharmacie.image + '?t=' + Date.now()
              );

              this.imageTimestamp = Date.now();

            });

          this.selectedFile = null;
          this.previewImage = null;

          Swal.fire({
            icon: 'success',
            title: 'Succès',
            text: 'Photo mise à jour !'
          });

        },

        error: () => {

          this.isUploadingPhoto = false;

          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: "Échec de l'upload."
          });

        }

      });
  }

  onFileSelected(event: any): void {

    const file: File = event.target.files[0];

    if (file) {

      const validImageTypes = ['image/jpeg', 'image/png'];
      const maxSizeInMB = 5;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

      if (!validImageTypes.includes(file.type)) {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Seuls les fichiers JPG et PNG sont autorisés.',
        });
        return;
      }

      if (file.size > maxSizeInBytes) {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: `La taille du fichier ne doit pas dépasser ${maxSizeInMB} MB.`,
        });
        return;
      }

      this.selectedFile = file;

      const reader = new FileReader();

      reader.onload = (e: any) => {
        this.previewImage = e.target.result;
      };

      reader.readAsDataURL(file);
    }
  }

  getInitials(): string {

    if (!this.pharmacie.nom) return '?';

    return this.pharmacie.nom
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
  