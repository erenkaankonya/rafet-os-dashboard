#!/usr/bin/env osascript -l JavaScript

function run(argv) {
  if (argv.length < 1) {
    return JSON.stringify({ error: "Missing command" });
  }

  var command = argv[0];

  try {
    var spotify = Application("Spotify");
    
    // Launch if not running
    if (!spotify.running()) {
      spotify.launch(); // Launches in background
      delay(2); // Wait a bit for it to open
    }
    
    if (command === "playpause") {
      spotify.playpause();
    } else if (command === "next") {
      spotify.nextTrack();
    } else if (command === "previous") {
      spotify.previousTrack();
    } else if (command === "play_uri") {
      if (argv.length > 1) {
        spotify.playTrack(argv[1]);
      } else {
        return JSON.stringify({ error: "Missing URI for play_uri command" });
      }
    } else {
      return JSON.stringify({ error: "Unknown command" });
    }
    
    return JSON.stringify({ success: true, command: command });
  } catch(e) {
    return JSON.stringify({ error: e.message });
  }
}
