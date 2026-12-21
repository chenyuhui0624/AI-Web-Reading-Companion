// 串行处理记录，并在内存中保留最近的存储错误供结果页查询。
let queue = Promise.resolve();
let lastStorage = { ok: null, error: "" };

function enqueue(task) {
  const operation = queue.then(task);
  queue = operation.catch(() => {});
  return operation;
}

async function saveRecord(message) {
  try {
    const { diagnostic } = await chrome.storage.session.get("diagnostic");
    const record = diagnostic || { starts: 0, count: 0, last: null };
    if (message.type === "listener-ready") {
      record.starts++;
      record.lastStart = new Date().toISOString();
    } else {
      record.count++;
      record.last = {
        ...message.meta,
        readError: Boolean(message.readError),
        text: message.meta.filtered ? "" : message.text,
        time: new Date().toISOString()
      };
    }
    record.storage = { ok: true, error: "" };
    await chrome.storage.session.set({ diagnostic: record });
    lastStorage = record.storage;
    return { ok: true };
  } catch (error) {
    lastStorage = { ok: false, error: String(error) };
    return lastStorage;
  }
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id) return;
  const extensionPage = sender.url?.startsWith(chrome.runtime.getURL(""));
  if (extensionPage && (message?.type === "status" || message?.type === "clear")) {
    enqueue(async () => {
      if (message.type === "clear") {
        await chrome.storage.session.remove("diagnostic");
        lastStorage = { ok: null, error: "" };
      }
      const { diagnostic } = await chrome.storage.session.get("diagnostic");
      return { ok: true, diagnostic: diagnostic || null, storage: lastStorage };
    }).then(respond, (error) => respond({ ok: false, error: String(error) }));
    return true;
  }
  let origin = "";
  try { origin = new URL(sender.url).origin; } catch { return; }
  if (origin !== "https://weread.qq.com" ||
      !["listener-ready", "copy-event"].includes(message?.type)) return;
  enqueue(() => saveRecord(message)).then(respond, (error) =>
    respond({ ok: false, error: String(error) }));
  return true;
});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("result.html") });
});
