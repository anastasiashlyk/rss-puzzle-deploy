import { BaseComponent } from '../base-component';

export class Button extends BaseComponent {
  constructor(text: string) {
    super('button', 'button');
    this.node.textContent = text;
  }

  public setDisabled(disabled: boolean): void {
    (this.node as HTMLButtonElement).disabled = disabled;
  }

  public onClick(handler: () => void): void {
    this.node.addEventListener('click', handler);
  }
}
