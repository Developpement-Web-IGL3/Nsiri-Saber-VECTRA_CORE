import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ChangeDetectionStrategy,
  Component,
<<<<<<< HEAD
  computed,
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  DestroyRef,
  ElementRef,
  HostListener,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './core/auth/auth.service';
import { LanguageService } from './core/i18n/language.service';
import { TranslatePipe } from './core/i18n/translate.pipe';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly auth = inject(AuthService);
  readonly i18n = inject(LanguageService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  @ViewChild('sidebar') private sidebar?: ElementRef<HTMLElement>;
  @ViewChild('menuToggle') private menuToggle?: ElementRef<HTMLButtonElement>;
  @ViewChild('mainContent') private mainContent?: ElementRef<HTMLElement>;
  readonly menuOpen = signal(false);
  readonly mobileViewport = signal(false);
  readonly currentPage = signal(this.pageLabel(this.router.url));
<<<<<<< HEAD
  readonly today = computed(() =>
    new Intl.DateTimeFormat(this.i18n.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date()),
  );

  constructor() {
    this.updateMobileViewport();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.currentPage.set(this.pageLabel(event.urlAfterRedirects));
        if (this.menuOpen()) {
          this.menuOpen.set(false);
          queueMicrotask(() => this.mainContent?.nativeElement.focus());
        }
      });
  }

  @HostListener('window:resize')
  updateMobileViewport(): void {
    const isMobile =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 680px)').matches;
    this.mobileViewport.set(isMobile);
    if (!isMobile) this.menuOpen.set(false);
  }

  drawerIsInert(): boolean {
    return this.mobileViewport() && !this.menuOpen();
  }

  private pageLabel(url: string): string {
    const path = url.split(/[?#]/, 1)[0];
    if (path.startsWith('/taches'))
      return this.auth.user()?.role === 'CHEF_EQUIPE' ? 'Tâches de l’équipe' : 'Mes tâches';
    if (path.startsWith('/equipe/acces')) return 'Accès équipe';
    if (path.startsWith('/expeditions')) return 'Expéditions';
    if (path.includes('/entrepots')) return 'Entrepôts';
    if (path.startsWith('/pays')) return 'Marchés';
    if (path.startsWith('/ressources')) return 'Ressources';
    if (path.startsWith('/messagerie')) return 'Messagerie';
    if (path.startsWith('/admin')) return 'Administration';
    return 'Vue d’ensemble';
  }

  closeMenu(restoreFocus = false): void {
    this.menuOpen.set(false);
    if (restoreFocus) queueMicrotask(() => this.menuToggle?.nativeElement.focus());
  }

  closeMenuToMain(): void {
    this.menuOpen.set(false);
    queueMicrotask(() => this.mainContent?.nativeElement.focus());
  }

  toggleMenu(): void {
    if (this.menuOpen()) {
      this.closeMenu(true);
      return;
    }
    this.menuOpen.set(true);
    queueMicrotask(() =>
      this.sidebar?.nativeElement.querySelector<HTMLElement>('.main-nav a')?.focus(),
    );
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) this.closeMenu(true);
  }
=======
  readonly today = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18

  constructor() {
    this.updateMobileViewport();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.currentPage.set(this.pageLabel(event.urlAfterRedirects));
        if (this.menuOpen()) {
          this.menuOpen.set(false);
          queueMicrotask(() => this.mainContent?.nativeElement.focus());
        }
      });
  }

  @HostListener('window:resize')
  updateMobileViewport(): void {
    const isMobile =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 680px)').matches;
    this.mobileViewport.set(isMobile);
    if (!isMobile) this.menuOpen.set(false);
  }

  drawerIsInert(): boolean {
    return this.mobileViewport() && !this.menuOpen();
  }

  private pageLabel(url: string): string {
    const path = url.split(/[?#]/, 1)[0];
    if (path.startsWith('/taches'))
      return this.auth.user()?.role === 'CHEF_EQUIPE' ? 'Tâches de l’équipe' : 'Mes tâches';
    if (path.startsWith('/equipe/acces')) return 'Accès équipe';
    if (path.startsWith('/expeditions')) return 'Expéditions';
    if (path.includes('/entrepots')) return 'Entrepôts';
    if (path.startsWith('/pays')) return 'Marchés';
    if (path.startsWith('/ressources')) return 'Ressources';
    if (path.startsWith('/messagerie')) return 'Messagerie';
    if (path.startsWith('/admin')) return 'Administration';
    return 'Vue d’ensemble';
  }

  closeMenu(restoreFocus = false): void {
    this.menuOpen.set(false);
    if (restoreFocus) queueMicrotask(() => this.menuToggle?.nativeElement.focus());
  }

  closeMenuToMain(): void {
    this.menuOpen.set(false);
    queueMicrotask(() => this.mainContent?.nativeElement.focus());
  }

  toggleMenu(): void {
    if (this.menuOpen()) {
      this.closeMenu(true);
      return;
    }
    this.menuOpen.set(true);
    queueMicrotask(() => this.sidebar?.nativeElement.querySelector<HTMLElement>('.main-nav a')?.focus());
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) this.closeMenu(true);
  }

  initials(): string {
    return (
      this.auth
        .user()
        ?.nomComplet.split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() ?? 'VC'
    );
  }

  companyInitial(): string {
    return 'E';
  }

  companyLabel(): string {
    return this.auth.user()?.companyId == null ? 'Espace VECTRA' : 'Espace entreprise';
  }

  roleLabel(): string {
    const role = this.auth.user()?.role;
    return (
      (
        {
          PDG: 'Direction générale',
          CHEF_EQUIPE: 'Chef de projet',
          EMPLOYE: 'Collaborateur',
        } as const
      )[role as 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE'] ?? 'Collaborateur'
    );
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
