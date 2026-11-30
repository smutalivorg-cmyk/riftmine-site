/* RiftMine — clans.js: список кланов из RiftAPI (игровой сервер). */
(() => {
  'use strict';

  const grid = document.getElementById('clans-grid');
  if (!grid) return;

  const badge = document.getElementById('clans-badge');
  const updated = document.getElementById('clans-updated');
  const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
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

  const load = async () => {
    try {
      // Netlify проксирует /api/* на игровой сервер (netlify.toml).
      const response = await fetch('/api/clans', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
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
      updated.textContent = `Обновлено: ${new Date(data.updatedAt).toLocaleString('ru-RU')}`;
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
    window.setTimeout(load, 30000);
  };

  load();
})();
