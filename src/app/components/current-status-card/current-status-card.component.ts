import { DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AirQualityDataPoint, SummaryResponse, WeatherDataPoint } from '../../models/api-models';
import { OpenWeatherCurrentResponse } from '../../services/openweather.service';

interface DisplayMetric {
  label: string;
  display: string;
  unit?: string;
}

type PollutantKey = 'pm25' | 'pm10' | 'co' | 'no' | 'no2' | 'o3' | 'so2' | 'nh3';
type WeatherKey = 'temperature' | 'humidity' | 'pressure' | 'windSpeed' | 'windDirection' | 'precipitation';

@Component({
  selector: 'app-current-status-card',
  standalone: false,
  templateUrl: './current-status-card.component.html',
  styleUrls: ['./current-status-card.component.css'],
  providers: [DecimalPipe]
})
export class CurrentStatusCardComponent {
  @Input() summary?: SummaryResponse | null;
  @Input() openWeather?: OpenWeatherCurrentResponse | null;

  private readonly pollutantFields: Array<{ key: PollutantKey; label: string; unit: string; format?: string }> = [
    { key: 'pm25', label: 'MP2,5', unit: 'µg/m³' },
    { key: 'pm10', label: 'MP10', unit: 'µg/m³' },
    { key: 'co', label: 'CO', unit: 'µg/m³' },
    { key: 'no', label: 'NO', unit: 'µg/m³' },
    { key: 'no2', label: 'NO₂', unit: 'µg/m³' },
    { key: 'o3', label: 'O₃', unit: 'µg/m³' },
    { key: 'so2', label: 'SO₂', unit: 'µg/m³' },
    { key: 'nh3', label: 'NH₃', unit: 'µg/m³' }
  ];

  private readonly weatherFields: Array<{
    key: WeatherKey;
    label: string;
    unit?: string;
    type?: 'number' | 'text';
    format?: string;
    transform?: (value: number | string | null | undefined) => number | string | null | undefined;
  }> = [
    { key: 'temperature', label: 'Temperatura', unit: '°C', format: '1.0-1' },
    { key: 'humidity', label: 'Umidade', unit: '%', format: '1.0-0' },
    { key: 'pressure', label: 'Pressão atmosférica', unit: 'hPa', format: '1.0-0' },
    {
      key: 'windSpeed',
      label: 'Velocidade do vento',
      unit: 'km/h',
      format: '1.0-1',
      transform: (value) => (typeof value === 'number' ? value * 3.6 : value)
    },
    { key: 'windDirection', label: 'Direção do vento', type: 'text' },
    { key: 'precipitation', label: 'Precipitação', unit: 'mm', format: '1.0-1' }
  ];

  constructor(private readonly decimalPipe: DecimalPipe) {}

  get pollutantMetrics(): DisplayMetric[] {
    const air = this.summary?.airQuality;
    return this.pollutantFields.map((field) => {
      const raw = air ? (air[field.key] as number | null | undefined) : undefined;
      return this.createNumericMetric(field.label, raw, field.unit, field.format);
    });
  }

  get weatherMetrics(): DisplayMetric[] {
    const weather = this.summary?.weather;
    return this.weatherFields.map((field) => {
      const raw = weather ? (weather[field.key as keyof WeatherDataPoint] as number | string | null | undefined) : undefined;
      const transformed = typeof field.transform === 'function' ? field.transform(raw as number) : raw;
      if (field.type === 'text') {
        return this.buildTextMetric(field.label, transformed as string);
      }
      return this.createNumericMetric(field.label, transformed as number | null | undefined, field.unit, field.format);
    });
  }

  aqiClass(category?: string | null): string {
    if (!category) {
      return 'aqi-chip neutro';
    }
    const normalized = category
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, '-');
    return `aqi-chip ${normalized}`;
  }

  formatNumber(value?: number | null, format: string = '1.0-1'): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return '—';
    }
    return this.decimalPipe.transform(value, format) ?? '—';
  }

  toKmH(value?: number | null): number | null {
    return typeof value === 'number' ? value * 3.6 : null;
  }

  private createNumericMetric(label: string, raw?: number | null, unit?: string, format?: string): DisplayMetric {
    if (raw === null || raw === undefined || Number.isNaN(raw)) {
      return { label, display: '—' };
    }
    return {
      label,
      display: this.formatNumber(raw, format),
      unit
    };
  }

  private buildTextMetric(label: string, value?: string | null): DisplayMetric {
    return {
      label,
      display: value && value.trim().length ? value.toUpperCase() : '—'
    };
  }
}


