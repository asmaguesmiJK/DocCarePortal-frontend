import { Component, Input, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Rendezvous } from '../Entity/rendezvous.Entity';
import { StatutRendezVous } from '../Entity/statusrendezvous.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-prise-rendez-vous',
  templateUrl: './prise-rendez-vous.component.html',
  styleUrls: ['./prise-rendez-vous.component.css']
})
export class PriseRendezVousComponent implements OnInit {

  @Input() medecinId?: number;
  medecin: any = {};
  patientId!: number;

  today: string = new Date().toISOString().split('T')[0];
  date: string = this.formatDateForInput(new Date());
  minDate: string = this.formatDateForInput(new Date());
  creneaux: any[] = [];
  loading = false;
  errorMsg = '';
  successMsg = '';
  creneauSelectionne: any = null;

  constructor(
    private crud: CrudService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const patientData = this.crud.userDetailsPatient();
    if (!patientData) {
      this.errorMsg = 'Veuillez vous connecter (patient non authentifié).';
      return;
    }

    if (typeof patientData === 'object' && patientData.id) {
      this.patientId = patientData.id;
    } else if (typeof patientData === 'number') {
      this.patientId = patientData;
    } else {
      this.errorMsg = 'Format de token patient invalide.';
      return;
    }

    this.route.queryParams.subscribe(params => {
      const mid = Number(params['medecinId']) || Number(this.route.snapshot.params['medecinId']);
      if (mid) this.medecinId = mid;

      if (!this.medecinId) {
        this.errorMsg = 'Aucun médecin sélectionné.';
        return;
      }

      this.crud.getMedecinById(this.medecinId).subscribe({
        next: (res) => this.medecin = res,
        error: (err) => console.error('Erreur chargement médecin', err)
      });

      this.chargerCreneaux();

      setTimeout(() => {
        if (this.creneaux.length === 0) {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          this.date = this.formatDateForInput(tomorrow);
          this.chargerCreneaux();
        }
      }, 1000);
    });
  }

  formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  chargerCreneaux(): void {
    if (!this.medecinId) return;

    this.loading = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.crud.getCreneauxDisponibles(this.medecinId, this.date).subscribe({
      next: (data: any[]) => {
        this.creneaux = data || [];
        this.loading = false;

        if (this.creneaux.length === 0) {
          this.errorMsg = `Aucun créneau disponible pour le ${this.formatDateForDisplay(this.date)}.`;
        }
      },
      error: (err) => {
        console.error('Erreur lors du chargement des créneaux:', err);
        this.errorMsg = 'Erreur lors du chargement des créneaux.';
        this.loading = false;
      }
    });
  }

  // ── Statut affiché sur le badge ──────────────────────────────────────────
  getStatutText(creneau: any): string {
    if (this.estReserveParMoi(creneau)) {
      return 'Réservé par vous';
    } else if (this.estReserveParAutre(creneau)) {
      // ✅ On n'affiche plus le nom du patient — juste "Non disponible"
      return 'Non disponible';
    } else if (creneau.statutRendezVous === StatutRendezVous.CONFIRME) {
      return 'Confirmé';
    } else if (this.estDisponible(creneau)) {
      return 'Disponible';
    } else {
      return 'Non disponible';
    }
  }

  formatDateForDisplay(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  onDateChange(): void {
    this.creneauSelectionne = null;
    this.chargerCreneaux();
  }

  annulerReservation(creneau: any): void {
    if (!creneau.id) {
      this.errorMsg = 'Impossible d\'annuler ce rendez-vous.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    this.crud.annulerRendezVous(creneau.id).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = 'Réservation annulée avec succès.';
        this.chargerCreneaux();
      },
      error: (err) => {
        console.error('Erreur lors de l\'annulation:', err);
        this.loading = false;
        this.errorMsg = 'Erreur lors de l\'annulation.';
        this.chargerCreneaux();
      }
    });
  }

  estReserveParMoi(creneau: any): boolean {
    return creneau.reserve
      && creneau.patientId === this.patientId
      && creneau.statutRendezVous !== 'ANN';
  }

  estReserveParAutre(creneau: any): boolean {
    // ✅ On vérifie juste que c'est réservé par quelqu'un d'autre — sans utiliser le nom
    return creneau.reserve
      && creneau.patientId !== this.patientId
      && creneau.patientId !== undefined
      && creneau.statutRendezVous !== 'ANN';
  }

  estDisponible(creneau: any): boolean {
    if (creneau.reserve && creneau.statutRendezVous === 'ANN') {
      return true;
    }
    return !creneau.reserve && creneau.statutRendezVous !== 'BLOQUER';
  }

  onReserverClick(creneau: any): void {
    if (creneau.reserve || creneau.statutRendezVous === StatutRendezVous.BLOQUER) return;
    this.prendreRendezvous(creneau);
  }

  prendreRendezvous(creneau: any): void {
    if (!this.medecinId || !this.patientId) {
      this.errorMsg = 'Informations manquantes pour la réservation.';
      return;
    }

    if (!this.estDisponible(creneau)) {
      this.errorMsg = 'Ce créneau n\'est plus disponible.';
      return;
    }

    const payload: Rendezvous = {
      medecinId: this.medecinId,
      patientId: this.patientId,
      dateHeure: creneau.dateHeure
    };

    this.loading = true;
    this.errorMsg = '';

    this.crud.creerRendezVous(payload).subscribe({
      next: () => {
        this.loading = false;
        this.successMsg = 'Rendez-vous réservé avec succès !';
        this.chargerCreneaux();
      },
      error: (err) => {
        console.error('Erreur lors de la création du rendez-vous:', err);
        this.loading = false;

        if (err.status === 409) {
          // ✅ Message clair quand deux patients prennent le même créneau en même temps
          const backendMsg = err.error?.message;
          this.errorMsg = backendMsg
            ?? 'Ce créneau vient d\'être pris par un autre patient. Veuillez choisir un autre créneau.';
        } else {
          this.errorMsg = 'Échec de la réservation. Veuillez réessayer.';
        }

        this.creneauSelectionne = null;   // désélectionne le créneau bloqué
        this.chargerCreneaux();           // rafraîchit pour montrer le créneau comme pris
      }
    });
  }

  joinCall(lienVisio: string): void {
    if (!lienVisio) {
      alert("Le lien vidéo n'est pas encore disponible.");
      return;
    }
    window.open(lienVisio, '_blank');
  }

  estMomentAppel(dateHeure: string): boolean {
    const maintenant = new Date();
    const rdvDate = new Date(dateHeure);
    const diffMinutes = (rdvDate.getTime() - maintenant.getTime()) / 60000;
    return diffMinutes >= -15 && diffMinutes <= 15;
  }
}