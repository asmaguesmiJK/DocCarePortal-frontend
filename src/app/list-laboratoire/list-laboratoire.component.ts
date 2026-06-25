import { Component, OnInit } from '@angular/core';
import { Laboratoire } from '../Entity/laboratoire.Entity';
import { CrudService } from '../serviece/crud.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-list-laboratoire',
  templateUrl: './list-laboratoire.component.html',
  styleUrls: ['./list-laboratoire.component.css']
})
export class ListLaboratoireComponent implements OnInit {
  listeLaboratoire: Laboratoire[] = [];
  searchLaboratoire: string = '';
allLaboratoires: any[] = [];
  
    constructor(private service: CrudService, private router: Router) {}
  
    ngOnInit(): void {
      this.chargerLaboratoires();
    }
  
    chargerLaboratoires(): void {
      this.service.getLaboratoire().subscribe({
        next: (laboratoires: Laboratoire[]) => {
          console.log('DATA FROM BACKEND:', laboratoires);
          this.listeLaboratoire = laboratoires;
           this.allLaboratoires = laboratoires;
        },
        error: (err: any) => {
          console.error('ERROR:', err);
        }
      });
    }
  
    DeleteLaboratoire(laboratoire: Laboratoire): void {
      Swal.fire({
        title: 'Êtes-vous sûr ?',
        text: `Voulez-vous vraiment supprimer le laboratoire "${laboratoire.nom}" ?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Oui, supprimer',
        cancelButtonText: 'Annuler'
      }).then((result) => {
        if (result.isConfirmed) {
         
        }
      });
    }
    updateLaboratoireEtat(laboratoire: Laboratoire): void {
      
     
  
      Swal.fire({
        title: 'Êtes-vous sûr ?',
        
        icon: 'warning',
        showCancelButton: true,
        
        cancelButtonColor: '#3085d6',
        
        cancelButtonText: 'Annuler'
      }).then((result) => {
        if (result.isConfirmed) {
        
          this.service.updateEtatLaboratoire(laboratoire.id, laboratoire).subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: 'Succès !',
               
                timer: 2000,
                showConfirmButton: false
              });
            },
            error: (err) => {
              console.error('Erreur lors de la mise à jour:', err);
            
              Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: 'Une erreur est survenue lors de la mise à jour du statut du formateur.'
              });
            }
          });
        }
      });
    }
    filterLaboratoires(): void {
  if (!this.searchLaboratoire) {
    this.listeLaboratoire = this.allLaboratoires;
    return;
  }

  const term = this.searchLaboratoire.toLowerCase();

  this.listeLaboratoire = this.allLaboratoires.filter(l =>
    (l.nom + ' ' + (l.adresse || '') + ' ' + (l.ville || ''))
      .toLowerCase()
      .includes(term)
  );
}
  }
  
  