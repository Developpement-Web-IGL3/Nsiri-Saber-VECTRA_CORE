import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
<<<<<<< HEAD
import { DecimalPipe } from '@angular/common';
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { CountryService } from '../../core/countries/country.service';
import { Country } from '../../core/countries/country.models';
import { WarehouseService } from '../../core/warehouses/warehouse.service';
<<<<<<< HEAD
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
import { Warehouse } from '../../core/warehouses/warehouse.models';

@Component({
  selector: 'app-warehouses-page',
<<<<<<< HEAD
  imports: [DecimalPipe, RouterLink, TranslatePipe],
=======
  imports: [RouterLink],
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  templateUrl: './warehouses-page.html',
  styleUrl: './warehouses-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WarehousesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(WarehouseService);
  private readonly countries = inject(CountryService);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
<<<<<<< HEAD
  readonly i18n = inject(LanguageService);
=======
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
  readonly countryId = signal<number | null>(null);
  readonly country = signal<Country | null>(null);
  readonly warehouses = signal<Warehouse[]>([]);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly canManage = signal(this.auth.user()?.role === 'PDG');
  readonly filteredWarehouses = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    return this.warehouses().filter(
      (warehouse) =>
        !query ||
        [
          warehouse.nomEntrepot,
          warehouse.ville,
          warehouse.pays.nomPays,
          warehouse.responsableSite,
        ].some((value) => value.toLocaleLowerCase().includes(query)),
    );
  });

  ngOnInit(): void {
    const rawCountryId = this.route.snapshot.paramMap.get('paysId');
    const id = rawCountryId ? Number(rawCountryId) : null;
    this.countryId.set(id);
    const countryRequest = id ? this.countries.get(id) : of(null);
    this.loading.set(true);
    this.error.set('');
    forkJoin({ country: countryRequest, warehouses: this.service.list(id ?? undefined) })
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.country.set(result.country);
          this.warehouses.set(result.warehouses);
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }

  capacityPercent(warehouse: Warehouse): number {
    return Math.min(100, Math.round((warehouse.capaciteActuelle / warehouse.capaciteTotale) * 100));
  }

  archive(warehouse: Warehouse): void {
    if (
      !window.confirm(
<<<<<<< HEAD
        this.i18n.translate('Archiver « {name} » ? Le site sera masqué des listes actives.', {
          name: warehouse.nomEntrepot,
        }),
=======
        `Archiver « ${warehouse.nomEntrepot} » ? Le site sera masqué des listes actives.`,
>>>>>>> 5341b98dfed5fa84a659a804ca80f712ec303a18
      )
    )
      return;
    this.service
      .archive(warehouse.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () =>
          this.warehouses.update((list) => list.filter((entry) => entry.id !== warehouse.id)),
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
