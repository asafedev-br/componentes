/** Liga as demonstrações e o painel que mostra teclas e anúncios. */
import "./src/index.js";
import { describe } from "./src/core/describe.js";

const $ = (s) => document.querySelector(s);
const toaster = $("c-toaster");

$("#ok").addEventListener("click", () => toaster.show({ message: "Alterações salvas." }));
$("#erro").addEventListener("click", () => toaster.show({ message: "Não foi possível salvar: sem conexão.", type: "error" }));
$("#excluir").addEventListener("c-close", (event) => {
  if (event.detail !== "excluir") return;
  toaster.show({ message: "Rascunho excluído.", action: { label: "Desfazer", run: () => toaster.show({ message: "Rascunho restaurado." }) } });
});

/* tema */
const root = document.documentElement.style;
const theme = () => {
  const accent = $("[name=accent]:checked").value, radius = `${$("#radius").value}px`;
  root.setProperty("--c-accent", accent);
  root.setProperty("--c-radius", radius);
  $("#css-out").textContent = `--c-accent: ${accent}; --c-radius: ${radius};`;
};
document.addEventListener("input", (e) => {
  if (e.target.matches("[name=accent], #radius")) theme();
});
theme();

/* painel */
const text = (el) => el?.textContent.trim().replace(/\s+/g, " ") ?? "";
const nameOf = (el) =>
  el.getAttribute("aria-label") ||
  text(document.getElementById(el.getAttribute("aria-labelledby"))) ||
  text(el.labels?.[0]) ||
  (el.matches("input, pre") ? el.getAttribute("placeholder") : text(el));

function roleOf(el) {
  if (el.getAttribute("role")) return el.getAttribute("role");
  if (el.matches("button, summary")) return "button";
  if (el.matches("a")) return "link";
  if (el.matches("[type=radio]")) return "radio";
  if (el.matches("[type=range]")) return "slider";
  if (el.matches("input")) return "textbox";
  return el.localName;
}

function read() {
  const el = document.activeElement;
  if (!el || el === document.body) return;
  const option = document.getElementById(el.getAttribute("aria-activedescendant"));
  const target = option ?? el;
  const role = roleOf(target);
  const siblings = role === "tab" || role === "option" ? [...target.parentElement.children].filter((c) => !c.hidden) : [];
  const info = describe({
    role,
    name: el.matches("pre") ? "código-fonte" : nameOf(target),
    selected: target.getAttribute("aria-selected"),
    expanded: target.getAttribute("aria-expanded") ?? (el.matches("summary") ? String(el.parentElement.open) : null),
    position: siblings.indexOf(target) + 1,
    size: siblings.length,
    value: role === "combobox" || role === "slider" ? el.value : "",
  });
  const dialog = el.closest("dialog");
  $("#say").textContent = dialog ? `No diálogo “${nameOf(dialog)}”: ${info}` : info;
}

const later = () => requestAnimationFrame(read);
for (const type of ["focusin", "click", "keyup", "input", "toggle"]) document.addEventListener(type, later, true);

new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === "attributes") later();
    const region = record.target.closest?.('[role="status"], [role="alert"]');
    if (!region) continue;
    const added = [...record.addedNodes].map((n) => (n.nodeType === 3 ? n.textContent : text(n.querySelector("p") ?? n))).join(" ");
    if (added) $("#live").textContent = `Anúncio${region.getAttribute("role") === "alert" ? " urgente" : ""}: ${added}`;
  }
}).observe(document.body, { subtree: true, childList: true, attributeFilter: ["aria-selected", "aria-expanded", "aria-activedescendant"] });

/* teclas: letras digitadas não aparecem, só as de navegação */
const labels = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Escape: "Esc", " ": "Espaço" };
document.addEventListener("keydown", (e) => {
  if (e.key.length === 1 && e.key !== " ") return;
  const key = document.createElement("kbd");
  key.textContent = (e.shiftKey && e.key !== "Shift" ? "⇧ " : "") + (labels[e.key] ?? e.key);
  $("#keys").append(key);
  while ($("#keys").children.length > 8) $("#keys").firstChild.remove();
}, true);

/* código-fonte: o mesmo arquivo que a página executa */
for (const box of document.querySelectorAll(".code")) {
  for (const path of box.dataset.files.split(" ")) {
    const details = document.createElement("details");
    details.innerHTML = `<summary>${path}</summary><button type="button" class="c-button quiet">Copiar</button><pre tabindex="0"><code></code></pre>`;
    const code = details.querySelector("code"), button = details.querySelector("button");
    const load = async () => {
      if (code.textContent) return;
      const res = await fetch(path);
      if (!res.ok) throw new Error(res.status);
      code.textContent = await res.text();
    };
    details.addEventListener("toggle", () => details.open && load().catch(() => toaster.show({ message: `Não foi possível carregar ${path}.`, type: "error" })));
    button.addEventListener("click", async () => {
      try {
        await load();
        await navigator.clipboard.writeText(code.textContent);
        toaster.show({ message: `${path} copiado.` });
      } catch {
        toaster.show({ message: "Não deu para copiar. Selecione o código e use Ctrl+C.", type: "error" });
      }
    });
    box.append(details);
  }
}

/* #demo: abre o combobox com uma busca, para capturas de tela */
if (location.hash === "#demo") {
  const input = $("c-combobox input");
  document.fonts.ready.then(() => {
    input.focus({ preventScroll: true });
    $("#h-combo").parentElement.style.marginTop = "0";
    input.value = "ca";
    input.dispatchEvent(new Event("input"));
    for (const key of ["ArrowDown", "ArrowDown"]) input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    for (const el of [$("main > header"), $("[aria-labelledby=h-abas]")]) el.style.display = "none";
  });
}
