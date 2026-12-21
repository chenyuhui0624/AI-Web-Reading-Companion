// 仅在安装或更新时注册右键菜单。
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "test-selection",
      title: "测试选文获取",
      contexts: ["selection"]
    });
  });
});

// 使用浏览器提供的选文和来源地址，不访问网页内容。
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "test-selection") return;

  const selection = info.selectionText || "";
  const result = {
    selection,
    url: info.frameUrl || info.pageUrl || "",
    length: Array.from(selection).length,
    success: selection.length > 0
  };

  try {
    // 使用会话存储，浏览器退出后清除。
    await chrome.storage.session.set({ latestResult: result });
    await chrome.tabs.create({ url: chrome.runtime.getURL("result.html") });
  } catch (error) {
    console.error("打开选文结果失败", error);
  }
});