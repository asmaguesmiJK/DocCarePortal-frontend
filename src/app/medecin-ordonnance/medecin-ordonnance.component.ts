import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Ordonnance } from '../Entity/ordonnance';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-medecin-ordonnance',
  templateUrl: './medecin-ordonnance.component.html',
  styleUrls: ['./medecin-ordonnance.component.css']
})
export class MedecinOrdonnanceComponent {
ordonnances: Ordonnance[] = [];
  message = '';
  selectedOrdonnance: Ordonnance | null = null;
  pharmacies: any[] = [];

  constructor(private service: CrudService, private router: Router) {}

  ngOnInit(): void {
    this.loadOrdonnances();

  }

  // Charger les ordonnances d’un médecin connecté
  loadOrdonnances(): void {
    const user = this.service.userDetailsMedecin();
    console.log('Médecin connecté:', user); 
    if (user?.id) {
      this.service.getOrdonnancesByMedecin(user.id).subscribe({
        next: (data) => {
  console.log('Ordonnances reçues:', data);
  this.ordonnances = data;
}
      });
    }
  }

  

  // Sélectionner une ordonnance pour l’envoyer à une pharmacie
  sendToPharmacy(ordonnance: Ordonnance): void {
    this.selectedOrdonnance = ordonnance;
  }

  // Confirmer l’envoi à une pharmacie
  confirmSendToPharmacy(pharmacieId: number): void {
    if (!this.selectedOrdonnance) return;

    this.service.envoyerOrdonnanceAPharmacie(
      this.selectedOrdonnance.id,
      pharmacieId,
      this.selectedOrdonnance.patient.id
    ).subscribe({
      next: () => {
        this.message = 'Ordonnance envoyée à la pharmacie';
        this.selectedOrdonnance = null;
        this.loadOrdonnances();
      },
      error: () => this.message = 'Erreur lors de l\'envoi'
    });
  }

  // Télécharger l’ordonnance en PDF
  downloadPDF(ordonnance: Ordonnance): void {
    this.service.generateOrdonnancePDF(ordonnance);
  }

  // Créer une nouvelle ordonnance
  createNewOrdonnance(): void {
    this.router.navigate(['/ajouter-ordonnance-medecin']);
  }
}
