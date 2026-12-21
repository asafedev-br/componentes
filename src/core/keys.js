/** Índice de destino numa lista circular, conforme a tecla. null = tecla ignorada. */
export function nextIndex(key, current, length, { orientation = "horizontal" } = {}) {
  if (!length) return null;
  const [prev, next] = orientation === "vertical" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  if (key === next) return (current + 1) % length;
  if (key === prev) return (current - 1 + length) % length;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}
