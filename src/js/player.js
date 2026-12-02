export function initPlayer(audio, callbacks = {}) {
  let queue = [];
  let currentIndex = -1;
  const state = { current: null, shuffle: false, repeat: false };
  function playById(id) {
    const index = queue.findIndex(track => track.id === id);
    if (index < 0) return;
    currentIndex = index;
    state.current = queue[index];
    audio.src = state.current.url;
    audio.play().catch(() => callbacks.onPlay?.(false));
    callbacks.onTrack?.(state.current);
  }
  function next() {
    if (!queue.length) return;
    let index = state.shuffle ? Math.floor(Math.random() * queue.length) : (currentIndex + 1) % queue.length;
    if (index === currentIndex && queue.length > 1) index = (index + 1) % queue.length;
    playById(queue[index].id);
  }
  function previous() {
    if (!queue.length) return;
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    playById(queue[(currentIndex - 1 + queue.length) % queue.length].id);
  }
  audio.addEventListener("timeupdate", () => callbacks.onTime?.(audio.currentTime, audio.duration));
  audio.addEventListener("loadedmetadata", () => callbacks.onTime?.(audio.currentTime, audio.duration));
  audio.addEventListener("play", () => callbacks.onPlay?.(true));
  audio.addEventListener("pause", () => callbacks.onPlay?.(false));
  audio.addEventListener("ended", () => state.repeat ? (audio.currentTime = 0, audio.play()) : next());
  return {
    get current() { return state.current; },
    get shuffle() { return state.shuffle; },
    set shuffle(value) { state.shuffle = value; },
    get repeat() { return state.repeat; },
    set repeat(value) { state.repeat = value; },
    setQueue(tracks) { queue = tracks; },
    playById(id) { queue = window.sonoraTracks || queue; playById(id); },
    toggle() { if (!state.current && queue.length) return playById(queue[0].id); audio.paused ? audio.play() : audio.pause(); },
    next, previous
  };
}
