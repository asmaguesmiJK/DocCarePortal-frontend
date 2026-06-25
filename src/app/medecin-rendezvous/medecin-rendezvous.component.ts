import { Component } from '@angular/core';
import { Rendezvous } from '../Entity/rendezvous.Entity';
import { CrudService } from '../serviece/crud.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-medecin-rendezvous',
  templateUrl: './medecin-rendezvous.component.html',
  styleUrls: ['./medecin-rendezvous.component.css']
})
export class MedecinRendezvousComponent {
medecinId!: number;
  date: string = new Date().toISOString().split('T')[0];
  rendezvousList: Rendezvous[] = [];
 filteredRendezvous: Rendezvous[] = [];
 selectedDate: string = ''; // date au format yyyy-MM-dd
filteredRendezvousList: any[] = [];
  
  constructor(
    private crudService: CrudService,
    private router: Router
  ) {}

ngOnInit(): void {
    const user = this.crudService.userDetailsMedecin();
      this.filteredRendezvousList = this.rendezvousList;

    if (!user || !user.id) {
      console.warn("Médecin non authentifié !");
      return;
    }

    this.medecinId = user.id; // ✅ On stocke l'id du médecin
    this.chargerRendezvous(); // ✅ On charge tous les rendez-vous
  }

 chargerRendezvous(): void {
  this.crudService.getTousRendezVousParMedecin(this.medecinId).subscribe({
    next: (data) => {
      this.rendezvousList = data;
      this.filteredRendezvousList = data; // ← AJOUTER cette ligne
    },
    error: (err) => console.error('Erreur chargement RDV:', err)
  });
}

filterRendezVousByDate() {
  this.filteredRendezvousList = this.rendezvousList.filter(rdv => {
    if (!this.selectedDate) return true;
    const rdvDate = new Date(rdv.dateHeure).toISOString().split('T')[0];
    // selectedDate est au format 'yyyy-MM-dd' depuis l'input type="date"
    return rdvDate === this.selectedDate;
  });
}
  // Bloquer tous les créneaux de la journée
bloquerJournee(): void {
  const date = this.date; // la date sélectionnée
  this.crudService.bloquerJournee(this.medecinId, date)
    .subscribe({
      next: () => {
        console.log('Journée bloquée avec succès');
        this.chargerRendezvous(); // recharge les créneaux
      },
      error: (err) => console.error('Erreur blocage journée:', err)
    });
}

  // Bloquer un créneau libre
  bloquer(rdvId: number): void {
    this.crudService.annulerRendezVous(rdvId) // utilise annuler pour bloquer
      .subscribe({
        next: () => this.chargerRendezvous(),
        error: (err) => console.error('Erreur blocage:', err)
      });
  }

  // Annuler un rendez-vous réservé
  annuler(rdvId: number): void {
    this.crudService.annulerRendezVous(rdvId)
      .subscribe({
        next: () => this.chargerRendezvous(),
        error: (err) => console.error('Erreur annulation:', err)
      });
  }

  // Méthode pour obtenir le libellé du statut
 getStatutLabel(statut: string): string {
  const statuts: { [key: string]: string } = {
    'LIB':       'Libre',
    'LIBRE':     'Libre',
    'RES':       'Réservé',
    'RESERVE':   'Réservé',
    'CON':       'Confirmé',
    'CONFIRME':  'Confirmé',
    'ANN':       'Annulé',
    'ANNULE':    'Annulé',
    'BLO':       'Bloqué',
    'BLOQUER':   'Bloqué',
    'DISPONIBLE':'Disponible',
    'EN_ATTENTE':'En attente'
  };
  return statuts[statut] || statut;
}

  // Méthode pour compter les rendez-vous par statut
  getRendezVousCount(statut: string): number {
  return this.rendezvousList.filter(rdv => {
    const s = rdv.statutRendezVous || '';
    // Gérer les deux formats : court (RES) et long (RESERVE)
    if (statut === 'CONFIRME')   return s === 'CON'  || s === 'CONFIRME';
    if (statut === 'EN_ATTENTE') return s === 'RES'  || s === 'RESERVE' || s === 'EN_ATTENTE';
    if (statut === 'ANNULE')     return s === 'ANN'  || s === 'ANNULE';
    if (statut === 'BLOQUE')     return s === 'BLO'  || s === 'BLOQUER' || s === 'BLOQUE';
    if (statut === 'DISPONIBLE') return s === 'LIB'  || s === 'LIBRE'   || s === 'DISPONIBLE';
    return s === statut;
  }).length;
}
/*debloquer(rdvId: number): void {
  this.crudService.debloquerCreneau(rdvId)
    .subscribe({
      next: () => {
        console.log('Créneau débloqué avec succès');
        this.chargerRendezvous();
      },
      error: (err) => console.error('Erreur déblocage:', err)
    });
}*/


// Débloquer une journée entière
debloquerJournee(): void {
  this.crudService.debloquerJournee(this.medecinId, this.date)
    .subscribe({
      next: () => this.chargerRendezvous(),
      error: (err) => console.error('Erreur déblocage journée:', err)
    });
}

// Vérifie si tous les créneaux sont bloqués
isJourneeBloquee(): boolean {
  return this.rendezvousList.length > 0 && this.rendezvousList.every(rdv => rdv.statutRendezVous === 'BLOQUE');
}

// Action dynamique
toggleJournee(): void {
  if (this.isJourneeBloquee()) {
    this.debloquerJournee();
  } else {
    this.bloquerJournee();
  }
}




rejoindreConsultation(lienVisio: string) {
  if (lienVisio) {
    window.open(lienVisio, '_blank'); // ouvre le lien Jitsi/Apple vidéo dans un nouvel onglet
  }
}
 ouvrirChatRdv(rdv: any) {
    const medecin = this.crudService.userDetailsMedecin();
    const medecinId = medecin?.id;
    const patientId = rdv?.patient?.id;

    if (!medecinId || !patientId) {
      alert('Médecin ou patient introuvable');
      return;
    }

    this.crudService.getConsultationsByPatientAndMedecin(patientId, medecinId)
      .subscribe({
        next: (consultations: any[]) => {
          if (consultations && consultations.length > 0) {
            const consultation = consultations[0];
            this.router.navigate(['/consultation/messages', consultation.id]);
          } else {
            this.crudService
              .ajouterConsultation(
                patientId,
                medecinId,
                'Consultation depuis rendez-vous'
              )
              .subscribe({
                next: (consultation: any) => {
                  this.router.navigate(['/consultation/messages', consultation.id]);
                },
                error: (err) => {
                  console.error(err);
                  alert('Impossible de créer la consultation');
                }
              });
          }
        },
        error: (err) => {
          console.error(err);
          alert('Erreur lors de la recherche de consultation');
        }
      });
  }
}
