import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Pharmacie } from '../Entity/Phrmacie.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-register-pharmacie',
  templateUrl: './register-pharmacie.component.html',
  styleUrls: ['./register-pharmacie.component.css']
})
export class RegisterPharmacieComponent {
   pharmacieForm: FormGroup;

  constructor(
    private services: CrudService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.pharmacieForm = this.fb.group({
      nom: new FormControl('', [
        Validators.required,
        Validators.minLength(2)
      ]),
      adresse: new FormControl('', [
        Validators.required,
        Validators.minLength(5)
      ]),
      telephone: new FormControl('', [
        Validators.required,
        Validators.pattern("^[0-9]{8,15}$")
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9._%+-]+@gmail\\.com$')
      ]),
      mdp: new FormControl('', [
        Validators.required,
        Validators.minLength(3)
      ])
    });
  }

  get nom() { return this.pharmacieForm.get('nom'); }
  get adresse() { return this.pharmacieForm.get('adresse'); }
  get telephone() { return this.pharmacieForm.get('telephone'); }
  get email() { return this.pharmacieForm.get('email'); }
  get mdp() { return this.pharmacieForm.get('mdp'); }

  addNewPharmacie() {
    if (this.pharmacieForm.invalid) {
      Object.keys(this.pharmacieForm.controls).forEach(key => {
        const control = this.pharmacieForm.get(key);
        if (control?.invalid) {
          Swal.fire('Champ invalide', `Le champ "${key}" est invalide. Erreurs: ${JSON.stringify(control.errors)}`, 'error');
        }
      });
      return;
    }

    // ✅ INSIDE the function now
    const data = this.pharmacieForm.value;

    const pharmacie = new Pharmacie(
      undefined,
      data.nom,
      data.adresse,
      data.telephone,
      data.email,
      data.mdp
    );

    this.services.addPharmacie(pharmacie).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: 'Pharmacie ajoutée avec succès !',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          this.router.navigate(['/login-pharmacie']);
        });
      },
      error: (err) => {
                  console.error(err);
                  Swal.fire({
                    icon: 'error',
                    title: 'Erreur',
                    text: 'Une erreur s\'est produite lors de l\'ajout de l\'pharmacie. Veuillez réessayer.',
                  });
                }
    });
  } // ✅ Ferme addNewPharmacie()
} // ✅ Ferme la classe