import { AfterViewInit, Component } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
// إعلان المتغيرات العالمية
declare var $: any;
declare var Swiper: any;
declare var WOW: any;

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css']
})
export class AboutComponent implements AfterViewInit {
listeMedecin: any[] = [];
listePharmacien: any[] = [];
listePatient: any[] = [];
medecin: any;
  ngAfterViewInit(): void {
    this.loadPlugins();
    
  }
  constructor(private serviece:CrudService) { }
testimonials = [
  {
    texte: "Grâce à DocCarePortal, j'ai pu consulter un cardiologue depuis mon domicile à Sfax sans me déplacer à Tunis. La prise de rendez-vous en ligne est intuitive et la consultation par chat était très professionnelle. Un vrai gain de temps !",
    image: "assets/img/testimonial/testi_2_1.png"
  },
  {
    texte: "En tant que médecin généraliste, DocCarePortal a révolutionné ma pratique. La gestion du calendrier en temps réel, les consultations par chat sécurisé et l'accès aux dossiers médicaux via QR code me font gagner un temps précieux chaque jour.",
    image: "assets/img/testimonial/testi_2_2.png"
  },
  {
    texte: "La coordination entre les médecins et les pharmacies via DocCarePortal est devenue beaucoup plus rapide et efficace. Les patients bénéficient d’un meilleur suivi médical.",
    image: "assets/img/testimonial/testi_2_3.png"
  },
  {
    texte: "La transmission sécurisée des résultats médicaux et des dossiers patients nous donne une confiance totale dans la confidentialité et la rapidité des échanges.",
    image: "assets/img/testimonial/testi_2_4.png"
  },
  {
    texte: "J'ai demandé des analyses médicales directement via la plateforme et j'ai reçu mes résultats rapidement. Tout le processus était simple et sécurisé.",
    image: "assets/img/testimonial/testi_2_5.png"
  },
  {
    texte: "Le paiement en ligne et la gestion automatique des rendez-vous ont énormément simplifié mon expérience avec les services médicaux.",
    image: "assets/img/testimonial/testi_2_6.png"
  }
];
  // تحميل السكريبتات الخارجية واحد واحد
  async loadPlugins(): Promise<void> {
    const scripts: string[] = [
      'assets/js/vendor/jquery-3.7.1.min.js',
      'assets/js/bootstrap.bundle.min.js',
      'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/wow/1.1.2/wow.min.js',
      'assets/js/app.min.js',
      'assets/js/main.js'
    ];

    for (const src of scripts) {
      await this.loadScript(src);
    }

    this.initPlugins();
  }

  // دالة مساعدة لتحميل سكريبت واحد
  loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => reject(`Error loading script ${src}`);
      document.body.appendChild(script);
    });
  }

  // تهيئة السكريبتات بعد التحميل
  initPlugins(): void {
    // WOW.js
    if (typeof WOW !== 'undefined') {
      new WOW().init();
    }

    // Swiper Slider
   

    // jQuery: التعامل مع الـ tabs و testimonials
 
  }
   ngOnInit(): void {

  

  this.serviece.getMedecins().subscribe((data: any) => {
    this.listeMedecin = data;
  });

  this.serviece.getPharmacies().subscribe((data: any) => {
    this.listePharmacien = data;
  });

  this.serviece.getPatients().subscribe((data: any) => {
    this.listePatient = data;
  });

}
}