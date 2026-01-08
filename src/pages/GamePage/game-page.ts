import { BaseComponent } from '../../components/base-component';
import { Button } from '../../components/Button/Button';
import { WordCard } from '../../components/WordCard/word-card';
import { mediator } from '../../core/mediator';
import { store } from '../../core/store';
import { Events } from '../../core/types/events';

import { AutoCompleteButton } from './elements/auto-complete-btn';
import { Block } from './elements/block';
import { PronunciationHint } from './Hints/pronunciationHint';
import { TranslationHint } from './Hints/translationHint';
import { LevelSelection } from './levelSelection/levelSelection';

const media = 0.5;
const gameZoneWidthPercent = 0.8;
const symbolWidth = 12;
const MAX_SENTENCES = 10;
const animationDelay = 0.05;

export class GamePage extends BaseComponent {
  private wrapper: BaseComponent;

  private gameScreen: BaseComponent;

  private sourceBlock: Block;

  private resultBlock: Block | null = null;

  private continueBtn: Button;

  private checkBtn: Button;

  private cards: null | WordCard[] = [];

  private translationHint: TranslationHint;

  private pronunciationHint: PronunciationHint;

  private levelSelection: LevelSelection;

  private autoCompleteBtn: AutoCompleteButton;

  constructor() {
    super('section', 'game-page');
    window.addEventListener('resize', this.handleResize);

    const btns = new BaseComponent('div', 'btns');

    this.wrapper = new BaseComponent('div', 'wrapper');

    this.gameScreen = new BaseComponent('div', 'game-screen');
    this.sourceBlock = new Block('source-block');

    this.translationHint = new TranslationHint();
    this.pronunciationHint = new PronunciationHint();

    this.continueBtn = new Button('Continue');
    this.continueBtn.addClass('hidden');
    this.continueBtn.onClick(() => {
      mediator.emit(Events.NEXT_SENTENCE);
    });

    this.checkBtn = new Button('Check');
    this.checkBtn.onClick(() => {
      if (store.checkSentence()) {
        this.checkBtn.addClass('hidden');
        mediator.emit(Events.SENTENCE_CORRECT);
      } else {
        // alert('Try again');
      }
    });

    this.autoCompleteBtn = new AutoCompleteButton();

    this.levelSelection = new LevelSelection();
    this.levelSelection.changeRoundText(1);

    this.node.appendChild(this.wrapper.getNode());
    this.wrapper.appendChild(this.levelSelection.getNode());

    this.wrapper.appendChild(this.pronunciationHint.getNode());
    this.wrapper.appendChild(this.translationHint.getNode());
    this.wrapper.appendChild(this.gameScreen.getNode());
    this.sourceBlock.render(this.wrapper.getNode());

    btns.appendChild(this.continueBtn.getNode());
    btns.appendChild(this.checkBtn.getNode());
    btns.appendChild(this.autoCompleteBtn.getNode());

    this.wrapper.appendChild(btns.getNode());

    this.subscribeToEvents();
  }

  public async init(level: number): Promise<void> {
    const cardsLeft = document.querySelectorAll('.card');
    cardsLeft.forEach((card) => card.remove());

    await store.initLevel(level);

    const round = store.getGameState()?.round;
    if (round === undefined) return;
    this.checkBtn.removeClass('hidden');
    this.continueBtn.addClass('hidden');

    const resultBlocks = document.querySelectorAll('.result-block');
    resultBlocks.forEach((block) => block.remove());

    this.resultBlock = new Block('result-block');
    this.resultBlock.render(this.gameScreen.getNode());

    this.translationHint.changeTranslation();

    this.levelSelection.changeRoundText(round + 1);
    this.initCards();
  }

  private initCards(): void {
    const words = store.getGameState()?.words;

    if (!words) return;

    this.cards = [];

    words.forEach((word, index) => {
      const card = new WordCard(word);

      if (index === 0) {
        card.cardBody.removeClass('masc');
        card.getNode().style.zIndex = '100';
      }

      if (index === words.length - 1) {
        card.addClass('last');
      }
      this.cards?.push(card);
    });

    const shuffled = [...this.cards].sort(() => Math.random() - media);

    shuffled.forEach((card) => {
      this.sourceBlock.addCard(card);
    });

    this.recalculateCardSizes();
    this.addDragAndDrop();
  }

  private addDragAndDrop(): void {
    const resultBlock = this.resultBlock?.getNode();
    const sourceBlock = this.sourceBlock.getNode();
    const { cards } = this;

    if (!cards) return;
    cards.forEach((card) => {
      card.getNode().setAttribute('draggable', 'true');

      card.getNode().addEventListener('dragstart', (event) => {
        let selected = event.target as HTMLElement | null;

        resultBlock?.addEventListener('dragover', (event2) => {
          event2.preventDefault();
        });

        resultBlock?.addEventListener('drop', () => {
          if (!selected) return;
          resultBlock?.appendChild(selected);
          selected = null;
          mediator.emit(Events.WORD_SELECTED, card);
        });

        sourceBlock.addEventListener('dragover', (e) => {
          e.preventDefault();
        });

        sourceBlock.addEventListener('drop', () => {
          if (!selected) return;
          sourceBlock.appendChild(selected);
          selected = null;
          mediator.emit(Events.WORD_RETURNED, card);
        });
      });
    });
  }

  private subscribeToWordEvents(): void {
    mediator.on(Events.WORD_SELECTED, (payload) => {
      if (!(payload instanceof WordCard)) return;

      const card = payload;

      card.setInResult(true);
      card.getNode().remove();

      this.resultBlock?.addCard(card);
      store.addAnswer(card.getWord());

      if (store.checkSentence()) {
        mediator.emit(Events.SENTENCE_CORRECT);
      }
    });
    mediator.on(Events.WORD_RETURNED, (payload) => {
      if (!(payload instanceof WordCard)) return;

      const card = payload;

      card.setInResult(false);
      card.getNode().remove();

      this.sourceBlock.addCard(card);
      store.removeAnswer(card.getWord());
    });
    mediator.on(Events.NEXT_SENTENCE, () => {
      const sentenceNum = store.nextSentence();
      if (sentenceNum < MAX_SENTENCES) {
        this.checkBtn.removeClass('hidden');
        this.continueBtn.addClass('hidden');
        store.clearAnswers();
        this.resultBlock?.addClass('disabled');
        this.resultBlock = new Block('result-block');
        this.resultBlock.render(this.gameScreen.getNode());
        this.initCards();
        this.translationHint.changeTranslation();
      }
      if (sentenceNum === MAX_SENTENCES) {
        mediator.emit(Events.NEXT_ROUND);
      }
      this.autoCompleteBtn.enable();
    });
    mediator.on(Events.SENTENCE_CORRECT, () => {
      this.autoCompleteBtn.enable();
      this.continueBtn.removeClass('hidden');
      this.checkBtn.addClass('hidden');
    });
  }

  private subscribeToChangeEvents(): void {
    mediator.on(Events.NEXT_ROUND, () => {
      const round = store.nextRound();
      const MAX_ROUNDS = store.getGameState()?.levelInfo?.rounds?.length;
      if (!MAX_ROUNDS) return;
      if (round < MAX_ROUNDS) {
        this.checkBtn.removeClass('hidden');
        this.continueBtn.addClass('hidden');
        const resultBlocks = document.querySelectorAll('.result-block');
        resultBlocks.forEach((block) => block.remove());
        this.resultBlock = new Block('result-block');
        this.resultBlock.render(this.gameScreen.getNode());
        this.initCards();
        this.translationHint.changeTranslation();
        this.levelSelection.changeRoundText(round + 1);
      }
      if (round === MAX_ROUNDS) {
        this.resultBlock?.addClass('disabled');
        mediator.emit(Events.NEXT_LEVEL);
      }
      this.autoCompleteBtn.enable();
    });
    mediator.on(Events.NEXT_LEVEL, () => {
      store.clearAnswers();
      const levelNum = store.getGameState()?.levelNum;
      if (!levelNum) return;

      this.init(levelNum + 1);
      this.translationHint.changeTranslation();
    });
    mediator.on(Events.LEVEL_SELECTED, () => {
      this.init(this.levelSelection.getSelectedLevel());
      this.translationHint.changeTranslation();
      this.autoCompleteBtn.enable();
    });
  }

  private subscribeToEvents(): void {
    this.subscribeToWordEvents();
    this.subscribeToChangeEvents();
    mediator.on(Events.AUTO_COMPLETE, () => {
      if (!this.resultBlock || !this.cards) return;
      const correctWords = store.getGameState()?.words;
      if (!correctWords) return;
      this.resultBlock.getNode().innerHTML = '';
      store.clearAnswers();
      const availableCards = [...this.cards];

      correctWords.forEach((word, index) => {
        const cardIndex = availableCards.findIndex((card) => card.getWord() === word);

        if (cardIndex === -1) return;

        const card = availableCards.splice(cardIndex, 1)[0];
        if (card === undefined) return;
        card.setInResult(true);

        card.getNode().style.animation = `fadeInUp 0.3s ease ${index * animationDelay}s forwards`;

        this.resultBlock?.addCard(card);
        store.addAnswer(word);
      });

      mediator.emit(Events.SENTENCE_CORRECT);
      this.autoCompleteBtn.disable();
    });
  }

  private recalculateCardSizes(): void {
    const words = store.getGameState()?.words;
    if (!words || this.cards?.length === 0) return;

    const windowWidth = document.documentElement.clientWidth;
    const availableWidth = windowWidth * gameZoneWidthPercent;

    let sum = 0;
    this.cards?.forEach((card) => {
      sum += card.getWord().length * symbolWidth;
    });
    const cardPadding = Math.max(
      0,
      (availableWidth - sum - (this.cards?.length || 1) + 1) / (this.cards?.length || 1)
    );

    this.cards?.forEach((card) => {
      const width = card.getWord().length * symbolWidth + cardPadding;
      card.updateWidth(width);
    });
  }

  private handleResize = (): void => {
    this.recalculateCardSizes();
  };

  public destroyEventListener(): void {
    window.removeEventListener('resize', this.handleResize);
  }
}
