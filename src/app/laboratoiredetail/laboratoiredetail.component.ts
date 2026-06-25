import { Component } from '@angular/core';
import { Laboratoire } from '../Entity/laboratoire.Entity';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-laboratoiredetail',
  templateUrl: './laboratoiredetail.component.html',
  styleUrls: ['./laboratoiredetail.component.css']
})
export class LaboratoiredetailComponent {
 patientConnecte : any;
  qrDATA: string = '';
  Laboratoire: Laboratoire | null = null;
  loading: boolean = true;
  error: boolean = false;
   imageIndex: number = 1; 
  private routeSub!: Subscription;

  constructor(
    private route: ActivatedRoute,
    private service: CrudService,
    private router: Router
  ) {}
  getImageIndex(): number {
 
  return (this.Laboratoire.id % 8) + 1;
}

  ngOnInit(): void {
    const user = this.service.userDetailsPatient();
    if (user){
      this.patientConnecte = user;
    }
   
    this.routeSub = this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      const id = idParam ? Number(idParam) : NaN;

      
      if (isNaN(id) || id <= 0) {
        this.error = true;
        this.loading = false;
        return;
      }

      this.loadLaboratoire(id);
    });
    
  }

  private loadLaboratoire(id: number): void {
    this.loading = true;
    this.error = false;

    this.service.findLaboratoireById(id).subscribe({
      next: (data) => {
        if (!data) {
          this.error = true;
          this.loading = false;
          return;
        }

        this.Laboratoire = data;
        this.qrDATA = `Nom: ${data.nom}
adresse: ${data.adresse}
telephone: ${data.telephone}
email: ${data.email}`;

  
 

        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du médecin', err);
        this.error = true;
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }
   showAuthError = false;

allerloginpatient(): void {
  const patient = this.service.userDetailsPatient();

  if (!patient) {
    this.showAuthError = true;

    // Cache le message après 3 secondes
    setTimeout(() => this.showAuthError = false, 3000);
    return;
  }

  this.showAuthError = false;
  // votre logique existante ici
  this.router.navigate(['/prise-rendezvous']);
}

}



 