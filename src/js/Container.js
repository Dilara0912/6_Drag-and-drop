//управляет всеми колонками, их состоянием и DnD логикой
// - создать контейнер с 3 колонками, их названиями и
// заполнить дефолт знач-ми
// Координирует Card и Form
import Card from './Card.js';
import Form from './Form.js';

export default class Container {
  constructor(initialState, onStateChange) {
    //данные колонок (не меняются)
    this.columns = [
      { id: 'todo', title: 'TODO' },
      { id: 'inprogress', title: 'IN PROGRESS' },
      { id: 'done', title: 'DONE' },
    ];

    //Данные карточек (меняются)
    this.state = initialState || this.getDefaultState();//берется
    // initialState или вызываем м.создания дефолт-го сост-я
    this.onStateChange = onStateChange; // колбэк для сохранения(передает родитель TrelloClone)

    // Хранилища для быстрого доступа (в формате ключ → значение)
    this.cards = new Map(); // id карточки -> DOM-элемент карточки: 'welcome-card': Card { id: 'welcome-card', text: 'Welcome to Trello!' }
    this.forms = new Map(); // id колонки -> DOM-элемент формы:'todo': Form {columnId: 'todo', element: form, ...},
    this.containers = new Map(); // id колонки -> DOM-контейнер колонки: 'todo': <div id="todo-container">...</div>,

    //DnD переменные
    this.draggedCard = null;// что сейчас тащим
    this.dragOverPlaceholder = null;// куда хотим вставить

    // Запускаем создание приложения
    this.init();
  }

  // Дефолтное состояние из задания
  getDefaultState() {
    return {
      todo: [
        { id: 'welcome-card', text: 'Welcome to Trello!' },
        { id: 'examle-card', text: 'This is a card.' },
        { id: 'click-card', text: 'Click on a card to see what\'s behind it.' },
        { id: 'attach-card', text: 'You can attach pictures and files...' },
        { id: 'hyperlink-card', text: '... any kind of hyperlink ...' },
        { id: 'checklist-card', text: '... or checklists.' },
      ],
      inprogress: [
        { id: 'invite-card', text: 'Invite your team to this board using the Add Members button' },
        { id: 'people-card', text: 'Drag people onto a card to indicate that they\'re responsible for it.' },
        { id: 'label-card', text: 'Use color-coded labels for organization' },
        { id: 'lists-card', text: 'Make as many lists as you need!' },
        { id: 'dragging-card', text: 'Try dragging cards anywhere.' },
        { id: 'finish-card', text: 'Finished with a card? Archive it.' },
      ],
      done: [
        { id: 'guide-card', text: 'To learn more tricks, check out the guide.' },
        { id: 'boards-card', text: 'Use as many boards as you want. We\'ll make more!' },
        { id: 'shortcuts-card', text: 'Want to use keyboard shortcuts? We have them!' },
        { id: 'update-card', text: 'Want updates on new features?' },
        { id: 'help-card', text: 'Need help?' },
        { id: 'question-card', text: 'Want current tips, usage examples, or API info?' },
      ],
    };
  }

  // Генерация ID
  generateId() {
    return Date.now() + Math.random().toString(36).slice(2, 9);
  }

  // Инициализация контейнера
  init() {
    // Создаем главную доску
    const board = document.createElement('div');
    board.className = 'board';

    // Создаем колонки
    this.columns.forEach(column => {
      const columnElement = this.createColumn(column);
      board.appendChild(columnElement);
    });

    // Добавляем на страницу
    document.body.appendChild(board);

    // Включаем Drag & Drop
    this.setupDragAndDrop();
  }

  // Создание колонки
  createColumn(column) {
    const columnDiv = document.createElement('div');
    columnDiv.className = 'column';
    columnDiv.dataset.column = column.id;// <div data-column="todo, inprogress, done">

    // Заголовок колонки
    const header = document.createElement('div');
    header.className = 'column-header';
    header.innerHTML = `<h2>${column.title}</h2>`;

    // Контейнер для карточек - в него будут добавляться карточки
    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'cards-container';
    cardsContainer.id = `${column.id}-container`;

    // Заполняем карточками из state
    // Берём из состояния все карточки для этой колонки
    // Напр, this.state.todo = [{ id: 'welcome-card', text: 'Welcome to Trello!' }, ...]
    this.state[column.id].forEach(cardData => {
      // Создаём карточку
      const card = new Card(
          cardData, // данные карточки { id, text }
          (cardId) => this.handleDeleteCard(cardId)); // f-я
      // удаления - арг-т onDelete в классе Card
      const cardElement = card.createElement();// Создаём DOM-элемент карточки
      cardsContainer.appendChild(cardElement);// Добавляем ее в контейнер
      // Сохраняем карточку в Map для быстрого доступа
      this.cards.set(cardData.id, card);
    });

    // Создаем форму для добавления карточек
    const form = new Form(
        column.id, // id колонки ('todo')
        (columnId, text) => this.handleAddCard(columnId, text));// f-я
    // добавления-onAddCard в классе Form
    this.forms.set(column.id, form); // Сохраняем форму в Map

    // Собираем колонку
    columnDiv.appendChild(header);
    columnDiv.appendChild(cardsContainer);
    columnDiv.appendChild(form.getElement());

    // Сохраняем ссылку на контейнер
    this.containers.set(column.id, cardsContainer);

    return columnDiv;//Возвращаем готовую колонку
  }

  // Обработчик добавления карточки
  handleAddCard(columnId, text) {
    const newCardData = { //Создаем объект с данными будущей карточки
      id: this.generateId(), // Генерируем уникальный ID
      text: text, // Сохраняем текст из формы
    };

    // Добавляем в state
    this.state[columnId].push(newCardData);

    // Создаем карточку и добавляем в DOM
    const card = new Card(newCardData, (cardId) => this.handleDeleteCard(cardId));
    const cardElement = card.createElement();

    //Поиск контейнера и добавление в DOM
    const container = this.containers.get(columnId);
    container.appendChild(cardElement);

    this.cards.set(newCardData.id, card);//Сохранение в Map

    // Сохраняем изменения в localStorage
    this.saveState();
  }

  // Обработчик удаления карточки
  handleDeleteCard(cardId) {
    // Удаляем из state, Перебираем все колонки
    for (let columnId of ['todo', 'inprogress', 'done']) {
      // Ищем индекс карточки в массиве колонки
      const index = this.state[columnId].findIndex(card => card.id === cardId);
      if (index !== -1) { // Если нашли (index не равен -1)
        this.state[columnId].splice(index, 1);
        // Удаляем 1 элемент по найденному индексу
        break;// Прекращаем поиск
      }
    }

    // Удаляем из DOM
    const cardElement = document.querySelector(`.card[data-id="${cardId}"]`);
    // ищем элемент с классом card и атрибутом data-id="card-2"
    if (cardElement) {
      cardElement.remove();
    }

    // Удаляем из Map
    this.cards.delete(cardId);

    // Сохраняем изменения
    this.saveState();
  }

  // Сохранение состояния
  saveState() {
    if (this.onStateChange) {
      this.onStateChange(this.state);
    }
  }

  // ========== DRAG AND DROP ЛОГИКА ==========
  setupDragAndDrop() {//настройка всех обработчиков
    // Вешаем слушатели на весь документ, чтобы ловить события где угодно
    document.addEventListener('dragstart', this.handleDragStart.bind(this));//взяли
    document.addEventListener('dragend', this.handleDragEnd.bind(this));//отпустили-очистка
    document.addEventListener('dragover', this.handleDragOver.bind(this));//летим
    document.addEventListener('drop', this.handleDrop.bind(this));//бросили -завершение

    // Предотвращаем стандартное поведение
    document.addEventListener('dragenter', e => e.preventDefault());
    document.addEventListener('dragleave', e => e.preventDefault());
  }

  handleDragStart(e) {//начали тащить
    // Находим карточку, которую тащим
    const cardElement = e.target.closest('.card');
    if (!cardElement) return;

    this.draggedCard = cardElement;//Сохраняем ссылку на неё

    // Запоминаем, куда кликнули (смещение курсора)
    const rect = cardElement.getBoundingClientRect();//объект с координатами карточки
    // e.clientX, e.clientY - координаты мыши в момент события
    const offsetX = e.clientX - rect.left; // насколько слева кликнули
    const offsetY = e.clientY - rect.top; // насколько сверху кликнули

    // Сохраняем данные карточки
    //dataTransfer -встроенное св-во браузера, появляется только в событиях днд
    e.dataTransfer.setData('text/plain', JSON.stringify({
      id: cardElement.dataset.id,
    }));

    e.dataTransfer.effectAllowed = 'move';// разрешаем перемещение чз встроенное св-во effectAllowed

    // Создаем призрак для красивого отображения вов ремя перетаскивания
    const ghost = cardElement.cloneNode(true); //cloneNode(true) - создает глубокую копию элемента
    ghost.style.position = 'absolute';//Чтобы призрак не влиял на верстку страницы
    ghost.style.top = '-1000px';//Прячем за экран
    ghost.style.opacity = '0.8';//Полупрозрачность -карточка "парит" над интерфейсом
    ghost.style.transform = 'rotate(2deg)';//небольшой поворот
    ghost.style.pointerEvents = 'none';//браузеру: "игнорируй все события мыши на этом элементе"
    document.body.appendChild(ghost);

    e.dataTransfer.setDragImage(ghost, offsetX, offsetY);//м.установит
    // собственное изображе-призрак

    // Сразу удаляем призрак (он уже скопирован системой)
    setTimeout(() => {
      document.body.removeChild(ghost);
    }, 0);

    // Добавляем класс для исходной карточки и применим стили полупрозрачности к карточке
    cardElement.classList.add('dragging');
  }

  handleDragEnd() {//перетаскивание полностью завершено
    // Убираем классы со всех карточек
    document.querySelectorAll('.card').forEach(card => {
      card.classList.remove('dragging');
    });

    // Убираем плейсхолдер - удаляет временную подсветку места вставки
    this.removePlaceholder();

    this.draggedCard = null;// Очистка ссылки
  }

  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';// показываем курсор "переместить"
    //  dropEffect втсроенное свво брауза

    const cardElement = e.target.closest('.card');
    const container = e.target.closest('.cards-container');

    if (!container) return;

    // Убираем старый плейсхолдер
    this.removePlaceholder();

    // Если над другой карточкой (не той, что тащим)
    if (cardElement && cardElement !== this.draggedCard) {
      // Определяем позицию вставки (до или после)
      const rect = cardElement.getBoundingClientRect();
      const midY = rect.top + rect.height / 2;// середина карточки по высоте

      // Создаем плейсхолдер - временный визуал куда вставится элемент
      const placeholder = document.createElement('div');
      placeholder.className = 'card-placeholder';
      this.dragOverPlaceholder = placeholder;

      if (e.clientY < midY) {
        // Курсор выше середины → вставляем ДО
        container.insertBefore(placeholder, cardElement);
      } else {
        // Вставляем после
        container.insertBefore(placeholder, cardElement.nextSibling);
      }
    } else if (!cardElement && container.children.length === 0) {
      // Если контейнер пустой, вставляем плейсхолдер в начало
      const placeholder = document.createElement('div');
      placeholder.className = 'card-placeholder';
      this.dragOverPlaceholder = placeholder;
      container.appendChild(placeholder);
    }
  }

  handleDrop(e) {//бросаем карточку
    e.preventDefault();

    const data = e.dataTransfer.getData('text/plain');// Получаем данные о карточке
    if (!data) return;

    const { id: cardId } = JSON.parse(data);

    // Находим целевую колонку и позицию
    const targetContainer = e.target.closest('.cards-container');
    if (!targetContainer) return;

    const targetColumnId = targetContainer.id.replace('-container', '');
    const targetCard = e.target.closest('.card');

    // Находим исходную колонку и данные карточки
    let sourceColumnId = null;
    let cardData = null;

    // Ищем карточку во всех колонках
    for (let colId of ['todo', 'inprogress', 'done']) {
      const index = this.state[colId].findIndex(c => c.id === cardId);
      if (index !== -1) {
        sourceColumnId = colId;
        cardData = this.state[colId][index];
        break;
      }
    }

    if (!sourceColumnId || !cardData) return;

    // Удаляем карточку из исходной колонки
    this.state[sourceColumnId] = this.state[sourceColumnId].filter(c => c.id !== cardId);

    // Вставляем в целевую колонку
    if (targetCard) {
      // Вставляем относительно другой карточки
      const targetCardId = targetCard.dataset.id;
      const targetIndex = this.state[targetColumnId].findIndex(c => c.id === targetCardId);

      if (targetIndex !== -1) {
        const rect = targetCard.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;

        if (e.clientY < midY) {
          // Вставляем ДО целевой карточки
          this.state[targetColumnId].splice(targetIndex, 0, cardData);
        } else {
          // Вставляем ПОСЛЕ целевой карточки
          this.state[targetColumnId].splice(targetIndex + 1, 0, cardData);
        }
      }
    } else {
      // Вставляем в конец колонки
      this.state[targetColumnId].push(cardData);
    }

    // Перерисовываем колонки
    this.rerenderColumns();

    // Сохраняем состояние
    this.saveState();

    // Убираем плейсхолдер
    this.removePlaceholder();
  }

  removePlaceholder() {// удаление плейсхолдера
    if (this.dragOverPlaceholder) {
      this.dragOverPlaceholder.remove();
      this.dragOverPlaceholder = null;
    }
  }

  // Перерисовка колонок (после DnD)
  rerenderColumns() {
    // Очищаем все контейнеры
    this.containers.forEach((container, columnId) => {
      container.innerHTML = '';

      // Заполняем карточками из обновленного state
      this.state[columnId].forEach(cardData => {
        const card = new Card(cardData, (cardId) => this.handleDeleteCard(cardId));
        const cardElement = card.createElement();
        container.appendChild(cardElement);
        this.cards.set(cardData.id, card);// обновляем Map
      });
    });
  }
}
