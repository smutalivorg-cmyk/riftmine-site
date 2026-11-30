import { el, formatDate, loadPublished, repeat } from './firebase-posts.js';

const list = document.getElementById('news-list');
// Статичная новость из news.html показывается, пока в базе пусто.
const fallback = Array.from(list.children);

const article = (item) => {
  const node = el('article', 'news-article');
  const meta = el('div', 'news-article__meta');
  const time = el('time', '', formatDate(item.publishAt));
  time.dateTime = item.publishAt.toDate().toISOString();
  meta.append(time);
  const body = el('div', 'news-article__body');
  body.append(el('p', '', item.text));
  node.append(meta, el('h3', 'news-article__title', item.title), body);
  return node;
};

repeat(async () => {
  try {
    const news = await loadPublished('news');
    list.replaceChildren(...(news.length ? news.map(article) : fallback));
  } catch (error) {
    console.error('Firestore news:', error);
  }
});
