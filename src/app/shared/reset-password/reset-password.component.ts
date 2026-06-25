import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { CrudService } from '../../serviece/crud.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})

export class ResetPasswordComponent implements OnInit {


  form!: FormGroup;


  token: string = '';

  role: string = 'patient';


  color: string = '#1A2159';

  loginRoute: string = '/login-patient';



  loading: boolean = false;


  showMdp: boolean = false;

  showConfirm: boolean = false;



  force: number = 0;



  constructor(

    private fb: FormBuilder,

    private route: ActivatedRoute,

    private router: Router,

    private service: CrudService

  ) {



    this.form = this.fb.group(

      {

        nouveauMdp: new FormControl('', [

          Validators.required,

          Validators.minLength(6),

          Validators.pattern('^[a-zA-Z0-9@#$%!]+$')

        ]),



        confirmerMdp: new FormControl('', [

          Validators.required

        ])

      },

      {

        validators: this.mdpIdentiques

      }

    );


  }





  ngOnInit(): void {


    this.token =
      this.route.snapshot.queryParamMap.get('token') || '';



    this.role =
      this.route.snapshot.queryParamMap.get('role') || 'patient';





    switch(this.role){


      case 'medecin':

        this.color = '#0d6efd';

        this.loginRoute = '/login-medecin';

        break;



      case 'pharmacie':

        this.color = '#198754';

        this.loginRoute = '/login-pharmacie';

        break;



      case 'laboratoire':

        this.color = '#6f42c1';

        this.loginRoute = '/login-laboratoire';

        break;



      default:

        this.color = '#1A2159';

        this.loginRoute = '/login-patient';


    }





    if(!this.token){


      Swal.fire({

        icon:'error',

        title:'Lien invalide',

        text:'Token manquant'

      });



      this.router.navigate([this.loginRoute]);

      return;

    }





    this.form.get('nouveauMdp')
    ?.valueChanges
    .subscribe(value => {


      this.force = this.calculerForce(value);


    });



  }







  mdpIdentiques(
    group: AbstractControl
  ): ValidationErrors | null {



    const mdp =
      group.get('nouveauMdp')?.value;



    const confirm =
      group.get('confirmerMdp')?.value;




    return mdp === confirm

      ? null

      : { nonIdentiques:true };


  }








  calculerForce(mdp:string):number {


    if(!mdp)

      return 0;



    let score = 0;



    if(mdp.length >= 6)

      score += 20;



    if(mdp.length >= 10)

      score += 20;



    if(/[A-Z]/.test(mdp))

      score += 20;



    if(/[0-9]/.test(mdp))

      score += 20;



    if(/[@#$%!]/.test(mdp))

      score += 20;



    return score;


  }








  get forceLabel():string {


    if(this.force <= 20)

      return 'Très faible';


    if(this.force <= 40)

      return 'Faible';


    if(this.force <= 60)

      return 'Moyen';


    if(this.force <= 80)

      return 'Fort';



    return 'Très fort';


  }








  get forceColor():string {


    if(this.force <= 20)

      return '#e74c3c';


    if(this.force <= 40)

      return '#e67e22';


    if(this.force <= 60)

      return '#f1c40f';


    if(this.force <= 80)

      return '#2ecc71';



    return '#27ae60';


  }







  get nouveauMdp(){

    return this.form.get('nouveauMdp');

  }



  get confirmerMdp(){

    return this.form.get('confirmerMdp');

  }









  submit(){


    if(this.form.invalid)

      return;



    this.loading = true;




    this.service.resetPassword(

      this.token,

      this.form.value.nouveauMdp


    )

    .subscribe({




      next:()=>{


        this.loading = false;




        Swal.fire({

          icon:'success',

          title:'Mot de passe mis à jour !',

          text:'Vous pouvez maintenant vous connecter.',

          confirmButtonColor:this.color


        })

        .then(()=>{


          this.router.navigate([this.loginRoute]);


        });



      },





      error:(err)=>{


        this.loading=false;



        Swal.fire({

          icon:'error',

          title:'Erreur',

          text:
          err.error?.message ||
          'Lien invalide ou expiré.',


          confirmButtonColor:'#F96A63'


        });


      }



    });



  }



}