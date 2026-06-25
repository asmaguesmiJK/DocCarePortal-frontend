import { AfterViewChecked, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Message } from '../Entity/message.entity';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, interval, switchMap } from 'rxjs';
import { CrudService } from '../serviece/crud.service';

@Component({
  selector: 'app-message-consultation',
  templateUrl: './message-consultation.component.html',
  styleUrls: ['./message-consultation.component.css']
})
export class MessageConsultationComponent implements OnInit, OnDestroy, AfterViewChecked {

  @ViewChild('chatBox') chatBox!: ElementRef;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  consultationId!: number;

  messages: Message[] = [];
  newMessage = '';

  isSending = false;
  isUploadingFile = false;

  isMedecinIn = false;
  isPatientIn = false;

  myId = 0;
  myType: 'PATIENT' | 'MEDECIN' = 'PATIENT';

  shouldScroll = false;
  private pollSub?: Subscription;

  attachedFile: File | null = null;
  attachedPreviewUrl: string | null = null;

  constructor(
    private service: CrudService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

ngOnInit() {
 const id = this.route.snapshot.paramMap.get('consultationId');

this.consultationId = id ? Number(id) : NaN;

if (!this.consultationId || isNaN(this.consultationId)) {
  console.error('Consultation ID invalide');
  return;
}

  this.isMedecinIn = this.service.isMedecinIn();
  this.isPatientIn = this.service.isPatientIn();

  if (this.isMedecinIn) {
    const details = this.service.userDetailsPatient();
    this.myId = details?.id ?? 0;
    this.myType = 'MEDECIN';
  } else if (this.isPatientIn) {
    const details = this.service.userDetailsPatient();
    this.myId = details?.id ?? 0;
    this.myType = 'PATIENT';
  } else {
    alert('Vous devez vous connecter');
    this.router.navigate(['/login']);
    return;
  }

  this.chargerMessages();

  this.service.markMessagesReadByConsultation(this.consultationId, this.myType)
    .subscribe({ error: () => {} });

  this.pollSub = interval(4000).pipe(
    switchMap(() => this.service.getMessagesByConsultation(this.consultationId))
  ).subscribe({
    next: (msgs) => {
      if (msgs.length !== this.messages.length) {
        this.messages = msgs;
        this.shouldScroll = true;

        this.service.markMessagesReadByConsultation(this.consultationId, this.myType)
          .subscribe({ error: () => {} });
      }
    },
    error: () => {}
  });
}

  ngOnDestroy() {
    this.pollSub?.unsubscribe();

    if (this.attachedPreviewUrl) {
      URL.revokeObjectURL(this.attachedPreviewUrl);
    }
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  chargerMessages() {
    this.service.getMessagesByConsultation(this.consultationId).subscribe({
      next: (msgs) => {
        this.messages = msgs;
        this.shouldScroll = true;
      },
      error: (err) => {
        console.log('Erreur chargement messages', err);
      }
    });
  }

  envoyerMessage() {
    const contenu = this.newMessage.trim();

    if (!contenu || this.isSending) return;

    this.isSending = true;

    this.service.envoyerMessageConsultation(
      this.consultationId,
      contenu,
      this.myType,
      this.myId
    ).subscribe({
      next: (msg) => {
        this.messages.push(msg);
        this.newMessage = '';
        this.isSending = false;
        this.shouldScroll = true;
      },
      error: (err) => {
        console.log('Erreur envoi message', err);
        this.isSending = false;
        alert('Message non envoyé');
      }
    });
  }

  onAttachClick() {
    this.fileInput.nativeElement.value = '';
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files?.length) return;

    const file = input.files[0];

    const allowed = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/ogg',
      'application/pdf'
    ];

    if (!allowed.includes(file.type)) {
      alert('Type non supporté');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      alert('Fichier trop grand. Maximum 50 Mo');
      return;
    }

    if (this.attachedPreviewUrl) {
      URL.revokeObjectURL(this.attachedPreviewUrl);
    }

    this.attachedFile = file;
    this.attachedPreviewUrl = URL.createObjectURL(file);
    this.cdr.detectChanges();
  }

  envoyerFichier() {
    if (!this.attachedFile || this.isUploadingFile) return;

    this.isUploadingFile = true;

    const caption = this.newMessage.trim();

    this.service.envoyerMessageFichierConsultation(
      this.consultationId,
      this.myType,
      this.myId,
      this.attachedFile,
      caption
    ).subscribe({
      next: (msg) => {
        this.messages.push(msg);

        this.newMessage = '';
        this.removeAttachment();

        this.isUploadingFile = false;
        this.shouldScroll = true;
      },
      error: (err) => {
        console.log('Erreur envoi fichier', err);
        this.isUploadingFile = false;
        alert('Fichier non envoyé');
      }
    });
  }

  removeAttachment() {
    if (this.attachedPreviewUrl) {
      URL.revokeObjectURL(this.attachedPreviewUrl);
    }

    this.attachedFile = null;
    this.attachedPreviewUrl = null;
  }

  supprimerMessage(msg: Message, index: number) {
    if (!confirm('Supprimer ce message ?')) return;

    this.service.supprimerMessage(msg.id).subscribe({
      next: () => {
        this.messages.splice(index, 1);
      },
      error: (err) => {
        console.log('Erreur suppression message', err);
        alert('Impossible de supprimer');
      }
    });
  }

  supprimerConversation() {
    if (!confirm('Supprimer toute la conversation ?')) return;

    this.service.supprimerConversationConsultation(this.consultationId).subscribe({
      next: () => {
        this.messages = [];
      },
      error: (err) => {
        console.log('Erreur suppression conversation', err);
        alert('Impossible de supprimer la conversation');
      }
    });
  }

  isMyMessage(msg: Message): boolean {
    return msg.expediteurType === this.myType && msg.expediteurId === this.myId;
  }

  isImageMessage(msg: Message): boolean {
    return msg.typeMedia === 'IMAGE';
  }

  isVideoMessage(msg: Message): boolean {
    return msg.typeMedia === 'VIDEO';
  }

  isPdfMessage(msg: Message): boolean {
    return msg.typeMedia === 'PDF';
  }

  resolveUrl(url: string | undefined): string {
    if (!url) return '';
    if (url.startsWith('blob:') || url.startsWith('http')) return url;
    return url;
  }

  downloadFile(url: string, filename?: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'fichier';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();

      if (this.attachedFile) {
        this.envoyerFichier();
      } else {
        this.envoyerMessage();
      }
    }
  }

  scrollToBottom() {
    try {
      this.chatBox.nativeElement.scrollTop = this.chatBox.nativeElement.scrollHeight;
    } catch {}
  }

  formatTime(dateStr: string | undefined): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getSenderLabel(msg: Message): string {
    return msg.expediteurType === 'MEDECIN' ? 'Médecin' : 'Patient';
  }

  goBack() {
    if (this.isMedecinIn) {
      this.router.navigate(['/medecin/consultations']);
    } else {
      this.router.navigate(['/patient/consultations']);
    }
  }
}
