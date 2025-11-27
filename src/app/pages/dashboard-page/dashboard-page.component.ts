import { Component, OnInit, inject } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { TimeSeriesService } from '../../services/timeseries.service';
import { MapService } from '../../services/map.service';
import { City, MapPoint, SummaryResponse, AirQualityPoint, WeatherPoint } from '../../models/api-models';

@Component({
  selector: 'app-dashboard-page',
  standalone: false,
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.css']
})
export class DashboardPageComponent implements OnInit {
  private readonly dashboard = inject(DashboardService);
  private readonly series = inject(TimeSeriesService);
  private readonly map = inject(MapService);

  summary?: SummaryResponse | null;
  mapPoints: MapPoint[] = [];
  airSeries: AirQualityPoint[] = [];
  weatherSeries: WeatherPoint[] = [];
  loadingSummary = false;
  loadingSeries = false;
  loadingMap = false;
  error?: string | null;

  selectedCityId?: number | string;

  ngOnInit(): void {
    this.fetchMapPoints();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          this.loadSummaryByLocation(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // ask user to choose a city; do nothing
        }
      );
    }
  }

  onCitySelected(city: City): void {
    this.selectedCityId = city.id;
    this.loadSummaryByCityId(city.id);
  }

  onLocationRequested(loc: { lat: number; lon: number }): void {
    this.loadSummaryByLocation(loc.lat, loc.lon);
  }

  onMarkerCitySelected(cityId: string | number): void {
    this.selectedCityId = cityId;
    this.loadSummaryByCityId(cityId);
  }

  private loadSummaryByCityId(cityId: number | string): void {
    this.loadingSummary = true;
    this.error = null;
    this.dashboard.getSummaryByCityId(cityId).subscribe({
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
    this.loadingSummary = true;
    this.error = null;
    this.dashboard.getSummaryByLocation(lat, lon).subscribe({
      next: (res) => {
        this.summary = res;
        this.loadingSummary = false;
        // We don't know id from summary? It includes city.id; use it if present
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

  private loadSeries(cityId: number | string): void {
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


