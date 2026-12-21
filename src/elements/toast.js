/**
 * <c-toaster></c-toaster>
 * toaster.show({ message: "Salvo", type: "ok", duration: 5000, action: { label: "Desfazer", run } })
 * Erros não somem sozinhos. O tempo pausa com o ponteiro ou o foco em cima.
 */
import { createTimer } from "../core/timer.js";
import { define } from "./id.js";

export class CToaster extends HTMLElement {
  connectedCallback() {
    if (this.polite) return;
    // as regiões vivas precisam existir antes da primeira mensagem
    this.polite = this.#region("status");
    this.urgent = this.#region("alert");
  }

  #region(role) {
    const region = document.createElement("div");
    region.setAttribute("role", role);
    region.setAttribute("aria-atomic", "false");
    this.append(region);
    return region;
  }

  show({ message, type = "info", duration, action }) {
    const toast = document.createElement("div");
    toast.className = "c-toast";
    toast.dataset.type = type;
    const text = document.createElement("p");
    text.textContent = message;
    toast.append(text);

    const timer = createTimer(duration ?? (type === "error" || action ? Infinity : 5000), () => remove());
    const remove = () => {
      timer.cancel();
      const hadFocus = toast.contains(document.activeElement);
      toast.remove();
      if (hadFocus) this.returnTo?.focus();
    };
    const button = (label, run) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => {
        run?.();
        remove();
      });
      toast.append(b);
    };
    if (action) button(action.label, action.run);
    button("Fechar");

    toast.addEventListener("pointerenter", () => timer.pause("pointer"));
    toast.addEventListener("pointerleave", () => timer.resume("pointer"));
    toast.addEventListener("focusin", (event) => {
      if (event.relatedTarget && !this.contains(event.relatedTarget)) this.returnTo = event.relatedTarget;
      timer.pause("focus");
    });
    toast.addEventListener("focusout", () => timer.resume("focus"));
    toast.addEventListener("keydown", (event) => {
      if (event.key === "Escape") remove();
    });
    (type === "error" ? this.urgent : this.polite).append(toast);
    return remove;
  }
}
define("c-toaster", CToaster);
