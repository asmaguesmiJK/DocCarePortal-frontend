import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CrudService } from 'src/app/serviece/crud.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent implements OnInit {

  form: FormGroup;
  role: string = 'patient';
  color: string = '#1A2159';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private service: CrudService
  ) {

    this.form = this.fb.group({
      email: new FormControl('', [
        Validators.required,
        Validators.email
      ])
    });
  }

  ngOnInit(): void {

    this.role = this.route.snapshot.queryParamMap.get('role') || 'patient';

    switch(this.role) {

      case 'medecin':
        this.color = '#0d6efd';
        break;

      case 'pharmacie':
        this.color = '#198754';
        break;

      case 'laboratoire':
        this.color = '#6f42c1';
        break;

      default:
        this.color = '#1A2159';
    }
  }

  get email() {
    return this.form.get('email');
  }

  submit() {

    if(this.form.invalid) return;

    this.loading = true;

    this.service.forgotPassword(
      this.form.value.email,
      this.role
    ).subscribe({

      next: () => {
        this.loading = false;

        Swal.fire({
          icon: 'success',
          title: 'Email envoyé !',
          html: `Un lien de réinitialisation a été envoyé à <b>${this.form.value.email}</b>`,
          confirmButtonColor: this.color
        });

      },

      error: (err) => {
        this.loading = false;

        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: err.error?.message || 'Une erreur est survenue.',
          confirmButtonColor: '#F96A63'
        });
      }

    });

  }
}