/* cards.js — project card used by /game and by the research list on /code */
(function () {
  'use strict';
  function card(item) {
    const hue = [...item.name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
    const initial = ([...item.name.trim()][0] || '?').toUpperCase();
    const tile = `<div class="px-placeholder" style="--h:${hue}"><b>${initial}</b></div>`;
    const bad = !item.thumbnail || /^\(placeholder.*\)$/.test(item.thumbnail);
    const shot = bad
      ? tile
      : `<img src="${item.thumbnail}" loading="lazy" alt="${item.name} screenshot" onload="if(this.naturalWidth/this.naturalHeight<1.3)this.classList.add('contain')" onerror="this.closest('.shot').innerHTML=this.closest('.shot').dataset.fallback" />`;
    return `
      <a class="card" ${item.link ? `href="${item.link}"${/^https?:/.test(item.link) ? ' target="_blank" rel="noopener"' : ''}` : 'href="#" onclick="return false"'}>
        <div class="shot" data-fallback="${tile.replace(/"/g, '&quot;')}">${shot}</div>
        <div class="meta">
          <div class="name">${item.name}</div>
          <div class="desc">${item.description}</div>
          <div class="tech">${item.technologies.map(t => `<span>${t}</span>`).join('')}</div>
        </div>
      </a>`;
  }
  window.MMC_CARD = card;
})();
