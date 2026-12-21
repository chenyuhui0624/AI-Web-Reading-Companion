// 通过后台串行读取记录，同时展示存储错误。
async function update(type = "status") {
  const status = document.getElementById("status");
  const output = document.getElementById("text");
  try {
    const reply = await chrome.runtime.sendMessage({ type });
    if (!reply?.ok) throw new Error(reply?.error || "后台无响应");
    const record = reply.diagnostic;
    const last = record?.last;
    const storage = reply.storage?.ok === false
      ? "失败：" + reply.storage.error
      : record?.storage?.ok ? "成功" : "尚无记录";
    const flag = (value) => value === null || value === undefined ? "未知" : value ? "是" : "否";
    status.textContent = [
      "已收到启动标记：" + flag(Boolean(record?.starts)),
      "启动次数：" + (record?.starts || 0),
      "最近启动：" + (record?.lastStart || "无"),
      "收到事件：" + flag(Boolean(record?.count)),
      "事件次数：" + (record?.count || 0),
      "最近事件：" + (last?.time || "无"),
      "可信事件：" + flag(last?.trusted),
      "用户激活：" + flag(last?.active),
      "存在 clipboardData：" + flag(last?.hasData),
      "text/plain 为空：" + flag(last?.textEmpty),
      "因条件过滤：" + flag(last?.filtered),
      "读取异常：" + flag(last?.readError),
      "存储结果：" + storage
    ].join("\n");
    output.textContent = last?.text || "";
  } catch (error) {
    status.textContent = "读取失败：" + String(error);
    output.textContent = "";
  }
}
document.getElementById("refresh").addEventListener("click", () => update());
document.getElementById("clear").addEventListener("click", () => update("clear"));
update();
