// 使用 textContent 显示原始文本，避免将选文解析为 HTML。
async function showResult() {
  const status = document.getElementById("status");
  try {
    const { latestResult: result } = await chrome.storage.session.get("latestResult");
    if (!result) {
      status.textContent = "获取失败或尚无测试结果";
      return;
    }
    status.textContent = result.success ? "获取成功" : "获取失败";
    document.getElementById("selection").textContent = result.selection;
    document.getElementById("url").textContent = result.url || "未提供";
    document.getElementById("length").textContent = String(result.length);
  } catch {
    status.textContent = "读取结果失败";
  }
}
showResult();