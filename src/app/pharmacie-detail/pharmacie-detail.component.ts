import { Component } from '@angular/core';
import { Pharmacie } from '../Entity/Phrmacie.Entity';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-pharmacie-detail',
  templateUrl: './pharmacie-detail.component.html',
  styleUrls: ['./pharmacie-detail.component.css']
})
export class PharmacieDetailComponent {
patientConnecte : any;
  qrDATA: string = '';
  Pharmacie: Pharmacie | null = null;
  loading: boolean = true;
  error: boolean = false;
   imageIndex: number = 1; // 🟢 رقم الصورة
  private routeSub!: Subscription;

  constructor(
    private route: ActivatedRoute,
    private service: CrudService,
    private router: Router
  ) {}
  getImageIndex(): number {
  // Uses the doctor's id (or any numeric field) to pick an image 1–8
  return (this.Pharmacie.id % 8) + 1;
}

  ngOnInit(): void {
    const user = this.service.userDetailsPatient();
    if (user){
      this.patientConnecte = user;
    }
    // الاشتراك في بارامتر الـ route
    this.routeSub = this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      const id = idParam ? Number(idParam) : NaN;

      // التحقق من الرقم
      if (isNaN(id) || id <= 0) {
        this.error = true;
        this.loading = false;
        return;
      }

      this.loadPharmacie(id);
    });
    
  }

  private loadPharmacie(id: number): void {
    this.loading = true;
    this.error = false;

    this.service.findPharmacieById(id).subscribe({
      next: (data) => {
        if (!data) {
          this.error = true;
          this.loading = false;
          return;
        }

        this.Pharmacie = data;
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

