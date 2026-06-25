import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CrudService } from '../serviece/crud.service';
import { Patient } from '../Entity/patient.Entity';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-ajouter-ordonnance',
  templateUrl: './ajouter-ordonnance.component.html',
  styleUrls: ['./ajouter-ordonnance.component.css']
})
export class AjouterOrdonnanceComponent implements OnInit {

  form!: FormGroup;
  patients: Patient[] = [];
  message: string = '';
  medecinId!: number;
success = false; 
  constructor(
    private fb: FormBuilder,
    private service: CrudService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Initialiser le formulaire
    this.form = this.fb.group({
      patientId:      ['', Validators.required],
      descriptionOrd: ['', Validators.required]
    });

    // Récupérer l'ID du médecin connecté
    const medecinData = this.service.userDetailsMedecin();
    if (!medecinData) {
      Swal.fire({
        icon: 'error',
        title: 'Non connecté',
        text: 'Vous devez être connecté en tant que médecin.'
      }).then(() => this.router.navigate(['/login-medecin']));
      return;
    }
    this.medecinId = medecinData.id;

    // Charger la liste des patients
    this.chargerPatients();
  }
chargerPatients(): void {
  // ✅ Charger UNIQUEMENT les patients de CE médecin
  this.service.getPatientsByMedecin(this.medecinId).subscribe({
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

  submit(): void {
    if (this.form.invalid) return;

    const { patientId, descriptionOrd } = this.form.value;

    const ordonnance = {
      fiche: descriptionOrd
    };

    this.service.ajouterOrdonnance(ordonnance, this.medecinId, Number(patientId))
      .subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Succès',
            text: 'Ordonnance créée avec succès !',
            timer: 2000,
            showConfirmButton: false
          }).then(() => this.router.navigate(['/ordonnance']));
        },
        error: (err) => {
          console.error('Erreur création:', err);
          if (err.status === 0) {
            this.message = 'Serveur inaccessible (port 8081).';
          } else if (err.status === 404) {
            this.message = 'Endpoint introuvable.';
          } else {
            this.message = 'Erreur ' + err.status + ' : ' + (err.error?.message || err.message);
          }
        }
      });
  }
}