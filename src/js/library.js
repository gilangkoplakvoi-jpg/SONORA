// Modul koleksi: tempat pengembangan penyimpanan playlist/favorit ke database.
// Untuk versi preview ini, file audio berasal dari perangkat pengguna dan tidak diunggah ke server.
export function createLibrary() {
  const tracks = [];
  const favorites = new Set();
  const playlists = [];
  return {
    tracks,
    favorites,
    playlists,
    addTrack(track) { tracks.push(track); return track; },
    toggleFavorite(id) { favorites.has(id) ? favorites.delete(id) : favorites.add(id); },
    createPlaylist(name) { const playlist = { id: crypto.randomUUID(), name, trackIds: [] }; playlists.push(playlist); return playlist; }
  };
}
