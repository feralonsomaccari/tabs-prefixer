const letters = ['Q', 'W', 'E', 'A', 'S', 'D'];

chrome.tabs.onCreated.addListener(updateTabPrefixes);
chrome.tabs.onRemoved.addListener(updateTabPrefixes);
chrome.tabs.onMoved.addListener(updateTabPrefixes);
chrome.tabs.onUpdated.addListener((_, changeInfo) => {
  if (changeInfo.status === 'complete') updateTabPrefixes();
});

async function updateTabPrefixes() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  tabs.forEach((tab, index) => {
    if (!tab.url.startsWith('http')) return; // Skip chrome://, file://, etc.
    if (index >= letters.length) return; // Stop after D-
    const prefix = letters[index] + '- ';
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (p) => {
        try {
          if (document.title) {
            document.title = document.title.replace(/^[A-Z]- /, '');
            document.title = p + document.title;
          }
        } catch (e) { }
      },
      args: [prefix]
    }).catch(() => { }); // Ignore errors for restricted
  });
}

