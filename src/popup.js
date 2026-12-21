const readButton = document.getElementById("read");
const discussButton = document.getElementById("discuss");
const preview = document.getElementById("preview");
const thoughts = document.getElementById("thoughts");
const count = document.getElementById("count");
const status = document.getElementById("status");
let currentText = "";
let busy = false;
let libraryBusy = true;
let library = { books: [], currentBookId: null };

function showStatus(message, error = false) {
  status.textContent = message;
  status.classList.toggle("error", error);
}

function updateButtons() {
  readButton.disabled = busy || libraryBusy;
  discussButton.disabled = busy || libraryBusy || !currentText.trim();
}

// 只在用户点击时读取剪贴板，不保存历史。
readButton.addEventListener("click", async () => {
  if (busy) return;
  busy = true;
  updateButtons();
  try {
    const text = await navigator.clipboard.readText();
    currentText = text;
    preview.textContent = text || "尚未读取原文";
    preview.classList.toggle("empty", !text);
    count.textContent = Array.from(text).length + " 字符";
    showStatus(text.trim() ? "读取成功，可开始讨论。" : "剪贴板为空或不含有效纯文本。");
  } catch (error) {
    currentText = "";
    preview.textContent = "尚未读取原文";
    preview.classList.add("empty");
    count.textContent = "0 字符";
    showStatus(error.name === "NotAllowedError" || error.name === "SecurityError"
      ? "无法读取剪贴板，请检查扩展权限并重试。"
      : "读取剪贴板失败：" + String(error.message || error), true);
  } finally {
    busy = false;
    updateButtons();
  }
});

// 只有点击讨论按钮才写入剪贴板，然后打开或激活网页。
discussButton.addEventListener("click", async () => {
  if (busy || !currentText.trim()) return;
  busy = true;
  updateButtons();
  let copied = false;
  try {
    await navigator.clipboard.writeText(formatDiscussion(currentText, thoughts.value));
    copied = true;
    showStatus("讨论内容已复制，请在 ChatGPT 中按 Ctrl+V 粘贴，并补充你的想法。");
    const reply = await chrome.runtime.sendMessage({ type: "open-chatgpt" });
    if (!reply?.ok) throw new Error(reply?.error || "后台无响应");
  } catch (error) {
    showStatus(copied
      ? "内容已复制，但切换或打开 ChatGPT 失败。请手动打开 ChatGPT 后粘贴。"
      : "写入剪贴板失败，请检查权限并重试。", true);
  } finally {
    busy = false;
    updateButtons();
  }
});

// 书籍数据由后台统一写入，原文和想法只保留在当前弹窗。
const bookSelect = document.getElementById("books");
const bindButton = document.getElementById("bind");
const bindingStatus = document.getElementById("binding-status");

function renderLibrary() {
  bookSelect.replaceChildren();
  if (!library.books.length) {
    const option = document.createElement("option");
    option.textContent = "尚未添加书籍";
    option.value = "";
    bookSelect.append(option);
  }
  for (const book of library.books) {
    const option = document.createElement("option");
    option.value = book.id;
    option.textContent = book.title;
    bookSelect.append(option);
  }
  bookSelect.value = library.currentBookId || "";
  const selected = library.books.find((book) => book.id === library.currentBookId);
  bindingStatus.textContent = selected
    ? (selected.sessionUrl ? "已绑定 ChatGPT 对话" : "未绑定会话，将使用 1.0 标签页逻辑")
    : "可添加书籍绑定会话，也可直接讨论。";
  bookSelect.disabled = libraryBusy || !library.books.length;
  bindButton.disabled = libraryBusy || !selected;
  updateButtons();
}

async function libraryRequest(type, data = {}) {
  libraryBusy = true;
  renderLibrary();
  try {
    const reply = await chrome.runtime.sendMessage({ type, ...data });
    if (!reply?.ok) throw new Error(reply?.error || "后台无响应");
    library = reply.library;
    return true;
  } catch (error) {
    bindingStatus.textContent = "书籍操作失败：" + error.message;
    return false;
  } finally {
    const message = bindingStatus.textContent;
    libraryBusy = false;
    renderLibrary();
    if (message.startsWith("书籍操作失败：")) bindingStatus.textContent = message;
  }
}

bookSelect.addEventListener("change", () => libraryRequest("library-select", { id: bookSelect.value }));
bindButton.addEventListener("click", async () => {
  if (await libraryRequest("library-bind", { id: library.currentBookId })) {
    bindingStatus.textContent = "会话绑定成功。";
  }
});
document.getElementById("manage").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("manage.html") });
});
document.getElementById("add-book").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("manage.html") });
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.library && !libraryBusy) {
    library = changes.library.newValue || { books: [], currentBookId: null };
    renderLibrary();
  }
});
libraryRequest("library-get");
