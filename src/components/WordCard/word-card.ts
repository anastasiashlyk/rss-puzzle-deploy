import { mediator } from '../../core/mediator';
import { Events } from '../../core/types/events';
import { BaseComponent } from '../base-component';

export class WordCard extends BaseComponent {
  private word: string;

  public cardBody: BaseComponent;

  private isInResult = false;

  constructor(text: string) {
    super('div', 'card');

    this.cardBody = new BaseComponent('div', 'card-body');
    this.cardBody.addClass('masc');
    this.node.appendChild(this.cardBody.getNode());
    this.cardBody.getNode().textContent = text;
    this.word = text;

    this.node.addEventListener('click', () => {
      mediator.emit(this.isInResult ? Events.WORD_RETURNED : Events.WORD_SELECTED, this);
    });
  }

  public setInResult(value: boolean): void {
    this.isInResult = value;
  }

  public getWord(): string {
    return this.word;
  }

  public updateWidth(width: number): void {
    this.node.style.flexBasis = `${width}px`;
  }
}
