import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Assurance } from '../Entity/assurance.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-register-assurance',
  templateUrl: './register-assurance.component.html',
  styleUrls: ['./register-assurance.component.css']
})
export class RegisterAssuranceComponent {
   assuranceForm: FormGroup;

  constructor(
    private services: CrudService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.assuranceForm = this.fb.group({
      nom: new FormControl('', [
        Validators.required,
        Validators.minLength(2),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      typeContrat: new FormControl('', [
        Validators.required,
        Validators.minLength(3)
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9._%+-]+@gmail\\.com$')
      ]),
      mdp: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern('^[a-zA-Z0-9]+$')
      ]),
      plafondCouverture: new FormControl('', [
        Validators.required,
        Validators.pattern('^[0-9]+(\\.[0-9]{1,2})?$')
      ])
    });
  }

  get nom() { return this.assuranceForm.get('nom'); }
  get typeContrat() { return this.assuranceForm.get('typeContrat'); }
  get email() { return this.assuranceForm.get('email'); }
  get mdp() { return this.assuranceForm.get('mdp'); }
  get plafondCouverture() { return this.assuranceForm.get('plafondCouverture'); }

  getErrorMessage(control: any, fieldName: string): string {
    if (control.hasError('required')) return `Le champ ${fieldName} est obligatoire`;
    if (control.hasError('minlength')) return `Le champ ${fieldName} doit contenir au moins ${control.errors.minlength.requiredLength} caractères`;
    if (control.hasError('pattern')) {
      switch (fieldName) {
        case 'nom': return 'Seuls les caractères alphabétiques sont autorisés';
        case 'email': return "L'email doit se terminer par @gmail.com";
        case 'mdp': return 'Le mot de passe doit contenir uniquement des caractères alphanumériques';
        case 'plafondCouverture': return 'Le plafond doit être un nombre valide (ex: 1000 ou 1000.50)';
        default: return 'Format invalide';
      }
    }
    return '';
  }

  addNewAssurance() {
    if (this.assuranceForm.invalid) {
      Object.keys(this.assuranceForm.controls).forEach(key => {
        const control = this.assuranceForm.get(key);
        if (control?.invalid) {
          Swal.fire({ icon: 'error', title: 'Champ invalide', text: this.getErrorMessage(control, key) });
        }
      });
      return;
    }

    const data = this.assuranceForm.value;

    // ✅ correspond à Assurance(id, nom, typeContrat, plafondCouverture, email, mdp)
    const assurance = new Assurance(
      undefined,
      data.nom,
      data.typeContrat,
      data.plafondCouverture,
      data.email,
      data.mdp
    );

    this.services.addAssurance(assurance).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: 'Assurance ajoutée avec succès !',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          // ✅ FIXED: route correcte, sans window.location.reload
          this.router.navigate(['/login-responsableassurance']);
        });
      },
    error: (err) => {
            console.error(err);
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: 'Une erreur s\'est produite lors de l\'ajout de l\'assurence'
            });
          }
    });
  }
}