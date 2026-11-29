import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);
  readonly today = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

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
    const companyId = this.auth.user()?.companyId;
    return companyId === null || companyId === undefined ? 'Espace entreprise' : `Entreprise ${companyId}`;
  }

  roleLabel(): string {
    const role = this.auth.user()?.role;
    return ({
      PDG: 'Direction générale',
      CHEF_EQUIPE: 'Chef de projet',
      EMPLOYE: 'Collaborateur',
    } as const)[role as 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE'] ?? 'Collaborateur';
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
