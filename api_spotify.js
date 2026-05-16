#!/usr/bin/env osascript -l JavaScript

function run() {
  try {
    if (Application("Spotify").running()) {
      var spotify = Application("Spotify");
      var state = spotify.playerState();
      var track = spotify.currentTrack();
      
      return JSON.stringify({
        running: true,
        state: state, // 'playing', 'paused', 'stopped'
        artist: track.artist(),
        name: track.name(),
        album: track.album(),
        duration: track.duration(), // in milliseconds
        position: spotify.playerPosition() * 1000 // Convert seconds to milliseconds for easy math
      });
    } else {
      return JSON.stringify({ running: false, error: "Spotify is not running" });
    }
  } catch(e) {
    return JSON.stringify({ running: false, error: e.message });
  }
}
