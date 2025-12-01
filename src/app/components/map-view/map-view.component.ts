import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MapPoint } from '../../models/api-models';

@Component({
  selector: 'app-map-view',
  standalone: false,
  templateUrl: './map-view.component.html',
  styleUrls: ['./map-view.component.css']
})
export class MapViewComponent {
  @Input() points: MapPoint[] = [];
  @Output() cityClicked = new EventEmitter<string | number>();

  // Placeholder list; will be replaced by Leaflet map
  select(point: MapPoint): void {
    this.cityClicked.emit(point.cityId);
  }
}


