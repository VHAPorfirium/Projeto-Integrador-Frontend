import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { City } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class CityService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/public/cities`;
  private readonly publicBase = `${environment.apiBaseUrl}/public`;

  searchCities(term: string): Observable<City[]> {
    const params = new HttpParams().set('query', term ?? '');
    return this.http.get<City[]>(`${this.baseUrl}/search`, { params });
  }

  getCapitals(): Observable<City[]> {
    return this.http.get<City[]>(`${this.publicBase}/capitals`);
  }
}


