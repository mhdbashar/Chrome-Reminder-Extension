const message = "\u200Fاللهم صل وسلم وبارك على سيدنا محمد وعلى آله وصحبه وسلم 🌿";

// Get saved value or default
async function getCount() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["count"], (result) => {
      resolve(result.count || 0);
    });
  });
}

async function setCount(value) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ count: value }, () => resolve());
  });
}

async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["minMinutes", "maxMinutes"], (result) => {
      resolve({
        minMinutes: result.minMinutes || 1,
        maxMinutes: result.maxMinutes || 30
      });
    });
  });
}

// Show notification and update count
async function showNotification() {
  let count = await getCount();
  count++;
  await setCount(count);

  chrome.notifications.create({
    type: "basic",
    iconUrl: "icon.png",
    title: "\u200Fصل على الحبيب",
    message: `\u200F${message}\n\nالعدد: ${count}`
  });
}

// Listen for messages from popup (manual trigger or reset)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "showNotification") {
    showNotification().then(() => sendResponse({ status: "done" }));
    return true;
  }
  if (request.action === "resetCount") {
    setCount(0).then(() => sendResponse({ status: "done" }));
    return true;
  }
  if (request.action === "reschedule") {
    scheduleNextAlarm().then(() => sendResponse({ status: "rescheduled" }));
    return true;
  }
});

// Handle alarms
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "randomReminder") {
    showNotification();
    scheduleNextAlarm();
  }
});

// Schedule next alarm with user settings
async function scheduleNextAlarm() {
  const { minMinutes, maxMinutes } = await getSettings();
  const delayInMinutes =
    Math.floor(Math.random() * (maxMinutes - minMinutes + 1)) + minMinutes;

  chrome.alarms.create("randomReminder", {
    delayInMinutes: delayInMinutes
  });
}

// Start on first install
chrome.runtime.onInstalled.addListener(() => {
  scheduleNextAlarm();
});
