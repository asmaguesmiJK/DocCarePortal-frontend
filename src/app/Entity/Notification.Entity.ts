export interface Notification {
  id: number;
  recipientId: number;
  recipientType: 'PATIENT' | 'MEDECIN' | 'PHARMACIEN' | 'LABORATOIRE' | 'RADIOLOGIE';
  type: string;
  message: string;
  relatedEntityId?: number;
  isRead: boolean;
  createdAt: string;
}