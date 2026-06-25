import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-paiement',
  templateUrl: './paiement.component.html',
  styleUrls: ['./paiement.component.css']
})
export class PaiementComponent {

  paymentHandler: any = null;
  invoiceGenerated: boolean = false;
  id: any;
 livraisonId: any; // ✅ ajout
  constructor(
    private route: ActivatedRoute,
    private service: CrudService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.id = params['rdvId'];
      this.livraisonId = params['livraisonId'];
    });
    this.invokeStripe();
  }

  makePayment() {
  const rdvId = String(this.id);
    const livraisonId = this.livraisonId;

  const paymentHandler = (<any>window).StripeCheckout.configure({
    key: 'pk_test_51ORfw8CGCz5RXlZeoe3XDe37HmmqpZVdoHzeTdv6BwUbc2FN7TshEC3TQJeGrDQPE1oBRYJHeXUPDPqoUvwRZsAb00g0HXBiwp',
    locale: 'auto',
   token: (stripeToken: any) => {
     if (livraisonId) {
          console.log('✅ Stripe OK, appel backend pour livraisonId:', livraisonId);
          this.service.marquerLivraisonPayee(Number(livraisonId)).subscribe({
            next: (res) => {
              console.log('✅ Paiement livraison sauvegardé:', res);
              Swal.fire({
                icon: 'success',
                title: 'Paiement réussi !',
                text: 'Votre livraison a été payée.',
              }).then(() => {
                this.router.navigate(['/espace-patient']);
              });
            },
            error: (err) => {
              console.error('❌ Erreur paiement livraison:', err.status, err.url);
            }
          });
          return;
        }
  console.log('✅ Stripe OK, appel backend pour rdvId:', rdvId);
  
  this.service.marquerPaye(Number(rdvId)).subscribe({
    next: (res) => {
      console.log('✅ Paiement sauvegardé en base:', res);
      localStorage.setItem('paye_rdv_' + rdvId, 'true');
      Swal.fire({
        icon: 'success',
        title: 'Paiement réussi !',
        text: 'Votre paiement a été validé.',
      }).then(() => {
        this.router.navigate(['/espace-patient']);
      });
    },
    error: (err) => {
      console.error('❌ Erreur marquerPaye:', err.status, err.url);
    }
  });
}
  });

  paymentHandler.open({
    name: livraisonId ? 'Livraison pharmacie' : 'Consultation médicale', // ✅ ajout
      description: livraisonId ? 'Paiement livraison' : 'Paiement consultation', // ✅ ajout
    amount: 5000,
    currency: 'eur',
  });
}

  // ✅ Juste charger le script, sans logique
  invokeStripe() {
    if (!window.document.getElementById('stripe-script')) {
      const script = window.document.createElement('script');
      script.id = 'stripe-script';
      script.type = 'text/javascript';
      script.src = 'https://checkout.stripe.com/checkout.js';
      window.document.body.appendChild(script);
    }
  }
}