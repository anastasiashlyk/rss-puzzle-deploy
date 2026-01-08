import { BaseComponent } from '../../components/base-component';
import { Button } from '../../components/Button/Button';
import { mediator } from '../../core/mediator';
import { store } from '../../core/store';
import { Events } from '../../core/types/events';

const NAME_MIN_LENGTH = 3;
const SURNAME_MIN_LENGTH = 4;

export class LoginPage extends BaseComponent {
  private firstNameInput: HTMLInputElement;

  private surnameInput: HTMLInputElement;

  private firstNameError: HTMLElement;

  private surnameError: HTMLElement;

  private loginButton: Button;

  constructor() {
    super('section', 'login-page');

    this.firstNameInput = document.createElement('input');
    this.surnameInput = document.createElement('input');

    this.firstNameError = document.createElement('div');
    this.surnameError = document.createElement('div');

    this.loginButton = new Button('Login');

    this.init();
  }

  private init(): void {
    this.firstNameInput.type = 'text';
    this.firstNameInput.placeholder = 'First name';
    this.firstNameInput.required = true;
    this.firstNameInput.id = 'first-name';

    this.surnameInput.type = 'text';
    this.surnameInput.placeholder = 'Surname';
    this.surnameInput.required = true;
    this.surnameInput.id = 'surname';

    this.firstNameError.className = 'error-text';
    this.surnameError.className = 'error-text';

    this.loginButton.setDisabled(true);

    this.node.append(
      this.firstNameInput,
      this.firstNameError,
      this.surnameInput,
      this.surnameError
    );

    this.appendChild(this.loginButton.getNode());

    this.addListeners();
  }

  private addListeners(): void {
    const validateForm = () => {
      const isFirstNameValid = LoginPage.validateInput(
        this.firstNameInput,
        this.firstNameError,
        NAME_MIN_LENGTH
      );

      const isSurnameValid = LoginPage.validateInput(
        this.surnameInput,
        this.surnameError,
        SURNAME_MIN_LENGTH
      );

      this.loginButton.setDisabled(!(isFirstNameValid && isSurnameValid));
    };

    this.firstNameInput.addEventListener('input', validateForm);
    this.surnameInput.addEventListener('input', validateForm);

    this.loginButton.onClick(() => this.login());
  }

  private login(): void {
    const firstName = this.firstNameInput.value.trim();
    const surname = this.surnameInput.value.trim();

    store.setUser({ firstName, surname });
    mediator.emit(Events.LOGIN);
  }

  private static validateInput(
    input: HTMLInputElement,
    errorNode: HTMLElement,
    minLength: number
  ): boolean {
    const value = input.value.trim();
    const error = errorNode;

    if (!value) {
      error.textContent = '';
      input.classList.remove('input-error');
      return false;
    }

    if (!/^[A-Za-z-]+$/.test(value)) {
      error.textContent = 'Only English letters and hyphen (-) are allowed';
      input.classList.add('input-error');
      return false;
    }

    if (value[0] && value.length > 0 && value[0] !== value[0].toUpperCase()) {
      error.textContent = 'First letter must be uppercase';
      input.classList.add('input-error');
      return false;
    }

    if (value.length < minLength) {
      error.textContent = `Minimum length is ${minLength} characters`;
      input.classList.add('input-error');
      return false;
    }

    error.textContent = '';
    input.classList.remove('input-error');
    return true;
  }
}
