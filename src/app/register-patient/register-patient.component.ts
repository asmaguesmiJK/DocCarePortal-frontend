import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Patient } from '../Entity/patient.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-register-patient',
  templateUrl: './register-patient.component.html',
  styleUrls: ['./register-patient.component.css']
})
export class RegisterPatientComponent {
  patientForm: FormGroup;

  constructor(
    private services: CrudService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.patientForm = this.fb.group({
      nom: ['', [Validators.required, Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")]],
      prenom: ['', [Validators.required, Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")]],
      email: ['', [Validators.required, Validators.email]],
      mdp: ['', [Validators.required, Validators.minLength(3)]],
      age: ['', [Validators.required, Validators.min(1)]],
      telephone: ['', [Validators.required, Validators.pattern("^[0-9]{8,15}$")]]
      
    });
  }

 addNewPatient() {
  if (this.patientForm.invalid) {
    Swal.fire('Erreur', 'Veuillez remplir correctement tous les champs', 'error');
    return;
  }

  const data = this.patientForm.value;
  const patient = new Patient(
    undefined,
    data.nom,
    data.prenom,
    data.email,
    data.mdp,
    data.age,
    data.telephone,
  );

  this.services.addPatient(patient).subscribe({
    next: (res) => {
      // ✅ Ne pas rediriger — attendre confirmation email
      Swal.fire({
        icon: 'success',
        title: 'Inscription réussie !',
        text: 'Un email de vérification a été envoyé. Vérifiez votre boîte mail et confirmez votre compte avant de vous connecter.',
        confirmButtonText: 'OK'
      });
      // ✅ PAS de router.navigate ici
    },
    error: (err) => {
      console.error(err);
      // ✅ Lire le message depuis l'objet Map retourné par le backend
      const backendMessage = err?.error?.message || 'Une erreur s\'est produite. Veuillez réessayer.';
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: backendMessage
      });
    }
  });
}
}
