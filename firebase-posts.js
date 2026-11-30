// Общий доступ сайта к опубликованным записям Firestore (только чтение).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  collection, getDocs, getFirestore, limit, orderBy, query, Timestamp, where,
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-lite.js';
import { firebaseConfig } from './firebase-config.js';

const db = getFirestore(initializeApp(firebaseConfig));

// Запас на расхождение часов: правила Firestore сверяют запрос с временем сервера.
const MARGIN_MS = 10000;

// Часы посетителя могут врать, поэтому время берём из ответа хостинга.
const serverNow = async () => {
  try {
    const response = await fetch(window.location.href, { method: 'HEAD', cache: 'no-store' });
    const time = Date.parse(response.headers.get('date'));
    return Number.isNaN(time) ? Date.now() : time;
  } catch {
    return Date.now();
  }
};

export const loadPublished = async (name) => {
  const now = await serverNow();
  const snapshot = await getDocs(query(
    collection(db, name),
    where('publishAt', '<=', Timestamp.fromMillis(now - MARGIN_MS)),
    where('endAt', '>', Timestamp.fromMillis(now + MARGIN_MS)),
    orderBy('publishAt', 'desc'),
    limit(20),
  ));
  return snapshot.docs.map((doc) => doc.data());
};

export const formatDate = (timestamp) => new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
}).format(timestamp.toDate());

// Текст вставляется через textContent, HTML из записей не выполняется.
export const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

export const repeat = (load) => {
  const tick = async () => {
    await load();
    window.setTimeout(tick, 60000);
  };
  tick();
};
