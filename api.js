/* RiftMine — api.js: кланы, ивент и новости из плагина RiftAPI. */
(() => {
  'use strict';

  // Пустая строка: запросы идут на тот же домен, Netlify проксирует /api/* на сервер.
  // Прямой адрес (https://api.example.com) указывайте только при наличии HTTPS у API.
  const API_BASE = '';
  const REFRESH_MS = 30000;

  const byId = (id) => document.getElementById(id);
  const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

  // Весь текст вставляется через textContent, поэтому HTML из игры не выполняется.
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
    }).format(date);
  };

  const getJson = async (path) => {
    const response = await fetch(`${API_BASE}${path}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  };

  const clanCard = (clan) => {
    const card = el('article', 'clan-card');
    const head = el('div', 'clan-card__head');
    const identity = el('div', 'clan-card__identity');
    identity.append(el('h3', 'clan-card__name', clan.name));
    if (clan.tag) identity.append(el('span', 'clan-card__tag', `[${clan.tag}]`));
    const owner = el('div', 'clan-card__owner');
    owner.append(
      el('span', 'clan-card__owner-label', 'Владелец'),
      el('span', 'clan-card__owner-name', clan.owner || '—'),
    );
    head.append(identity, owner);

    const stats = el('dl', 'clan-card__stats');
    [['Игроки', clan.members], ['Казна', clan.treasury], ['Чанки', clan.chunks]]
      .forEach(([label, value]) => {
        const stat = el('div', 'clan-card__stat');
        stat.append(el('dt', '', label), el('dd', '', numberFormat.format(Number(value) || 0)));
        stats.append(stat);
      });

    card.append(head, stats);
    return card;
  };

  const loadClans = async () => {
    const grid = byId('clans-grid');
    const badge = byId('clans-badge');
    const updated = byId('clans-updated');
    try {
      const data = await getJson('/api/clans');
      if (!Array.isArray(data.clans)) throw new Error('Неверный ответ');
      if (data.clans.length) {
        grid.replaceChildren(...data.clans.map(clanCard));
      } else {
        const empty = el('div', 'clans-empty');
        empty.append(el('h3', '', 'Кланов пока нет'), el('p', '', 'Стань первым, кто соберёт команду.'));
        grid.replaceChildren(empty);
      }
      badge.textContent = 'Данные с сервера';
      badge.classList.remove('is-demo');
      updated.textContent = `Обновлено: ${formatDate(data.updatedAt)}`;
    } catch (error) {
      console.error('RiftAPI /api/clans:', error);
      badge.textContent = 'Нет связи';
      badge.classList.add('is-demo');
      updated.textContent = 'Сервер временно недоступен';
      if (!grid.querySelector('.clan-card')) {
        grid.replaceChildren(el('p', 'clans-loading', 'Не удалось загрузить кланы. Попробуйте позже.'));
      }
    }
    grid.setAttribute('aria-busy', 'false');
  };

  const showEvent = (eyebrow, title, text) => {
    byId('event-eyebrow').textContent = eyebrow;
    byId('events-empty-title').textContent = title;
    byId('event-text').textContent = text;
  };

  const loadEvent = async () => {
    try {
      const data = await getJson('/api/events');
      if (data.active) {
        showEvent('Активный ивент', data.title, data.description);
      } else {
        showEvent('Активный ивент', 'Сейчас ивентов нет', 'Точные даты и условия появятся в новостях — не пропусти анонс.');
      }
    } catch (error) {
      console.error('RiftAPI /api/events:', error);
      showEvent('Нет связи', 'Сервер недоступен', 'Не удалось узнать об ивентах. Загляни позже или в Discord.');
    }
  };

  const newsArticle = (item) => {
    const article = el('article', 'news-article');
    const meta = el('div', 'news-article__meta');
    const time = el('time', '', formatDate(item.createdAt));
    time.dateTime = item.createdAt;
    meta.append(time);
    const body = el('div', 'news-article__body');
    body.append(el('p', '', item.text));
    article.append(meta, el('h3', 'news-article__title', item.title), body);
    return article;
  };

  // При ошибке или пустом списке остаётся статичная новость из news.html.
  const loadNews = async () => {
    try {
      const data = await getJson('/api/news');
      if (Array.isArray(data.news) && data.news.length) {
        byId('news-list').replaceChildren(...data.news.map(newsArticle));
      }
    } catch (error) {
      console.error('RiftAPI /api/news:', error);
    }
  };

  [['clans-grid', loadClans], ['event-box', loadEvent], ['news-list', loadNews]]
    .forEach(([id, load]) => {
      if (!byId(id)) return;
      const tick = async () => {
        await load();
        window.setTimeout(tick, REFRESH_MS);
      };
      tick();
    });
})();
