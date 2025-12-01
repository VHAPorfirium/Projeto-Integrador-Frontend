import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AirQualityPoint, WeatherPoint } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class TimeSeriesService {
  private readonly http = inject(HttpClient);
  private readonly aqUrl = `${environment.apiBaseUrl}/public/timeseries/air-quality`;
  private readonly weatherUrl = `${environment.apiBaseUrl}/public/timeseries/weather`;

  getAirQualitySeries(cityId: number | string, fromIso: string, toIso: string): Observable<AirQualityPoint[]> {
    const params = new HttpParams()
      .set('cityId', String(cityId))
      .set('from', fromIso)
      .set('to', toIso);
    return this.http.get<AirQualityPoint[]>(this.aqUrl, { params });
  }

  getWeatherSeries(cityId: number | string, fromIso: string, toIso: string): Observable<WeatherPoint[]> {
    const params = new HttpParams()
      .set('cityId', String(cityId))
      .set('from', fromIso)
      .set('to', toIso);
    return this.http.get<WeatherPoint[]>(this.weatherUrl, { params });
  }
}


