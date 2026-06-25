import { Component, OnInit } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { Analyse } from '../Entity/analyse.Entity';

@Component({
  selector: 'app-analyse',
  templateUrl: './analyse.component.html',
  styleUrls: ['./analyse.component.css']
})
export class AnalyseComponent implements OnInit {

  listeAnalyse: Analyse[] = [];
  role!: string;
    medecinId!: number;  // ✅ Ajouter

  constructor(
     public service: CrudService,
    private router: Router

  ) {}

  ngOnInit(): void {
    this.role = localStorage.getItem('role') || '';
    const medecinData = this.service.userDetailsMedecin();  // ✅ Ajouter
    if (medecinData) {
      this.medecinId = medecinData.id;
    }
    this.chargerAnalyses();
  }

   chargerAnalyses(): void {
    // ✅ Utiliser getAnalysesByMedecin au lieu de getAnalyses
    const source$ = this.medecinId
      ? this.service.getAnalysesByMedecin(this.medecinId)
      : this.service.getAnalyses(); // fallback admin uniquement

    source$.subscribe({
      next: (data: Analyse[]) => {
        this.listeAnalyse = data;
      },
      error: (err) => {
        console.error(err);
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'Impossible de charger les analyses' });
      }
    });
  }

  deleteAnalyse(a: Analyse): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Voulez-vous supprimer cette analyse ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed && a.id) {
        this.service.deleteAnalyse(a.id).subscribe({
          next: () => {
            this.listeAnalyse = this.listeAnalyse.filter(x => x.id !== a.id);

            Swal.fire({
              icon: 'success',
              title: 'Supprimé !',
              timer: 2000,
              showConfirmButton: false
            });
          },
          error: (err) => {
            console.error(err);
            Swal.fire({
              icon: 'error',
              title: 'Erreur suppression'
            });
          }
        });
      }
    });
  }
  selectedAnalyse: Analyse | null = null;

voirDetails(a: Analyse): void {
  this.selectedAnalyse = a;
}

fermerModal(): void {
  this.selectedAnalyse = null;
}
}