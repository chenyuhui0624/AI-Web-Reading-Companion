importScripts("books.js");

// 串行更新本地书籍数据，避免同时操作覆盖。
let queue = Promise.resolve();
function enqueue(task) {
  const operation = queue.then(task);
  queue = operation.catch(() => {});
  return operation;
}

async function loadLibrary() {
  const { library } = await chrome.storage.local.get("library");
  return library || emptyLibrary();
}

async function changeLibrary(message) {
  const library = await loadLibrary();
  if (message.type === "library-get") return library;
  const title = typeof message.title === "string" ? message.title.trim() : "";
  const book = library.books.find((entry) => entry.id === message.id);
  if (message.type === "library-add" || message.type === "library-rename") {
    if (!title || title.length > 200) throw new Error("请输入不超过 200 字的书名。");
  }
  switch (message.type) {
    case "library-add": {
      const entry = { id: crypto.randomUUID(), title, sessionUrl: "", createdAt: new Date().toISOString() };
      library.books.push(entry);
      if (!library.currentBookId) library.currentBookId = entry.id;
      break;
    }
    case "library-rename":
      if (!book) throw new Error("书籍不存在。");
      book.title = title;
      break;
    case "library-select":
      if (!book) throw new Error("书籍不存在。");
      library.currentBookId = book.id;
      break;
    case "library-remove":
      if (!book) throw new Error("书籍不存在。");
      library.books = library.books.filter((entry) => entry.id !== book.id);
      if (library.currentBookId === book.id) library.currentBookId = library.books[0]?.id || null;
      break;
    case "library-bind": {
      if (!book) throw new Error("请先选择书籍。");
      const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      const conversation = normalizeConversationUrl(tab?.url);
      if (!conversation) throw new Error("当前标签页不是有效的 ChatGPT 对话。请先打开具体对话，再点击绑定。");
      book.sessionUrl = conversation.url;
      break;
    }
    default:
      throw new Error("未知操作。");
  }
  await chrome.storage.local.set({ library });
  return library;
}

// 复用同一对话时忽略查询参数和锚点。
async function openChatGpt() {
  const book = selectedBook(await loadLibrary());
  const bound = normalizeConversationUrl(book?.sessionUrl);
  if (book?.sessionUrl && !bound) throw new Error("保存的会话地址无效，请重新绑定。");
  const tabs = await chrome.tabs.query({ url: "https://chatgpt.com/*" });
  const matches = bound ? tabs.filter((tab) => normalizeConversationUrl(tab.url)?.id === bound.id) : tabs;
  const existing = matches.find((tab) => tab.active) || matches[0];
  if (existing && existing.id !== undefined) {
    if (existing.windowId !== undefined) await chrome.windows.update(existing.windowId, { focused: true });
    await chrome.tabs.update(existing.id, { active: true });
    return "已切换到 ChatGPT";
  }
  await chrome.tabs.create({ url: bound?.url || "https://chatgpt.com/" });
  return "已打开 ChatGPT";
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id) return;
  const popup = sender.url === chrome.runtime.getURL("popup.html");
  const manage = sender.url === chrome.runtime.getURL("manage.html");
  if (!popup && !manage) return;
  const allowed = ["library-get", "library-add", "library-rename", "library-select", "library-remove"];
  let operation;
  if (allowed.includes(message?.type) && (popup || manage)) {
    operation = enqueue(() => changeLibrary(message));
  } else if (popup && message?.type === "library-bind") {
    operation = enqueue(() => changeLibrary(message));
  } else if (popup && message?.type === "open-chatgpt") {
    operation = enqueue(openChatGpt);
  } else return;
  operation.then((value) => respond(message.type === "open-chatgpt"
    ? { ok: true, status: value } : { ok: true, library: value }),
    (error) => respond({ ok: false, error: String(error.message || error) }));
  return true;
});
