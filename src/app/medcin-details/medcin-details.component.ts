import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Medecin } from '../Entity/medecin.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-medcin-details',
  templateUrl: './medcin-details.component.html',
  styleUrls: ['./medcin-details.component.css']
})
export class MedcinDetailsComponent implements OnInit, OnDestroy {
  patientConnecte : any;
  qrDATA: string = '';
  medecin: Medecin | null = null;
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
  return (this.medecin.id % 8) + 1;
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

      this.loadMedecin(id);
    });
    
  }

private loadMedecin(id: number): void {
    this.loading = true;
    this.error = false;

    this.service.findMedecinById(id).subscribe({
      next: (data) => {
        if (!data) {
          this.error = true;
          this.loading = false;
          return;
        }

        this.medecin = data;
        
        // ✅ CORRECTION : calculer imageIndex ici
        this.imageIndex = (data.id % 8) + 1;
        
        this.qrDATA = `Nom: ${data.nom}
Prénom: ${data.prenom}
Email: ${data.email}
Téléphone: ${data.telephone}
Spécialité: ${data.specialite}`;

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
  allerPriseRendezvous() {
    this.router.navigate(['/prise-rendez-vous'], {
    queryParams: {
        medecinId: this.medecin?.id,
        patientId: this.patientConnecte?.id
    }
}); 
  }
}