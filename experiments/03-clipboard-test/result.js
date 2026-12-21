const button = document.getElementById("read");
const status = document.getElementById("status");
const count = document.getElementById("count");
const output = document.getElementById("output");

// 仅在用户点击按钮时读取，结果只显示在当前页面。
button.addEventListener("click", async () => {
  try {
    const text = await navigator.clipboard.readText();
    output.textContent = text;
    count.textContent = "字符数量：" + Array.from(text).length;
    status.textContent = text.length ? "读取成功" : "剪贴板为空或不含纯文本";
  } catch (error) {
    output.textContent = "";
    count.textContent = "字符数量：0";
    status.textContent = error.name === "NotAllowedError" || error.name === "SecurityError"
      ? "权限被拒绝或页面未获得读取资格"
      : "其他读取错误：" + String(error);
  }
});
