/** Contagem regressiva que pode pausar. Vários motivos de pausa se acumulam. */
export function createTimer(duration, onEnd, clock = { now: () => Date.now(), set: (f, ms) => setTimeout(f, ms), clear: (id) => clearTimeout(id) }) {
  let remaining = duration, started = 0, id = null;
  const holds = new Set();
  const run = () => {
    if (id !== null || holds.size || !(remaining > 0) || remaining === Infinity) return;
    started = clock.now();
    id = clock.set(() => {
      id = null;
      remaining = 0;
      onEnd();
    }, remaining);
  };
  const halt = () => {
    if (id === null) return;
    clock.clear(id);
    id = null;
    remaining -= clock.now() - started;
  };
  run();
  return {
    pause(reason) {
      holds.add(reason);
      halt();
    },
    resume(reason) {
      holds.delete(reason);
      run();
    },
    cancel() {
      halt();
      remaining = 0;
    },
  };
}
