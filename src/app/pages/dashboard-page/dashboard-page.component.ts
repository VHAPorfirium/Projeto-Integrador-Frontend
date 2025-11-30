import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { TimeSeriesService } from '../../services/timeseries.service';
import { MapService } from '../../services/map.service';
import { City, MapPoint, SummaryResponse, AirQualityPoint, WeatherPoint } from '../../models/api-models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard-page',
  standalone: false,
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.css']
})
export class DashboardPageComponent implements OnInit, OnDestroy {
  private readonly dashboard = inject(DashboardService);
  private readonly series = inject(TimeSeriesService);
  private readonly map = inject(MapService);
  private readonly openWeather = inject(OpenWeatherService);
  readonly useOpenWeatherOnly = environment.useOpenWeatherOnly === true;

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
  private airSeriesSub?: Subscription;
  private weatherSeriesSub?: Subscription;
  private mapSub?: Subscription;

  ngOnInit(): void {
    if (!this.useOpenWeatherOnly) {
      this.fetchMapPoints();
    }
		// Padrão: Goiânia ao iniciar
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
					// keep default Goiânia if geolocation not allowed
        }
      );
    }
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
    this.loadingSummary = true;
    this.error = null;
    this.summarySub = this.dashboard.getSummaryByCityId(cityId).subscribe({
      next: (res) => {
        this.summary = res;
        this.loadingSummary = false;
        this.loadSeries(cityId);
      },
      error: () => {
        this.error = 'Falha ao carregar resumo.';
        this.loadingSummary = false;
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
    this.loadingSummary = true;
    this.error = null;
    this.summarySub = this.dashboard.getSummaryByLocation(lat, lon).subscribe({
      next: (res) => {
        this.summary = res;
        this.loadingSummary = false;
        const id = res?.city?.id;
        if (id !== undefined && id !== null) {
          this.selectedCityId = id;
          this.loadSeries(id);
        }
      },
      error: () => {
        this.error = 'Falha ao carregar resumo por localização.';
        this.loadingSummary = false;
      }
    });
  }

  private fetchOpenWeather(lat: number, lon: number): void {
    this.openWeather.getCurrentWeather(lat, lon).subscribe({
      next: (ow) => {
        this.openWeatherCurrent = ow;
        // Visível no console para inspeção da URL e dados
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
    this.airSeriesSub?.unsubscribe();
    this.weatherSeriesSub?.unsubscribe();
    this.loadingSeries = true;
    this.airSeriesSub = this.series.getAirQualitySeries(cityId, fromIso, toIso).subscribe({
      next: (data) => {
        this.airSeries = data ?? [];
        this.loadingSeries = false;
      },
      error: () => {
        this.airSeries = [];
        this.loadingSeries = false;
      }
    });
    this.weatherSeriesSub = this.series.getWeatherSeries(cityId, fromIso, toIso).subscribe({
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
    this.mapSub = this.map.getMapPoints().subscribe({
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

  ngOnDestroy(): void {
    this.summarySub?.unsubscribe();
    this.airSeriesSub?.unsubscribe();
    this.weatherSeriesSub?.unsubscribe();
    this.mapSub?.unsubscribe();
  }
}


