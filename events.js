import { el, formatDate, loadPublished, repeat } from './firebase-posts.js';

const byId = (id) => document.getElementById(id);

const period = (event) => `${formatDate(event.startAt)} - ${formatDate(event.endAt)}`;
const status = (event) => (event.startAt.toMillis() > Date.now() ? 'Скоро начнётся' : 'Активный ивент');

const show = (eyebrow, title, text, time = '') => {
  byId('event-eyebrow').textContent = eyebrow;
  byId('events-empty-title').textContent = title;
  byId('event-text').textContent = text;
  byId('event-time').textContent = time;
  byId('event-time').hidden = !time;
};

const extra = (event) => {
  const node = el('article', 'news-article');
  const meta = el('div', 'news-article__meta');
  meta.append(el('span', 'news-article__status', status(event)), el('time', '', period(event)));
  const body = el('div', 'news-article__body');
  body.append(el('p', '', event.description));
  node.append(meta, el('h3', 'news-article__title', event.title), body);
  return node;
};

const empty = () => show('Активный ивент', 'Сейчас ивентов нет', 'Даты и условия следующих событий появятся здесь и в новостях.');

let loaded = false;

repeat(async () => {
  try {
    const events = await loadPublished('events');
    events.sort((a, b) => a.startAt.toMillis() - b.startAt.toMillis());
    const [first, ...rest] = events;
    if (first) {
      show(status(first), first.title, first.description, period(first));
    } else {
      empty();
    }
    byId('events-more').replaceChildren(...rest.map(extra));
    loaded = true;
  } catch (error) {
    console.error('Firestore events:', error);
    // Уже показанные данные не затираем.
    if (!loaded) show('Ивенты', 'Скоро обновим', 'Информация об ивентах временно недоступна. Загляните позже.');
  }
});
