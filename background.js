// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  // Open the side panel whenever the user clicks the extension toolbar icon
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
      .catch((err) => console.error("Error setting side panel behavior:", err));
  }
});
