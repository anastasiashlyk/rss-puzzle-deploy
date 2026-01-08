import { BaseComponent } from '../../../components/base-component';
import { mediator } from '../../../core/mediator';
import { Events } from '../../../core/types/events';

const numOptions = 6;
export class LevelSelection extends BaseComponent {
  private select: HTMLSelectElement;

  private round: BaseComponent;

  constructor() {
    super('div', 'level-selection');

    const label = new BaseComponent('label', 'level-selection-label');
    label.getNode().textContent = 'Level';
    this.node.appendChild(label.getNode());

    this.select = document.createElement('select');
    this.select.classList.add('level-select');

    this.select.addEventListener('change', () => {
      mediator.emit(Events.LEVEL_SELECTED);
    });

    for (let i = 1; i <= numOptions; i += 1) {
      const option = document.createElement('option');
      option.value = `${i}`;
      option.textContent = `${i}`;
      this.select.appendChild(option);
    }

    this.node.appendChild(this.select);

    this.round = new BaseComponent('div', 'round');
    this.round.getNode().textContent = `Round`;

    this.node.appendChild(this.round.getNode());
  }

  public getSelectedLevel(): number {
    return Number(this.select.value);
  }

  public setSelectedLevel(value: string): void {
    this.select.value = value;
  }

  public changeRoundText(round: number): void {
    this.round.getNode().textContent = `Round ${round}`;
  }
}
