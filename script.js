/* ==========================================================================
   RiftMine — script.js
   Плавный скролл, копирование IP, уведомление, мобильное меню,
   активный пункт навигации, режимы и состояние шапки.
   ========================================================================== */

(() => {
  'use strict';

  const header = document.querySelector('.header');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const copyButtons = Array.from(document.querySelectorAll('[data-copy-ip]'));
  const modeTabs = Array.from(document.querySelectorAll('[data-mode-tab]'));
  const toast = document.getElementById('toast');
  const toastTitle = toast ? toast.querySelector('.toast__title') : null;
  const toastIp = toast ? toast.querySelector('.toast__ip') : null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileLayout = window.matchMedia('(max-width: 900px)');

  const getHeaderOffset = () => (header ? header.offsetHeight : 0) + 16;
  const getScrollBehavior = () => (reduceMotion.matches ? 'auto' : 'smooth');

  /* ---------- Мобильное меню ---------- */

  const closeMenu = () => {
    if (!navToggle || !navToggle.checked) return;
    navToggle.checked = false;
    document.body.classList.remove('menu-open');
  };

  const syncMenuLock = () => {
    document.body.classList.toggle(
      'menu-open',
      Boolean(navToggle && navToggle.checked),
    );
  };

  if (navToggle) {
    navToggle.addEventListener('change', syncMenuLock);

    if (mobileLayout.matches) {
      syncMenuLock();
    } else {
      closeMenu();
    }

    mobileLayout.addEventListener('change', (event) => {
      if (!event.matches) closeMenu();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', (event) => {
    if (!navToggle || !navToggle.checked) return;
    if (!header || !header.contains(event.target)) closeMenu();
  });

  /* ---------- Плавный скролл ---------- */

  const scrollToTarget = (target) => {
    if (!target) return;

    const top =
      target.id === 'home'
        ? 0
        : target.getBoundingClientRect().top +
          window.scrollY -
          getHeaderOffset();

    window.scrollTo({
      top: Math.max(0, top),
      behavior: getScrollBehavior(),
    });
  };

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;

    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    closeMenu();
    scrollToTarget(target);

    try {
      history.pushState(null, '', hash);
    } catch (error) {
      /* На file:// pushState может быть запрещён — это не критично. */
    }
  });

  /* ---------- Режимы ---------- */

  const setActiveMode = (activeTab) => {
    modeTabs.forEach((tab) => {
      const isActive = tab === activeTab;
      tab.classList.toggle('is-active', isActive);

      if (isActive) {
        tab.setAttribute('aria-current', 'true');
      } else {
        tab.removeAttribute('aria-current');
      }
    });
  };

  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => setActiveMode(tab));
  });

  if (modeTabs.length) {
    const hashTab = modeTabs.find(
      (tab) => tab.getAttribute('href') === window.location.hash,
    );
    setActiveMode(hashTab || modeTabs[0]);
  }

  /* ---------- Копирование IP ---------- */

  const fallbackCopy = (text, button) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';

    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    let copied = false;

    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    textarea.remove();

    if (button) {
      button.focus({ preventScroll: true });
    }

    return copied;
  };

  const copyText = async (text, button) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Если современный API недоступен — используем запасной способ.
      }
    }

    return fallbackCopy(text, button);
  };

  let toastTimer = 0;

  const showToast = (title, ip) => {
    if (!toast || !toastTitle || !toastIp) return;

    toastTitle.textContent = title;
    toastIp.textContent = ip;
    toast.classList.add('is-visible');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3000);
  };

  copyButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const ip = button.dataset.ip || 'play.riftmine.fun';
      const copied = await copyText(ip, button);

      if (copied) {
        showToast('IP скопирован!', ip);
      } else {
        showToast('Скопируй IP вручную', ip);
      }
    });
  });

  /* ---------- Шапка и активный пункт меню ---------- */

  const sections = navLinks
    .map((link) => {
      const hash = link.getAttribute('href');
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  const setActiveLink = () => {
    if (!sections.length) return;

    const threshold = (header ? header.offsetHeight : 0) + 180;
    let current = null;

    sections.forEach((item) => {
      const rect = item.target.getBoundingClientRect();

      if (rect.top <= threshold && rect.bottom > threshold) {
        current = item;
      }
    });

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2
    ) {
      current = sections[sections.length - 1];
    }

    sections.forEach(({ link }) => {
      const isActive = Boolean(current) && link === current.link;

      link.classList.toggle('is-active', isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  let frameRequested = false;

  const updateOnScroll = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    }

    setActiveLink();
  };

  const handleScroll = () => {
    if (frameRequested) return;

    frameRequested = true;

    window.requestAnimationFrame(() => {
      updateOnScroll();
      frameRequested = false;
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', setActiveLink);

  updateOnScroll();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(setActiveLink).catch(() => {});
  }
})();
