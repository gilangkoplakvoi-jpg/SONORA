import { initPlayer } from "./player.js";
import { initLibrary } from "./library.js";

const audio = document.querySelector("#audioPlayer");
const ui = {
  fileInput: document.querySelector("#fileInput"),
  trackList: document.querySelector("#trackList"),
  trackCount: document.querySelector("#trackCount"),
  toast: document.querySelector("#toast"),
  currentTitle: document.querySelector("#currentTitle"),
  currentArtist: document.querySelector("#currentArtist"),
  currentCover: document.querySelector("#currentCover"),
  likeCurrent: document.querySelector("#likeCurrent"),
  searchInput: document.querySelector("#searchInput"),
  content: document.querySelector("#content"),
  playlistDialog: document.querySelector("#playlistDialog"),
  playlistForm: document.querySelector("#playlistForm"),
  playlistName: document.querySelector("#playlistName")
};

let tracks = [];
let currentView = "home";
let favorites = new Set();
let playlists = [];

function toast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ui.toast.classList.remove("show"), 2300);
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
function renderTracks(list = tracks) {
  ui.trackCount.textContent = `${list.length} lagu`;
  if (!list.length) {
    ui.trackList.innerHTML = `<div class="empty-state"><div class="empty-symbol">♫</div><h3>${currentView === "favorites" ? "Belum ada lagu favorit" : "Playlist kamu masih kosong"}</h3><p>${currentView === "favorites" ? "Tekan ikon hati pada lagu untuk menyimpannya di sini." : "Tambahkan file musik dari perangkat untuk mulai mendengarkan."}</p><button class="outline-btn" id="emptyUpload">Pilih file musik</button></div>`;
    document.querySelector("#emptyUpload")?.addEventListener("click", () => ui.fileInput.click());
    return;
  }
  ui.trackList.innerHTML = list.map((track, index) => `
    <div class="track-row">
      <span class="track-number">${String(index + 1).padStart(2, "0")}</span>
      <button class="track-name track-play" data-id="${track.id}" style="text-align:left;background:none;border:0;color:inherit">
        <b>${escapeHTML(track.title)}</b><small>${escapeHTML(track.artist)}</small>
      </button>
      <button class="track-action ${favorites.has(track.id) ? "liked" : ""}" data-like="${track.id}" aria-label="Sukai lagu">${favorites.has(track.id) ? "♥" : "♡"}</button>
      <span class="track-duration">${track.duration ? formatTime(track.duration) : "—"}</span>
    </div>`).join("");
  ui.trackList.querySelectorAll(".track-play").forEach(button => button.addEventListener("click", () => player.playById(button.dataset.id)));
  ui.trackList.querySelectorAll("[data-like]").forEach(button => button.addEventListener("click", () => toggleFavorite(button.dataset.like)));
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}
function toggleFavorite(id) {
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  renderTracks(currentView === "favorites" ? tracks.filter(t => favorites.has(t.id)) : filteredTracks());
  if (player.current?.id === id) updateLikeButton();
}
function updateLikeButton() {
  const liked = player.current && favorites.has(player.current.id);
  ui.likeCurrent.textContent = liked ? "♥" : "♡";
  ui.likeCurrent.classList.toggle("liked", Boolean(liked));
}
function filteredTracks() {
  const q = ui.searchInput.value.trim().toLowerCase();
  let list = currentView === "favorites" ? tracks.filter(t => favorites.has(t.id)) : tracks;
  if (currentView === "search" || q) list = list.filter(t => `${t.title} ${t.artist}`.toLowerCase().includes(q));
  return list;
}
function setView(view) {
  currentView = view;
  document.querySelectorAll(".nav-link[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  if (view === "search") ui.searchInput.focus();
  renderTracks(filteredTracks());
  const title = document.querySelector(".section-title h2");
  if (title) title.textContent = view === "favorites" ? "Lagu Disukai" : view === "library" ? "Koleksi Kamu" : view === "search" ? "Hasil Pencarian" : "Baru ditambahkan";
}
const player = initPlayer(audio, {
  onTrack(track) {
    ui.currentTitle.textContent = track.title;
    ui.currentArtist.textContent = track.artist;
    ui.currentCover.textContent = "♫";
    updateLikeButton();
  },
  onTime(time, duration) {
    document.querySelector("#currentTime").textContent = formatTime(time);
    document.querySelector("#duration").textContent = formatTime(duration);
    document.querySelector("#progress").value = duration ? time / duration * 100 : 0;
  },
  onPlay(playing) {
    document.querySelector("#playBtn").textContent = playing ? "Ⅱ" : "▶";
  }
});
document.querySelector("#playBtn").addEventListener("click", () => player.toggle());
document.querySelector("#prevBtn").addEventListener("click", () => player.previous());
document.querySelector("#nextBtn").addEventListener("click", () => player.next());
document.querySelector("#shuffleBtn").addEventListener("click", e => { player.shuffle = !player.shuffle; e.currentTarget.classList.toggle("active", player.shuffle); toast(player.shuffle ? "Mode acak aktif" : "Mode acak nonaktif"); });
document.querySelector("#repeatBtn").addEventListener("click", e => { player.repeat = !player.repeat; e.currentTarget.classList.toggle("active", player.repeat); toast(player.repeat ? "Ulangi lagu aktif" : "Ulangi lagu nonaktif"); });
document.querySelector("#progress").addEventListener("input", e => { if (audio.duration) audio.currentTime = audio.duration * e.target.value / 100; });
document.querySelector("#volume").addEventListener("input", e => audio.volume = Number(e.target.value));
ui.likeCurrent.addEventListener("click", () => { if (!player.current) return toast("Putar lagu terlebih dahulu"); toggleFavorite(player.current.id); });
ui.fileInput.addEventListener("change", async e => {
  const files = [...e.target.files].filter(file => file.type.startsWith("audio/"));
  for (const file of files) {
    const url = URL.createObjectURL(file);
    const track = { id: crypto.randomUUID(), title: file.name.replace(/\.[^.]+$/, ""), artist: "File lokal", url, duration: 0 };
    tracks.push(track);
    const probe = new Audio(url);
    probe.addEventListener("loadedmetadata", () => { track.duration = probe.duration; renderTracks(filteredTracks()); });
  }
  renderTracks(filteredTracks());
  if (files.length) toast(`${files.length} file musik ditambahkan`);
  e.target.value = "";
});
["uploadCard","emptyUpload","exploreBtn"].forEach(id => document.querySelector(`#${id}`)?.addEventListener("click", () => ui.fileInput.click()));
document.querySelector("#showLibrary").addEventListener("click", () => setView("library"));
document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
ui.searchInput.addEventListener("input", () => { if (ui.searchInput.value) setView("search"); else renderTracks(filteredTracks()); });
document.querySelector("#createPlaylist").addEventListener("click", () => ui.playlistDialog.showModal());
document.querySelector("#newPlaylistCard").addEventListener("click", () => ui.playlistDialog.showModal());
ui.playlistForm.addEventListener("submit", e => {
  e.preventDefault();
  const name = ui.playlistName.value.trim();
  if (!name) return;
  playlists.push({ id: crypto.randomUUID(), name });
  ui.playlistName.value = "";
  ui.playlistDialog.close();
  toast(`Playlist "${name}" dibuat`);
});
document.querySelector("#backBtn").addEventListener("click", () => toast("Belum ada halaman sebelumnya"));
document.querySelector("#forwardBtn").addEventListener("click", () => toast("Belum ada halaman berikutnya"));
renderTracks();

// Pemilihan sumber musik: YouTube tetap menggunakan embedded player resmi.
document.querySelectorAll(".source-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".source-tab").forEach(item => item.classList.toggle("active", item === tab));
    document.querySelector("#youtubePanel").hidden = tab.dataset.source !== "youtube";
    document.querySelector("#catalogPanel").hidden = tab.dataset.source !== "catalog";
    if (tab.dataset.source === "library") toast("SONORA Library dipilih");
    if (tab.dataset.source === "youtube") toast("YouTube Player dipilih");
    if (tab.dataset.source === "catalog") toast("Katalog berlisensi sedang disiapkan");
  });
});
function getYouTubeId(input) {
  const value = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be") return url.pathname.slice(1).split("/")[0];
    if (url.hostname.endsWith("youtube.com")) {
      if (url.pathname === "/watch") return url.searchParams.get("v");
      const parts = url.pathname.split("/").filter(Boolean);
      if (["embed", "shorts", "live"].includes(parts[0])) return parts[1];
    }
  } catch {}
  return null;
}
document.querySelector("#youtubeForm").addEventListener("submit", event => {
  event.preventDefault();
  const id = getYouTubeId(document.querySelector("#youtubeInput").value);
  const wrap = document.querySelector("#youtubePlayerWrap");
  if (!id) {
    toast("URL atau ID video YouTube tidak valid");
    return;
  }
  const frame = document.createElement("iframe");
  frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?playsinline=1&rel=0`;
  frame.title = "YouTube video player";
  frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  wrap.replaceChildren(frame);
});
