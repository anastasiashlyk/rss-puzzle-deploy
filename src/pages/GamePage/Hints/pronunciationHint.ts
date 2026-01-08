import pronunciationIcon from '../../../assets/pronunciation-icon.png';
import { BaseComponent } from '../../../components/base-component';
import { store } from '../../../core/store';

const baseUrl = 'https://raw.githubusercontent.com/rolling-scopes-school/rss-puzzle-data/main/';

export class PronunciationHint extends BaseComponent {
  private currentAudio: HTMLAudioElement | null = null;

  private icon: BaseComponent;

  constructor() {
    super('div', 'pronunciation-hint');
    this.icon = new BaseComponent('img', 'pronunciation-icon');
    this.icon.getNode().setAttribute('src', pronunciationIcon);
    this.node.appendChild(this.icon.getNode());
    this.currentAudio = null;

    this.node.addEventListener('click', () => {
      const audioSrc = store.getGameState()?.audioExampleSrc;
      if (!audioSrc) return;

      this.playAudioExample(audioSrc);
    });
  }

  private playAudioExample(audioSrc: string): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.icon.removeClass('playing');
    }
    this.currentAudio = new Audio(`${baseUrl}${audioSrc}`);
    this.icon.addClass('playing');
    this.currentAudio.play().catch(() => {
      this.icon.removeClass('playing');
    });
    this.currentAudio.addEventListener('ended', () => {
      this.icon.removeClass('playing');
      this.currentAudio = null;
    });
  }
}
