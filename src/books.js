// 仅接受 ChatGPT 的 HTTPS 对话地址，忽略查询参数和锚点。
function normalizeConversationUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.origin !== "https://chatgpt.com" || url.username || url.password) return null;
    const match = url.pathname.match(/^\/(?:g\/[^/]+\/)?c\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i);
    if (!match) return null;
    return { url: url.origin + url.pathname.replace(/\/$/, ""), id: match[1].toLowerCase() };
  } catch {
    return null;
  }
}

function emptyLibrary() {
  return { books: [], currentBookId: null };
}

function selectedBook(library) {
  return library.books.find((book) => book.id === library.currentBookId) || null;
}
