/** Busca que ignora acentos e maiúsculas: "sao" encontra "São Paulo". */
export function normalize(text) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** Devolve os índices que combinam: primeiro os que começam com a busca. */
export function filterOptions(labels, query) {
  const q = normalize(query);
  if (!q) return labels.map((_, i) => i);
  const starts = [], contains = [];
  labels.forEach((label, i) => {
    const text = normalize(label);
    if (text.startsWith(q)) starts.push(i);
    else if (text.includes(q)) contains.push(i);
  });
  return [...starts, ...contains];
}
