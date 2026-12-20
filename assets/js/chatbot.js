(function () {
  var fab = document.getElementById("chat-fab");
  var panel = document.getElementById("chat-panel");
  var closeBtn = document.getElementById("chat-close");
  var log = document.getElementById("chat-log");
  var input = document.getElementById("chat-text");
  var send = document.getElementById("chat-send");
  var suggest = document.getElementById("chat-suggest");
  if (!fab || !panel) return;

  var history = []; // kept in memory only for this page visit
  var busy = false;

  function open() {
    panel.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    fab.classList.add("is-open");
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() {
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
    fab.classList.remove("is-open");
    fab.focus();
  }
  fab.addEventListener("click", function () { panel.hidden ? open() : close(); });
  closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) close();
  });

  function linkify(text) {
    var esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    esc = esc.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    esc = esc.replace(/(https?:\/\/[^\s<)]+[^\s<).,])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    esc = esc.replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
    return esc.replace(/\n/g, "<br>");
  }

  function add(role, text) {
    var d = document.createElement("div");
    d.className = "msg " + (role === "user" ? "user" : "bot");
    if (role === "user") d.textContent = text; else d.innerHTML = linkify(text);
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function ask(q) {
    q = (q || "").trim();
    if (!q || busy) return;
    busy = true;
    send.disabled = true;
    if (suggest) suggest.hidden = true;
    add("user", q);
    input.value = "";
    history.push({ role: "user", content: q });
    var typing = add("bot", "...");
    typing.classList.add("typing");

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-10) })
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (data) {
        var text = data.reply || data.error || "Sorry, something went wrong. Please try again.";
        typing.classList.remove("typing");
        typing.innerHTML = linkify(text);
        if (data.reply) history.push({ role: "assistant", content: data.reply });
        else history.pop();
      })
      .catch(function () {
        typing.classList.remove("typing");
        typing.textContent = "Couldn't reach the assistant. Please check your connection and try again.";
        history.pop();
      })
      .then(function () {
        busy = false;
        send.disabled = false;
        log.scrollTop = log.scrollHeight;
        input.focus();
      });
  }

  send.addEventListener("click", function () { ask(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); ask(input.value); }
  });
  if (suggest) {
    suggest.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { ask(b.textContent); });
    });
  }
})();
