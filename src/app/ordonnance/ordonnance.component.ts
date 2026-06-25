import { Component, OnInit } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Ordonnance } from '../Entity/ordonnance';

@Component({
  selector: 'app-ordonnance',
  templateUrl: './ordonnance.component.html',
  styleUrls: ['./ordonnance.component.css']
})
export class OrdonnanceComponent implements OnInit {
medecinId!: number; 
  listeOrdonnance: Ordonnance[] = [];
  role!: string;

  constructor(
    private service: CrudService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.role = localStorage.getItem('role') || '';
     const medecinData = this.service.userDetailsMedecin();  // ✅ Ajouter
    if (medecinData) {
      this.medecinId = medecinData.id;
    }
    this.chargerOrdonnances();
  }

  chargerOrdonnances(): void {
    // ✅ Utiliser getOrdonnancesByMedecin au lieu de getOrdonnances
    const source$ = this.medecinId
      ? this.service.getOrdonnancesByMedecin(this.medecinId)
      : this.service.getOrdonnances(); // fallback admin uniquement

    source$.subscribe({
      next: (data: Ordonnance[]) => {
        this.listeOrdonnance = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement :', err);
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'Impossible de charger la liste des ordonnances' });
      }
    });
  }

DeleteOrdonnance(ord: Ordonnance): void {
  Swal.fire({
    title: 'Êtes-vous sûr ?',
    text: `Voulez-vous vraiment supprimer cette ordonnance ?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Oui, supprimer',
    cancelButtonText: 'Annuler'
  }).then((result) => {
    if (result.isConfirmed && ord.id) {
      this.service.onDeleteOrdonnance(ord.id).subscribe({
        next: () => {
          this.listeOrdonnance = this.listeOrdonnance.filter(
            e => e.id !== ord.id
          );
          Swal.fire({
            icon: 'success',
            title: 'Supprimé !',
            text: 'L\'ordonnance a été supprimée avec succès.',
            timer: 2000,
            showConfirmButton: false
          });
        },
        error: (err) => {
          console.error('Erreur suppression:', err);
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Une erreur est survenue lors de la suppression.'
          });
        }
      });
    }
  });
}

selectedOrdonnance: Ordonnance | null = null;

voirDetails(ord: Ordonnance): void {
  this.selectedOrdonnance = ord;
}

fermerModal(): void {
  this.selectedOrdonnance = null;
}

generateOrdonnancePDF(ord: Ordonnance): void {
  this.service.generateOrdonnancePDF(ord);
}
}