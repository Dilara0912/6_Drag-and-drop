// главный класс, связывает всё вместе и
// управляет localStorage
import Container from './Container.js';
import '../css/style.css';

export default class TrelloClone {
  constructor() {
    // Ключ, под которым данные хранятся в localStorage
    this.storageKey = 'trelloClone';
    this.container = null; // Пока контейнера нет (создадим в init())
    this.init();
  }

  init() {
    // Загружаем состояние из localStorage
    const savedState = this.loadFromStorage();

    // Создаем контейнер с состоянием,  передавая:
    //    - savedState (или null, если ничего не сохранено)
    //    - функцию сохранения (будет вызываться при изменениях)
    this.container = new Container(savedState,
        (newState) => {//колбэк onStateChange
          this.saveToStorage(newState); // сохраняем в localStorage
        });
  }

  loadFromStorage() { // Пытаемся получить данные из localStorage
    const saved = localStorage.getItem(this.storageKey);
    // Если данные есть — преобразуем из JSON в объект
    // Если нет — возвращаем null
    return saved ? JSON.parse(saved) : null;
  }

  saveToStorage(state) {
    // Преобразуем состояние в JSON-строку и сохраняем
    localStorage.setItem(this.storageKey, JSON.stringify(state));
  }
}

// Запускаем приложение после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  new TrelloClone();
});
