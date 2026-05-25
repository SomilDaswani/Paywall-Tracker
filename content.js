// content.js

(function () {
  if (!window.location.href.startsWith('http')) return;

  const htmlSelectors = [
    '[class*="paywall"]',
    '[id*="paywall"]',
    '[class*="subscribewall"]',
    '[class*="piano-"]',
    '[class*="tp-modal"]',
    '[class*="paidcontent"]',
    '.article-locked',
    '.content-locked',
    '[class*="pw-subtitle"]',
    '[class*="pw-post-body"]',
  ];

  const textSignals = [
    'subscribe to continue reading',
    'you\'ve reached your free article limit',
    'this article is for subscribers',
    'become a member to read',
    'to keep reading, subscribe',
    'unlimited access to journalism',
    'behind our paywall',
    'become a member to read this',
    'put this story behind our paywall',
  ];

  function detectPaywall() {
    if (!document.body) return false;
    const selectorMatch = htmlSelectors.some(
      (sel) => document.querySelector(sel) !== null
    );
    const bodyText = document.body.innerText.toLowerCase();
    const textMatch = textSignals.some((signal) => bodyText.includes(signal));
    return selectorMatch || textMatch;
  }

  function safeSendMessage(msg) {
    try {
      if (typeof chrome === 'undefined' || !chrome?.runtime?.sendMessage) return;
      chrome.runtime.sendMessage(msg).catch(() => {});
    } catch (e) {
      // Extension context invalidated — ignore
    }
  }

  function injectBypassButton() {
    if (!document.body) return;
    if (document.getElementById('pwt-bypass-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'pwt-bypass-btn';
    btn.innerText = '🔓 Open in Freedium';
    btn.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 999999;
      background: #185fa5;
      color: #fff;
      border: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 2px 12px rgba(0,0,0,0.2);
    `;

    btn.addEventListener('click', () => {
      window.location.href = `https://freedium-mirror.cfd/${window.location.href}`;
    });

    try {
      document.body.appendChild(btn);
    } catch (e) {
      // DOM not ready — ignore
    }
  }

  function reportIfPaywalled() {
    if (!detectPaywall()) return;

    safeSendMessage({
      type: 'PAYWALL_DETECTED',
      url: window.location.href,
      title: document.title,
    });

    injectBypassButton();
  }

  // Run immediately
  reportIfPaywalled();

  // Re-run after 2s for SPAs
  setTimeout(reportIfPaywalled, 2000);

  // Watch for dynamic paywall injection
  const observer = new MutationObserver(() => {
    if (detectPaywall()) {
      reportIfPaywalled();
      observer.disconnect();
    }
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }

})();