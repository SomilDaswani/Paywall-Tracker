// popup.js

document.addEventListener('DOMContentLoaded', async () => {
  const { log = [] } = await chrome.storage.local.get('log');
  const list = document.getElementById('log-list');
  const emptyState = document.getElementById('empty-state');
  const clearBtn = document.getElementById('clear-btn');

  if (log.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  log.forEach((entry) => {
    const li = document.createElement('li');
    li.className = 'log-item';

    const date = new Date(entry.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    li.innerHTML = `
      <div class="log-item-title" title="${entry.title}">${entry.title}</div>
      <div class="log-item-url" title="${entry.url}">${entry.url}</div>
      <div class="log-item-actions">
        ${entry.archiveUrl
          ? `<button class="action-btn archive" data-url="${entry.archiveUrl}">Wayback</button>`
          : `<span class="action-btn" style="opacity:0.4;cursor:default">No archive</span>`
        }
        <button class="action-btn" data-url="https://freedium-mirror.cfd/${entry.url}">Freedium</button>
        <button class="action-btn" data-url="https://archive.ph/newest/${entry.url}">archive.ph</button>
        <button class="action-btn" data-url="https://removepaywalls.com/${entry.url}">RemovePaywalls</button>
        <button class="action-btn" data-url="https://readmedium.com/${entry.url}">ReadMedium</button>
      </div>
      <div class="log-item-date">${date}</div>
    `;

    list.appendChild(li);
  });

  // Opens any button's data-url in a new tab
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-url]');
    if (!btn) return;
    chrome.tabs.create({ url: btn.dataset.url });
  });

  // Clear log
  clearBtn.addEventListener('click', async () => {
    await chrome.storage.local.set({ log: [] });
    await chrome.action.setBadgeText({ text: '' });
    list.innerHTML = '';
    emptyState.classList.remove('hidden');
  });
});