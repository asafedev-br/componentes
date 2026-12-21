/**
 * <c-tabs>
 *   <div data-list aria-label="Assunto"><button>Um</button><button>Dois</button></div>
 *   <section>...</section><section>...</section>
 * </c-tabs>
 * Ativação automática ao navegar; use o atributo "manual" para exigir Enter.
 */
import { nextIndex } from "../core/keys.js";
import { ensureId, define } from "./id.js";

export class CTabs extends HTMLElement {
  connectedCallback() {
    if (this.tabs) return;
    const list = this.querySelector("[data-list]");
    list.setAttribute("role", "tablist");
    this.tabs = [...list.querySelectorAll("button")];
    this.panels = [...this.children].filter((el) => el !== list);
    this.tabs.forEach((tab, i) => {
      const panel = this.panels[i];
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", ensureId(panel));
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", ensureId(tab));
      panel.tabIndex = 0;
    });
    this.select(0);

    list.addEventListener("click", (event) => {
      const i = this.tabs.indexOf(event.target.closest("button"));
      if (i >= 0) this.select(i);
    });
    list.addEventListener("keydown", (event) => {
      const i = nextIndex(event.key, this.tabs.indexOf(event.target), this.tabs.length);
      if (i === null) return;
      event.preventDefault();
      this.tabs[i].focus();
      if (!this.hasAttribute("manual")) this.select(i);
    });
  }

  select(index) {
    this.tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      this.panels[i].hidden = !on;
    });
    if (this.index !== undefined && this.index !== index) {
      this.dispatchEvent(new CustomEvent("c-change", { bubbles: true, detail: index }));
    }
    this.index = index;
  }
}
define("c-tabs", CTabs);
