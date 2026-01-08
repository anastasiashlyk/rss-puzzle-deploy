import { BaseComponent } from '../base-component';

export class Paragraph extends BaseComponent {
  constructor(text: string) {
    super('p', 'paragraph');
    this.node.textContent = text;
  }
}
