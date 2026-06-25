import { Component } from '@angular/core';
import { Ordonnance } from '../Entity/ordonnance';
import { Pharmacie } from '../Entity/Phrmacie.Entity';
import { CrudService } from '../serviece/crud.service';
import { HeaderComponent } from '../header/header.component';
import { LivraisonPharmacie } from '../Entity/LivraisonPharmacie.Entity';
import { Livreur } from '../Entity/Livreur.Entity';
@Component({
  selector: 'app-espacepharmacie',
  templateUrl: './espacepharmacie.component.html',
  styleUrls: ['./espacepharmacie.component.css'],
   
  
})
export class EspacepharmacieComponent {
listpharmacier : Pharmacie[]= [];
 ordonnances: Ordonnance[] = [];
  filteredOrdonnances: Ordonnance[] = []; // utiliser Ordonnance avec statutFront
  selectedOrdonnance: Ordonnance | null = null;
  message: string = '';
  loading: boolean = false;
  pharmacieId: number | null = null;
  showModal: boolean = false;
  filterStatus: 'all' | 'completed' | 'pending' = 'all';
 

  traitementUpdate: string = '';
  statut: string = '';
  livraisonsPharmacie: LivraisonPharmacie[] = [];
  livreurs: Livreur[] = [];
  devisEnAttente: any[] = [];
  constructor(private crudService: CrudService) {}

 ngOnInit(): void {

  this.getPharmacieId();

  if (this.pharmacieId) {

    this.loadOrdonnances();

    this.chargerLivreurs();

    this.chargerLivraisonsPharmacie();

  } else {

    console.error("Pharmacie ID introuvable");

  }
  this.chargerDevis();
}
chargerDevis(): void {
  const pharmacie = this.crudService.userDetailsPharmacie();
  if (!pharmacie?.id) return;

  this.crudService.getDevisPourPharmacie(pharmacie.id).subscribe({
    next: (devis) => {
      // Initialiser les champs temporaires du formulaire
      this.devisEnAttente = devis.map((d: any) => ({
        ...d,
        _prixTotal: null,
        _delaiJours: null,
        _disponible: true,
        _remarque: ''
      }));
    },
    error: (err) => console.error(err)
  });
}soumettreDevisPharmacie(devis: any): void {
  const pharmacie = this.crudService.userDetailsPharmacie();

  this.crudService.soumettreDevisPharmacie(
    devis.ordonnance.id,
    pharmacie.id,
    {
      prixTotal:  devis._prixTotal,
      delaiJours: devis._delaiJours,
      disponible: devis._disponible,
      remarque:   devis._remarque
    }
  ).subscribe({
    next: (result) => {
      // Mettre à jour localement sans rechargement
      devis.prixTotal  = result.prixTotal;
      devis.delaiJours = result.delaiJours;
      devis.disponible = result.disponible;
      devis.remarque   = result.remarque;
      alert('Réponse envoyée au patient avec succès !');
    },
    error: (err) => console.error(err)
  });
}
chargerLivraisonsPharmacie(): void {
  if (!this.pharmacieId) {
    console.error('ID pharmacie non disponible');
    return;
  }

  this.crudService.getLivraisonsByPharmacie(this.pharmacieId).subscribe({
  next: (data) => {

  console.log("Livraisons Pharmacie:", data);

  this.livraisonsPharmacie = data || [];

},
    error: (err) => {
      console.error('Erreur chargement livraisons pharmacie:', err);
    }
  });
}

chargerLivreurs(): void {

  this.crudService.getLivreurs().subscribe({

    next: (data) => {

      console.log("Livreurs:", data);

      this.livreurs = data || [];

    },

    error: (err) => {

      console.error('Erreur chargement livreurs:', err);

    }

  });

}

assignerLivreur(livraison: LivraisonPharmacie, livreurId: any): void {

  if (!livraison.id || !livreurId) {

    alert('Veuillez choisir un livreur');

    return;

  }

  const idLivreur = Number(livreurId);

  this.crudService.assignerLivreur(livraison.id, idLivreur).subscribe({

    next: (updatedLivraison) => {

      livraison.livreur = updatedLivraison.livreur;

      livraison.statut = updatedLivraison.statut;

      alert('Livreur assigné avec succès');

    },

    error: (err) => {

      console.error('Erreur assignation livreur:', err);

      alert('Erreur lors de l’assignation du livreur');

    }

  });

}

  getPharmacieId(): void {
  const pharmacieDetails = this.crudService.userDetailsPharmacie();
  if (pharmacieDetails?.id) {
    this.pharmacieId = pharmacieDetails.id;
  } else {
    this.message = 'Erreur: ID pharmacie introuvable. Veuillez vous reconnecter.';
    console.error('Token pharmacie manquant ou invalide');
  }
}
loadOrdonnances(): void {
  if (!this.pharmacieId) return;
  this.loading = true;
  this.crudService.getOrdonnancesByPharmacie(this.pharmacieId).subscribe({
    next: (data: Ordonnance[]) => {
      this.ordonnances = data;
      console.log('Statuts bruts:', data.map(o => o.statu)); // ← AJOUTE ÇA
      this.applyFilter();
      this.loading = false;
    },
      error: (err) => {
        console.error('Erreur lors du chargement des ordonnances:', err);
        this.message = 'Erreur lors du chargement des ordonnances';
        this.loading = false;
      }
    });
  }

 applyFilter(): void {
  switch (this.filterStatus) {
    case 'completed':
      this.filteredOrdonnances = this.ordonnances.filter(o => o.statu === 'terminée');
      break;
    case 'pending':
      this.filteredOrdonnances = this.ordonnances.filter(o => o.statu === 'ENVOYEE');
      break;
    default:
      this.filteredOrdonnances = [...this.ordonnances];
  }
}

  changeFilter(status: 'all' | 'completed' | 'pending'): void {
    this.filterStatus = status;
    this.applyFilter();
  }

  getFilterText(): string {
    switch (this.filterStatus) {
      case 'completed': return 'Terminées';
      case 'pending': return 'En cours';
      default: return 'Toutes';
    }
  }

  selectOrdonnance(ordonnance: Ordonnance): void {
    this.selectedOrdonnance = ordonnance;
    this.showModal = true;
  }

  cancelEdit(): void {
    this.selectedOrdonnance = null;
    this.showModal = false;
    this.message = '';
  }

getStatusBadge(o: Ordonnance): string {
  return o.statu === 'terminée' ? 'badge-success' : 'badge-warning';
}

 getStatusText(o: Ordonnance): string {
  if (o.statu === 'terminée') return 'Terminée';
  if (o.statu === 'ENVOYEE') return 'Envoyée';
  return o.statu || '';
}

  generatePDF(ordonnance: Ordonnance): void {
    this.crudService.generateOrdonnancePDF(ordonnance);
  }

 getCompletedOrdonnances(): number {
  return this.ordonnances.filter(o => o.statu === 'terminée').length;
}

getPendingOrdonnances(): number {
  return this.ordonnances.filter(o => o.statu === 'ENVOYEE').length;
}


   // Ouvrir le modal de modification
 openModal(ord: Ordonnance): void {
  this.selectedOrdonnance = { ...ord }; // cloner pour ne pas modifier directement
 
  this.statut = ord.status || 'en cours';
  this.showModal = true;
}

  // Fermer le modal
  closeModal(): void {
    this.showModal = false;
  }

  // Envoi modification
/*updateOrdonnance(): void {
  if (!this.selectedOrdonnance) return;

  // On met à jour le statut dans l'objet sélectionné avant l'appel
  this.selectedOrdonnance.statut = this.statut;

  this.crudService.mettreAJourTraitementPharmacie(
    this.selectedOrdonnance.id,
    this.pharmacieId!,
    this.selectedOrdonnance.patient.id,
    this.traitementUpdate,
    this.selectedOrdonnance.statut // <-- maintenant c'est le statut du select
  ).subscribe({
    next: (updated) => {
      alert("Ordonnance mise à jour !");
      // Mettre à jour le tableau localement
      const index = this.ordonnances.findIndex(o => o.id === this.selectedOrdonnance!.id);
      if (index !== -1) {
        this.ordonnances[index] = { ...this.selectedOrdonnance! };
      }
      this.showModal = false;
      this.applyFilter(); // Rafraîchir la liste filtrée
    },
    error: () => alert("Erreur lors de la mise à jour")
  });
}*/

updateOrdonnance(): void {
  if (!this.selectedOrdonnance) return;

  const nouveauStatut = this.statut;

  // On appelle la même méthode mais on ignore les autres champs
  this.crudService.mettreAJourTraitementPharmacie(
    this.selectedOrdonnance.id!,      // id ordonnance
    this.pharmacieId!,                // id pharmacie
    this.selectedOrdonnance.patient!.id, // id patient
    '',                               // traitement inexistant, on met vide
    nouveauStatut                     // nouveau statut
  ).subscribe({
    next: (updated) => {
      alert("Statut mis à jour !");

      // Mettre à jour uniquement le statut localement
      this.selectedOrdonnance!.status = nouveauStatut;

      const index = this.ordonnances.findIndex(o => o.id === this.selectedOrdonnance!.id);
      if (index !== -1) {
        this.ordonnances[index].status = nouveauStatut;
      }

      this.showModal = false;
      this.applyFilter(); // rafraîchir la liste filtrée
    },
    error: () => alert("Erreur lors de la mise à jour")
  });
}
terminerLivraison(livraison: LivraisonPharmacie): void {
  if (!livraison.id) return;

  if (!confirm('Confirmer la livraison terminée pour ce patient ?')) return;

  this.crudService.terminerLivraison(livraison.id).subscribe({
    next: (updated) => {
      livraison.statut = updated.statut;
      alert('Livraison marquée comme terminée !');
    },
    error: (err) => {
      console.error('Erreur:', err);
      alert('Erreur lors de la mise à jour');
    }
  });
}
}
