import { describe, it, expect, vi } from "vitest";
import { nextIndex } from "../src/core/keys.js";
import { normalize, filterOptions } from "../src/core/filter.js";
import { createTimer } from "../src/core/timer.js";
import { describe as say } from "../src/core/describe.js";

describe("teclas", () => {
  it("anda em círculo, na horizontal e na vertical", () => {
    expect(nextIndex("ArrowRight", 2, 3)).toBe(0);
    expect(nextIndex("ArrowLeft", 0, 3)).toBe(2);
    expect(nextIndex("ArrowDown", 0, 3, { orientation: "vertical" })).toBe(1);
    expect(nextIndex("Home", 2, 3)).toBe(0);
    expect(nextIndex("End", 0, 3)).toBe(2);
    expect(nextIndex("a", 0, 3)).toBeNull();
    expect(nextIndex("Home", 0, 0)).toBeNull();
  });
});

describe("filtro", () => {
  const cities = ["Campina Grande", "São Paulo", "João Pessoa"];
  it("ignora acento e caixa", () => expect(normalize(" São ")).toBe("sao"));
  it("vazio mostra tudo", () => expect(filterOptions(cities, "")).toEqual([0, 1, 2]));
  it("prefixo vem antes de trecho", () => expect(filterOptions(["Grande", "Campina Grande"].reverse(), "gr")).toEqual([1, 0]));
  it("sem resultado", () => expect(filterOptions(cities, "xyz")).toEqual([]));
});

describe("temporizador", () => {
  it("pausa, acumula motivos e retoma o tempo restante", () => {
    vi.useFakeTimers();
    const end = vi.fn();
    const t = createTimer(1000, end);
    vi.advanceTimersByTime(600);
    t.pause("a");
    t.pause("b");
    vi.advanceTimersByTime(5000);
    t.resume("a");
    vi.advanceTimersByTime(5000);
    expect(end).not.toHaveBeenCalled();
    t.resume("b");
    vi.advanceTimersByTime(399);
    expect(end).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(end).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
  it("infinito nunca termina e cancelar impede o fim", () => {
    vi.useFakeTimers();
    const end = vi.fn();
    createTimer(Infinity, end);
    createTimer(10, end).cancel();
    vi.advanceTimersByTime(1e6);
    expect(end).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe("descrição falada", () => {
  it("junta nome, papel, estados e posição", () => {
    expect(say({ role: "tab", name: " Perfil ", selected: "true", position: 1, size: 3 })).toBe("Perfil, aba, selecionada, 1 de 3");
    expect(say({ role: "combobox", name: "Cidade", expanded: "false", value: "Sou" })).toBe("Cidade, caixa de combinação, valor Sou, recolhida");
    expect(say({ role: "button", name: "", expanded: "true", pressed: "true" })).toBe("sem nome, botão, expandida, pressionado");
    expect(say({ role: "meter", name: "x" })).toBe("x, meter");
  });
});
