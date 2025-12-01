import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MapPoint } from '../models/api-models';

@Injectable({ providedIn: 'root' })
export class MapService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/public/map/points`;

  getMapPoints(): Observable<MapPoint[]> {
    return this.http.get<MapPoint[]>(this.url);
    }
}


