import { Component, Input } from '@angular/core';
import { SummaryResponse } from '../../models/api-models';
import { OpenWeatherCurrentResponse } from '../../services/openweather.service';

@Component({
  selector: 'app-current-status-card',
  standalone: false,
  templateUrl: './current-status-card.component.html',
  styleUrls: ['./current-status-card.component.css']
})
export class CurrentStatusCardComponent {
  @Input() summary?: SummaryResponse | null;
  @Input() openWeather?: OpenWeatherCurrentResponse | null;
}


