/* ==========================================================================
   RiftMine — clans.js
   Отображение кланов сервера из data/clans.json.
   Пока сервер не подключён, используется демо-набор.
   ========================================================================== */

(() => {
  'use strict';

  const grid = document.getElementById('clans-grid');
  if (!grid) return;

  const badge = document.getElementById('clans-badge');
  const updated = document.getElementById('clans-updated');
  const note = document.getElementById('clans-note');

  const FALLBACK_DATA = {
    demo: true,
    updatedAt: '2026-11-28T10:00:00+07:00',
    clans: [
      {
        name: 'Rift Lords',
        tag: 'RIFT',
        owner: 'Steve',
        members: 14,
        treasury: 125000,
        chunks: 64,
      },
      {
        name: 'Ember Court',
        tag: 'EMBER',
        owner: 'Alex',
        members: 9,
        treasury: 87000,
        chunks: 41,
      },
      {
        name: 'Void Pact',
        tag: 'VOID',
        owner: 'Herobrine',
        members: 7,
        treasury: 54000,
        chunks: 28,
      },
    ],
  };

  const numberFormat = new Intl.NumberFormat('ru-RU');

  const escapeHtml = (value) =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const toNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  };

  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const clanTemplate = (clan) => {
    const name = escapeHtml(clan.name || 'Без названия');
    const tag = clan.tag ? `[${escapeHtml(clan.tag)}]` : '';
    const owner = escapeHtml(clan.owner || '—');
    const members = numberFormat.format(toNumber(clan.members));
    const treasury = numberFormat.format(toNumber(clan.treasury));
    const chunks = numberFormat.format(toNumber(clan.chunks));

    return `
      <article class="clan-card">
        <div class="clan-card__head">
          <div class="clan-card__identity">
            <h3 class="clan-card__name">${name}</h3>
            ${tag ? `<span class="clan-card__tag">${tag}</span>` : ''}
          </div>
          <div class="clan-card__owner">
            <span class="clan-card__owner-label">Владелец</span>
            <span class="clan-card__owner-name">${owner}</span>
          </div>
        </div>

        <dl class="clan-card__stats">
          <div class="clan-card__stat">
            <dt>Игроки</dt>
            <dd>${members}</dd>
          </div>
          <div class="clan-card__stat">
            <dt>Казна</dt>
            <dd>${treasury}</dd>
          </div>
          <div class="clan-card__stat">
            <dt>Чанки</dt>
            <dd>${chunks}</dd>
          </div>
        </dl>
      </article>
    `;
  };

  const render = (data) => {
    const clans = Array.isArray(data.clans) ? data.clans : [];

    grid.setAttribute('aria-busy', 'false');

    if (!clans.length) {
      grid.innerHTML = `
        <div class="clans-empty">
          <h3>Кланов пока нет</h3>
          <p>Стань первым, кто соберёт команду и займёт своё место в разломе.</p>
        </div>
      `;
    } else {
      grid.innerHTML = clans.map(clanTemplate).join('');
    }

    if (badge) {
      badge.textContent = data.demo ? 'Демо-данные' : 'Данные с сервера';
      badge.classList.toggle('is-demo', Boolean(data.demo));
    }

    if (updated) {
      const date = formatDate(data.updatedAt);
      updated.textContent = date
        ? `Обновлено: ${date}${data.demo ? ' · демо' : ''}`
        : 'Обновлено недавно';
    }

    if (note) {
      note.hidden = !data.demo;
    }
  };

  const load = async () => {
    try {
      const response = await fetch(`data/clans.json?v=${Date.now()}`, {
        cache: 'no-store',
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      render(data);
    } catch (error) {
      // При открытии через file:// fetch может быть запрещён — показываем демо.
      render(FALLBACK_DATA);
    }
  };

  load();
})();
