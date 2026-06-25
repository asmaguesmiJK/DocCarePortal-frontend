import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ImageMedical } from '../Entity/imageMedical.Entity';
import { CrudService } from '../serviece/crud.service';
import Swal from 'sweetalert2';
import { Patient } from '../Entity/patient.Entity';
import { FormGroup } from '@angular/forms';
@Component({
  selector: 'app-image-medical',
  templateUrl: './image-medical.component.html',
  styleUrls: ['./image-medical.component.css']
})
export class ImageMedicalComponent {

  selectedFile!: File;
  form!: FormGroup;
  patients: Patient[] = [];
  message: string = '';
  medecinId!: number;
  patientId!: number;
  type: string = '';
  commentaire: string = '';
  conclusion: string = '';

  images: any[] = [];

 

  editMode = false;
  editId!: number;

  constructor(private crud: CrudService) {}

  ngOnInit(): void {
    this.loadImages();
  }

  // 📌 select file
  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  // 📌 CREATE (UPLOAD)
  upload() {
    const formData = new FormData();

    formData.append('file', this.selectedFile);
    formData.append('patientId', this.patientId.toString());
    formData.append('medecinId', this.medecinId.toString());
    formData.append('type', this.type);
    formData.append('commentaire', this.commentaire);
    formData.append('conclusion', this.conclusion);

    this.crud.uploadImageMedical(formData).subscribe(() => {
      this.loadImages();
      this.resetForm();
    });
  }

  // 📌 READ
  loadImages() {
    this.crud.getImagesByPatient(this.patientId)
      .subscribe(res => this.images = res);
  }

  // 📌 DELETE
  delete(id: number) {
    this.crud.deleteImage(id).subscribe(() => {
      this.loadImages();
    });
  }

  // 📌 EDIT MODE
  edit(img: any) {
    this.editMode = true;

    this.editId = img.id;
    this.type = img.type;
    this.commentaire = img.commentaireMedecin;
    this.conclusion = img.conclusion;
  }

  // 📌 UPDATE
  update() {
    const data = {
      type: this.type,
      commentaireMedecin: this.commentaire,
      conclusion: this.conclusion
    };

    this.crud.updateImage(this.editId, data).subscribe(() => {
      this.loadImages();
      this.resetForm();
      this.editMode = false;
    });
  }

  resetForm() {
    this.type = '';
    this.commentaire = '';
    this.conclusion = '';
    this.selectedFile = undefined as any;
  }
  chargerPatients(): void {
    // ✅ Charger UNIQUEMENT les patients de CE médecin
    this.crud.getPatientsByMedecin(this.medecinId).subscribe({
      next: (data: Patient[]) => {
        this.patients = data;
        if (data.length === 0) {
          Swal.fire({
            icon: 'info',
            title: 'Aucun patient',
            text: 'Vous n\'avez pas encore de patients. Un patient devient le vôtre après un rendez-vous confirmé.'
          });
        }
      },
      error: (err) => {
        console.error('Erreur chargement patients:', err);
        this.message = 'Impossible de charger la liste des patients.';
      }
    });
  }
}