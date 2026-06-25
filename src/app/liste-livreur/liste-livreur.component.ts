import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import { Livreur } from '../Entity/Livreur.Entity';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-liste-livreur',
  templateUrl: './liste-livreur.component.html',
  styleUrls: ['./liste-livreur.component.css']
})

export class ListeLivreurComponent implements OnInit {
  listeLivreurs: Livreur[] = [];
  role: string = '';
  searchTerm: string = '';
  livraisonId: number | null = null;

  constructor(
    private service: CrudService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.role = localStorage.getItem("role") || '';

    this.route.queryParams.subscribe(params => {
      if (params['livraisonId']) {
        this.livraisonId = +params['livraisonId'];
      }
    });

    this.chargerLivreurs();
  }

  chargerLivreurs() {
    this.service.getLivreurs().subscribe({
      next: (livreurs: any) => {
        this.listeLivreurs = (livreurs || []).filter((l: any) => l.etat == true);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des livreurs:', err);
        Swal.fire({ 
          icon: 'error',
          title: 'Erreur',
          text: 'Impossible de charger la liste des livreurs'
        });
      }
    });
  }

  getLivreursFiltres(): Livreur[] {
    return this.listeLivreurs.filter(l => {
      const matchName = !this.searchTerm || 
        (l.nom && l.nom.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
        (l.prenom && l.prenom.toLowerCase().includes(this.searchTerm.toLowerCase()));
      return matchName;
    });
  }

  choisirCeLivreur(livreurId: number) {
    if (!this.livraisonId) return;

    Swal.fire({
      title: 'Confirmer le choix',
      text: 'Voulez-vous assigner ce livreur à cette livraison ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Oui, assigner',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.assignerLivreur(this.livraisonId!, livreurId).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Succès',
              text: 'Livreur assigné avec succès',
              timer: 2000,
              showConfirmButton: false
            });
            this.router.navigate(['/espace-pharmacie']);
          },
          error: (err) => {
            console.error('Erreur lors de l\'assignation:', err);
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: 'Une erreur est survenue'
            });
          }
        });
      }
    });
  }
}