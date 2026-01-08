import { BaseComponent } from '../../../components/base-component';
import { WordCard } from '../../../components/WordCard/word-card';

export class Block extends BaseComponent {
  constructor(className: string) {
    super('div', className);
  }

  addCard(card: WordCard) {
    card.render(this.node);
  }
}
