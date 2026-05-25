// background.js

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== 'PAYWALL_DETECTED') return;

  handlePaywall(message.url, message.title);
  return true; // keeps the message channel open for async ops
});

async function handlePaywall(url, title) {
  const { log = [] } = await chrome.storage.local.get('log');

  // Don't log duplicates
  const alreadyLogged = log.some((entry) => entry.url === url);
  if (alreadyLogged) {
    updateBadge(log.length);
    return;
  }

  // Check Wayback Machine for an archived version
  let archiveUrl = null;
  try {
    const res = await fetch(
      `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`
    );
    const data = await res.json();
    archiveUrl = data?.archived_snapshots?.closest?.url ?? null;
  } catch (e) {
    // Wayback API is down or request failed — log anyway without archive URL
    console.warn('Wayback API failed:', e);
  }

  // Build the log entry
  const entry = {
    url,
    title: title || url,
    archiveUrl,
    date: Date.now(),
  };

  // Prepend to log, cap at 100 entries
  const updatedLog = [entry, ...log].slice(0, 100);
  await chrome.storage.local.set({ log: updatedLog });

  updateBadge(updatedLog.length);
}

function updateBadge(count) {
  chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' });
  chrome.action.setBadgeBackgroundColor({ color: '#993C1D' });
}