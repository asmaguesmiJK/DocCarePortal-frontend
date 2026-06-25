import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Medecin } from '../Entity/medecin.Entity';
import { CrudService } from '../serviece/crud.service';
import { ViewChild, ElementRef } from '@angular/core';
import SignaturePad from 'signature_pad';

@Component({
  selector: 'app-register-medecin',
  templateUrl: './register-medecin.component.html',
  styleUrls: ['./register-medecin.component.css']
})
export class RegisterMedecinComponent {
 medecinForm: FormGroup;
 
  
 @ViewChild('signaturePadCanvas') signaturePadElement!: ElementRef;
  private signaturePad!: SignaturePad;
 
  constructor(
    private service: CrudService,
    private router: Router,
    private fb: FormBuilder
  ) {

    this.medecinForm = this.fb.group({
      nom: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      prenom: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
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
      telephone: new FormControl('', [
        Validators.required,
        Validators.pattern("^[0-9]{8,15}$")
      ]),
      specialite: new FormControl('', [
        Validators.required,
        Validators.minLength(2),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ])
    });

  }



 clearSignature(): void {
    if (this.signaturePad) {
      this.signaturePad.clear();
    }
  }
ngAfterViewInit(): void {
    if (this.signaturePadElement) {
      this.signaturePad = new SignaturePad(this.signaturePadElement.nativeElement);
    }
  }

  // Getters
  get nom() { return this.medecinForm.get('nom'); }
  get prenom() { return this.medecinForm.get('prenom'); }
  get email() { return this.medecinForm.get('email'); }
  get mdp() { return this.medecinForm.get('mdp'); }
  get telephone() { return this.medecinForm.get('telephone'); }
  get specialite() { return this.medecinForm.get('specialite'); }

  // Error messages
  getErrorMessage(control: any, fieldName: string) {

    if (control.hasError('required')) {
      return `Le champ ${fieldName} est obligatoire`;
    }

    if (control.hasError('minlength')) {
      return `Le champ ${fieldName} doit contenir au moins ${control.errors.minlength.requiredLength} caractères`;
    }

    if (control.hasError('pattern')) {
      switch(fieldName) {
        case 'nom':
        case 'prenom':
          return 'Seuls les caractères alphabétiques sont autorisés';
        case 'email':
          return 'L\'email doit se terminer par @gmail.com';
        case 'mdp':
          return 'Le mot de passe doit contenir uniquement des caractères alphanumériques';
        case 'telephone':
          return 'Le téléphone doit contenir entre 8 et 15 chiffres';
        case 'specialite':
          return 'Seuls les caractères alphabétiques sont autorisés';
        default:
          return 'Format invalide';
      }
    }

    return '';
  }

 addNewMedecin() {
  if (this.medecinForm.invalid) {
    Object.keys(this.medecinForm.controls).forEach(key => {
      const control = this.medecinForm.get(key);
      if (control?.invalid) {
        Swal.fire({
          icon: 'error',
          title: 'Champ invalide',
          text: this.getErrorMessage(control, key)
        });
      }
    });
    return;
  }

  // ✅ Vérifier que la signature existe
  if (!this.signaturePad || this.signaturePad.isEmpty()) {
    Swal.fire({
      icon: 'warning',
      title: 'Signature manquante',
      text: 'Veuillez ajouter votre signature.'
    });
    return;
  }

  const data = this.medecinForm.value;
  const signatureBase64 = this.signaturePad.toDataURL(); // ✅ récupérer la signature

  const medecin = new Medecin(
    undefined,
    data.nom,
    data.prenom,
    data.email,
    data.mdp,
    data.specialite,
    data.telephone,
    undefined,         // photo
    undefined,         // description
    signatureBase64    // ✅ signature
  );

  this.service.addMedecin(medecin).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        title: 'Succès',
        text: 'Médecin ajouté avec succès !',
        timer: 2000,
        showConfirmButton: false
      }).then(() => {
        this.router.navigate(['/login-medecin']).then(() => {
          window.location.reload();
        });
      });
    },
    error: (err) => {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: "Une erreur s'est produite lors de l'ajout du médecin"
      });
    }
  });
}

}