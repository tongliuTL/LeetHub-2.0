let api = isChrome() ? chrome : isFirefox() ? browser : undefined;

api.runtime.onInstalled.addListener(details => {
  if (details.reason === 'install') {
    // Allow persistent stats to sync on repo link
    api.storage.local.set({ sync_stats: true});
  }
});

api.runtime.onMessage.addListener(handleMessage);

/* Content-script requests waiting for a submission id, keyed by tab. One listener serves
   them all, so clicks no longer stack a navigation listener each, and a submission in one
   tab never answers another tab. */
const pendingByTab = new Map();

api.webNavigation.onHistoryStateUpdated.addListener(
  details => {
    const match = details.url.match(/\/submissions\/(\d+)/);
    const pending = pendingByTab.get(details.tabId);
    if (!match || !pending) {
      // e.g. the submissions list page (/submissions/) without an id; keep waiting
      return;
    }
    pendingByTab.delete(details.tabId);
    pending.forEach(sendResponse => sendResponse({ submissionId: match[1] }));
  },
  { url: [{ hostSuffix: 'leetcode.com', pathContains: 'submissions' }] }
);

api.tabs.onRemoved.addListener(tabId => pendingByTab.delete(tabId));

function handleMessage(request, sender, sendResponse) {
  if (request && request.closeWebPage === true && request.isSuccess === true)
  {
    api.storage.local.set({ leethub_username: request.username });
    api.storage.local.set({ leethub_token: request.token });
    api.storage.local.set({ pipe_leethub: false });

    api.tabs.query({ active: true, lastFocusedWindow: true }, function (tabs) {
      var tab = tabs[0];
      api.tabs.remove(tab.id);
    });

    /* Go to onboarding UX */
    const urlOnboarding = api.runtime.getURL('welcome.html');
    api.tabs.create({ url: urlOnboarding, active: true }); // creates new tab
  } 
  else if (request && request.closeWebPage === true && request.isSuccess === false)
  {
    // Service workers have no alert().
    console.error('[LeetHubv2] GitHub authorization failed');
    api.tabs.query({ active: true, lastFocusedWindow: true }, function (tabs) {
      var tab = tabs[0];
      api.tabs.remove(tab.id);
    });
  } 
  else if (request.type === 'LEETCODE_SUBMISSION')
  {
    // Answered by the single navigation listener above when this tab reaches /submissions/<id>.
    const tabId = sender.tab?.id;
    if (!pendingByTab.has(tabId)) {
      pendingByTab.set(tabId, new Set());
    }
    pendingByTab.get(tabId).add(sendResponse);
  }
  return true;
}

function isChrome() {
  return typeof chrome !== 'undefined' && typeof chrome.runtime !== 'undefined';
}

function isFirefox() {
  return typeof browser !== 'undefined' && typeof browser.runtime !== 'undefined';
}
