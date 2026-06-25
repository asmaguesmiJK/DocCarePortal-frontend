import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Patient } from '../Entity/patient.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-ajouter-analyse',
  templateUrl: './ajouter-analyse.component.html',
  styleUrls: ['./ajouter-analyse.component.css']
})
export class AjouterAnalyseComponent {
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

    // Formulaire
    this.form = this.fb.group({
      patientId: ['', Validators.required],
      testMedecin: ['', Validators.required]
    });

    // Médecin connecté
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

    // Charger patients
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
      console.error(err);
      this.message = 'Erreur chargement patients';
    }
  });
}

  submit(): void {
    if (this.form.invalid) return;

    const { patientId, testMedecin } = this.form.value;

    const analyse = {
      testMedecin: testMedecin
    };

    this.service.ajouterAnalyse(analyse, this.medecinId, Number(patientId))
      .subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Succès',
            text: 'Analyse créée avec succès !',
            timer: 2000,
            showConfirmButton: false
          }).then(() => this.router.navigate(['/analyse']));
        },
        error: (err) => {
          console.error(err);

          if (err.status === 0) {
            this.message = 'Serveur inaccessible';
          } else if (err.status === 404) {
            this.message = 'Endpoint introuvable';
          } else {
            this.message = 'Erreur ' + err.status;
          }
        }
      });
  }
}
