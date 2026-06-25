import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Laboratoire } from '../Entity/laboratoire.Entity';

import { Patient } from '../Entity/patient.Entity';
import { Pharmacie } from '../Entity/Phrmacie.Entity';

import { CrudService } from '../serviece/crud.service';
import { Medecin } from '../Entity/medecin.Entity';
import { Analyse } from '../Entity/analyse.Entity';
import { LivraisonPharmacie } from '../Entity/LivraisonPharmacie.Entity';
import Swal from 'sweetalert2';
import { DevisLaboratoire } from '../Entity/devislaboratoire.Entity';
import { RadiologieService } from '../serviece/radiologie.service'; // vérifie le chemin
import { jsPDF } from 'jspdf';
interface Rendezvous {
  id: number;
  dateHeure: string;
  modeConsultation: string;
  lienVisio?: string;
  statutRendezVous: string;
  medecin: Medecin;
  paye :boolean;
}

interface Ordonnance {
  id: number;
  dateEmission: string;
  fiche: string;
  medecin: Medecin;
  pharmacie?: Pharmacie;
  statu: string;          // ← vrai champ
  statut?: string;        // ← optionnel pour compatibilité
  medicaments?: string[];
  instructions?: string;
  descriptionOrd?: string;}
  


@Component({
  selector: 'app-espace-patient',
  templateUrl: './espace-patient.component.html',
  styleUrls: ['./espace-patient.component.css']
})
export class EspacePatientComponent {
  livraisonsPharmacie: LivraisonPharmacie[] = [];
selectedTypeReception: string = 'LIVRAISON';

selectedModePaiement: string = 'A_LA_LIVRAISON';

// Données du patient
  patient: Patient | null = null;
  patientId: number | null = null;
  analyseSelectionnee: Analyse | null = null;
showModalDetailsAnalyse: boolean = false;
  // Données des rendez-vous
  rendezVous: Rendezvous[] = [];
  prochainRendezVous: Rendezvous | null = null;
  
  // Données des analyses
 analyses: Analyse[] = [];
  analysesEnCours: Analyse[] = [];
  analysesTerminees: Analyse[] = [];
  ordonnancesEnCours:Ordonnance[] =[];
  ordonnancesTerminees: Ordonnance[] =[];
  // Données des ordonnances
  ordonnances: Ordonnance[] = [];
  
  // Données des laboratoires
  laboratoires: Laboratoire[] = [];
  pharmacies: Pharmacie[] = [];

  // États de chargement
  loading = {
    rendezVous: false,
    analyses: false,
     radios: false,
    ordonnances: false,
    laboratoires: false,
      pharmacies: false
  };
  
  // Messages
  message = '';
  messageType: 'success' | 'error' | 'info' = 'info';
  
  // Filtres
  filtreRendezVous = 'tous'; // 'tous', 'en_ligne', 'presentiel'
  filtreAnalyses = 'tous'; // 'tous', 'en_cours', 'terminees'
  filtreOrdonnance = 'tous'; // 'tous', 'en_cours', 'terminees'
  
  // Pagination
  pageRendezVous = 1;
  pageAnalyses = 1;
  pageOrdonnances=1;
  itemsParPage = 5;
  ordonnanceSelectionnee: Ordonnance;
  showModalDetailsOrdonnance: boolean;
langue: 'fr' | 'ar' = 'fr';





devisMap: { [key: number]: DevisLaboratoire[] } = {};
showDevisModal       = false;
showEnvoiLabosModal  = false;
selectedAnalyseForDevis:  any = null;
selectedAnalyseForEnvoi:  any = null;
devisParAnalyse: { [id: number]: any[] } = {};
labosSelectionnes:   number[] = [];
 
showChoixAchatModal: boolean = false;
ordonnanceLivraisonSelectionnee: any = null;
modeAchat: 'retrait' | 'livraison' | '' = '';
modePaiement: string = '';
adresseLivraison: string = '';
telephoneLivraison: string = '';
mesLivraisons: any[] = [];
showEnvoiPharmaciesModal = false;
showDevisPharmacieModal = false;
selectedOrdonnanceForEnvoi: any = null;
selectedOrdonnanceForDevis: any = null;
pharmaciesSelectionnees: number[] = [];
devisParOrdonnance: { [key: number]: any[] } = {};
radios: any[] = [];
radiosEnCours: any[] = [];
radiosTerminees: any[] = [];
filtreRadios: string = 'tous';
 


changerLangue(lang: 'fr' | 'ar'): void {
  this.langue = lang;
}
  constructor(
    private crudService: CrudService,
    
    private router: Router,
    private radioService: RadiologieService,
  ) {}

  ngOnInit(): void {
    this.chargerDonneesPatient();
    
    this.chargerRendezVous();
    this.chargerAnalyses();
     this.chargerRadios();
    this.chargerOrdonnances();
    this.chargerLaboratoires();
     this.chargerPharmacies();
     this.chargerLivraisonsPatient();
     this.chargerMesLivraisons();

    
  }

  ouvrirFormLivraison(ordonnance: any): void {
  if (!ordonnance.pharmacie) {
    this.afficherMessage('Il faut envoyer l’ordonnance à une pharmacie avant de demander une livraison', 'error');
    return;
  }

  this.ordonnanceLivraisonSelectionnee = ordonnance;
  this.adresseLivraison = '';
  this.telephoneLivraison = '';
}

annulerLivraison(): void {
  this.ordonnanceLivraisonSelectionnee = null;
  this.adresseLivraison = '';
  this.telephoneLivraison = '';
}

demanderLivraison(): void {
  if (!this.patientId) {
    this.afficherMessage('Patient non identifié', 'error');
    return;
  }

  if (!this.ordonnanceLivraisonSelectionnee?.pharmacie?.id) {
    this.afficherMessage('Pharmacie introuvable pour cette ordonnance', 'error');
    return;
  }

  if (!this.adresseLivraison || !this.telephoneLivraison) {
    this.afficherMessage('Veuillez remplir l’adresse et le téléphone', 'error');
    return;
  }

  this.crudService.demanderLivraisonPharmacie(
    this.patientId,
    this.ordonnanceLivraisonSelectionnee.pharmacie.id,
    this.ordonnanceLivraisonSelectionnee.id,
    this.adresseLivraison,
    this.telephoneLivraison
  ).subscribe({
    next: () => {
      this.afficherMessage('Demande de livraison envoyée avec succès', 'success');
      this.annulerLivraison();
      this.chargerLivraisonsPatient();
    },
    error: (err) => {
      console.error(err);
      this.afficherMessage('Erreur lors de la demande de livraison', 'error');
    }
  });
}

chargerLivraisonsPatient(): void {
  if (!this.patientId) return;

  this.crudService.getLivraisonsByPatient(this.patientId).subscribe({
    next: (data) => {
      this.livraisonsPharmacie = data || [];
    },
    error: (err) => {
      console.error('Erreur chargement livraisons patient:', err);
    }
  });
}
 
  // Charger les données du patient connecté
 chargerDonneesPatient(): void {
    try {
      const patientData = this.crudService.userDetailsPatient();
      if (patientData) {
        if (typeof patientData === 'object' && patientData.id) {
          this.patientId = patientData.id;
          this.patient = patientData;
        } else if (typeof patientData === 'number') {
          this.patientId = patientData;
          this.patient = { id: patientData };
        }
      } else {
        this.afficherMessage('Patient non authentifié', 'error');
        this.router.navigate(['/login-patient']);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du patient:', error);
      this.afficherMessage('Erreur lors du chargement du profil', 'error');
    }
  }

  // Charger les rendez-vous du patient
  chargerRendezVous(): void {
    if (!this.patientId) return;
    
    this.loading.rendezVous = true;
    this.crudService.getRendezvousByPatient(this.patientId).subscribe({
      next: (data: any[]) => {
        this.rendezVous = data || [];
        this.organiserRendezVous();
        this.loading.rendezVous = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des rendez-vous:', error);
        this.loading.rendezVous = false;
        this.afficherMessage('Erreur lors du chargement des rendez-vous', 'error');
      }
    });
  }

  // Charger les analyses du patient
chargerAnalyses(): void {
  this.crudService.getAnalysesByPatient(this.patientId).subscribe({
    next: (analyses) => {
      this.analyses = analyses ?? [];
      this.organiserAnalyses();        // ✅ organiser d'abord
      this.loading.analyses = false;
      this.chargerTousLesDevis();      // ✅ puis charger tous les devis
    },
    error: (err) => {
      console.error(err);
      this.loading.analyses = false;
    }
  });
}
chargerTousLesDevis(): void {
  this.analyses.forEach(analyse => {
    this.crudService.getDevisPourAnalyse(analyse.id).subscribe({
      next: (devis) => {
        this.devisParAnalyse[analyse.id] = devis ?? [];
      },
      error: (err) => console.error('Erreur devis analyse ' + analyse.id, err)
    });
  });
}

  // Charger les analyses depuis le cache local
  private chargerAnalysesDepuisCache(): void {
    try {
      const analysesCachees = localStorage.getItem('analyses_patient_' + this.patientId);
      if (analysesCachees) {
        this.analyses = JSON.parse(analysesCachees);
        this.organiserAnalyses();
        this.afficherMessage('Données chargées depuis le cache local', 'info');
      } else {
        this.analyses = [];
        this.organiserAnalyses();
      }
    } catch (error) {
      console.error('Erreur lors du chargement depuis le cache:', error);
      this.analyses = [];
      this.organiserAnalyses();
    } finally {
      this.loading.analyses = false;
    }
  }

  // Charger les ordonnances du patient
chargerOrdonnances(): void {
  if (!this.patientId) return;
  this.loading.ordonnances = true;

  this.crudService.getOrdonnancesByPatient(this.patientId).subscribe({
    next: (data: any[]) => {
      this.ordonnances = data || [];
      this.organiserOrdonnances();
      this.loading.ordonnances = false;
      this.sauvegarderOrdonnancesLocales();

      // ✅ Reset devisParOrdonnance puis recharger
      this.devisParOrdonnance = {};
      this.ordonnances.forEach((ord: any) => {
        this.crudService.getDevisPourOrdonnance(ord.id).subscribe({
          next: (devis) => {
            this.devisParOrdonnance[ord.id] = devis ?? [];
          },
          error: (err) => console.error('Erreur devis ordonnance', ord.id, err)
        });
      });
    },
    error: (error: any) => {
      console.warn('Erreur API:', error);
      this.loading.ordonnances = false;
    }
  });
}
// Charger les laboratoires disponibles
  chargerLaboratoires(): void {
    this.loading.laboratoires = true;
    this.crudService.getLaboratoire().subscribe({
      next: (data: Laboratoire[]) => {
        this.laboratoires = data || [];
        this.loading.laboratoires = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des laboratoires:', error);
        this.loading.laboratoires = false;
        this.afficherMessage('Erreur lors du chargement des laboratoires', 'error');
      }
    });
  }


  // Charger les pharmacies disponibles

 
chargerPharmacies(): void {
  this.loading.pharmacies = true;

  this.crudService.getPharmacies().subscribe({
    next: (data: Pharmacie[]) => {
      this.pharmacies = data || [];
      this.loading.pharmacies = false;
    },
    error: (error) => {
      console.error('Erreur lors du chargement des pharmacies:', error);
      this.loading.pharmacies = false;
      this.afficherMessage('Erreur lors du chargement des pharmacies', 'error');
    }
  });
}

  // Organiser les rendez-vous
  organiserRendezVous(): void {
    if (this.rendezVous.length > 0) {
      // Trouver le prochain rendez-vous
      const maintenant = new Date();
      const rdvFuturs = this.rendezVous.filter(rdv => 
        new Date(rdv.dateHeure) > maintenant && 
        rdv.statutRendezVous !== 'ANN'
      );
      
      if (rdvFuturs.length > 0) {
        this.prochainRendezVous = rdvFuturs.sort((a, b) => 
          new Date(a.dateHeure).getTime() - new Date(b.dateHeure).getTime()
        )[0];
      }
    }
  }

  // Organiser les analyses
 organiserAnalyses(): void {
  // analysesTerminees = analyses qui ont un résultat de labo
  this.analysesTerminees = this.analyses.filter(a =>
    a.testLabo !== null && a.testLabo !== undefined && a.testLabo.trim() !== ''
  );
  // analysesEnCours = analyses sans résultat encore
  this.analysesEnCours = this.analyses.filter(a =>
    !a.testLabo || a.testLabo.trim() === ''
  );
}

  // Filtrer les rendez-vous
  filtrerRendezVous(type: string): void {
    this.filtreRendezVous = type;
    this.pageRendezVous = 1;
  }

  // Filtrer les analyses
  filtrerAnalyses(type: string): void {
    this.filtreAnalyses = type;
    this.pageAnalyses = 1;
  }

  // Filtrer les ordonnances
  filtrerOrdonnances(type: string): void {
    this.filtreOrdonnance = type;
    this.pageOrdonnances = 1;
  }
  // Obtenir les rendez-vous filtrés
  getRendezVousFiltres(): Rendezvous[] {
    let rdvFiltres = this.rendezVous;
    
    if (this.filtreRendezVous === 'en_ligne') {
      rdvFiltres = rdvFiltres.filter(rdv => rdv.modeConsultation === 'EN_LIGNE');
    } else if (this.filtreRendezVous === 'presentiel') {
      rdvFiltres = rdvFiltres.filter(rdv => rdv.modeConsultation === 'PHYSIQUE');
    }
    
    return rdvFiltres;
  }

  // Obtenir les analyses filtrées
  getAnalysesFiltrees(): Analyse[] {
    let analysesFiltrees = this.analyses;
    
    if (this.filtreAnalyses === 'en_cours') {
      analysesFiltrees = this.analysesEnCours;
    } else if (this.filtreAnalyses === 'terminees') {
      analysesFiltrees = this.analysesTerminees;
    }
    
    return analysesFiltrees;
  }

  // Obtenir les ordonnances filtrées
getOrdonnancesFiltrees(): Ordonnance[] {
  let ordonnancesFiltrees = this.ordonnances;
  
  if (this.filtreOrdonnance === 'en_cours') {
    ordonnancesFiltrees = this.ordonnancesEnCours;
  } else if (this.filtreOrdonnance === 'terminees') {
    ordonnancesFiltrees = this.ordonnancesTerminees;
  }
  
  return ordonnancesFiltrees;
}




  // Copier le lien de visio
  copierLienVisio(lien: string): void {
    navigator.clipboard.writeText(lien).then(() => {
      this.afficherMessage('Lien copié dans le presse-papiers !', 'success');
    }).catch(() => {
      this.afficherMessage('Erreur lors de la copie du lien', 'error');
    });
  }

  // Ouvrir le lien de visio
  ouvrirVisio(lien: string): void {
    window.open(lien, '_blank');
  }

  // Annuler un rendez-vous
  annulerRendezVous(rdvId: number): void {
    if (confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      this.crudService.annulerRendezVous(rdvId).subscribe({
        next: () => {
          this.afficherMessage('Rendez-vous annulé avec succès', 'success');
          this.chargerRendezVous();
        },
        error: (error) => {
          console.error('Erreur lors de l\'annulation:', error);
          this.afficherMessage('Erreur lors de l\'annulation', 'error');
        }
      });
    }
  }

  // Prendre un nouveau rendez-vous
  prendreRendezVous(): void {
    this.router.navigate(['/prise-rendezvous']);
  }

  // Voir les détails d'une analyse
voirDetailsAnalyse(analyse: Analyse): void {
  this.analyseSelectionnee = analyse;
  this.showModalDetailsAnalyse = true;
  
}

  // Voir les détails d'une ordonnance
 voirDetailsOrdonnance(ordonnance: Ordonnance): void {
  this.ordonnanceSelectionnee = ordonnance;
  this.showModalDetailsOrdonnance = true;
}
fermerDetailsOrdonnance(): void {
  this.ordonnanceSelectionnee = null;
  this.showModalDetailsOrdonnance = false;
}
getStatutOrdonnanceBadgeClass(ordonnance: Ordonnance): string {
  const s = (ordonnance.statu || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  if (['terminee', 'termine', 'validee'].includes(s)) return 'badge bg-secondary';
  if (['envoyee'].includes(s)) return 'badge bg-primary';
  if (['en_cours', 'en cours', 'active'].includes(s)) return 'badge bg-warning text-dark';
  if (['annulee', 'annule'].includes(s)) return 'badge bg-danger';
  return 'badge bg-secondary';
}
  fermerDetailsAnalyse(): void {
  this.analyseSelectionnee = null;
  this.showModalDetailsAnalyse = false;
}
getStatutAnalyse(analyse: Analyse): string {
  if (analyse.testLabo && analyse.testLabo.trim() !== '') {
    return 'Terminée';
  }
  return 'En cours';
}
getStatutAnalyseBadgeClass(analyse: Analyse): string {
  if (analyse.testLabo && analyse.testLabo.trim() !== '') {
    return 'badge bg-success';
  }
  return 'badge bg-warning text-dark';
}

  // Télécharger une analyse en PDF
telechargerAnalysePDF(analyse: Analyse): void {
  try {
    // ✅ Labo a uploadé un vrai PDF → ouvrir depuis le backend
    if (analyse.resultatPdfPath) {
      const url = `http://localhost:8081/api/analyse/download-pdf/${analyse.id}`;
      window.open(url, '_blank');
      return;
    }

    // ✅ Pas de PDF labo → générer le rapport basique avec jsPDF
    this.genererAnalysePDF(analyse);
    this.afficherMessage('Téléchargement réussi', 'success');

  } catch (error) {
    console.error('Erreur téléchargement PDF:', error);
    this.afficherMessage('Erreur lors du téléchargement du PDF', 'error');
  }
}

  // Générer PDF d'analyse côté frontend
  private genererAnalysePDF(analyse: Analyse): void {
    // Utiliser jsPDF pour générer le PDF
    import('jspdf').then(({ default: jsPDF }) => {
      const doc = new jsPDF();
      
      // En-tête
      doc.setFontSize(20);
      doc.setTextColor(37, 99, 235); // Couleur primaire
      doc.text('RAPPORT D\'ANALYSE MÉDICALE', 105, 20, { align: 'center' });
      
      // Ligne de séparation
      doc.setDrawColor(37, 99, 235);
      doc.line(20, 30, 190, 30);
      
      // Informations de l'analyse
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`ID Analyse: ${analyse.id}`, 20, 50);
      doc.text(`Test prescrit: ${analyse.testMedecin}`, 20, 60);
      
      // Informations du médecin
      doc.text(`Médecin prescripteur: Dr. ${analyse.medecin.prenom} ${analyse.medecin.nom}`, 20, 80);
      
      // Laboratoire si assigné
      if (analyse.laboratoire) {
        doc.text(`Laboratoire: ${analyse.laboratoire.nom}`, 20, 100);
        doc.text(`Adresse: ${analyse.laboratoire.adresse}`, 20, 110);
      }
      
      // Test laboratoire si disponible
      if (analyse.testLabo) {
        doc.text(`Test Laboratoire: ${analyse.testLabo}`, 20, 130);
      }
      
      // Pied de page
      doc.setFontSize(10);
      doc.setTextColor(128, 128, 128);
      doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 105, 280, { align: 'center' });
      
      // Sauvegarder le PDF
      doc.save(`Analyse_${analyse.id}_${new Date().toISOString().split('T')[0]}.pdf`);
    }).catch(error => {
      console.error('Erreur lors du chargement de jsPDF:', error);
      this.afficherMessage('Erreur lors de la génération du PDF', 'error');
    });
  }

  // Télécharger une ordonnance en PDF
  telechargerOrdonnancePDF(ordonnance: Ordonnance): void {
    try {
      // Génération PDF côté frontend en attendant l'API backend
      this.genererOrdonnancePDF(ordonnance);
      this.afficherMessage('Génération et téléchargement de l\'ordonnance réussi', 'success');
    } catch (error) {
      console.error('Erreur lors de la génération PDF:', error);
      this.afficherMessage('Erreur lors de la génération du PDF', 'error');
    }
  }
  //
private organiserOrdonnances(): void {
  if (!this.ordonnances || this.ordonnances.length === 0) return;

  this.ordonnancesEnCours = this.ordonnances.filter(o => {
    const s = (o.statu || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return ['envoyee', 'en cours', 'en_cours', 'active'].includes(s);
  });

  this.ordonnancesTerminees = this.ordonnances.filter(o => {
    const s = (o.statu || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return ['terminee', 'termine', 'validee', 'completed'].includes(s);
  });
}



  // Générer PDF d'ordonnance côté frontend
  private genererOrdonnancePDF(ordonnance: Ordonnance): void {
  import('jspdf').then(({ default: jsPDF }) => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(37, 99, 235);
    doc.text('ORDONNANCE MÉDICALE', 105, 20, { align: 'center' });
    doc.setDrawColor(37, 99, 235);
    doc.line(20, 30, 190, 30);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);

    doc.text(`ID Ordonnance: ${ordonnance.id}`, 20, 50);
    doc.text(`Date: ${this.formaterDateCourte(ordonnance.dateEmission || '')}`, 20, 62);
    doc.text(`Prescription: ${ordonnance.fiche || '---'}`, 20, 74);  // ← fiche

    if (ordonnance.medecin) {
      doc.text(`Médecin: Dr. ${ordonnance.medecin.prenom || ''} ${ordonnance.medecin.nom || ''}`, 20, 86);
    }

    doc.text(`Statut: ${ordonnance.statu || '---'}`, 20, 98);  // ← statu

    if (ordonnance.pharmacie) {
      doc.text(`Pharmacie: ${ordonnance.pharmacie.nom || '---'}`, 20, 110);
      if (ordonnance.pharmacie.adresse) {
        doc.text(`Adresse: ${ordonnance.pharmacie.adresse}`, 20, 122);
      }
    }

    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 105, 285, { align: 'center' });

    doc.save(`Ordonnance_${ordonnance.id}_${new Date().toISOString().split('T')[0]}.pdf`);

  }).catch(error => {
    console.error('Erreur jsPDF:', error);
    this.afficherMessage('Erreur lors de la génération du PDF', 'error');
  });
}

  // Envoyer une analyse au laboratoire
 

  // Supprimer une analyse
supprimerAnalyse(id: number): void {
    if (confirm('Voulez-vous vraiment supprimer cette analyse ?')) {
      this.crudService.deleteAnalyse(id).subscribe({
        next: (res) => {
          console.log(res.message); // Affiche "Analyse supprimée avec succès"
          this.chargerAnalyses();   // Recharge la liste
        },
        error: (err) => {
          console.error('Erreur lors de la suppression', err);
        }
      });
    }
  }
  private sauvegarderAnalysesLocales(): void {
    try {
      localStorage.setItem('analyses_patient_' + this.patientId, JSON.stringify(this.analyses));
    } catch (error) {
      console.warn('Impossible de sauvegarder en localStorage:', error);
    }
  }

  
  // Supprimer une ordonnance
  supprimerOrdonnance(ordonnanceId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette ordonnance ?')) {
      this.crudService.onDeleteOrdonnance(ordonnanceId).subscribe({
        next: () => {
          this.afficherMessage('Ordonnance supprimée avec succès', 'success');
          // Supprimer localement après confirmation de l'API
          this.supprimerOrdonnanceLocale(ordonnanceId);
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.afficherMessage('Erreur lors de la suppression', 'error');
        }
      });
    }
  }
// Envoyer une ordonnance à la pharmacie
envoyerOrdonnanceAPharmacie(ordonnance: Ordonnance, pharmacieId: number): void {
  if (!pharmacieId) {
    this.afficherMessage('Veuillez sélectionner une pharmacie', 'error');
    return;
  }

  if (!this.patientId) {
    this.afficherMessage('Patient non identifié', 'error');
    return;
  }

  this.crudService.envoyerOrdonnanceAPharmacie(ordonnance.id, pharmacieId, this.patientId).subscribe({
    next: () => {
      this.afficherMessage('Ordonnance envoyée à la pharmacie avec succès', 'success');
      this.chargerOrdonnances(); // Recharger pour mettre à jour le statut
    },
    error: (error) => {
      console.error('Erreur lors de l\'envoi à la pharmacie:', error);
      this.afficherMessage('Erreur lors de l\'envoi à la pharmacie', 'error');
    }
  });
}
  // Supprimer une ordonnance localement
  private supprimerOrdonnanceLocale(ordonnanceId: number): void {
    // Supprimer de la liste locale
    this.ordonnances = this.ordonnances.filter(o => o.id !== ordonnanceId);
    
    // Optionnel : Sauvegarder en localStorage pour persistance
    this.sauvegarderOrdonnancesLocales();
  }

  // Sauvegarder les ordonnances en localStorage
  private sauvegarderOrdonnancesLocales(): void {
    try {
      localStorage.setItem('ordonnances_patient_' + this.patientId, JSON.stringify(this.ordonnances));
    } catch (error) {
      console.warn('Impossible de sauvegarder en localStorage:', error);
    }
  }

  // Formater la date pour l'affichage
  formaterDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Formater la date courte
  formaterDateCourte(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  // Obtenir le statut en français
  getStatutRendezVous(statut: string): string {
    const statuts: { [key: string]: string } = {
      'LIB': 'Libre',
      'RES': 'Réservé',
      'CON': 'Confirmé',
      'ANN': 'Annulé',
      'TER': 'Terminé'
    };
    return statuts[statut] || statut;
  }

  // Obtenir la classe CSS du statut
  getClasseStatut(statut: string): string {
    const classes: { [key: string]: string } = {
      'LIB': 'badge bg-primary',
      'RES': 'badge bg-warning',
      'CON': 'badge bg-success',
      'ANN': 'badge bg-danger',
      'TER': 'badge bg-secondary'
    };
    return classes[statut] || 'badge bg-secondary';
  }

  // Obtenir le mode de consultation en français
  getModeConsultation(mode: string): string {
    const modes: { [key: string]: string } = {
      'EN_LIGNE': 'En ligne',
      'PHYSIQUE': 'Présentiel'
    };
    return modes[mode] || mode;
  }

  // Afficher un message
  afficherMessage(message: string, type: 'success' | 'error' | 'info'): void {
    this.message = message;
    this.messageType = type;
    
    // Auto-masquer le message après 5 secondes
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }

  // Calculer le temps restant jusqu'au rendez-vous
  getTempsRestant(dateHeure: string): string {
    const maintenant = new Date();
    const rdv = new Date(dateHeure);
    const diff = rdv.getTime() - maintenant.getTime();
    
    if (diff <= 0) return 'Maintenant';
    
    const jours = Math.floor(diff / (1000 * 60 * 60 * 24));
    const heures = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (jours > 0) return `Dans ${jours} jour(s)`;
    if (heures > 0) return `Dans ${heures} heure(s)`;
    if (minutes > 0) return `Dans ${minutes} minute(s)`;
    return 'Maintenant';
  }

  // Vérifier si un rendez-vous est en ligne
  estRendezVousEnLigne(rdv: Rendezvous): boolean {
    return rdv.modeConsultation === 'EN_LIGNE';
  }

  // Vérifier si un rendez-vous a un lien de visio
  aLienVisio(rdv: Rendezvous): boolean {
    return rdv.lienVisio && rdv.lienVisio.length > 0;
  }

  // Vérifier si un rendez-vous est confirmé
  estRendezVousConfirme(rdv: Rendezvous): boolean {
    return rdv.statutRendezVous === 'CON';
  }

  // Vérifier si un rendez-vous peut être annulé
 

peutAnnulerRendezVous(rdv: Rendezvous): boolean {
    const dateRendezVous = new Date(rdv.dateHeure);
    const aujourdHui = new Date();
    
    aujourdHui.setHours(0, 0, 0, 0);
    dateRendezVous.setHours(0, 0, 0, 0);
    
    const datePassee = dateRendezVous < aujourdHui;
    
    return (rdv.statutRendezVous === 'RES' || rdv.statutRendezVous === 'CON') && !datePassee;
}
getStatutLabel(statu: string): string {
  if (!statu) return '---';
  const s = statu.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const labels: { [key: string]: string } = {
    'envoyee':  'Envoyée',
    'en_cours': 'En cours',
    'en cours': 'En cours',
    'active':   'Active',
    'terminee': 'Terminée',
    'termine':  'Terminée',
    'validee':  'Validée',
    'annulee':  'Annulée'
  };
  return labels[s] || statu;
}
getStatutRendezVousAr(statut: string): string {
    const statuts: { [key: string]: string } = {
      'LIB': 'متاح',
      'RES': 'محجوز',
      'CON': 'مؤكد',
      'ANN': 'ملغى',
      'TER': 'منتهي'
    };
    return statuts[statut] || statut;
  }

  getModeConsultationAr(mode: string): string {
    const modes: { [key: string]: string } = {
      'EN_LIGNE': 'عبر الإنترنت',
      'PHYSIQUE': 'حضوري'
    };
    return modes[mode] || mode;
  }

  getTempsRestantAr(dateHeure: string): string {
    const maintenant = new Date();
    const rdv = new Date(dateHeure);
    const diff = rdv.getTime() - maintenant.getTime();
    if (diff <= 0) return 'الآن';
    const jours   = Math.floor(diff / (1000 * 60 * 60 * 24));
    const heures  = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (jours   > 0) return `بعد ${jours} يوم`;
    if (heures  > 0) return `بعد ${heures} ساعة`;
    if (minutes > 0) return `بعد ${minutes} دقيقة`;
    return 'الآن';
  }

  getStatutAnalyseAr(analyse: Analyse): string {
    if (analyse.testLabo && analyse.testLabo.trim() !== '') {
      return 'منجز';
    }
    return 'قيد الإنجاز';
  }

  getStatutLabelAr(statu: string): string {
    if (!statu) return '---';
    const s = statu.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const labels: { [key: string]: string } = {
      'envoyee':  'مرسلة',
      'en_cours': 'قيد التنفيذ',
      'en cours': 'قيد التنفيذ',
      'active':   'نشطة',
      'terminee': 'منتهية',
      'termine':  'منتهية',
      'validee':  'مصادق عليها',
      'annulee':  'ملغاة'
    };
    return labels[s] || statu;
  }
ouvrirChatRdv(rdv: any) {
   console.log('Statut RDV:', rdv.statutRendezVous);
  const patient = this.crudService.userDetailsPatient();
  const patientId = patient?.id;
  const medecinId = rdv.medecin?.id;

  if (!patientId || !medecinId) {
    alert('Patient ou médecin introuvable');
    return;
  }

  this.crudService.getConsultationsByPatientAndMedecin(patientId, medecinId)
    .subscribe({
      next: (consultations) => {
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
              next: (consultation) => {
                this.router.navigate([
                  '/consultation/messages',
                  consultation.id
                ]);
              },
              error: (err) => {
                console.log(err);
                alert('Impossible de créer la consultation');
              }
            });
        }
      },
      error: (err) => {
        console.log(err);
        alert('Erreur lors de la recherche de consultation');
      }
    });
}
estDatePassee(rdv: Rendezvous): boolean {
    const dateRendezVous = new Date(rdv.dateHeure);
    const aujourdHui = new Date();
    
    aujourdHui.setHours(0, 0, 0, 0);
    dateRendezVous.setHours(0, 0, 0, 0);
    
    // Chat désactivé uniquement si la date est STRICTEMENT FUTURE
    return dateRendezVous > aujourdHui;
}

isPaye(rdv: any): boolean {
  return rdv.paye === true; // ✅ depuis le backend, plus localStorage
}

isAnnule(rdv: any): boolean {
  return (rdv.statutRendezVous || '')
    .trim()
    .toUpperCase() === 'ANNULE';
}

isConsultationDisponible(rdv: any): boolean {
  if (!rdv.paye) return false;
  const now = new Date();
  const rdvDate = new Date(rdv.dateHeure);
  const expiration = new Date(rdvDate.getTime() + 90 * 60 * 1000); // +1h30
  return now >= rdvDate && now <= expiration;
}
isRdvDepasse(rdv: any): boolean {
  const now = new Date();
  const rdvDate = new Date(rdv.dateHeure);
  const expiration = new Date(rdvDate.getTime() + 90 * 60 * 1000);
  return now > expiration;
}

ouvrirPaiement(rdv: any): void {
  if (this.isRdvDepasse(rdv)) {
    Swal.fire({
      icon: 'error',
      title: 'Action impossible',
      text: 'La date de consultation est passée. Cette action n\'est plus disponible.',
      confirmButtonColor: '#4a5adb',
      confirmButtonText: 'Fermer'
    });
    return;
  }

  this.router.navigate(['/paiement'], {
    queryParams: { rdvId: rdv.id }
  });
}

ouvrirConsultation(rdv: any): void {
  // Cas 1 : date dépassée (> +1h30)
  if (this.isRdvDepasse(rdv)) {
    Swal.fire({
      icon: 'error',
      title: 'Consultation expirée',
      text: 'La date de consultation est passée. Cette action n\'est plus disponible.',
      confirmButtonColor: '#4a5adb',
      confirmButtonText: 'Fermer'
    });
    return;
  }

  // Cas 2 : non payé
  if (!rdv.paye) {
    Swal.fire({
      icon: 'warning',
      title: 'Paiement requis',
      text: 'Veuillez effectuer le paiement avant la consultation.',
      confirmButtonColor: '#4a5adb'
    });
    return;
  }

  // Cas 3 : heure pas encore arrivée
  const now = new Date();
  const rdvDate = new Date(rdv.dateHeure);
  if (now < rdvDate) {
    const heureRdv = rdvDate.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
    Swal.fire({
      icon: 'info',
      title: 'Consultation non disponible',
      html: `Le bouton sera activé à <b>${heureRdv}</b>, l'heure de votre consultation.`,
      confirmButtonColor: '#4a5adb',
      confirmButtonText: 'Compris'
    });
    return;
  }

  this.router.navigate(['/chat-video'], {
    queryParams: { rdvId: rdv.id }
  });
}
// Corrige voirDevis pour recharger à chaque ouverture
voirDevis(analyse: any): void {
  this.selectedAnalyseForDevis = analyse;
  this.showDevisModal = true;
  // Recharger pour avoir les derniers prix
  this.crudService.getDevisPourAnalyse(analyse.id).subscribe({
    next: (devis) => {
      this.devisParAnalyse[analyse.id] = devis;
    },
    error: (err) => console.error(err)
  });
}
getNbDevisRemplis(analyseId: number): number {
  return (this.devisParAnalyse[analyseId] ?? [])
    .filter((d: any) => d.prix !== null && d.prix !== undefined).length;
}


getDevisBadge(statut: string): string {
  switch (statut) {
    case 'ACCEPTE': return 'badge bg-success';
    case 'REFUSE':  return 'badge bg-danger';
    default:        return 'badge bg-warning text-dark';
  }
}



choisirLaboratoire(analyseId: number, laboId: number) {
  this.crudService
    .choisirLaboratoire(analyseId, laboId)
    .subscribe(res => {
      this.showMessage('Laboratoire choisi avec succès', 'success');
    });
}

showMessage(message: string, type: 'success' | 'error' | 'info' = 'info') {
  this.message = message;
  this.messageType = type;

  setTimeout(() => {
    this.message = '';
  }, 3000);
}
// Remplacer l'ancienne méthode erronée (ou la garder mais ne plus l'utiliser)
// Vous pouvez commenter ou supprimer envoyerAnalyseAuLaboratoire()
accepterDevis(analyseId: number, laboId: number): void {
  this.crudService.choisirLaboratoire(analyseId, laboId).subscribe({
    next: () => {
      this.showDevisModal = false;
      this.showMessage('Laboratoire accepté avec succès !', 'success');
      this.chargerAnalyses();
    },
    error: (err) => {
      console.error(err);
      this.showMessage('Erreur lors de l\'acceptation.', 'error');
    }
  });
}
aDesDevis(analyseId: number): boolean {
  return (this.devisParAnalyse[analyseId]?.length ?? 0) > 0;
}
// Tous les devis sont vides si aucun n'a de prix
tousDevisVides(analyseId: number): boolean {
  const devis = this.devisParAnalyse[analyseId] ?? [];
  if (devis.length === 0) return true;
  return devis.every((d: any) => !d.prix);
}

getDevisStatutTexte(statut: string): string {
  if (this.langue === 'ar') {
    return statut === 'EN_ATTENTE' ? 'قيد الانتظار'
         : statut === 'ACCEPTE'   ? 'مقبول'
         : 'مرفوض';
  }
  return statut === 'EN_ATTENTE' ? 'En attente'
       : statut === 'ACCEPTE'   ? 'Accepté'
       : 'Refusé';
}
ouvrirEnvoiLabos(analyse: any): void {
  this.selectedAnalyseForEnvoi = analyse;
  this.labosSelectionnes = [];
  this.showEnvoiLabosModal = true;
}
toggleLaboSelection(laboId: number): void {
  laboId = Number(laboId);
  const idx = this.labosSelectionnes.indexOf(laboId);
  if (idx === -1) {
    this.labosSelectionnes = [...this.labosSelectionnes, laboId];
  } else {
    this.labosSelectionnes = this.labosSelectionnes.filter(id => id !== laboId);
  }
  console.log('labos selectionnes:', this.labosSelectionnes);
}
confirmerEnvoiLabos(): void {
  if (!this.selectedAnalyseForEnvoi || this.labosSelectionnes.length === 0) return;

  this.crudService.envoyerAuxLaboratoires(
    this.selectedAnalyseForEnvoi.id,
    this.labosSelectionnes
  ).subscribe({
    next: (devis) => {
      this.devisParAnalyse[this.selectedAnalyseForEnvoi.id] = devis ?? []; // ✅
      this.showEnvoiLabosModal = false;
      this.showMessage('Demande envoyée aux laboratoires !', 'success');
      this.chargerAnalyses();
    },
    error: (err) => {
      console.error(err);
      this.showMessage('Erreur lors de l\'envoi aux laboratoires.', 'error');
    }
  });
}
ouvrirChoixAchat(ordonnance: any): void {
  // Reset d'abord
  this.ordonnanceLivraisonSelectionnee = null;

  if (!ordonnance.pharmacie) {
    const devisAccepte = (this.devisParOrdonnance[ordonnance.id] ?? [])
      .find((d: any) => d.statut === 'ACCEPTE');
    if (devisAccepte) {
      ordonnance.pharmacie = devisAccepte.pharmacie;
    }
  }

  // ✅ setTimeout force Angular à re-détecter le changement
  setTimeout(() => {
    this.ordonnanceLivraisonSelectionnee = { ...ordonnance };
    console.log('fiche:', this.ordonnanceLivraisonSelectionnee.fiche);
    console.log('pharmacie:', this.ordonnanceLivraisonSelectionnee.pharmacie?.nom);
  }, 0);

  this.modeAchat = '';
  this.adresseLivraison = '';
  this.telephoneLivraison = '';
  this.modePaiement = '';
  this.showChoixAchatModal = true;
}
 
fermerChoixAchat(): void {
  this.showChoixAchatModal = false;
  this.ordonnanceLivraisonSelectionnee = null;
}
 
confirmerChoixAchat(): void {
  if (this.modeAchat === 'retrait') {
    alert('Votre commande a été enregistrée. Venez retirer vos médicaments à la pharmacie.');
    this.fermerChoixAchat();
    return;
  }

  if (this.modeAchat === 'livraison') {

    if (!this.adresseLivraison || !this.telephoneLivraison || !this.modePaiement) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const patientId = this.crudService.userDetailsPatient()?.id;
    const pharmacieId = this.ordonnanceLivraisonSelectionnee?.pharmacie?.id;
    const ordonnanceId = this.ordonnanceLivraisonSelectionnee?.id;

    if (!patientId || !pharmacieId || !ordonnanceId) {
      alert('Informations manquantes : ' +
        (!patientId ? 'patientId ' : '') +
        (!pharmacieId ? 'pharmacieId ' : '') +
        (!ordonnanceId ? 'ordonnanceId' : '')
      );
      return;
    }

    let modePaiementFinal: string;
    if (this.modePaiement === 'EN_LIGNE' || this.modePaiement === 'en_ligne') {
      modePaiementFinal = 'EN_LIGNE';
    } else {
      modePaiementFinal = 'A_LA_LIVRAISON';
    }

    const body = {
      patientId: patientId,
      pharmacieId: pharmacieId,
      ordonnanceId: ordonnanceId,
      adresseLivraison: this.adresseLivraison,
      telephone: this.telephoneLivraison,
      typeReception: 'LIVRAISON',
      modePaiement: modePaiementFinal
    };

    console.log("body final envoyé:", body);

    this.crudService.demanderLivraison(body).subscribe({
      next: (livraison: any) => {
        console.log("Livraison créée:", livraison);
        this.fermerChoixAchat();
        this.chargerMesLivraisons();

        if (modePaiementFinal === 'EN_LIGNE') {
          this.router.navigate(['/paiement'], {       // ✅ corrigé
            queryParams: { livraisonId: livraison.id }
          });
        } else {
          alert('Livraison demandée avec succès ! Vous paierez à la livraison.');
        }
      },
      error: (err: any) => {
        console.error('Erreur:', err.error?.message || err.status);
        alert('Erreur : ' + (err.error?.message || 'Vérifiez la console'));
      }
    });
  }
}
 
chargerMesLivraisons(): void {
 const patientId = this.crudService.userDetailsPatient()?.id;
  if (!patientId) return;
 
  this.crudService.getLivraisonsByPatient(patientId).subscribe({
    next: (data: any[]) => { this.mesLivraisons = data ?? []; },
    error: (err: any) => console.error('Erreur chargement livraisons:', err)
  });
}
 
// Payer une livraison existante (déjà livrée, paiement en ligne)
payerLivraison(livraison: any): void {
  this.router.navigate(['/paiement'], {               // ✅ corrigé
    queryParams: { livraisonId: livraison.id }
  });
}
ouvrirEnvoiPharmacies(ordonnance: any): void {
  this.selectedOrdonnanceForEnvoi = ordonnance;
  this.pharmaciesSelectionnees = []; // ✅ reset propre
  this.showEnvoiPharmaciesModal = true;
  console.log('ouverture modal envoi, ordonnance:', ordonnance.id);
}
togglePharmacieSelection(pharmacieId: number): void {
  pharmacieId = Number(pharmacieId);
  const idx = this.pharmaciesSelectionnees.indexOf(pharmacieId);
  if (idx === -1) {
    this.pharmaciesSelectionnees = [...this.pharmaciesSelectionnees, pharmacieId];
  } else {
    this.pharmaciesSelectionnees = this.pharmaciesSelectionnees.filter(id => id !== pharmacieId);
  }
  console.log('pharmacies selectionnees:', this.pharmaciesSelectionnees);
}

confirmerEnvoiPharmacies(): void {
  if (!this.selectedOrdonnanceForEnvoi || this.pharmaciesSelectionnees.length === 0) {
    alert('Veuillez sélectionner au moins une pharmacie.');
    return;
  }

  this.crudService.envoyerOrdonnanceAuxPharmacies(
    this.selectedOrdonnanceForEnvoi.id,
    this.pharmaciesSelectionnees
  ).subscribe({
    next: () => {
      this.showEnvoiPharmaciesModal = false;
      this.showMessage('Ordonnance envoyée aux pharmacies !', 'success');

      // ✅ Recharger les devis immédiatement après envoi
      const ordId = this.selectedOrdonnanceForEnvoi.id;
      this.crudService.getDevisPourOrdonnance(ordId).subscribe({
        next: (devis: any[]) => {
          this.devisParOrdonnance[ordId] = devis ?? [];
        },
        error: (err: any) => console.error('Erreur devis après envoi:', err)
      });
    },
    error: (err: any) => {
      console.error('Erreur envoi pharmacies:', err);
      alert('Erreur : ' + (err.error?.message || 'Vérifiez la console'));
    }
  });
}

voirDevisPharmacie(ordonnance: any): void {
  this.selectedOrdonnanceForDevis = ordonnance;
  this.showDevisPharmacieModal = true;
  this.devisParOrdonnance[ordonnance.id] = [];

  this.crudService.getDevisPourOrdonnance(ordonnance.id).subscribe({
    next: (devis: any[]) => {
      this.devisParOrdonnance[ordonnance.id] = devis ?? [];
    },
    error: (err: any) => console.error('Erreur chargement devis:', err)
  });
}
aDevisAccepte(ordonnanceId: number): boolean {
  return (this.devisParOrdonnance[ordonnanceId] ?? [])
    .some((d: any) => d.statut === 'ACCEPTE');
}

accepterDevisPharmacie(ordonnanceId: number, pharmacieId: number): void {
  this.crudService.choisirPharmacie(ordonnanceId, pharmacieId).subscribe({
    next: () => {
      this.showDevisPharmacieModal = false;
      this.showMessage('Pharmacie choisie avec succès !', 'success');

      // ✅ Recharge ordonnances ET devis
      this.chargerOrdonnances();
      this.chargerMesLivraisons();
    },
    error: (err) => {
      console.error(err);
      this.showMessage('Erreur lors de l\'acceptation.', 'error');
    }
  });
}
chargerRadios(): void {
  if (!this.patientId) return;
  this.loading.radios = true;

  // ✅ Use radioService, not crudService
  this.radioService.getRadiosByPatient(this.patientId).subscribe({
    next: (data: any[]) => {
      this.radios = data || [];
      this.radiosEnCours   = this.radios.filter((r: any) => r.statut !== 'COMPLETED');
      this.radiosTerminees = this.radios.filter((r: any) => r.statut === 'COMPLETED');
      this.loading.radios = false;
    },
    error: (err: any) => {
      console.error(err);
      this.loading.radios = false;
    }
  });
}

filtrerRadios(filtre: string): void {
  this.filtreRadios = filtre;
}

getRadiosFiltrees(): any[] {
  if (this.filtreRadios === 'en_cours')  return this.radiosEnCours;
  if (this.filtreRadios === 'terminees') return this.radiosTerminees;
  return this.radios;
}

telechargerRadioPDF(radio: any): void {
  this.radioService.telechargerPdfDemande(radio.id).subscribe({
    next: (blob: Blob) => {
      this.radioService.declencherTelechargement(
        blob, radio.nomFichierPdf || `demande_radio_${radio.id}.pdf`
      );
    },
    error: (err: any) => console.error(err)
  });
}

getStatutRadioLabel(statut: string): string {
  const map: { [k: string]: string } = {
    'CREATED':         'Créée',
    'SENT_TO_PATIENT': 'À réaliser',
    'IN_PROGRESS':     'En cours',
    'COMPLETED':       'Résultat disponible'
  };
  return map[statut] || statut;
}

getStatutRadioBadge(statut: string): string {
  const map: { [k: string]: string } = {
    'CREATED':         'badge bg-secondary',
    'SENT_TO_PATIENT': 'badge bg-primary',
    'IN_PROGRESS':     'badge bg-warning text-dark',
    'COMPLETED':       'badge bg-success'
  };
  return map[statut] || 'badge bg-secondary';
}

telechargerResultatRadio(radio: any): void {
  if (!radio.resultat) return;
  this.radioService.telechargerResultat(radio.resultat.id).subscribe({
    next: (blob: Blob) => {
      this.radioService.declencherTelechargement(
        blob, radio.resultat.nomFichierOriginal
      );
    },
    error: (err: any) => console.error(err)
  });
}voirResultatRadio(radio: any): void {
  if (!radio.resultat) return;
  this.radioService.telechargerResultat(radio.resultat.id).subscribe({
    next: (blob: Blob) => {
      this.radioService.previsualiserFichier(blob);
    },
    error: (err: any) => console.error(err)
  });
}
envoiEnCours = false;

envoyerAuMedecin(analyse: Analyse): void {
  this.envoiEnCours = true;

  this.crudService.envoyerAnalyseAuMedecin(analyse.id).subscribe({
    next: () => {
      analyse.envoyeAuMedecin = true;
      this.envoiEnCours = false;
      Swal.fire({
        icon: 'success',
        title: 'Envoyé !',
        text: 'Le résultat a été envoyé au médecin.',
        timer: 2000,
        showConfirmButton: false
      });
    },
    error: (err) => {
      this.envoiEnCours = false;
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: err.error?.message || 'Erreur lors de l\'envoi'
      });
    }
  });
}
telechargerFactureLivraison(liv: any): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // ── Header ──
  doc.setFillColor(22, 96, 170);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('DocCarePorta', 14, 12);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Facture de Livraison Pharmacie', 14, 22);

  // ── Numéro facture + date ──
  doc.setTextColor(22, 96, 170);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  const dateNow = new Date().toLocaleDateString('fr-FR');
  doc.text(`Facture N° LIV-${liv.id}`, pageWidth - 14, 40, { align: 'right' });
  doc.text(`Date : ${dateNow}`, pageWidth - 14, 47, { align: 'right' });

  // ── Séparateur ──
  doc.setDrawColor(22, 96, 170);
  doc.setLineWidth(0.5);
  doc.line(14, 52, pageWidth - 14, 52);

  // ── Infos Patient ──
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Informations Patient', 14, 62);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const patient = liv.patient;
  doc.text(`Nom complet : ${patient?.prenom ?? ''} ${patient?.nom ?? ''}`, 14, 70);
  doc.text(`Email       : ${patient?.email ?? '-'}`, 14, 77);
  doc.text(`Téléphone   : ${liv.telephone ?? '-'}`, 14, 84);
  doc.text(`Adresse liv.: ${liv.adresseLivraison ?? '-'}`, 14, 91);

  // ── Infos Pharmacie ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Pharmacie', pageWidth / 2, 62);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const pharmacie = liv.pharmacie;
  doc.text(`Nom     : ${pharmacie?.nom ?? '-'}`, pageWidth / 2, 70);
  doc.text(`Adresse : ${pharmacie?.adresse ?? '-'}`, pageWidth / 2, 77);
  doc.text(`Tél.    : ${pharmacie?.telephone ?? '-'}`, pageWidth / 2, 84);

  // ── Séparateur ──
  doc.setDrawColor(200, 200, 200);
  doc.line(14, 98, pageWidth - 14, 98);

  // ── Tableau détails livraison ──
  doc.setFillColor(240, 245, 255);
  doc.rect(14, 103, pageWidth - 28, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(22, 96, 170);
  doc.text('Désignation', 18, 109);
  doc.text('Détail', pageWidth - 60, 109);

  const rows = [
    ['Statut livraison',   liv.statut ?? '-'],
    ['Type réception',     liv.typeReception ?? '-'],
    ['Mode paiement',      liv.modePaiement === 'EN_LIGNE' ? 'En ligne' : 'À la livraison'],
    ['Date création',      liv.dateCreation ? new Date(liv.dateCreation).toLocaleDateString('fr-FR') : '-'],
    ['Date livraison',     liv.dateLivraison ? new Date(liv.dateLivraison).toLocaleDateString('fr-FR') : '-'],
    ['Frais de livraison', liv.prixLivraison ? `${liv.prixLivraison} DT` : 'Non défini'],
    ['Paiement effectué',  liv.paye ? 'Oui ✓' : 'Non'],
  ];

  let y = 118;
  rows.forEach((row, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(14, y - 5, pageWidth - 28, 8, 'F');
    }
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    doc.text(row[0], 18, y);
    doc.setFont('helvetica', 'bold');
    doc.text(row[1], pageWidth - 60, y);
    y += 10;
  });

  // ── Total ──
  y += 5;
  doc.setDrawColor(22, 96, 170);
  doc.line(14, y, pageWidth - 14, y);
  y += 8;
  doc.setFillColor(22, 96, 170);
  doc.rect(14, y - 6, pageWidth - 28, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Total frais de livraison :', 18, y + 1);
  doc.text(
    liv.prixLivraison ? `${liv.prixLivraison} DT` : 'Non défini',
    pageWidth - 18, y + 1,
    { align: 'right' }
  );

  // ── Footer ──
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.setFont('helvetica', 'normal');
  doc.text('DocCarePorta — Plateforme de santé numérique', pageWidth / 2, pageHeight - 10, { align: 'center' });
  doc.text(`Généré le ${dateNow}`, pageWidth / 2, pageHeight - 5, { align: 'center' });

  doc.save(`Facture_Livraison_${liv.id}.pdf`);
}
getPharmacieAcceptee(ordonnanceId: number): string {
  const devis = (this.devisParOrdonnance[ordonnanceId] ?? [])
    .find((d: any) => d.statut === 'ACCEPTE');
  return devis?.pharmacie?.nom ?? '-';
}

}