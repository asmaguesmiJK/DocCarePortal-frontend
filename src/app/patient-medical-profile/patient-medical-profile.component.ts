import { Component, OnInit } from '@angular/core';
import { Patient } from '../Entity/patient.Entity';
import { CrudService } from '../serviece/crud.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-patient-medical-profile',
  templateUrl: './patient-medical-profile.component.html',
  styleUrls: ['./patient-medical-profile.component.css']
})
export class PatientMedicalProfileComponent implements OnInit {

  patient: Patient = {};
  userDetailsPatient: any;

  loading = false;
  successMessage = '';
  profileSaved = false;
  lastSaved = '';

  imageTimestamp: number = Date.now();

  // ✅ Upload photo
  selectedFile: File | null = null;
  previewImage: string | ArrayBuffer | null = null;
  isUploadingPhoto: boolean = false;

  constructor(private crudService: CrudService) {

    this.userDetailsPatient = this.crudService.userDetailsPatient();

    const photoOverride = localStorage.getItem('photo_override');

    if (photoOverride) {
      this.userDetailsPatient.image = photoOverride;
    }
  }

  ngOnInit(): void {

    const user = this.crudService.userDetailsPatient();

    if (user?.id) {

      this.crudService.findPatientById(user.id).subscribe({

        next: (data) => {

          this.patient = data;

          // ✅ refresh image
          this.imageTimestamp = Date.now();

        },

        error: (err) => console.error(err)

      });

    }
  }

  // ✅ SAVE PROFILE
  saveMedicalProfile(): void {

    this.loading = true;

    this.crudService.updatePatient(this.patient.id!, this.patient)
      .subscribe({

        next: (data) => {

          this.patient = data;

          this.profileSaved = true;
          this.lastSaved = new Date().toLocaleString('fr-FR');

          this.successMessage = 'Profil médical mis à jour avec succès ✔';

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

  // ✅ Upload Patient Image
  uploadPhoto(): void {

    if (!this.selectedFile || !this.patient.id) return;

    this.isUploadingPhoto = true;

    this.crudService.uploadPatientImage(this.patient.id, this.selectedFile)
      .subscribe({

        next: () => {

          this.crudService.findPatientById(this.patient.id!)
            .subscribe((patient) => {

              this.patient = patient;

              this.isUploadingPhoto = false;

              // ✅ cache refresh
              localStorage.setItem(
                'photo_override',
                patient.image + '?t=' + Date.now()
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

  // ✅ Select image
 

  // ===== UTIL =====

  getInitials(): string {

    if (!this.patient.nom) return '?';

    return this.patient.nom
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getIMC(): string | null {

    if (!this.patient.poids || !this.patient.taille) return null;

    const m = this.patient.taille / 100;

    return (this.patient.poids / (m * m)).toFixed(1);
  }

  getIMCClass(): string {

    const imc = parseFloat(this.getIMC() || '0');

    if (!imc) return '';

    if (imc < 18.5) return 'imc-low';

    if (imc < 25) return 'imc-good';

    if (imc < 30) return 'imc-warning';

    return 'imc-danger';
  }

  getIMCLabel(): string {

    const imc = parseFloat(this.getIMC() || '0');

    if (!imc) return '';

    if (imc < 18.5) return 'Insuffisance pondérale';

    if (imc < 25) return 'Poids normal ✓';

    if (imc < 30) return 'Surpoids';

    return 'Obésité';
  }
    onFileSelected(event: any): void {
      const file: File = event.target.files[0];
  
      if (file) {
        // Validation du fichier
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
  
        // Afficher l'aperçu
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.previewImage = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    }

}