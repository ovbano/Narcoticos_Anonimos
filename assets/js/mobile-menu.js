/**
 * Corrección independiente para el menú móvil del Grupo Amigos Verdaderos.
 * Se carga después de assets/js/main.js para evitar conflictos con la plantilla.
 */
(() => {
  'use strict';

  const initMobileMenu = () => {
    const body = document.body;
    const nav = document.getElementById('navmenu');
    const toggle = nav?.querySelector('.mobile-nav-toggle');
    const menu = nav?.querySelector(':scope > ul');

    if (!body || !nav || !toggle || !menu || toggle.dataset.mobileMenuReady === 'true') {
      return;
    }

    toggle.dataset.mobileMenuReady = 'true';

    if (!menu.id) {
      menu.id = 'menu-principal-movil';
    }

    toggle.setAttribute('role', 'button');
    toggle.setAttribute('tabindex', '0');
    toggle.setAttribute('aria-controls', menu.id);
    toggle.setAttribute('aria-expanded', 'false');

    const previousInert = new Map();
    const setMenuState = (isOpen) => {
      if (isOpen && !body.classList.contains('mobile-nav-active')) {
        [...body.children].filter(el => !el.contains(nav) && !['SCRIPT','STYLE','LINK'].includes(el.tagName)).forEach(el => {
          previousInert.set(el, el.inert); el.inert = true;
        });
      } else if (!isOpen) {
        previousInert.forEach((value, el) => {el.inert = value;}); previousInert.clear();
        nav.querySelectorAll('.dropdown.is-open').forEach(el => el.classList.remove('is-open'));
        nav.querySelectorAll('.nav-dropdown-button').forEach(el => el.setAttribute('aria-expanded','false'));
      }
      body.classList.toggle('mobile-nav-active', isOpen);
      toggle.classList.toggle('bi-list', !isOpen);
      toggle.classList.toggle('bi-x', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú móvil' : 'Abrir menú móvil');
    };

    const toggleMenu = (event) => {
      if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();
      setMenuState(!body.classList.contains('mobile-nav-active'));
    };

    /* Captura el evento antes del script original para impedir que se ejecute dos veces. */
    toggle.addEventListener('click', toggleMenu, true);
    toggle.addEventListener('keydown', toggleMenu, true);

    menu.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (link) {
        setMenuState(false);
        const target = link.hash && document.getElementById(link.hash.slice(1));
        if (target) {target.setAttribute('tabindex','-1'); target.focus({preventScroll:true});}
      }
    });

    nav.addEventListener('click', (event) => {
      if (event.target === nav && body.classList.contains('mobile-nav-active')) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab' && body.classList.contains('mobile-nav-active')) {
        const controls = [...document.querySelectorAll('#header a, #header button, #header [tabindex="0"]')].filter(el => el.getClientRects().length);
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {event.preventDefault();last?.focus();}
        else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first?.focus();}
      }
      if (event.key === 'Escape' && body.classList.contains('mobile-nav-active')) {
        setMenuState(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1200 && body.classList.contains('mobile-nav-active')) {
        setMenuState(false);
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileMenu, { once: true });
  } else {
    initMobileMenu();
  }
})();

