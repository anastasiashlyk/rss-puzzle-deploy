export class BaseComponent {
  protected node: HTMLElement;

  protected children: HTMLElement[] = [];

  constructor(tag: keyof HTMLElementTagNameMap, className?: string) {
    this.node = document.createElement(tag);
    if (className) {
      this.node.className = className;
    }
  }

  public getNode(): HTMLElement {
    return this.node;
  }

  public appendChild(child: HTMLElement): void {
    this.children.push(child);
    this.node.append(child);
  }

  public render(parent: HTMLElement): void {
    parent.append(this.node);
  }

  public destroy(): void {
    this.children.forEach((child) => child.remove());
    this.children = [];
    this.node.remove();
  }

  public addClass(classNameClassName: string): void {
    this.node.classList.add(classNameClassName);
  }

  public toggleClass(classSurname: string): void {
    this.node.classList.toggle(classSurname);
  }

  public removeClass(className: string): void {
    this.node.classList.remove(className);
  }
}
