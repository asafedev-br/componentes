/**
 * <c-combobox name="cidade">
 *   <label>Cidade</label><input>
 *   <ul><li data-value="jp">João Pessoa</li></ul>
 * </c-combobox>
 * Segue o padrão "combobox com lista" do WAI-ARIA: o foco fica no campo e a
 * opção ativa é indicada por aria-activedescendant.
 */
import { filterOptions } from "../core/filter.js";
import { ensureId, define } from "./id.js";

export class CCombobox extends HTMLElement {
  connectedCallback() {
    if (this.input) return;
    this.input = this.querySelector("input");
    this.list = this.querySelector("ul");
    this.options = [...this.list.children];
    this.visible = this.options;
    this.active = -1;

    const label = this.querySelector("label");
    label.htmlFor = ensureId(this.input);
    this.list.setAttribute("role", "listbox");
    this.list.setAttribute("aria-labelledby", ensureId(label));
    this.options.forEach((option) => {
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      ensureId(option);
    });
    for (const [name, value] of Object.entries({ role: "combobox", "aria-autocomplete": "list", "aria-controls": ensureId(this.list), "aria-expanded": "false", autocomplete: "off" })) {
      this.input.setAttribute(name, value);
    }
    this.status = document.createElement("span");
    this.status.setAttribute("role", "status");
    this.status.className = "c-sr";
    this.hidden_ = document.createElement("input");
    this.hidden_.type = "hidden";
    this.hidden_.name = this.getAttribute("name") ?? "";
    this.append(this.status, this.hidden_);
    this.list.hidden = true;

    this.input.addEventListener("input", () => {
      this.#commit("");
      this.#filter(this.input.value);
      this.#open();
    });
    this.input.addEventListener("click", () => this.#open());
    this.input.addEventListener("keydown", (event) => this.#key(event));
    this.input.addEventListener("blur", () => this.#close());
    // impede que o campo perca o foco antes do clique na opção
    this.list.addEventListener("pointerdown", (event) => event.preventDefault());
    this.list.addEventListener("click", (event) => {
      const option = event.target.closest("li");
      if (option) this.choose(option);
    });
  }

  get value() {
    return this.hidden_.value;
  }

  choose(option) {
    this.input.value = option.textContent.trim();
    this.#commit(option.dataset.value ?? this.input.value);
    this.#filter("");
    this.#close();
  }

  #commit(value) {
    const changed = this.hidden_.value !== value;
    this.hidden_.value = value;
    this.options.forEach((o) => o.setAttribute("aria-selected", String(value !== "" && (o.dataset.value ?? o.textContent.trim()) === value)));
    if (changed) this.dispatchEvent(new CustomEvent("c-change", { bubbles: true, detail: value }));
  }

  #filter(query) {
    const order = filterOptions(this.options.map((o) => o.textContent), query);
    this.visible = order.map((i) => this.options[i]);
    this.options.forEach((o) => (o.hidden = !this.visible.includes(o)));
    this.list.append(...this.visible);
    this.#activate(-1);
  }

  #open() {
    const count = this.visible.length;
    this.list.hidden = count === 0;
    this.input.setAttribute("aria-expanded", String(count > 0));
    this.status.textContent = count === 0 ? "Nenhum resultado" : count === 1 ? "1 resultado" : `${count} resultados`;
  }

  #close() {
    this.list.hidden = true;
    this.input.setAttribute("aria-expanded", "false");
    this.#activate(-1);
  }

  #activate(index) {
    this.active = index;
    this.options.forEach((o) => o.removeAttribute("data-active"));
    const option = this.visible[index];
    if (!option) return this.input.removeAttribute("aria-activedescendant");
    option.setAttribute("data-active", "");
    this.input.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView?.({ block: "nearest" });
  }

  #key(event) {
    const { key, altKey } = event;
    const open = !this.list.hidden;
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      if (!open) this.#open();
      if (altKey) return;
      const step = key === "ArrowDown" ? 1 : -1;
      const n = this.visible.length;
      if (n) this.#activate(this.active < 0 ? (step > 0 ? 0 : n - 1) : (this.active + step + n) % n);
    } else if (key === "Enter" && open && this.active >= 0) {
      event.preventDefault();
      this.choose(this.visible[this.active]);
    } else if (key === "Escape") {
      event.preventDefault();
      if (open) this.#close();
      else {
        this.input.value = "";
        this.#commit("");
        this.#filter("");
      }
    }
  }
}
define("c-combobox", CCombobox);
