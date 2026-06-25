import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { FooterComponent } from './footer/footer.component';
import { HeaderComponent } from './header/header.component';
import { HomeComponent } from './home/home.component';

import { ServiceDetailsComponent } from './service-details/service-details.component';

import { LoginPatientComponent } from './login-patient/login-patient.component';  // ✅ FIXED IMPORT
import { LoginMedecinComponent } from './login-medecin/login-medecin.component'; 
import { LoginAssuranceComponent } from './login-assurance/login-assurance.component'; 
import { LoginLaboratoireComponent } from './login-laboratoire/login-laboratoire.component';  // ✅ FIXED IMPORT
import { RegisterAssuranceComponent } from './register-assurance/register-assurance.component';
import { RegisterLaboratoireComponent } from './register-laboratoire/register-laboratoire.component';
import { RegisterMedecinComponent } from './register-medecin/register-medecin.component';
import { LoginPharmacieComponent } from './login-pharmacier/login-pharmacier.component';
import { RegisterPatientComponent } from './register-patient/register-patient.component';
import { RegisterPharmacieComponent } from './register-pharmacie/register-pharmacie.component';


import { OrdonnanceComponent } from './ordonnance/ordonnance.component';
import { AjouterOrdonnanceComponent } from './ajouter-ordonnance/ajouter-ordonnance.component';
import { ListMedecinComponent } from './list-medecin/list-medecin.component';
import { MedcinDetailsComponent } from './medcin-details/medcin-details.component';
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
import{ AnalyseComponent } from './analyse/analyse.component';
import { PaiementComponent } from './paiement/paiement.component';

import { ChatbotComponent } from './chatbot/chatbot.component';
import { FichePatientComponent } from './fiche-patient/fiche-patient.component';
import { ListePatientComponent } from './liste-patient/liste-patient.component';


import { ChatVideoComponent } from './chat-video/chat-video.component';
import { MessageConsultationComponent } from './message-consultation/message-consultation.component';
import { ImageMedicalComponent} from './image-medical/image-medical.component';
import { DemandeRadioComponent } from './demande-radio/demande-radio.component';
import { RadioPatientComponent } from './radio-patient/radio-patient.component';
import { UploadResultatLaboComponentComponent } from './upload-resultat-labo-component/upload-resultat-labo-component.component';
import { ListeLivreurComponent } from './liste-livreur/liste-livreur.component';

import { PatientMedicalProfileComponent } from './patient-medical-profile/patient-medical-profile.component';
import { MedecinMedicalProfileComponent } from './medecin-medical-profile/medecin-medical-profile.component';
import { LaboratoireProfileComponent } from './laboratoire-profile/laboratoire-profile.component';  // ✅ ADDED IMPORT FOR LABORATOIRE PROFILE
import { PharmacienProfileComponent } from './pharmacien-profile/pharmacien-profile.component';  // ✅ ADDED IMPORT FOR PHARMACIE PROFILE
import { ForgotPasswordComponent } from './shared/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './shared/reset-password/reset-password.component';
// ✅ FIXED IMPORT
const routes: Routes = [

  // الصفحة الرئيسية
  { path: '', component: HomeComponent },
  
  // ✅ REMOVED DUPLICATE EMPTY PATH - was causing conflict
  { path: 'login', component: LoginPatientComponent },  // ✅ Use specific path or remove if not needed
  
  { path: 'about', component: AboutComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'header', component: HeaderComponent },
  { path: 'footer', component: FooterComponent },
 
  { path: 'service-details', component: ServiceDetailsComponent },
 
  {path: 'login-patient', component: LoginPatientComponent}, 
  {path: 'login-medecin', component: LoginMedecinComponent},
  {path: 'login-responsableassurance', component: LoginAssuranceComponent},
  {path: 'login-responsablelaboratoire', component: LoginLaboratoireComponent},
  {path: 'register-responsableassurance', component: RegisterAssuranceComponent},
  {path: 'register-responsablelaboratoire', component: RegisterLaboratoireComponent} ,
  {path: 'register-responsablemedecin', component: RegisterMedecinComponent} , 
  {path: 'login-responsablepharmacie', component: LoginPharmacieComponent} ,
  {path: 'register-responsablepatient', component: RegisterPatientComponent},
  {path: 'register-responsablepharmacie', component: RegisterPharmacieComponent} ,
  {path:'login-pharmacie', component: LoginPharmacieComponent} ,
  {path:'ordonnance',component:OrdonnanceComponent},
{path:'ajouterordonnace',component:AjouterOrdonnanceComponent},
{path:'listmedecin',component:ListMedecinComponent},
{ path: 'medecindetail/:id', component: MedcinDetailsComponent },
{path:'choix',component:ChoixComponent},
{path:'prise-rendez-vous',component:PriseRendezVousComponent},
{path:'confirmationrendezvous',component:ConfirmationrendezvousComponent},
{path:'medecin-rendezvous',component:MedecinRendezvousComponent},
{path:'espace-patient',component:EspacePatientComponent}, // ✅ ADDED PATH FOR REGISTER PATIENT
{path:'listlaboratoire',component:ListLaboratoireComponent}, // ✅ ADDED PATH FOR LIST LABORATOIRE
{path:'laboratoiredetail/:id',component:LaboratoiredetailComponent},
{path:'listpharmacie',component:ListPharmacierComponent}, // ✅ ADDED PATH FOR LIST PHARMACIE
{path:'pharmacie-detail/:id',component:PharmacieDetailComponent}, 

  {path:'medecin-ordonnance',component:MedecinOrdonnanceComponent},
   // ✅ ADDED PATH FOR MEDECIN ORDONNANCE
  // ✅ ADDED PATH FOR REGISTER LABORATOIRE
  // لو كتب user رابط غالط يرجعو للhome
  {path:'espace-pharmacie', component: EspacepharmacieComponent},
  {path:'espace-laboratoire', component: EspacelaboratoireComponent},
  {path:'ajouter-analyse', component: AjouterAnalyseComponent},
  {path:'list-analyse', component: AnalyseComponent},
  {path:'paiement', component: PaiementComponent},
  
 
  {path:'chatbot', component: ChatbotComponent},
  {path:'fiche-patient/:patientId', component: FichePatientComponent}, // ✅ ADDED PATH FOR FICHE PATIENT WITH PARAMETER
 // Make sure it matches exactly:


{path:'liste-patient', component: ListePatientComponent}, 
{path:'chat-video', component: ChatVideoComponent},
// ✅ ADDED PATH FOR LISTE PATIENT
  { path: 'consultation/messages/:consultationId',component: MessageConsultationComponent },

   { path: 'image-medical', component: ImageMedicalComponent },
   {path: 'demande-radio', component: DemandeRadioComponent},
   {path: 'radio-patient', component: RadioPatientComponent},
   {path: 'upload-resultat-labo', component: UploadResultatLaboComponentComponent},
  { path: 'liste-livreur', component: ListeLivreurComponent },
  {
  path: 'patient-medical-profile',

  component: PatientMedicalProfileComponent
},
{path: 'medecin-medical-profile', component: MedecinMedicalProfileComponent},
{path: 'laboratoire-medical-profile', component: LaboratoireProfileComponent},
{path: 'pharmacie-medical-profile', component: PharmacienProfileComponent} ,
{path: 'forgot-password', component: ForgotPasswordComponent},
{path: 'reset-password', component: ResetPasswordComponent},
// ✅ ADDED PATH FOR LABORATOIRE MEDICAL PROFILE
  { path: '**', redirectTo: '' }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }