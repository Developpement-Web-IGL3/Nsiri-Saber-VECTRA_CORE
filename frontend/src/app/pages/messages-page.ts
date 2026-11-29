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
import { Message, MessagePerson, SendMessageInput } from '../core/messages/message.models';
import { MessageService } from '../core/messages/message.service';

type MessageFolder = 'inbox' | 'sent';

@Component({
  selector: 'app-messages-page',
  imports: [DatePipe, ReactiveFormsModule],
  template: `
    <main class="min-h-[70vh] text-slate-100">
      <header class="flex flex-wrap items-end justify-between gap-5 border-b border-slate-800 pb-6">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[.2em] text-cyan-300">
            ÉQUIPE · MESSAGERIE
          </p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight">Messagerie interne</h1>
          <p class="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Échangez des messages privés avec les membres actifs de votre entreprise.
          </p>
        </div>
        <button
          type="button"
          class="min-h-11 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          (click)="openComposer()"
        >
          Nouveau message
        </button>
      </header>

      @if (error()) {
        <div
          class="mt-5 rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
          role="alert"
        >
          {{ error() }}
        </div>
      }
      @if (notice()) {
        <div
          class="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
          role="status"
        >
          {{ notice() }}
        </div>
      }

      @if (composing()) {
        <section
          class="mt-6 rounded-2xl border border-cyan-900/70 bg-slate-900/65 p-5 sm:p-7"
          aria-labelledby="compose-heading"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[.16em] text-cyan-300">
                NOUVEL ÉCHANGE
              </p>
              <h2 id="compose-heading" class="mt-2 text-xl font-semibold">Composer un message</h2>
            </div>
            <button
              type="button"
              class="min-h-10 rounded-lg px-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              (click)="closeComposer()"
            >
              Fermer
            </button>
          </div>
          <form class="mt-6 grid gap-5" [formGroup]="form" (ngSubmit)="send()" novalidate>
            <label class="block text-sm font-medium text-slate-300"
              >Destinataire<span class="text-rose-300" aria-hidden="true"> *</span>
              <select formControlName="recipientId" class="field">
                <option [ngValue]="0" disabled>Choisir un membre actif</option>
                @for (person of people(); track person.id) {
                  <option [ngValue]="person.id">
                    {{ person.nomComplet }} · {{ person.username }}
                  </option>
                }
              </select>
              @if (!people().length && !peopleLoading()) {
                <span class="mt-1 block text-xs text-slate-500"
                  >Aucun autre membre actif n’est disponible.</span
                >
              }
            </label>
            <label class="block text-sm font-medium text-slate-300"
              >Objet<span class="text-rose-300" aria-hidden="true"> *</span>
              <input formControlName="sujet" class="field" maxlength="160" autocomplete="off" />
              @if (form.controls.sujet.touched && form.controls.sujet.invalid) {
                <span class="mt-1 block text-xs text-rose-300"
                  >L’objet est requis (160 caractères maximum).</span
                >
              }
            </label>
            <label class="block text-sm font-medium text-slate-300"
              >Message<span class="text-rose-300" aria-hidden="true"> *</span>
              <textarea
                formControlName="contenu"
                class="field min-h-40 resize-y"
                maxlength="10000"
              ></textarea>
              @if (form.controls.contenu.touched && form.controls.contenu.invalid) {
                <span class="mt-1 block text-xs text-rose-300"
                  >Le message est requis (10 000 caractères maximum).</span
                >
              }
            </label>
            <footer class="flex flex-wrap justify-end gap-3 border-t border-slate-800 pt-5">
              <button
                type="button"
                class="min-h-11 rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:border-slate-500 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-300"
                (click)="closeComposer()"
              >
                Annuler
              </button>
              <button
                type="submit"
                class="min-h-11 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                [disabled]="sending() || peopleLoading() || !people().length"
              >
                {{ sending() ? 'Envoi…' : 'Envoyer le message' }}
              </button>
            </footer>
          </form>
        </section>
      }

      <section
        class="mt-6 grid gap-4 lg:grid-cols-[minmax(17rem,.78fr)_minmax(0,1.22fr)]"
        aria-label="Messages"
      >
        <div class="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
          <div
            class="flex border-b border-slate-800 p-2"
            role="group"
            aria-label="Dossiers de messagerie"
          >
            <button
              type="button"
              class="min-h-10 flex-1 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              [class.bg-slate-800]="folder() === 'inbox'"
              [class.text-white]="folder() === 'inbox'"
              [class.text-slate-400]="folder() !== 'inbox'"
              [attr.aria-pressed]="folder() === 'inbox'"
              (click)="setFolder('inbox')"
            >
              Réception
              @if (unreadCount()) {
                <span class="ml-1 rounded-full bg-cyan-950 px-2 py-0.5 text-xs text-cyan-200">{{
                  unreadCount()
                }}</span>
              }
            </button>
            <button
              type="button"
              class="min-h-10 flex-1 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              [class.bg-slate-800]="folder() === 'sent'"
              [class.text-white]="folder() === 'sent'"
              [class.text-slate-400]="folder() !== 'sent'"
              [attr.aria-pressed]="folder() === 'sent'"
              (click)="setFolder('sent')"
            >
              Envoyés
            </button>
          </div>

          @if (loading()) {
            <p class="px-5 py-12 text-center text-sm text-slate-400" role="status">
              Chargement des messages…
            </p>
          } @else if (!visibleMessages().length) {
            <div class="px-5 py-12 text-center">
              <p class="font-medium">
                {{
                  folder() === 'inbox'
                    ? 'Votre boîte de réception est vide'
                    : 'Aucun message envoyé'
                }}
              </p>
              <p class="mt-2 text-sm leading-5 text-slate-400">
                {{
                  folder() === 'inbox'
                    ? 'Les nouveaux messages apparaîtront ici.'
                    : 'Les messages envoyés apparaîtront ici.'
                }}
              </p>
            </div>
          } @else {
            <ul class="divide-y divide-slate-800">
              @for (message of visibleMessages(); track message.id) {
                <li>
                  <button
                    type="button"
                    class="block min-h-24 w-full border-l-2 border-transparent px-4 py-4 text-left transition hover:bg-slate-800/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-300"
                    [class.bg-slate-800/70]="selected()?.id === message.id"
                    [class.border-cyan-400]="selected()?.id === message.id"
                    (click)="openMessage(message)"
                    [attr.aria-label]="
                      (folder() === 'inbox'
                        ? 'Message de ' + message.sender.nomComplet
                        : 'Message à ' + message.recipient.nomComplet) +
                      ': ' +
                      message.sujet
                    "
                  >
                    <div class="flex items-start justify-between gap-3">
                      <p
                        class="truncate text-sm font-semibold"
                        [class.text-white]="folder() === 'sent' || message.luAt !== null"
                        [class.text-cyan-100]="folder() === 'inbox' && message.luAt === null"
                      >
                        {{
                          folder() === 'inbox'
                            ? message.sender.nomComplet
                            : message.recipient.nomComplet
                        }}
                      </p>
                      <time
                        class="shrink-0 text-[11px] text-slate-500"
                        [dateTime]="message.createdAt"
                        >{{ message.createdAt | date: 'short' }}</time
                      >
                    </div>
                    <p
                      class="mt-2 truncate text-sm"
                      [class.font-semibold]="folder() === 'inbox' && message.luAt === null"
                    >
                      {{ message.sujet }}
                    </p>
                    <p class="mt-1 truncate text-xs text-slate-500">{{ message.contenu }}</p>
                    @if (folder() === 'inbox' && message.luAt === null) {
                      <span
                        class="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-cyan-300"
                        ><span class="size-1.5 rounded-full bg-cyan-300" aria-hidden="true"></span
                        >Non lu</span
                      >
                    }
                  </button>
                </li>
              }
            </ul>
          }
        </div>

        <article
          class="min-h-72 min-w-0 rounded-2xl border border-slate-800 bg-slate-900/40 p-5 sm:p-7"
          aria-live="polite"
        >
          @if (selected(); as message) {
            <header class="border-b border-slate-800 pb-5">
              <p class="text-xs font-semibold uppercase tracking-[.16em] text-cyan-300">
                {{ folder() === 'inbox' ? 'MESSAGE REÇU' : 'MESSAGE ENVOYÉ' }}
              </p>
              <h2 class="mt-2 break-words text-2xl font-semibold">{{ message.sujet }}</h2>
              <div class="mt-4 grid gap-1 text-sm text-slate-400">
                <p>
                  De :
                  <span class="text-slate-200"
                    >{{ message.sender.nomComplet }} · {{ message.sender.username }}</span
                  >
                </p>
                <p>
                  À :
                  <span class="text-slate-200"
                    >{{ message.recipient.nomComplet }} · {{ message.recipient.username }}</span
                  >
                </p>
                <p class="mt-1 text-xs text-slate-500">{{ message.createdAt | date: 'medium' }}</p>
              </div>
            </header>
            <p class="whitespace-pre-wrap break-words py-6 text-sm leading-7 text-slate-200">
              {{ message.contenu }}
            </p>
            @if (message.luAt) {
              <p class="border-t border-slate-800 pt-3 text-xs text-slate-500">
                Lu le {{ message.luAt | date: 'short' }}
              </p>
            }
          } @else {
            <div class="grid min-h-60 place-items-center text-center">
              <div>
                <span
                  class="mx-auto grid size-12 place-items-center rounded-2xl border border-slate-700 bg-slate-950 font-mono text-sm text-cyan-200"
                  aria-hidden="true"
                  >M</span
                >
                <h2 class="mt-4 text-lg font-semibold">Choisissez un message</h2>
                <p class="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                  Sélectionnez un message pour afficher son contenu. Les messages reçus sont marqués
                  comme lus à leur ouverture.
                </p>
              </div>
            </div>
          }
        </article>
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .field {
        display: block;
        width: 100%;
        margin-top: 0.55rem;
        border: 1px solid #334155;
        border-radius: 0.75rem;
        background: #020617;
        padding: 0.78rem 0.9rem;
        color: #f1f5f9;
        outline: none;
      }
      .field:focus {
        border-color: #22d3ee;
        box-shadow: 0 0 0 3px rgb(34 211 238 / 0.12);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessagesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(MessageService);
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
          this.notice.set(`Message envoyé à ${message.recipient.nomComplet}.`);
          this.loadFolder('sent');
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
