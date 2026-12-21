/**
 * <c-dialog>
 *   <button data-open>Abrir</button>
 *   <dialog><h2>Título</h2> ... <button data-close>Fechar</button></dialog>
 * </c-dialog>
 * Usa o <dialog> nativo, que já prende o foco, fecha no Esc e inativa o fundo.
 */
import { ensureId, define } from "./id.js";

export class CDialog extends HTMLElement {
  connectedCallback() {
    if (this.dialog) return;
    this.dialog = this.querySelector("dialog");
    const title = this.dialog.querySelector("h1, h2, h3");
    if (title) this.dialog.setAttribute("aria-labelledby", ensureId(title));
    this.querySelector("[data-open]")?.setAttribute("aria-haspopup", "dialog");

    this.addEventListener("click", (event) => {
      const opener = event.target.closest("[data-open]");
      if (opener) return this.open(opener);
      const closer = event.target.closest("[data-close]");
      if (closer) return this.close(closer.dataset.close);
      // clique no fundo: o alvo é o próprio dialog e o ponto está fora da caixa
      if (event.target === this.dialog && this.#outside(event)) this.close();
    });
    this.dialog.addEventListener("close", () => {
      this.opener?.focus();
      this.dispatchEvent(new CustomEvent("c-close", { bubbles: true, detail: this.dialog.returnValue }));
    });
  }

  #outside({ clientX, clientY }) {
    const r = this.dialog.getBoundingClientRect();
    return clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom;
  }

  open(opener = document.activeElement) {
    if (this.dialog.open) return;
    this.opener = opener;
    this.dialog.returnValue = "";
    this.dialog.showModal();
  }

  close(value = "") {
    if (this.dialog.open) this.dialog.close(value);
  }
}
define("c-dialog", CDialog);
