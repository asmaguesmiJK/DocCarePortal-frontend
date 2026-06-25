import { Component, OnInit } from '@angular/core';
import { ChatbotService } from '../serviece/chatbot.service';
import { CrudService } from '../serviece/crud.service';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit {
isOpen = false;
hasNewMessage = true;

toggleChat() {
  this.isOpen = !this.isOpen;
  this.hasNewMessage = false;
}
  messages: ChatMessage[] = [];
  userInput: string = '';
  loading: boolean = false;

  patientId?: number;

  constructor(
    private chatbotService: ChatbotService,
    private crudService: CrudService
  ) {}

  ngOnInit(): void {
    try {
      const patient = this.crudService.userDetailsPatient();

      if (patient && patient.id) {
        this.patientId = patient.id;
      }
    } catch (e) {
      console.log('Aucun patient connecté');
    }

    this.messages.push({
      sender: 'bot',
      text: 'أهلاً 👋 أنا chatbot متاع النظام الطبي. كيفاش نعاونك؟'
    });
  }

  sendMessage(): void {
    const msg = this.userInput.trim();

    if (!msg) return;

    this.messages.push({
      sender: 'user',
      text: msg
    });

    this.loading = true;

    this.chatbotService.sendMessage(msg, this.patientId).subscribe({
      next: (res) => {
        this.messages.push({
          sender: 'bot',
          text: res.response
        });

        this.loading = false;
      },

      error: (err) => {
        this.messages.push({
          sender: 'bot',
          text: 'صار مشكل في الاتصال بالـ chatbot.'
        });

        this.loading = false;
        console.error(err);
      }
    });

    this.userInput = '';
  }
}