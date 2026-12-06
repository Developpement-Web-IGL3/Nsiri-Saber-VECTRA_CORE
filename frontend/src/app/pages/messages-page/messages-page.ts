import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Message, MessagePerson, SendMessageInput } from '../../core/messages/message.models';
import { MessageService } from '../../core/messages/message.service';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18

type MessageFolder = 'inbox' | 'sent';

@Component({
  selector: 'app-messages-page',
<<<<<<< HEAD
  imports: [DatePipe, ReactiveFormsModule, TranslatePipe],
=======
  imports: [DatePipe, ReactiveFormsModule],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './messages-page.html',
  styleUrl: './messages-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessagesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(MessageService);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  readonly folder = signal<MessageFolder>('inbox');
  readonly inboxMessages = signal<Message[]>([]);
  readonly sentMessages = signal<Message[]>([]);
  readonly people = signal<MessagePerson[]>([]);
  readonly selected = signal<Message | null>(null);
  readonly loading = signal(true);
  readonly peopleLoading = signal(false);
  readonly sending = signal(false);
  readonly composing = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly visibleMessages = computed(() =>
    this.folder() === 'inbox' ? this.inboxMessages() : this.sentMessages(),
  );
  readonly unreadCount = computed(
    () => this.inboxMessages().filter((message) => message.luAt === null).length,
  );

  readonly form = this.fb.nonNullable.group({
    recipientId: [0, [Validators.required, Validators.min(1)]],
    sujet: ['', [Validators.required, Validators.maxLength(160)]],
    contenu: ['', [Validators.required, Validators.maxLength(10_000)]],
  });

  ngOnInit(): void {
    this.loadFolder('inbox');
    this.loadPeople();
  }

  loadFolder(folder: MessageFolder): void {
    this.folder.set(folder);
    this.selected.set(null);
    this.error.set('');
    this.loading.set(true);
    const request = folder === 'inbox' ? this.service.inbox() : this.service.sent();
    request
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (messages) =>
          folder === 'inbox' ? this.inboxMessages.set(messages) : this.sentMessages.set(messages),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  setFolder(folder: MessageFolder): void {
    if (folder === this.folder()) return;
    this.notice.set('');
    this.loadFolder(folder);
  }

  loadPeople(): void {
    this.peopleLoading.set(true);
    this.service
      .people()
      .pipe(finalize(() => this.peopleLoading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (people) => this.people.set(people),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  openMessage(message: Message): void {
    this.selected.set(message);
    this.error.set('');
    if (this.folder() !== 'inbox' || message.luAt !== null) return;
    this.service
      .markRead(message.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.inboxMessages.update((items) =>
            items.map((item) => (item.id === updated.id ? updated : item)),
          );
          if (this.selected()?.id === updated.id) this.selected.set(updated);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  openComposer(): void {
    this.error.set('');
    this.notice.set('');
    this.form.reset({ recipientId: 0, sujet: '', contenu: '' });
    this.composing.set(true);
    if (!this.people().length) this.loadPeople();
  }

  closeComposer(): void {
    this.composing.set(false);
    this.form.reset({ recipientId: 0, sujet: '', contenu: '' });
  }

  send(): void {
    this.error.set('');
    this.notice.set('');
    this.form.markAllAsTouched();
    const raw = this.form.getRawValue();
    if (this.form.invalid || !raw.sujet.trim() || !raw.contenu.trim()) {
      this.error.set('Choisissez un destinataire et renseignez l’objet et le message.');
      return;
    }
    const payload: SendMessageInput = {
      recipientId: Number(raw.recipientId),
      sujet: raw.sujet.trim(),
      contenu: raw.contenu.trim(),
    };
    this.sending.set(true);
    this.service
      .send(payload)
      .pipe(finalize(() => this.sending.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (message) => {
          this.closeComposer();
<<<<<<< HEAD
          this.notice.set(
            this.i18n.translate('Message envoyé à {name}.', {
              name: message.recipient.nomComplet,
            }),
          );
=======
          this.notice.set(`Message envoyé à ${message.recipient.nomComplet}.`);
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
          this.loadFolder('sent');
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
