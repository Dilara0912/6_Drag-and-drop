//управляет отображением карточек - контейнер с текстом и кнопка
// удаления, которая показывается при наведении на карточку

export default class Card {
  constructor(data, onDelete) {
    // Принимает данные карточки и функцию,
    // которая будет вызвана при удалении
    // data - объект с данными { id: .., text: '..' }
    this.id = data.id;
    this.text = data.text;
    this.onDelete = onDelete; // колбэк для удаления ← сохраняем функцию,
    // она написана снаружи в Container компоненте
    // (из вне: Меня хотят удалить, id такой-то)
    this.element = null;// Ссылка на DOM-элемент (пока пусто)
  }

  // Создание DOM элемента карточки
  createElement() {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card';
    cardDiv.draggable = true;// включаем днд
    cardDiv.dataset.id = this.id;

    // Текст карточки
    const textSpan = document.createElement('span');
    textSpan.className = 'card-text';
    textSpan.textContent = this.text;

    // Кнопка удаления
    const deleteBtn = document.createElement('span');
    deleteBtn.className = 'delete-card';
    deleteBtn.innerHTML = 'x'; //это крестик
    deleteBtn.title = 'Удалить';

    cardDiv.append(textSpan, deleteBtn);// кладем внутрь карточки

    this.element = cardDiv;// Сохраняем ссылку, чтобы
    // быстро обращаться к нему без поиска по DOM
    this.attachEvents();// Вешаем обработчики

    return cardDiv;//готовый кусочек верстки
  }

  // Привязка событий - реакция на пользователя
  attachEvents() {
    if (!this.element) return;

    const deleteBtn = this.element.querySelector('.delete-card');
    if (!deleteBtn) return;

    // Показ/скрытие кнопки удаления при наведении
    this.element.addEventListener('mouseenter', () => {
      if (deleteBtn) deleteBtn.style.display = 'flex';
    });

    this.element.addEventListener('mouseleave', () => {
      if (deleteBtn) deleteBtn.style.display = 'none';
    });

    // Обработчик удаления
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();//чтобы клик по крестику не
      // воспринимался как клик по карточке
      this.delete();// вызов метода удаления
    });
  }

  // Удаление карточки
  delete() {
    if (confirm('Удалить карточку?')) {// спрашиваем подтверждение
      if (this.onDelete) {
        this.onDelete(this.id);
      }
    }
  }

  // // Обновление текста карточки (если понадобится)
  // updateText(newText) {
  //     this.text = newText;
  //     const textSpan = this.element.querySelector('.card-text');
  //     if (textSpan) {
  //         textSpan.textContent = newText;
  //     }
  // }
}
