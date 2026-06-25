import { Component } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { CrudService } from '../serviece/crud.service';
import { Contact } from '../Entity/contact.Entity';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Laboratoire } from '../Entity/laboratoire.Entity';
import { Medecin } from '../Entity/medecin.Entity';
import { Pharmacie } from '../Entity/Phrmacie.Entity';


@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
contactForm: FormGroup;
  messageCommande: string = '';
totalMedecins: number = 0;
totalLaboratoires: number = 0;
totalPharmaciens: number = 0;
  

  constructor(
    private services: CrudService,
    private router: Router,
    private fb: FormBuilder
  ) {

    this.contactForm = this.fb.group({
      nom: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern("^[a-zA-ZÀ-ÿ\\s'-]+$")
      ]),
      
      email: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9._%+-]+@gmail\\.com$')
      ]),
      sujet: new FormControl('', [
        Validators.required,
        Validators.minLength(10),
      ]),
      msg: new FormControl('', [
        Validators.required,
        Validators.minLength(5)
      ]),
    
    });
  }

ngOnInit(): void {
    // ✅ Remplacez this.service par this.services
    this.services.getMedecins().subscribe((data: Medecin[]) => {
      this.totalMedecins = data.length;
    });

    this.services.getLaboratoire().subscribe((data: Laboratoire[]) => {
      this.totalLaboratoires = data.length;
    });

    this.services.getPharmacies().subscribe((data: Pharmacie[]) => {
      this.totalPharmaciens = data.length;
    });
  }

  /* Getters */
  get nom() { return this.contactForm.get('nom'); }
  get email() { return this.contactForm.get('email'); }
  get sujet() { return this.contactForm.get('sujet'); }
  get msg() { return this.contactForm.get('msg'); }

  /* Messages d'erreur */
  getErrorMessage(control: any, fieldName: string) {
    if (control.hasError('required')) {
      return' Le champ ${fieldName} est obligatoire';
    }
    if (control.hasError('minlength')) {
      return 'Le champ ${fieldName} doit contenir au moins ${control.errors.minlength.requiredLength} caractères';
    }
    if (control.hasError('pattern')) {
      if (fieldName === 'tel') {
        return 'Le numéro de téléphone doit contenir 8 chiffres';
      }
      if (fieldName === 'email') {
        return 'L\'email doit se terminer par @gmail.com';
      }
      return 'Format invalide';
    }
    return '';
  }

  addNewcontact() {

    if (this.contactForm.invalid) {
      Object.keys(this.contactForm.controls).forEach(key => {
        const control = this.contactForm.get(key);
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

    const data = this.contactForm.value;

    const contact = new Contact(
      undefined,
      data.nom,
      data.email,
      data.sujet,
      data.msg
    );

    this.services.addContact(contact).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: 'Responsable RH ajouté avec succès !',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          this.router.navigate(['/']).then(() => {
            window.location.reload();
          });
        });
      },
      error: (err) => {
        console.error(err);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Une erreur s\'est produite lors du contact. Veuillez réessayer.',
        });
      }
    });
  }
}
