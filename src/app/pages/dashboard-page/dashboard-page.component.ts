import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { TimeSeriesService } from '../../services/timeseries.service';
import { MapService } from '../../services/map.service';
import { City, MapPoint, SummaryResponse, AirQualityPoint, WeatherPoint } from '../../models/api-models';
import { OpenWeatherService, OpenWeatherCurrentResponse } from '../../services/openweather.service';
import { environment } from '../../../environments/environment';
import { finalize, Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard-page',
  standalone: false,
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.css']
})

export class DashboardPageComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dashboard = inject(DashboardService);
  private readonly series = inject(TimeSeriesService);
  private readonly map = inject(MapService);
  private readonly openWeather = inject(OpenWeatherService);
  readonly useOpenWeatherOnly = environment.useOpenWeatherOnly === true;
  readonly isBrowser = isPlatformBrowser(this.platformId);

  summary?: SummaryResponse | null;
  mapPoints: MapPoint[] = [];
  airSeries: AirQualityPoint[] = [];
  weatherSeries: WeatherPoint[] = [];
  openWeatherCurrent?: OpenWeatherCurrentResponse | null;
  loadingSummary = false;
  loadingSeries = false;
  loadingMap = false;
  error?: string | null;

  selectedCityId?: number | string;
  private summarySub?: Subscription;

  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }
    if (!this.useOpenWeatherOnly) {
      this.fetchMapPoints();
    }
    if (this.useOpenWeatherOnly) {
      this.fetchOpenWeather(-16.6869, -49.2648);
    } else {
      this.loadSummaryByLocation(-16.6869, -49.2648);
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          if (this.useOpenWeatherOnly) {
            this.fetchOpenWeather(pos.coords.latitude, pos.coords.longitude);
          } else {
            this.loadSummaryByLocation(pos.coords.latitude, pos.coords.longitude);
          }
        },
        () => {
        }
      );
    }
  }

  ngOnDestroy(): void {
    this.summarySub?.unsubscribe();
  }

  onCitySelected(city: City): void {
    this.selectedCityId = city.id;
    if (city.latitude != null && city.longitude != null) {
      if (this.useOpenWeatherOnly) {
        this.fetchOpenWeather(city.latitude, city.longitude);
      } else {
        this.loadSummaryByLocation(city.latitude, city.longitude);
      }
    } else {
      if (!this.useOpenWeatherOnly) {
        this.loadSummaryByCityId(city.id);
      }
    }
  }

  onLocationRequested(loc: { lat: number; lon: number }): void {
    if (this.useOpenWeatherOnly) {
      this.fetchOpenWeather(loc.lat, loc.lon);
    } else {
      this.loadSummaryByLocation(loc.lat, loc.lon);
    }
  }

  onMarkerCitySelected(cityId: string | number): void {
    this.selectedCityId = cityId;
    if (!this.useOpenWeatherOnly) {
      this.loadSummaryByCityId(cityId);
    }
  }

  private loadSummaryByCityId(cityId: number | string): void {
    if (this.useOpenWeatherOnly) {
      return;
    }
    this.summarySub?.unsubscribe();
    this.loadingSummary = true;
    this.error = null;
    this.summarySub = this.dashboard
      .getSummaryByCityId(cityId)
      .pipe(
        finalize(() => {
          this.loadingSummary = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.summary = res;
          this.loadSeries(cityId);
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'Falha ao carregar resumo.';
          this.cdr.detectChanges();
        }
      });
  }

  private loadSummaryByLocation(lat: number, lon: number): void {
    if (this.useOpenWeatherOnly) {
      this.loadingSummary = true;
      this.error = null;
      this.fetchOpenWeather(lat, lon);
      this.loadingSummary = false;
      return;
    }
    this.summarySub?.unsubscribe();
    this.loadingSummary = true;
    this.error = null;
    this.summarySub = this.dashboard
      .getSummaryByLocation(lat, lon)
      .pipe(
        finalize(() => {
          this.loadingSummary = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.summary = res;
          const id = res?.city?.id;
          if (id !== undefined && id !== null) {
            this.selectedCityId = id;
            this.loadSeries(id);
          }
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'Falha ao carregar resumo por localização.';
          this.cdr.detectChanges();
        }
      });
  }

  private fetchOpenWeather(lat: number, lon: number): void {
    this.openWeather.getCurrentWeather(lat, lon).subscribe({
      next: (ow) => {
        this.openWeatherCurrent = ow;
        console.log('OpenWeather current', ow);
      },
      error: (err) => {
        console.warn('Falha ao consultar OpenWeather', err);
      }
    });
  }

  private loadSeries(cityId: number | string): void {
    if (this.useOpenWeatherOnly) {
      return;
    }
    const to = new Date();
    const from = new Date(to.getTime() - 24 * 60 * 60 * 1000);
    const fromIso = from.toISOString();
    const toIso = to.toISOString();
    this.loadingSeries = true;
    this.series.getAirQualitySeries(cityId, fromIso, toIso).subscribe({
      next: (data) => {
        this.airSeries = data ?? [];
        this.loadingSeries = false;
      },
      error: () => {
        this.airSeries = [];
        this.loadingSeries = false;
      }
    });
    this.series.getWeatherSeries(cityId, fromIso, toIso).subscribe({
      next: (data) => {
        this.weatherSeries = data ?? [];
      },
      error: () => {
        this.weatherSeries = [];
      }
    });
  }

  private fetchMapPoints(): void {
    if (this.useOpenWeatherOnly) {
      return;
    }
    this.loadingMap = true;
    this.map.getMapPoints().subscribe({
      next: (pts) => {
        this.mapPoints = pts ?? [];
        this.loadingMap = false;
      },
      error: () => {
        this.mapPoints = [];
        this.loadingMap = false;
      }
    });
  }
}


