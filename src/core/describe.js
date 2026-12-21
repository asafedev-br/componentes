/**
 * Monta, a partir de papel, nome e estados ARIA, uma frase parecida com a que um
 * leitor de tela falaria. É uma aproximação didática, não um leitor de tela.
 */
const roles = { button: "botão", tab: "aba", tabpanel: "painel de aba", combobox: "caixa de combinação", option: "opção", dialog: "diálogo", textbox: "campo de texto", link: "link", listbox: "lista", slider: "controle deslizante", radio: "opção de escolha", checkbox: "caixa de seleção" };

export function describe({ role, name, selected, expanded, pressed, position, size, value }) {
  const parts = [name?.trim() || "sem nome", roles[role] ?? role];
  if (value) parts.push(`valor ${value}`);
  if (selected === "true") parts.push("selecionada");
  if (expanded === "true") parts.push("expandida");
  if (expanded === "false") parts.push("recolhida");
  if (pressed === "true") parts.push("pressionado");
  if (position && size) parts.push(`${position} de ${size}`);
  return parts.filter(Boolean).join(", ");
}
