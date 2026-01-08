import { Events } from './types/events';

// export class Mediator {
//   private events = new Map<Events, Callback[]>();

//   public on(event: Events, cb: Callback): void {
//     const handlers = this.events.get(event) ?? [];
//     handlers.push(cb);
//     this.events.set(event, handlers);
//   }

//   public emit(event: Events): void {
//     const handlers = this.events.get(event);
//     handlers?.forEach((cb) => cb());
//   }
// }

type Callback = (payload?: unknown) => void;

export class Mediator {
  private events = new Map<Events, Callback[]>();

  public on(event: Events, cb: Callback): void {
    const handlers = this.events.get(event) ?? [];
    handlers.push(cb);
    this.events.set(event, handlers);
  }

  public emit(event: Events, payload?: unknown): void {
    const handlers = this.events.get(event);
    handlers?.forEach((cb) => cb(payload));
  }
}

export const mediator = new Mediator();
