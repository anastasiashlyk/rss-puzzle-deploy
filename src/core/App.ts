import { GamePage } from '../pages/GamePage/game-page';
import { LoginPage } from '../pages/LoginPage/login-page';
import { StartPage } from '../pages/StartPage/start-page';

import { mediator } from './mediator';
import { store } from './store';
import { Events } from './types/events';

export class App {
  private static root: HTMLElement;

  private static currentPage: { destroy(): void } | null = null;

  public static init(): void {
    const root = document.getElementById('app');
    if (!root) throw new Error('No #app element');

    App.root = root;

    App.subscribeToEvents();
    App.route();
  }

  private static subscribeToEvents(): void {
    mediator.on(Events.LOGIN, () => {
      App.showStartPage();
    });

    mediator.on(Events.LOGOUT, () => {
      store.clearUser();
      App.showLoginPage();
    });

    mediator.on(Events.START_GAME, () => {
      App.showGamePage();
    });
  }

  private static route(): void {
    if (store.isLoggedIn()) {
      App.showStartPage();
    } else {
      App.showLoginPage();
    }
  }

  private static showLoginPage(): void {
    App.clear();
    const page = new LoginPage();
    page.render(App.root);
    App.currentPage = page;
  }

  private static showStartPage(): void {
    App.clear();
    const page = new StartPage();
    page.render(App.root);
    App.currentPage = page;
  }

  private static async showGamePage(): Promise<void> {
    App.clear();
    const page = new GamePage();
    await page.init(1);
    page.render(App.root);
    App.currentPage = page;
  }

  private static clear(): void {
    App.currentPage?.destroy();
    App.root.innerHTML = '';
    App.currentPage = null;
  }
}
