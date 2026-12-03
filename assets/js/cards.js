/* cards.js — project card used by /game and by the research list on /code */
(function () {
  'use strict';
  function card(item) {
    const pending = (window.MMC_I18N ? MMC_I18N.t('game.artpending') : 'art pending');
    const bad = !item.thumbnail || /^\(placeholder.*\)$/.test(item.thumbnail);
    const shot = bad
      ? `<div class="px-placeholder"><span>${item.name}</span><br/>${pending}</div>`
      : `<img src="${item.thumbnail}" loading="lazy" alt="${item.name} screenshot" onerror="this.closest('.shot').innerHTML='<div class=px-placeholder><span>${item.name}</span><br/>${pending}</div>'"/>`;
    return `
      <a class="card" href="#" onclick="return false">
        <div class="shot">${shot}</div>
        <div class="meta">
          <div class="name">${item.name}</div>
          <div class="desc">${item.description}</div>
          <div class="tech">${item.technologies.map(t => `<span>${t}</span>`).join('')}</div>
        </div>
      </a>`;
  }
  window.MMC_CARD = card;
})();
