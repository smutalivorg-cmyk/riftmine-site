/* RiftMine — clans.js: список кланов из Firebase (куда их пишет сервер). */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-lite.js';
import { firebaseConfig } from './firebase-config.js';

const grid = document.getElementById('clans-grid');

// Проверка, что элемент существует (без return на верхнем уровне)
if (grid) {
  const badge = document.getElementById('clans-badge');
  const updated = document.getElementById('clans-updated');
  const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

  const db = getFirestore(initializeApp(firebaseConfig));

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
      const docRef = doc(db, 'clans', 'current');
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        throw new Error('Документ clans/current не найден. Сервер еще не отправил данные.');
      }

      const rawJson = docSnap.data().rawJson;
      if (!rawJson) throw new Error('Нет поля rawJson в документе');

      const data = JSON.parse(rawJson);
      
      if (!Array.isArray(data.clans)) throw new Error('Неверный формат данных от сервера');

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
      console.error('Ошибка загрузки кланов:', error);
      badge.textContent = 'Ошибка';
      badge.classList.add('is-demo');
      updated.textContent = 'Сервер временно недоступен';
      
      if (!grid.querySelector('.clan-card')) {
        grid.replaceChildren(el('p', 'clans-loading', 'Не удалось загрузить кланы. Попробуйте позже.'));
      }
    }
    grid.setAttribute('aria-busy', 'false');
    window.setTimeout(load, 30000); // Обновляем каждые 30 секунд
  };

  load();
}