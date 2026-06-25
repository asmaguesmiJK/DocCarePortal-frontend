import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CrudService } from '../serviece/crud.service';
import { Medecin } from '../Entity/medecin.Entity';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  isChatVisible = false;
listeMedecin: any[] = [];
 loading: boolean = true;
  error: boolean = false;
  medecin: Medecin | null = null;
   imageIndex: number = 1; // 🟢 رقم الصورة
  private routeSub!: Subscription;
toggleChat() {
  this.isChatVisible = !this.isChatVisible;
}
IsPatientIn:boolean;
constructor(private service:CrudService,private router:Router) { }

  ngOnInit(): void {

  this.IsPatientIn = this.service.isPatientIn();

  this.service.getMedecins().subscribe((data: any) => {
    this.listeMedecin = data;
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
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du médecin', err);
        this.error = true;
        this.loading = false;
      }
    });
  }


  logout(){
    console.log("logout");
    localStorage.clear()
    this.router.navigate(['/']).then(() => {
      window.location.reload()
    })
    
  }
  
}
