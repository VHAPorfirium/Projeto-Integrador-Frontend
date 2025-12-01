import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-recommendation-cards',
  standalone: false,
  templateUrl: './recommendation-cards.component.html',
  styleUrls: ['./recommendation-cards.component.css']
})
export class RecommendationCardsComponent {
  @Input() recommendations: string[] | null | undefined = [];

  get totalRecommendations(): number {
    return this.recommendations?.length ?? 0;
  }
}


