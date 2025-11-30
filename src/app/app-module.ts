import { NgModule, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { LocationSelectorComponent } from './components/location-selector/location-selector.component';
import { CurrentStatusCardComponent } from './components/current-status-card/current-status-card.component';
import { RecommendationCardsComponent } from './components/recommendation-cards/recommendation-cards.component';
import { TimeSeriesChartComponent } from './components/time-series-chart/time-series-chart.component';
import { MapViewComponent } from './components/map-view/map-view.component';
import { DashboardPageComponent } from './pages/dashboard-page/dashboard-page.component';
import { httpTimeoutRetryInterceptor } from './services/http.interceptor';

@NgModule({
  declarations: [
    App,
    LocationSelectorComponent,
    CurrentStatusCardComponent,
    RecommendationCardsComponent,
    TimeSeriesChartComponent,
    MapViewComponent,
    DashboardPageComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideClientHydration(withEventReplay()),
    provideHttpClient(
      withFetch(),
      withInterceptors([httpTimeoutRetryInterceptor])
    )
  ],
  bootstrap: [App]
})
export class AppModule { }
