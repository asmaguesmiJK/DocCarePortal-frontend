import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Laboratoire } from '../Entity/laboratoire.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-register-laboratoire',
  templateUrl: './register-laboratoire.component.html',
  styleUrls: ['./register-laboratoire.component.css']
})
export class RegisterLaboratoireComponent {
 laboratoireForm: FormGroup;

  constructor(
    private services: CrudService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.laboratoireForm = this.fb.group({
      nom: new FormControl('', [
        Validators.required,
        Validators.minLength(2),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      adresse: new FormControl('', [   // ✅ adresse avant telephone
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
        Validators.minLength(3),
        Validators.pattern('^[a-zA-Z0-9]+$')
      ])
    });
  }

  get nom() { return this.laboratoireForm.get('nom'); }
  get adresse() { return this.laboratoireForm.get('adresse'); }
  get telephone() { return this.laboratoireForm.get('telephone'); }
  get email() { return this.laboratoireForm.get('email'); }
  get mdp() { return this.laboratoireForm.get('mdp'); }

  getErrorMessage(control: any, fieldName: string): string {
    if (control.hasError('required')) return `Le champ ${fieldName} est obligatoire`;
    if (control.hasError('minlength')) return `Le champ ${fieldName} doit contenir au moins ${control.errors.minlength.requiredLength} caractères`;
    if (control.hasError('pattern')) {
      switch (fieldName) {
        case 'nom': return 'Seuls les caractères alphabétiques sont autorisés';
        case 'telephone': return 'Le téléphone doit contenir entre 8 et 15 chiffres';
        case 'email': return "L'email doit se terminer par @gmail.com";
        case 'mdp': return 'Le mot de passe doit contenir uniquement des caractères alphanumériques';
        default: return 'Format invalide';
      }
    }
    return '';
  }

  addNewLaboratoire() {
    if (this.laboratoireForm.invalid) {
      Object.keys(this.laboratoireForm.controls).forEach(key => {
        const control = this.laboratoireForm.get(key);
        if (control?.invalid) {
          Swal.fire({ icon: 'error', title: 'Champ invalide', text: this.getErrorMessage(control, key) });
        }
      });
      return;
    }

    const data = this.laboratoireForm.value;

    // ✅ correspond à Laboratoire(id, nom, adresse, telephone, email, mdp)
    const laboratoire = new Laboratoire(
      undefined,
      data.nom,
      data.adresse,    // ✅ position 3 → adresse
      data.telephone,  // ✅ position 4 → telephone
      data.email,
      data.mdp
    );
    

    this.services.addLaboratoire(laboratoire).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: 'Laboratoire ajouté avec succès !',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          // ✅ route correcte selon app-routing.module.ts
          this.router.navigate(['/login-responsablelaboratoire']);
        });
      },
     error: (err) => {
             console.error(err);
             Swal.fire({
               icon: 'error',
               title: 'Erreur',
               text: 'Une erreur s\'est produite lors de l\'ajout du laboratoire'
             });
           }
    });
  }
}