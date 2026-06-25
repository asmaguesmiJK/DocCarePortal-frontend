import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatResponse {
  intent?: string;
  source?: string;
  response: string;
  project_data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  // Flask API
  private apiUrl = 'http://127.0.0.1:5000/chat';

  constructor(private http: HttpClient) {}

  sendMessage(message: string, patientId?: number): Observable<ChatResponse> {
    const body: any = {
      message: message
    };

    // نبعث patient_id فقط إذا موجود
    if (patientId !== undefined && patientId !== null) {
      body.patient_id = patientId;
    }

    return this.http.post<ChatResponse>(this.apiUrl, body);
  }
}