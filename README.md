# Persona 5 Style Music Player 🎵

![No Tracks Loaded](./Screenshots/No-Tracks-Loaded.png)
![Playing](./Screenshots/Playing.png)

A beautiful, locally-running music player inspired by the UI/UX of Persona 5 Royal

## 📁 File Structure

```
Persona 5 Music Player/
├── index.html          # Main HTML structure
├── style.css           # All styling (P5R aesthetics)
├── script.js           # All functionality (audio, visualizer, controls)
├── README.md           # This file
└── .git/               # Git repository data
```

## ✨ Features

- **Authentic P5R Aesthetic**: Jagged red/black background, animated decor, and signature UI elements
- **Local Audio Playback**: Drag & drop audio files or use the "+ ADD FILES" button (supports MP3, WAV, OGG, FLAC, M4A, AAC, Opus, WebM)
- **Real-time Visualizer**: Canvas-based audio visualization with pulsing star and frequency bars
- **Playlist Management**: Add, remove, shuffle, repeat tracks
- **Keyboard Controls**:
  - Space: Play/Pause
  - Arrow Up/Down: Navigate playlist
  - Enter: Play selected track
  - Left/Right Arrow: Seek ±5 seconds
- **Responsive Design**: Adapts to different screen sizes

## 🛠️ How to Use

1. **Open `index.html`** in your web browser (Chrome, Firefox, Safari, Edge)
2. **Add Music**: Click "+ ADD FILES" or drag & drop audio files anywhere on the player
3. **Play**: Click the big play button or press Space
4. **Navigate**: Use arrow keys to move through the playlist, Enter to play
5. **Controls**: Shuffle, repeat, and volume buttons work as expected
6. **Enjoy**: Watch the visualizer dance to your music!

## 💻 Technical Details

- **Pure HTML/CSS/JavaScript**: No frameworks or build steps required
- **Web Audio API**: Used for audio visualization and playback
- **Blob URLs**: Audio files are loaded as object URLs for efficient memory usage
- **Responsive Canvas**: Visualizer adapts to container size
- **CSS Animations**: All UI animations use performant CSS transforms

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

Made with ❤️ for Persona 5 fans everywhere.  
"Take your time... but hurry up!" 🕒
