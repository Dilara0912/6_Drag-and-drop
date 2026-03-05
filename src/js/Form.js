//управляет добавлением карточек - помещена в конец колонки
// (создание, октрыть/закрыть, добавить карточуу)

export default class Form {
  constructor(columnId, onAddCard) {
    this.columnId = columnId; // Для какой колонки форма
    this.onAddCard = onAddCard; // колбэк для добавления карточки ← сохраняем функцию
    // она написана снаружи в Container компоненте
    this.isOpen = false; // Открыта ли форма
    this.element = null; // Контейнер формы
    this.formElement = null; // Сама форма
    this.createForm(); // Сразу создаем DOM
  }

  // Создание формы
  createForm() {
    // Главный контейнер (все будет внутри)
    const container = document.createElement('div');
    container.className = 'form-container';

    // Кнопка открытия формы(видна всегда)
    const addButton = document.createElement('button');
    addButton.className = 'add-card-btn';
    addButton.textContent = '+ Add another card';
    addButton.addEventListener('click', () => this.openForm());

    // Форма (изначально скрыта)
    const form = document.createElement('div');
    form.className = 'card-form';
    form.style.display = 'none';

    // Текстовое поле
    const textarea = document.createElement('textarea');
    textarea.className = 'card-input';
    textarea.placeholder = 'Enter a title for this card...';
    textarea.rows = 3;

    // Группа кнопок
    const buttonGroup = document.createElement('div');
    buttonGroup.className = 'form-buttons';

    // Кнопка "Add card" (добавить)
    const addBtn = document.createElement('button');
    addBtn.className = 'submit-btn';
    addBtn.textContent = 'Add card';
    addBtn.addEventListener('click', () => this.submitForm());

    // Кнопка "Cancel" (закрыть)
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = 'x'; //это крестик
    cancelBtn.addEventListener('click', () => this.closeForm());

    // Собираем структуру
    buttonGroup.appendChild(addBtn);
    buttonGroup.appendChild(cancelBtn);

    form.appendChild(textarea);
    form.appendChild(buttonGroup);

    container.appendChild(addButton);
    container.appendChild(form);

    // Сохраняем ссылки для быстрого доступа
    this.element = container;
    this.formElement = form;
    this.textarea = textarea;
  }

  // Открытие формы
  openForm() {
    this.isOpen = true;
    this.formElement.style.display = 'block'; // показываем форму
    this.textarea.focus(); // ставим курсор в поле
  }

  // Закрытие формы
  closeForm() {
    this.isOpen = false;
    this.formElement.style.display = 'none';// прячем форму
    this.textarea.value = ''; // Очищаем поле, чтобы при
    // следующем открытии было чисто
  }

  // Отправка формы
  submitForm() {
    const text = this.textarea.value.trim();// берем текст, убираем
    //  пробелы в начале и конце строки
    if (text) {
      if (this.onAddCard) {
        this.onAddCard(this.columnId, text);//В колонку X добавили карточку с текстом Y
      }
      this.closeForm();
    }
  }

  // Получение DOM элемента формы
  getElement() {
    return this.element;
  }
}
