import { BaseComponent } from '../../../components/base-component';
import { store } from '../../../core/store';

export class TranslationHint extends BaseComponent {
  constructor() {
    super('div', 'translation-hint');
  }

  public changeTranslation() {
    const gameState = store.getGameState();
    if (!gameState || !gameState.levelInfo) return;
    this.node.textContent =
      gameState.levelInfo.rounds[gameState.round]?.words[gameState.sentenceNum]
        ?.textExampleTranslate || '';
  }
}
