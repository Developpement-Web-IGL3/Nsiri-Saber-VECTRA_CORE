import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Message, MessagePerson, SendMessageInput } from './message.models';

@Injectable({ providedIn: 'root' })
export class MessageService {
  private readonly http = inject(HttpClient);

  people() {
    return this.http.get<MessagePerson[]>('/api/messages/people');
  }
  inbox() {
    return this.http.get<Message[]>('/api/messages/inbox');
  }
  sent() {
    return this.http.get<Message[]>('/api/messages/sent');
  }
  send(input: SendMessageInput) {
    return this.http.post<Message>('/api/messages', input);
  }
  markRead(id: number) {
    return this.http.patch<Message>(`/api/messages/${id}/read`, {});
  }
}
