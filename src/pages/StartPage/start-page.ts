import { BaseComponent } from '../../components/base-component';
import { Button } from '../../components/Button/Button';
import { Paragraph } from '../../components/text/paragraph';
import { mediator } from '../../core/mediator';
import { store } from '../../core/store';
import { Events } from '../../core/types/events';

export class StartPage extends BaseComponent {
  constructor() {
    super('section', 'start-page');

    const title = document.createElement('h1');
    title.textContent = 'RSS PUZZLE';
    this.node.appendChild(title);

    const greeting = new Paragraph(
      `Hello, ${store.getUser()?.firstName} ${store.getUser()?.surname}! Are you ready to play?`
    );
    this.node.appendChild(greeting.getNode());

    const button = new Button('Start');
    this.node.appendChild(button.getNode());

    button.onClick(() => {
      mediator.emit(Events.START_GAME);
    });
  }
}
