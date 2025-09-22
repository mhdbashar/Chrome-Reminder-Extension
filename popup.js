function updateCountDisplay() {
  chrome.storage.local.get(["count"], (result) => {
    document.getElementById("count").innerText = "العداد: " + (result.count || 0);
  });
}

// Load current count and settings
chrome.storage.local.get(["minMinutes", "maxMinutes"], (result) => {
  document.getElementById("minInput").value = result.minMinutes || 1;
  document.getElementById("maxInput").value = result.maxMinutes || 30;
});
updateCountDisplay();

// Show Notification
document.getElementById("notifyBtn").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "showNotification" }, () => {
    updateCountDisplay();
  });
});

// Reset Count
document.getElementById("resetBtn").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "resetCount" }, () => {
    updateCountDisplay();
  });
});

// Save Settings
document.getElementById("saveBtn").addEventListener("click", () => {
  const minVal = parseInt(document.getElementById("minInput").value);
  const maxVal = parseInt(document.getElementById("maxInput").value);

  chrome.storage.local.set({ minMinutes: minVal, maxMinutes: maxVal }, () => {
    chrome.runtime.sendMessage({ action: "reschedule" });
    alert(`\u200Fتم حفظ الإعدادات!\nالحد الأدنى للدقائق: ${minVal} دقيقة\nالحد الأقصى للدقائق: ${maxVal} دقيقة`);
  });
});
