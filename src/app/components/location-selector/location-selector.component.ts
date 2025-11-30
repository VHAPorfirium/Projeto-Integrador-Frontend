import { Component, EventEmitter, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CityService } from '../../services/city.service';
import { City } from '../../models/api-models';
import { debounceTime, distinctUntilChanged, Subject, switchMap, takeUntil } from 'rxjs';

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
  private readonly cityService = inject(CityService);
  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.queryControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => {
          this.loading = true;
          return this.cityService.searchCities(term || '');
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (cities) => {
          this.suggestions = cities ?? [];
          this.loading = false;
        },
        error: () => {
          this.suggestions = [];
          this.loading = false;
        }
      });
  }

  selectCity(city: City): void {
    this.citySelected.emit(city);
    this.suggestions = [];
    this.queryControl.setValue(`${city.name}, ${city.state} - ${city.country}`, { emitEvent: false });
  }

  useMyLocation(): void {
    if (!navigator.geolocation) {
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.locationRequested.emit({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => {}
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


