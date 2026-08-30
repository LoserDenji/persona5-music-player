# Persona 5 Style Music Player 🎵 | P5R Web Audio Player & Visualizer

![No Tracks Loaded](./Screenshots/No-Tracks-Loaded.png)
![Playing](./Screenshots/Playing.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/Made%20with-Vanilla%20JS-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Status](https://img.shields.io/badge/Status-Active-success.svg)]()

A lightweight, high-performance web music player heavily inspired by the iconic UI/UX, typography, and visual flair of **Persona 5 Royal**. Drop in your local audio files and enjoy your tracks wrapped in signature red-and-black aesthetic layouts, complete with a real-time canvas visualizer.

## 📁 File Structure

```text
Persona 5 Music Player/
├── index.html          # Main HTML structure
├── style.css           # All styling (P5R aesthetics, custom animations)
├── script.js           # All functionality (Web Audio API, visualizer, controls)
├── README.md           # Project documentation
└── .git/               # Git repository data

```

## ✨ Features

* **Authentic P5R Aesthetic**: Jagged red/black background design, animated decor, and signature menu UI elements.
* **Local Audio Playback**: Drag and drop audio files or use the "+ ADD FILES" button. Supports MP3, WAV, OGG, FLAC, M4A, AAC, Opus, and WebM.
* **Real-time Canvas Visualizer**: Built using the Web Audio API to power a dynamic audio visualization with a pulsing star and frequency bars.
* **Robust Playlist Management**: Easily add, remove, shuffle, and loop tracks on the fly.
* **Comprehensive Keyboard Controls**:
* `Space`: Play / Pause
* `Arrow Up / Down`: Navigate through the playlist
* `Enter`: Play selected track
* `Left / Right Arrow`: Seek ±5 seconds


* **Responsive Design**: Fluid layout that adapts seamlessly across different browser sizes.

## 🛠️ How to Use

1. **Clone or Download** the repository to your local machine.
```
git clone https://github.com/LoserDenji/persona5-music-player
```
3. **Open `index.html**` directly in any modern web browser (Chrome, Firefox, Safari, Edge). No build steps or server configurations required!
4. **Add Music**: Click the **+ ADD FILES** button or drag-and-drop your audio files anywhere onto the player interface.
5. **Navigate**: Use your keyboard arrows to traverse the playlist, toggle shuffle/repeat, and watch the visualizer react to your music.

## 💻 Technical Details

* **Vanilla Stack**: Built with pure HTML5, CSS3, and modern JavaScript—no heavy frameworks or build steps necessary.
* **Web Audio API**: Leveraged for high-performance audio analysis, playback routing, and real-time canvas visualization.
* **Blob URLs**: Utilizes local object URLs for efficient memory management when handling large music files.
* **Performant CSS**: All interface movements and decorative animations are driven by hardware-accelerated CSS transforms.

## 🤝 Contributing

Contributions, feature requests, and bug reports are always welcome! Feel free to fork the repository and submit a pull request.

1. Fork the Project (`https://github.com/LoserDenji/persona5-music-player/fork`)
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See [LICENSE](https://www.google.com/search?q=LICENSE) for more information.

---

Made with ❤️ for Persona 5 fans everywhere.

*"Take your time... but hurry up!"* 🕒
