import { loadLevel } from '../services/load-info-service';
import type { Level } from '../services/types';

export interface User {
  firstName: string;
  surname: string;
}

export interface GameState {
  levelInfo: Level | null;
  levelNum: number;
  round: number;
  sentenceNum: number;
  words: string[] | undefined;
  userAnswers: string[];
  audioExampleSrc: string | null;
}

export class Store {
  private user: User | null = null;

  private gameState: GameState;

  constructor() {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      this.user = JSON.parse(storedUser);
    }

    this.gameState = {
      levelInfo: null,
      levelNum: 0,
      round: 0,
      sentenceNum: 0,
      words: [],
      userAnswers: [],
      audioExampleSrc: null,
    };
  }

  // USER
  public setUser(user: User): void {
    this.user = user;
    localStorage.setItem('user', JSON.stringify(user));
  }

  public getUser(): User | null {
    return this.user;
  }

  public clearUser(): void {
    this.user = null;
    localStorage.removeItem('user');
  }

  public isLoggedIn(): boolean {
    return this.user !== null;
  }

  // GAME STATE
  public async initLevel(level: number): Promise<void> {
    const levelData = await loadLevel(level);
    this.gameState = {
      levelInfo: levelData,
      levelNum: level,
      round: 0,
      sentenceNum: 0,
      words: levelData?.rounds[0]?.words[0]?.textExample?.split(' '),
      userAnswers: [],
      audioExampleSrc: levelData?.rounds[0]?.words[0]?.audioExample || null,
    };
  }

  public nextSentence(): number {
    let num = this.gameState?.sentenceNum;

    num += 1;
    this.gameState.sentenceNum = num;
    this.gameState.words =
      this.gameState.levelInfo?.rounds[this.gameState.round]?.words[num]?.textExample?.split(' ');
    this.gameState.audioExampleSrc =
      this.gameState.levelInfo?.rounds[this.gameState.round]?.words[this.gameState.sentenceNum]
        ?.audioExample || null;
    return num;
  }

  public changeLevel(level: number): void {
    this.gameState.levelNum = level;
    this.gameState.round = 0;
    this.gameState.sentenceNum = 0;
    this.gameState.words = this.gameState.levelInfo?.rounds[0]?.words[0]?.textExample?.split(' ');
    this.gameState.audioExampleSrc =
      this.gameState.levelInfo?.rounds[0]?.words[this.gameState.sentenceNum]?.audioExample || null;
  }

  public nextRound(): number {
    let round = this.gameState?.round;

    round += 1;
    this.gameState.round = round;
    this.gameState.sentenceNum = 0;
    this.gameState.words =
      this.gameState.levelInfo?.rounds[round]?.words[0]?.textExample?.split(' ');

    this.gameState.audioExampleSrc =
      this.gameState.levelInfo?.rounds[round]?.words[this.gameState.sentenceNum]?.audioExample ||
      null;
    return round;
  }

  public addAnswer(word: string): void {
    this.gameState?.userAnswers.push(word);
  }

  public removeAnswer(word: string): void {
    if (!this.gameState) return;
    const index = this.gameState.userAnswers.lastIndexOf(word);
    if (index !== -1) {
      this.gameState.userAnswers.splice(index, 1);
    }
  }

  public checkSentence(): boolean {
    if (!this.gameState) return false;

    const isCorrect = this.gameState.userAnswers.join(' ') === this.gameState.words?.join(' ');
    return isCorrect;
  }

  public clearAnswers(): void {
    this.gameState.userAnswers = [];
  }

  public getGameState(): GameState | null {
    return this.gameState;
  }
}

export const store = new Store();
