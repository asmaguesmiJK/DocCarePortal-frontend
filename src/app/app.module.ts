import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';  // ✅ ADD THIS

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';

import { FooterComponent } from './footer/footer.component';
import { HeaderComponent } from './header/header.component';
import { HomeComponent } from './home/home.component';
import { ServiceDetailsComponent } from './service-details/service-details.component';


import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LoginPatientComponent } from './login-patient/login-patient.component';
import { LoginMedecinComponent } from './login-medecin/login-medecin.component';
import { LoginAssuranceComponent } from './login-assurance/login-assurance.component';
import { LoginLaboratoireComponent } from './login-laboratoire/login-laboratoire.component';
import { LoginPharmacieComponent } from './login-pharmacier/login-pharmacier.component';
import { RegisterAssuranceComponent } from './register-assurance/register-assurance.component';
import { RegisterLaboratoireComponent } from './register-laboratoire/register-laboratoire.component';
import { RegisterMedecinComponent } from './register-medecin/register-medecin.component';
import { RegisterPatientComponent } from './register-patient/register-patient.component';
import { RegisterPharmacieComponent } from './register-pharmacie/register-pharmacie.component';
import { OrdonnanceComponent } from './ordonnance/ordonnance.component';
import { AjouterOrdonnanceComponent } from './ajouter-ordonnance/ajouter-ordonnance.component';
import { ListMedecinComponent } from './list-medecin/list-medecin.component';
import { MedcinDetailsComponent } from './medcin-details/medcin-details.component';
import { QRCodeComponent } from 'angularx-qrcode';
import { ChoixComponent } from './choix/choix.component';
import { PriseRendezVousComponent } from './prise-rendez-vous/prise-rendez-vous.component';
import { ConfirmationrendezvousComponent } from './confirmationrendezvous/confirmationrendezvous.component';
import { MedecinRendezvousComponent } from './medecin-rendezvous/medecin-rendezvous.component';
import { EspacePatientComponent } from './espace-patient/espace-patient.component';
import { ListLaboratoireComponent } from './list-laboratoire/list-laboratoire.component';
import { LaboratoiredetailComponent } from './laboratoiredetail/laboratoiredetail.component';
import { ListPharmacierComponent } from './list-pharmacier/list-pharmacier.component';
import { PharmacieDetailComponent } from './pharmacie-detail/pharmacie-detail.component';

import { MedecinOrdonnanceComponent } from './medecin-ordonnance/medecin-ordonnance.component';
import { EspacepharmacieComponent } from './espacepharmacie/espacepharmacie.component';
import { EspacelaboratoireComponent } from './espacelaboratoire/espacelaboratoire.component';
import { AjouterAnalyseComponent } from './ajouter-analyse/ajouter-analyse.component';
import { AnalyseComponent } from './analyse/analyse.component';
import { PaiementComponent } from './paiement/paiement.component';

import { ChatbotComponent } from './chatbot/chatbot.component';
import { FichePatientComponent } from './fiche-patient/fiche-patient.component';
import { ListePatientComponent } from './liste-patient/liste-patient.component';


import { ChatVideoComponent } from './chat-video/chat-video.component';

import { MessageConsultationComponent } from './message-consultation/message-consultation.component';
import { ImageMedicalComponent } from './image-medical/image-medical.component';
import { DemandeRadioComponent } from './demande-radio/demande-radio.component';
import { RadioPatientComponent } from './radio-patient/radio-patient.component';
import { UploadResultatLaboComponentComponent } from './upload-resultat-labo-component/upload-resultat-labo-component.component';
import { ListeLivreurComponent } from './liste-livreur/liste-livreur.component';
import { PatientMedicalProfileComponent } from './patient-medical-profile/patient-medical-profile.component';

import { MedecinMedicalProfileComponent } from './medecin-medical-profile/medecin-medical-profile.component';
import { LaboratoireProfileComponent } from './laboratoire-profile/laboratoire-profile.component';
import { PharmacienProfileComponent } from './pharmacien-profile/pharmacien-profile.component';
import { ForgotPasswordComponent } from './shared/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './shared/reset-password/reset-password.component';



@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    AboutComponent,
    HeaderComponent,
    FooterComponent,
    ContactComponent,
  
    ServiceDetailsComponent,
   
    LoginPatientComponent,
    LoginMedecinComponent,
    LoginAssuranceComponent,
    LoginLaboratoireComponent,
    LoginPharmacieComponent,
    RegisterAssuranceComponent,
    RegisterLaboratoireComponent,
    RegisterMedecinComponent,
    RegisterPatientComponent,
    RegisterPharmacieComponent,
    OrdonnanceComponent,
    AjouterOrdonnanceComponent,
    ListMedecinComponent,
    MedcinDetailsComponent,
    ChoixComponent,
    PriseRendezVousComponent,
    ConfirmationrendezvousComponent,
    MedecinRendezvousComponent,
    EspacePatientComponent,
    ListLaboratoireComponent,
    LaboratoiredetailComponent,
    ListPharmacierComponent,
    PharmacieDetailComponent,
   
    MedecinOrdonnanceComponent,
    EspacepharmacieComponent,
    EspacelaboratoireComponent,
    AjouterAnalyseComponent,
    AnalyseComponent,
    PaiementComponent,
   
    ChatbotComponent,
    FichePatientComponent,
    ListePatientComponent,

    ChatVideoComponent,
  
     MessageConsultationComponent,
        ImageMedicalComponent,
        DemandeRadioComponent,
        RadioPatientComponent,
        UploadResultatLaboComponentComponent,
        ListeLivreurComponent,
        PatientMedicalProfileComponent,
       
        MedecinMedicalProfileComponent,
                LaboratoireProfileComponent,
                PharmacienProfileComponent,
                ForgotPasswordComponent,
                ResetPasswordComponent,
   
    
  
    // ✅ FIXED NAME
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    QRCodeComponent  // ✅ ADD THIS for ngClass and common directives
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }