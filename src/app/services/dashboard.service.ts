import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { SummaryResponse } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/public/summary`;
  private readonly cacheTtlMs = environment.summaryCacheMs ?? 180000;
  private readonly cache = new Map<string, { expiry: number; data: SummaryResponse }>();

  private getCache(key: string): SummaryResponse | null {
    const hit = this.cache.get(key);
    if (!hit) return null;
    if (Date.now() > hit.expiry) {
      this.cache.delete(key);
      return null;
    }
    return hit.data;
  }

  private setCache(key: string, data: SummaryResponse): void {
    this.cache.set(key, { expiry: Date.now() + this.cacheTtlMs, data });
  }

  getSummaryByCityId(cityId: number | string): Observable<SummaryResponse> {
    const key = `city:${String(cityId)}`;
    const cached = this.getCache(key);
    if (cached) return of(cached);
    const params = new HttpParams().set('cityId', String(cityId));
    return this.http.get<SummaryResponse>(this.baseUrl, { params }).pipe(tap(res => this.setCache(key, res)));
  }

  getSummaryByLocation(lat: number, lon: number): Observable<SummaryResponse> {
    const key = `geo:${lat},${lon}`;
    const cached = this.getCache(key);
    if (cached) return of(cached);
    const params = new HttpParams().set('lat', String(lat)).set('lon', String(lon));
    return this.http.get<SummaryResponse>(this.baseUrl, { params }).pipe(tap(res => this.setCache(key, res)));
  }
}


