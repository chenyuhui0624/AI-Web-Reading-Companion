// 启动标记证明此文档中的监听器已注册。
function report(payload) {
  chrome.runtime.sendMessage(payload).then((reply) => {
    if (!reply?.ok) console.error("测试记录保存失败", reply?.error);
  }).catch((error) => console.error("测试消息失败", error));
}

document.addEventListener("copy", (event) => {
  // 元信息无条件记录，不读取系统剪贴板。
  const active = navigator.userActivation?.isActive ?? null;
  const meta = {
    trusted: event.isTrusted,
    active,
    hasData: Boolean(event.clipboardData),
    textEmpty: null,
    filtered: !event.isTrusted || active !== true
  };
  let text = "";
  let readError = false;
  // 仅对可信且有用户激活的事件尝试读取事件数据。
  if (!meta.filtered && meta.hasData) {
    try {
      text = event.clipboardData.getData("text/plain");
      meta.textEmpty = text.length === 0;
    } catch {
      readError = true;
    }
  }
  report({ type: "copy-event", meta, text, readError });
}, true);

report({ type: "listener-ready" });
