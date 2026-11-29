import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MessageService } from './message.service';

describe('MessageService', () => {
  let service: MessageService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MessageService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads people and the inbox and sent folders from their API endpoints', () => {
    service.people().subscribe();
    http.expectOne({ method: 'GET', url: '/api/messages/people' }).flush([]);
    service.inbox().subscribe();
    http.expectOne({ method: 'GET', url: '/api/messages/inbox' }).flush([]);
    service.sent().subscribe();
    http.expectOne({ method: 'GET', url: '/api/messages/sent' }).flush([]);
  });

  it('sends a message and marks a received message as read', () => {
    const input = { recipientId: 12, sujet: 'Planning', contenu: 'Bonjour' };
    service.send(input).subscribe();
    const send = http.expectOne({ method: 'POST', url: '/api/messages' });
    expect(send.request.body).toEqual(input);
    send.flush({ id: 2 });

    service.markRead(2).subscribe();
    const read = http.expectOne({ method: 'PATCH', url: '/api/messages/2/read' });
    expect(read.request.body).toEqual({});
    read.flush({ id: 2, luAt: '2026-11-29T12:00:00.000Z' });
  });
});
