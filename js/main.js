/* MHUN — native interactions, preserving the original CSS. */
(() => {
  'use strict';
  const blob = document.querySelector('.intro .blob');
  const intro = blob?.closest('.intro');
  if (blob && intro) {
    const move = (event) => {
      if (!intro.getClientRects().length) return;
      const rect = intro.getBoundingClientRect();
      blob.style.left = (event.clientX - rect.left - blob.offsetWidth / 2) + 'px';
      blob.style.top = (event.clientY - rect.top - blob.offsetHeight / 2) + 'px';
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      blob.style.removeProperty('left');
      blob.style.removeProperty('top');
    });
  }
  document.querySelector('.contact')?.addEventListener('click', (event) => {
    if (!event.target.closest('a, button, input, select, textarea')) {
      document.body.classList.toggle('color');
    }
  });
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    let frame = 0, timer = 0, point;
    const transition = () => {
      clearTimeout(timer);
      card.style.transition = '400ms cubic-bezier(.03,.98,.52,.99)';
      timer = setTimeout(() => { card.style.transition = ''; }, 400);
    };
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      card.style.willChange = 'transform';
      transition();
    });
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      point = { x: event.clientX, y: event.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = card.getBoundingClientRect();
        if (!card.offsetWidth || !card.offsetHeight) return;
        const x = 10 - (point.x - rect.left) / card.offsetWidth * 20;
        const y = (point.y - rect.top) / card.offsetHeight * 20 - 10;
        card.style.transform = 'perspective(300px) rotateX(' + y.toFixed(2) + 'deg) rotateY(' + x.toFixed(2) + 'deg) scale3d(1,1,1)';
      });
    });
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      transition();
      card.style.transform = 'perspective(300px) rotateX(0deg) rotateY(0deg)';
    };
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
  });
})();
