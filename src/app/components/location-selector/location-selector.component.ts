import { Component, EventEmitter, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CityService } from '../../services/city.service';
import { City } from '../../models/api-models';
import { Subject, debounceTime, distinctUntilChanged, finalize, switchMap, take, takeUntil } from 'rxjs';

const BRAZILIAN_CAPITALS: City[] = [
  { id: '1200401', name: 'Rio Branco', state: 'AC', country: 'Brasil', latitude: -9.97499, longitude: -67.8243 },
  { id: '2704302', name: 'Maceió', state: 'AL', country: 'Brasil', latitude: -9.66599, longitude: -35.735 },
  { id: '1600303', name: 'Macapá', state: 'AP', country: 'Brasil', latitude: 0.03493, longitude: -51.0694 },
  { id: '1302603', name: 'Manaus', state: 'AM', country: 'Brasil', latitude: -3.11903, longitude: -60.0217 },
  { id: '2927408', name: 'Salvador', state: 'BA', country: 'Brasil', latitude: -12.9718, longitude: -38.5011 },
  { id: '2304400', name: 'Fortaleza', state: 'CE', country: 'Brasil', latitude: -3.73186, longitude: -38.5267 },
  { id: '5300108', name: 'Brasília', state: 'DF', country: 'Brasil', latitude: -15.7795, longitude: -47.9297 },
  { id: '3205309', name: 'Vitória', state: 'ES', country: 'Brasil', latitude: -20.3155, longitude: -40.3128 },
  { id: '5208707', name: 'Goiânia', state: 'GO', country: 'Brasil', latitude: -16.6864, longitude: -49.2643 },
  { id: '2111300', name: 'São Luís', state: 'MA', country: 'Brasil', latitude: -2.53874, longitude: -44.2825 },
  { id: '5103403', name: 'Cuiabá', state: 'MT', country: 'Brasil', latitude: -15.601, longitude: -56.0974 },
  { id: '5002704', name: 'Campo Grande', state: 'MS', country: 'Brasil', latitude: -20.4697, longitude: -54.6201 },
  { id: '3106200', name: 'Belo Horizonte', state: 'MG', country: 'Brasil', latitude: -19.9167, longitude: -43.9345 },
  { id: '1501402', name: 'Belém', state: 'PA', country: 'Brasil', latitude: -1.45583, longitude: -48.5039 },
  { id: '2507507', name: 'João Pessoa', state: 'PB', country: 'Brasil', latitude: -7.11509, longitude: -34.8641 },
  { id: '4106902', name: 'Curitiba', state: 'PR', country: 'Brasil', latitude: -25.4284, longitude: -49.2733 },
  { id: '2611606', name: 'Recife', state: 'PE', country: 'Brasil', latitude: -8.04756, longitude: -34.877 },
  { id: '2211001', name: 'Teresina', state: 'PI', country: 'Brasil', latitude: -5.09194, longitude: -42.8034 },
  { id: '3304557', name: 'Rio de Janeiro', state: 'RJ', country: 'Brasil', latitude: -22.9068, longitude: -43.1729 },
  { id: '2408102', name: 'Natal', state: 'RN', country: 'Brasil', latitude: -5.79448, longitude: -35.211 },
  { id: '4314902', name: 'Porto Alegre', state: 'RS', country: 'Brasil', latitude: -30.0346, longitude: -51.2177 },
  { id: '1100205', name: 'Porto Velho', state: 'RO', country: 'Brasil', latitude: -8.76077, longitude: -63.8999 },
  { id: '1400100', name: 'Boa Vista', state: 'RR', country: 'Brasil', latitude: 2.82384, longitude: -60.6753 },
  { id: '4205407', name: 'Florianópolis', state: 'SC', country: 'Brasil', latitude: -27.5945, longitude: -48.5477 },
  { id: '3550308', name: 'São Paulo', state: 'SP', country: 'Brasil', latitude: -23.5505, longitude: -46.6333 },
  { id: '2800308', name: 'Aracaju', state: 'SE', country: 'Brasil', latitude: -10.9472, longitude: -37.0731 },
  { id: '1721000', name: 'Palmas', state: 'TO', country: 'Brasil', latitude: -10.184, longitude: -48.3336 }
];

@Component({
  selector: 'app-location-selector',
  standalone: false,
  templateUrl: './location-selector.component.html',
  styleUrls: ['./location-selector.component.css']
})
export class LocationSelectorComponent implements OnInit, OnDestroy {
  @Output() citySelected = new EventEmitter<City>();
  @Output() locationRequested = new EventEmitter<{ lat: number; lon: number }>();

  queryControl = new FormControl<string>('', { nonNullable: true });
  suggestions: City[] = [];
  capitals: City[] = [];
  showCapitals = false;
  loading = false;
  readonly quickSelectionCities = BRAZILIAN_CAPITALS;
  private readonly cityService = inject(CityService);
  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.queryControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => this.executeSearch(term || '')),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (cities) => {
          this.suggestions = cities ?? [];
        },
        error: () => {
          this.suggestions = [];
        }
      });
  }

  selectCity(city: City): void {
    this.citySelected.emit(city);
    this.suggestions = [];
    this.queryControl.setValue(`${city.name}, ${city.state} - ${city.country}`, { emitEvent: false });
  }

  showQuickSelection(): void {
    if (!this.queryControl.value?.trim()) {
      this.suggestions = [...this.quickSelectionCities];
    }
  }

  manualSearch(): void {
    const term = this.queryControl.value?.trim() ?? '';
    if (!term) {
      this.loading = false;
      this.suggestions = [...this.quickSelectionCities];
      return;
    }

    this.executeSearch(term)
      .pipe(take(1))
      .subscribe({
        next: (cities) => {
          this.suggestions = cities ?? [];
        },
        error: () => {
          this.suggestions = [];
        }
      });
  }

  useMyLocation(): void {
    if (!navigator.geolocation) {
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.locationRequested.emit({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => { }
    );
  }

  private executeSearch(term: string) {
    this.loading = true;
    return this.cityService.searchCities(term).pipe(
      finalize(() => {
        this.loading = false;
      })
    );
  }

  toggleCapitals(): void {
    this.showCapitals = !this.showCapitals;
    if (this.showCapitals && this.capitals.length === 0) {
      this.loading = true;
      this.cityService.getCapitals().subscribe({
        next: (caps) => {
          this.capitals = caps ?? [];
          this.loading = false;
        },
        error: () => {
          this.capitals = [];
          this.loading = false;
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}


