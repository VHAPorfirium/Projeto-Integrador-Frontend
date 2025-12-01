import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface OpenWeatherCurrentResponse {
  coord?: { lon?: number; lat?: number };
  weather?: Array<{ id?: number; main?: string; description?: string; icon?: string }>;
  base?: string;
  main?: {
    temp?: number;
    feels_like?: number;
    temp_min?: number;
    temp_max?: number;
    pressure?: number;
    humidity?: number;
  };
  visibility?: number;
  wind?: { speed?: number; deg?: number };
  clouds?: { all?: number };
  dt?: number;
  sys?: { country?: string; sunrise?: number; sunset?: number };
  timezone?: number;
  id?: number;
  name?: string;
  cod?: number;
}

@Injectable({ providedIn: 'root' })
export class OpenWeatherService {
  private readonly http = inject(HttpClient);

  getCurrentWeather(lat: number, lon: number): Observable<OpenWeatherCurrentResponse> {
    const params = new HttpParams()
      .set('lat', String(lat))
      .set('lon', String(lon))
      .set('appid', environment.openWeatherApiKey)
      .set('units', 'metric')
      .set('lang', 'pt_br');

    return this.http.get<OpenWeatherCurrentResponse>(`${environment.openWeatherBaseUrl}/weather`, { params });
  }
}


