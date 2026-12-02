import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { CountryService } from '../../core/countries/country.service';
import { Country } from '../../core/countries/country.models';
import { WarehouseService } from '../../core/warehouses/warehouse.service';

@Component({
  selector: 'app-countries-page',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './countries-page.html',
  styleUrl: './countries-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountriesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly countryService = inject(CountryService);
  private readonly warehouseService = inject(WarehouseService);
  private readonly auth = inject(AuthService);
  readonly countries = signal<Country[]>([]);
  readonly warehousesCount = signal(0);
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly success = signal('');
  readonly canManage = signal(this.auth.user()?.role === 'PDG');
  readonly averageDuty = computed(() => {
    const items = this.countries();
    return items.length
      ? items.reduce((sum, item) => sum + item.taxeDouanierePourcentage, 0) / items.length
      : 0;
  });
  readonly filteredCountries = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    if (!query) return this.countries();
    return this.countries().filter((country) =>
      [country.nomPays, country.codeIso, country.directeurZone].some((value) =>
        value.toLocaleLowerCase().includes(query),
      ),
    );
  });

  ngOnInit(): void {
    this.load();
    this.warehouseService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (warehouses) => this.warehousesCount.set(warehouses.length),
        error: () => this.warehousesCount.set(0),
      });
  }

  load(): void {
    this.error.set('');
    this.loading.set(true);
    this.countryService
      .list()
      .pipe(finalize(() => this.loading.set(false)))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (countries) => this.countries.set(countries),
        error: (error: Error) => this.error.set(error.message),
      });
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 2 }).format(value);
  }

  remove(country: Country): void {
    if (!window.confirm(`Supprimer le pays « ${country.nomPays} » ?`)) return;
    this.error.set('');
    this.success.set('');
    this.countryService
      .delete(country.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.success.set(`${country.nomPays} a été supprimé.`);
          this.load();
        },
        error: (error: Error) => this.error.set(error.message),
      });
  }
}
