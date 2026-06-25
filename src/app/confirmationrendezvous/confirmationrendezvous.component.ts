import { Component, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CreneauDTO } from '../Entity/CreneauDTO.Entity';
import { StatutRendezVous } from '../Entity/statusrendezvous.Entity';
import { CrudService } from '../serviece/crud.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-confirmationrendezvous',
  templateUrl: './confirmationrendezvous.component.html',
  styleUrls: ['./confirmationrendezvous.component.css']
})
export class ConfirmationrendezvousComponent {

  medecinId!: number;
  creneaux: CreneauDTO[] = [];
  minDate: string = this.formatDateForInput(new Date());
  StatutRendezVous = StatutRendezVous;
  errorMsg = '';
  successMsg = '';
  dateFiltre: string = new Date().toISOString().split('T')[0];
  journeeBloquee: boolean = false;

  constructor(
    private crud: CrudService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    const medecinData = this.crud.userDetailsMedecin();
    if (!medecinData) {
      this.errorMsg = 'Veuillez vous connecter en tant que médecin.';
      return;
    }
    this.medecinId = typeof medecinData === 'object' ? medecinData.id : medecinData;
    this.chargerCreneaux();
  }
  

  formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  updateJourneeBloquee(): void {
    this.journeeBloquee = this.creneaux.length > 0 &&
      this.creneaux.every(c => c.statutRendezVous === StatutRendezVous.BLOQUER);
  }

 chargerCreneaux(): void {
  if (!this.medecinId || !this.dateFiltre) return;

  this.crud.getTousCreneaux(this.medecinId, this.dateFiltre).subscribe({
    next: (data: any[]) => {
      this.creneaux = data.map(c => {

        let statut: StatutRendezVous;
        switch ((c.statutRendezVous || '').toUpperCase().trim()) {
          case 'BLOQUER':
          case 'BLO':   statut = StatutRendezVous.BLOQUER;  break;
          case 'RESERVE':
          case 'RES':   statut = StatutRendezVous.RESERVE;  break;
          case 'CONFIRME':
          case 'CON':   statut = StatutRendezVous.CONFIRME; break;
          case 'ANNULE':
          case 'ANN':   statut = StatutRendezVous.LIBRE;    break;
          default:      statut = StatutRendezVous.LIBRE;
        }

        return new CreneauDTO(
          c.id ?? 0,
          c.dateHeure ?? '',
          c.reserve ?? false,
          statut,
          c.patientId ?? null,
          c.nomPatient ?? 'Non attribué',
          c.prenomPatient ?? '',
          c.paye ?? false  // ✅ PASS paye ici
        );
      });

      this.journeeBloquee = this.creneaux.every(
        c => c.statutRendezVous === StatutRendezVous.BLOQUER
      );
      this.creneaux = [...this.creneaux];
      this.cdr.detectChanges();
      this.errorMsg = '';
      this.successMsg = '';
    },
    error: (err) => {
      console.error('Erreur:', err);
      this.errorMsg = 'Impossible de charger les créneaux';
    }
  });
}

isPaye(creneau: CreneauDTO): boolean {
  return creneau.paye === true;
}

  onDateChange(event: any): void {
    this.dateFiltre = event.target.value;
    this.chargerCreneaux();
  }

  bloquer(creneau: CreneauDTO): void {
    this.crud.bloquerCreneauParDate(this.medecinId, creneau.dateHeure).subscribe({
      next: () => this.chargerCreneaux(),
      error: err => console.error('Erreur backend:', err)
    });
  }

  debloquer(creneau: CreneauDTO): void {
    const request = { dateHeure: creneau.dateHeure };
    this.crud.debloquerCreneau(this.medecinId, request).subscribe({
      next: () => {
        creneau.statutRendezVous = StatutRendezVous.LIBRE;
        this.updateJourneeBloquee();
        this.creneaux = [...this.creneaux];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erreur : ', err)
    });
  }

  toggleCreneau(medecinId: number, dateHeure: string): void {
    this.crud.toggleCreneau(medecinId, dateHeure).subscribe({
      next: () => this.chargerCreneaux(),
      error: () => this.errorMsg = 'Impossible de modifier le créneau.'
    });
  }

  bloquerJournee(): void {
    if (!this.medecinId || !this.dateFiltre) return;
    this.crud.bloquerJournee(this.medecinId, this.dateFiltre).subscribe({
      next: () => {
        this.successMsg = 'La journée a été bloquée avec succès.';
        this.errorMsg = '';
        this.journeeBloquee = true;
        this.chargerCreneaux();
      },
      error: (err) => {
        if (err.status === 409) this.errorMsg = 'Cette journée est déjà bloquée !';
        else this.errorMsg = 'Impossible de bloquer la journée : ' + (err.error?.message || 'erreur inconnue');
      }
    });
  }

  debloquerJournee(): void {
    if (!this.medecinId || !this.dateFiltre) return;
    this.successMsg = '';
    this.errorMsg = '';
    this.crud.debloquerJournee(this.medecinId, this.dateFiltre).subscribe({
      next: () => {
        this.successMsg = 'Journée débloquée avec succès';
        this.journeeBloquee = false;
        this.chargerCreneaux();
      },
      error: (err) => {
        console.error('Erreur lors du déblocage de la journée', err);
        this.errorMsg = 'Erreur lors du déblocage de la journée';
      }
    });
  }

  toggleJournee(): void {
    if (this.journeeBloquee) this.debloquerJournee();
    else this.bloquerJournee();
  }

  confirmer(creneau: CreneauDTO): void {
    this.crud.confirmerRendezVous(creneau.id).subscribe({
      next: (res: any) => {
        creneau.statutRendezVous = StatutRendezVous.CONFIRME;
        this.successMsg = res.message;
        this.creneaux = [...this.creneaux];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur confirmation:', err);
        this.errorMsg = 'Impossible de confirmer le rendez-vous.';
      }
    });
  }
 isConsultationDisponible(creneau: CreneauDTO): boolean {
  const now = new Date();
  const rdvDate = new Date(creneau.dateHeure);
  return now >= rdvDate;
}

ouvrirConsultation(creneau: CreneauDTO): void {
  const now = new Date();
  const rdvDate = new Date(creneau.dateHeure);

  if (now < rdvDate) {
    const heureRdv = rdvDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    Swal.fire({
      icon: 'info',
      title: 'Consultation non disponible',
      text: `Le bouton sera activé à ${heureRdv}, l'heure de votre consultation.`,
      confirmButtonColor: '#4a5adb',
      confirmButtonText: 'Compris'
    });
    return;
  }

  this.router.navigate(['/chat-video']);
} 

  // ✅ CORRECTION PRINCIPALE — utilise le paramètre, pas une valeur fixe
 
}