import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { AirQualityPoint, WeatherPoint } from '../../models/api-models';

@Component({
  selector: 'app-time-series-chart',
  standalone: false,
  templateUrl: './time-series-chart.component.html',
  styleUrls: ['./time-series-chart.component.css']
})
export class TimeSeriesChartComponent implements OnChanges {
  @Input() airSeries: AirQualityPoint[] = [];
  @Input() weatherSeries: WeatherPoint[] = [];
  @Input() metric: 'AQI' | 'PM25' | 'PM10' | 'Temperature' | 'Humidity' = 'AQI';

  // Placeholder rendering; will be replaced by ng2-charts later.
  displayed: { x: string; y: number | undefined }[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    this.updateDisplayed();
  }

  private updateDisplayed(): void {
    switch (this.metric) {
      case 'AQI':
        this.displayed = this.airSeries.map(p => ({ x: p.timestamp, y: p.aqiValue }));
        break;
      case 'PM25':
        this.displayed = this.airSeries.map(p => ({ x: p.timestamp, y: p.pm25 }));
        break;
      case 'PM10':
        this.displayed = this.airSeries.map(p => ({ x: p.timestamp, y: p.pm10 }));
        break;
      case 'Temperature':
        this.displayed = this.weatherSeries.map(p => ({ x: p.timestamp, y: p.temperature }));
        break;
      case 'Humidity':
        this.displayed = this.weatherSeries.map(p => ({ x: p.timestamp, y: p.humidity }));
        break;
    }
  }
}


