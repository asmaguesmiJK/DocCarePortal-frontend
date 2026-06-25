import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { CrudService, Notification } from '../serviece/crud.service';
import { Rendezvous } from '../Entity/rendezvous.Entity';
import { interval } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  IsMedecinIn:     boolean = false;
  IsPatientIn:     boolean = false;
  IsPharmacierIn:  boolean = false;
  IslaboratoireIn: boolean = false;
  IsassuranceIn:   boolean = false;

  // ── Anciens rendez-vous (garder pour compatibilité) ──
  unreadContacts: Rendezvous[] = [];

  // ── Nouvelles notifications ──
  unreadNotifications: Notification[] = [];

  loading:   boolean = false;
  notifOpen: boolean = false;

  constructor(
    private service: CrudService,
    private router:  Router,
    private eRef:    ElementRef
  ) {}

  ngOnInit(): void {
    this.IsMedecinIn     = this.service.isMedecinIn();
    this.IsPatientIn     = this.service.isPatientIn();
  this.IsPharmacierIn = this.service.isPharmacierIn();
console.log("PHARMACIEN =", this.IsPharmacierIn);
    this.IslaboratoireIn = this.service.islaboratoireIn();
    this.IsassuranceIn   = this.service.isassuranceIn();

    if (this.IsMedecinIn || this.IsPatientIn
        || this.IsPharmacierIn || this.IslaboratoireIn || this.IsassuranceIn) {

      // Ancien polling rendez-vous
      this.service.startPolling(3000);
      this.service.unreadContacts$.subscribe(contacts => {
        this.unreadContacts = contacts;
      });

      // Nouveau : charger les notifications au démarrage + polling 30s
      this.loadNotifications();
      interval(30000).subscribe(() => this.loadNotifications());
    }
  }

  // ── Récupère l'ID de l'utilisateur connecté depuis le token ──
getCurrentUserId(): number | null {
  try {
    // ✅ Vérifier uniquement le token du type connecté
    if (this.IslaboratoireIn) {
      const l = this.service.userDetailsLaboratoire?.();
      if (l?.id) return Number(l.id);
    }
    if (this.IsMedecinIn) {
      const m = this.service.userDetailsMedecin?.();
      if (m?.id) return Number(m.id);
    }
    if (this.IsPharmacierIn) {
      const ph = this.service.userDetailsPharmacie?.();
      if (ph?.id) return Number(ph.id);
    }
    if (this.IsPatientIn) {
      const p = this.service.userDetailsPatient?.();
      if (p?.id) return Number(p.id);
    }
    return null;
  } catch(e) {
    console.error('getCurrentUserId error =>', e);
    return null;
  }
}

loadNotifications(): void {
  const id   = this.getCurrentUserId();
  const type = this.getCurrentUserType();
  console.log('loadNotifications => id:', id, '| type:', type);
  if (!id || !type) {
    console.warn('STOP: id ou type null, pas dappel API');
    return;
  }
  this.service.getUnreadNotifications(id, type).subscribe({
    next:  (data) => {
      console.log('notifications reçues =>', data);
      this.unreadNotifications = data;
    },
    error: (err) => console.error('Erreur notifications =>', err)
  });
}
  // ── Détermine le type de l'acteur connecté ──
  getCurrentUserType(): string | null {
    if (this.IsMedecinIn)     return 'MEDECIN';
    if (this.IsPatientIn)     return 'PATIENT';
    if (this.IsPharmacierIn)  return 'PHARMACIEN';
    if (this.IslaboratoireIn) return 'LABORATOIRE';
    return null;
  }

  // ── Charge les notifications non lues ──
 

  toggleNotif(): void {
    this.notifOpen = !this.notifOpen;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.notifOpen = false;
    }
  }

  // ── Marquer une notification comme lue ──
  markNotifAsRead(id: number): void {
    this.service.markNotificationAsRead(id).subscribe(() => {
      this.unreadNotifications = this.unreadNotifications.filter(n => n.id !== id);
    });
  }

  // ── Marquer toutes les notifications comme lues ──
  markAllNotifAsRead(): void {
    const id   = this.getCurrentUserId();
    const type = this.getCurrentUserType();
    if (!id || !type) return;

    this.loading = true;
    this.service.markAllNotificationsAsRead(id, type).subscribe({
      next: () => {
        this.unreadNotifications = [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.loading = false;
      }
    });
  }

  // ── Ancien markAsRead pour les rendez-vous (inchangé) ──
  markAsRead(id: number): void {
    this.service.markAsRead(id).subscribe(() => {
      this.unreadContacts = this.unreadContacts.filter(c => c.id !== id);
      this.notifOpen = false;
      this.router.navigate(['/listContact']);
    });
  }

  // ── Ancien markAllAsRead pour les rendez-vous (inchangé) ──
  markAllAsRead(): void {
    this.loading = true;
    this.service.markAllAsRead().subscribe({
      next: () => {
        this.unreadContacts = [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.loading = false;
      }
    });
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/']).then(() => window.location.reload());
  }
}