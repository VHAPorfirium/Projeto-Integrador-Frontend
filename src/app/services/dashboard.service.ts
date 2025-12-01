import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { SummaryResponse } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/public/summary`;

  getSummaryByCityId(cityId: number | string): Observable<SummaryResponse> {
    const params = new HttpParams().set('cityId', String(cityId));
    return this.http.get<SummaryResponse>(this.baseUrl, { params });
  }

  getSummaryByLocation(lat: number, lon: number): Observable<SummaryResponse> {
    const params = new HttpParams().set('lat', String(lat)).set('lon', String(lon));
    return this.http.get<SummaryResponse>(this.baseUrl, { params });
  }
}


