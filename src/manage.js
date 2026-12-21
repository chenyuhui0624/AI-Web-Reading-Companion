const list = document.getElementById("book-list");
const titleInput = document.getElementById("title");
const status = document.getElementById("status");

async function request(type, data = {}) {
  const reply = await chrome.runtime.sendMessage({ type, ...data });
  if (!reply?.ok) throw new Error(reply?.error || "后台无响应");
  return reply.library;
}

function render(library) {
  list.replaceChildren();
  for (const book of library.books) {
    const item = document.createElement("li");
    const title = document.createElement("input");
    title.value = book.title;
    title.maxLength = 200;
    title.setAttribute("aria-label", "书名");
    const state = document.createElement("p");
    state.textContent = (book.id === library.currentBookId ? "当前阅读 · " : "") +
      (book.sessionUrl ? "已绑定会话" : "未绑定会话");
    const actions = document.createElement("div");
    actions.className = "manage-row";
    function action(label, callback) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", callback);
      actions.append(button);
    }
    action("保存书名", () => run("library-rename", { id: book.id, title: title.value }));
    action("设为当前", () => run("library-select", { id: book.id }));
    action("删除", () => {
      if (confirm("确定删除「" + book.title + "」及其会话绑定？")) {
        run("library-remove", { id: book.id });
      }
    });
    item.append(title, state, actions);
    list.append(item);
  }
  if (!library.books.length) status.textContent = "还没有书籍，请先添加。";
}

async function run(type, data) {
  try {
    const library = await request(type, data);
    status.textContent = "操作成功。";
    render(library);
    return true;
  } catch (error) {
    status.textContent = "操作失败：" + error.message;
    return false;
  }
}

document.getElementById("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (await run("library-add", { title: titleInput.value })) titleInput.value = "";
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.library) render(changes.library.newValue || { books: [], currentBookId: null });
});
run("library-get");
