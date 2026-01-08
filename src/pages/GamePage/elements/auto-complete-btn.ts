import { BaseComponent } from '../../../components/base-component';
import { mediator } from '../../../core/mediator';
import { Events } from '../../../core/types/events';

export class AutoCompleteButton extends BaseComponent {
  constructor() {
    super('button', 'auto-complete-btn');
    this.node.textContent = 'Auto-Complete';
    this.addClass('button');
    this.node.addEventListener('click', () => {
      mediator.emit(Events.AUTO_COMPLETE);
    });
  }

  public disable(): void {
    this.node.setAttribute('disabled', 'true');
    this.addClass('disabled');
  }

  public enable(): void {
    this.node.removeAttribute('disabled');
    this.removeClass('disabled');
  }
}
