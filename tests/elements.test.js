// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";

const key = (el, k, init = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }));
const $ = (s) => document.querySelector(s);

beforeAll(async () => {
  // o jsdom ainda não implementa o modo modal do <dialog>
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function (value) {
    this.open = false;
    this.returnValue = value;
    this.dispatchEvent(new Event("close"));
  };
  await import("../src/index.js");
});
beforeEach(() => (document.body.innerHTML = ""));

describe("c-dialog", () => {
  const mount = () => {
    document.body.innerHTML = `<c-dialog><button data-open>abrir</button><dialog><h2>Apagar?</h2><p>x</p><button data-close="sim">sim</button></dialog></c-dialog>`;
    return $("c-dialog");
  };
  it("nomeia pelo título, abre, fecha com valor e devolve o foco", () => {
    const el = mount();
    const closed = vi.fn();
    el.addEventListener("c-close", (e) => closed(e.detail));
    expect($("dialog").getAttribute("aria-labelledby")).toBe($("h2").id);
    $("[data-open]").click();
    el.open();
    expect($("dialog").open).toBe(true);
    $("[data-close]").click();
    el.close();
    expect(closed).toHaveBeenCalledExactlyOnceWith("sim");
    expect(document.activeElement).toBe($("[data-open]"));
  });
  it("fecha no clique fora, não dentro", () => {
    const el = mount();
    const dialog = $("dialog");
    dialog.getBoundingClientRect = () => ({ left: 100, right: 200, top: 100, bottom: 200 });
    el.open();
    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 150, clientY: 150 }));
    expect(dialog.open).toBe(true);
    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 10, clientY: 10 }));
    expect(dialog.open).toBe(false);
  });
});

describe("c-tabs", () => {
  const mount = (attr = "") => {
    document.body.innerHTML = `<c-tabs ${attr}><div data-list><button>a</button><button>b</button><button>c</button></div><section>1</section><section>2</section><section>3</section></c-tabs>`;
    return [...document.querySelectorAll("button")];
  };
  it("liga abas e painéis com foco itinerante", () => {
    const [a, b] = mount();
    expect(a.getAttribute("aria-controls")).toBe($("section").id);
    expect([a.tabIndex, b.tabIndex]).toEqual([0, -1]);
    expect($("section:last-child").hidden).toBe(true);
  });
  it("setas, Home, End e clique", () => {
    const tabs = mount();
    const change = vi.fn();
    $("c-tabs").addEventListener("c-change", (e) => change(e.detail));
    key(tabs[0], "ArrowLeft");
    expect(document.activeElement).toBe(tabs[2]);
    key(tabs[2], "Home");
    key(tabs[0], "x");
    tabs[1].click();
    $("[data-list]").click();
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(change.mock.calls.flat()).toEqual([2, 0, 1]);
  });
  it("modo manual só move o foco", () => {
    const tabs = mount("manual");
    key(tabs[0], "ArrowRight");
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  });
});

describe("c-combobox", () => {
  const mount = () => {
    document.body.innerHTML = `<form><c-combobox name="cidade"><label>Cidade</label><input><ul><li data-value="cg">Campina Grande</li><li data-value="jp">João Pessoa</li><li>Sousa</li></ul></c-combobox></form>`;
    return { box: $("c-combobox"), input: $("input") };
  };
  const type = (input, value) => {
    input.value = value;
    input.dispatchEvent(new Event("input"));
  };
  const active = (input) => document.getElementById(input.getAttribute("aria-activedescendant"))?.textContent;

  it("monta o ARIA", () => {
    const { input } = mount();
    expect(input.getAttribute("role")).toBe("combobox");
    expect(input.getAttribute("aria-controls")).toBe($("ul").id);
    expect($("label").htmlFor).toBe(input.id);
    expect($("ul").hidden).toBe(true);
  });
  it("filtra sem acento, anuncia e escolhe com Enter; o valor vai no formulário", () => {
    const { box, input } = mount();
    type(input, "joao");
    expect($('[role="status"]').textContent).toBe("1 resultado");
    key(input, "ArrowDown");
    expect(active(input)).toBe("João Pessoa");
    key(input, "Enter");
    expect(input.value).toBe("João Pessoa");
    expect(box.value).toBe("jp");
    expect(new FormData($("form")).get("cidade")).toBe("jp");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect($('[data-value="jp"]').getAttribute("aria-selected")).toBe("true");
  });
  it("percorre em círculo, Alt abre sem ativar, Escape fecha e depois limpa", () => {
    const { box, input } = mount();
    key(input, "ArrowDown", { altKey: true });
    expect($("ul").hidden).toBe(false);
    expect(active(input)).toBeUndefined();
    key(input, "ArrowUp");
    expect(active(input)).toBe("Sousa");
    key(input, "ArrowDown");
    expect(active(input)).toBe("Campina Grande");
    key(input, "Enter");
    key(input, "Escape", {});
    expect(box.value).toBe("");
    expect(input.value).toBe("");
    input.click();
    key(input, "Escape");
    expect($("ul").hidden).toBe(true);
  });
  it("sem resultado, clique na opção e saída do campo", () => {
    const { box, input } = mount();
    type(input, "zzz");
    expect($("ul").hidden).toBe(true);
    expect($('[role="status"]').textContent).toBe("Nenhum resultado");
    key(input, "ArrowDown");
    type(input, "");
    expect($('[role="status"]').textContent).toBe("3 resultados");
    const down = new Event("pointerdown", { cancelable: true });
    $("ul").dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    $("ul").click();
    [...document.querySelectorAll("li")].find((li) => li.textContent === "Sousa").click();
    expect(box.value).toBe("Sousa");
    input.click();
    input.dispatchEvent(new Event("blur"));
    expect($("ul").hidden).toBe(true);
  });
});

describe("c-toaster", () => {
  const mount = () => {
    document.body.innerHTML = "<button id=origem>o</button><c-toaster></c-toaster>";
    return $("c-toaster");
  };
  it("informação vai para status e some; erro vai para alert e fica", () => {
    vi.useFakeTimers();
    const t = mount();
    t.show({ message: "salvo" });
    t.show({ message: "falhou", type: "error" });
    expect($('[role="status"]').textContent).toContain("salvo");
    expect($('[role="alert"]').textContent).toContain("falhou");
    vi.advanceTimersByTime(5000);
    expect($('[role="status"]').textContent).toBe("");
    expect($('[role="alert"]').textContent).toContain("falhou");
    vi.useRealTimers();
  });
  it("pausa com ponteiro e foco, roda a ação e devolve o foco", () => {
    vi.useFakeTimers();
    const t = mount();
    const run = vi.fn();
    t.show({ message: "a", duration: 1000 });
    const toast = $(".c-toast");
    toast.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(9000);
    expect(toast.isConnected).toBe(true);
    toast.dispatchEvent(new Event("pointerleave"));
    vi.advanceTimersByTime(1000);
    expect(toast.isConnected).toBe(false);

    $("#origem").focus();
    t.show({ message: "b", action: { label: "Desfazer", run } });
    const action = $(".c-toast button");
    action.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget: $("#origem") }));
    action.focus();
    action.click();
    expect(run).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe($("#origem"));

    t.show({ message: "c" });
    key($(".c-toast button"), "x");
    $(".c-toast").dispatchEvent(new Event("focusout"));
    key($(".c-toast button"), "Escape");
    expect($(".c-toast")).toBeNull();
    vi.useRealTimers();
  });
});
