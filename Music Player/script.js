const musicFiles = [
  "Asad Khan Niazi, Jayyke - Tum Bin (Official Audio) [DDhQ9rr-c9o].mp3",
  "Ed Sheeran - Thinking Out Loud (Official Music Video) [lp-EO5I60KA].mp3",
  "LEVEL FIVE - TUMI (Official Lyric Video) [NQp3cbSkqbo].mp3",
  "Murtaza Qizilbash _ Hum _ Official Audio [tvcaYU7uofY].mp3",
  "Murtaza Qizilbash _ Tum _ Official Audio [0enmMyV1Q48].mp3",
];

const audio = document.querySelector("#audioPlayer");
const songSelect = document.querySelector("#songSelect");
const currentSong = document.querySelector("#currentSong");
const playButton = document.querySelector("#playButton");
const seekBar = document.querySelector("#seekBar");
const history = [];
let currentIndex = -1;
let shuffleEnabled = false;
let pendingSeek = null;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function selectSong(index, shouldPlay, remember = true) {
  const filename = musicFiles[index];
  if (!filename) return;
  if (remember && currentIndex !== -1 && currentIndex !== index) history.push(currentIndex);

  currentIndex = index;
  pendingSeek = null;
  songSelect.value = String(index);
  audio.src = `Music/${encodeURIComponent(filename)}`;
  currentSong.textContent = filename.replace(/\.[^.]+$/, "");
  document.querySelector("#currentTime").textContent = "0:00";
  document.querySelector("#duration").textContent = "0:00";
  seekBar.value = "0";
  if (shouldPlay) audio.play().catch((error) => console.error("Unable to play this song:", error));
}

function playNext() {
  if (!musicFiles.length) return;
  let nextIndex = (currentIndex + 1) % musicFiles.length;
  if (shuffleEnabled && musicFiles.length > 1) {
    nextIndex = Math.floor(Math.random() * (musicFiles.length - 1));
    if (nextIndex >= currentIndex) nextIndex += 1;
  }
  selectSong(nextIndex, true);
}

function playPrevious() {
  if (!musicFiles.length) return;
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
  } else if (history.length) {
    selectSong(history.pop(), true, false);
  } else {
    selectSong((currentIndex - 1 + musicFiles.length) % musicFiles.length, true, false);
  }
}

musicFiles.forEach((filename, index) => {
  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = filename.replace(/\.[^.]+$/, "");
  songSelect.append(option);
});

songSelect.addEventListener("change", () => selectSong(Number(songSelect.value), true));

playButton.addEventListener("click", () => {
  if (currentIndex === -1) {
    selectSong(0, true);
  } else if (audio.paused) {
    audio.play().catch((error) => console.error("Unable to resume playback:", error));
  } else {
    audio.pause();
  }
});

document.querySelector("#shuffleButton").addEventListener("click", (event) => {
  shuffleEnabled = !shuffleEnabled;
  event.currentTarget.classList.toggle("selected", shuffleEnabled);
  event.currentTarget.setAttribute("aria-pressed", String(shuffleEnabled));
  event.currentTarget.setAttribute("aria-label", shuffleEnabled ? "Disable shuffle" : "Enable shuffle");
});
document.querySelector("#previousButton").addEventListener("click", playPrevious);
document.querySelector("#nextButton").addEventListener("click", playNext);

audio.addEventListener("play", () => {
  playButton.querySelector("i").className = "fa-solid fa-pause";
  playButton.setAttribute("aria-label", "Pause");
  playButton.title = "Pause";
});
audio.addEventListener("pause", () => {
  playButton.querySelector("i").className = "fa-solid fa-play";
  playButton.setAttribute("aria-label", "Play");
  playButton.title = "Play";
});
audio.addEventListener("loadedmetadata", () => {
  document.querySelector("#duration").textContent = formatTime(audio.duration);
  if (pendingSeek !== null && Number.isFinite(audio.duration)) {
    audio.currentTime = pendingSeek * audio.duration;
    pendingSeek = null;
  }
});
audio.addEventListener("timeupdate", () => {
  document.querySelector("#currentTime").textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    seekBar.value = String(Math.round(audio.currentTime / audio.duration * 1000));
    const progress = Number(seekBar.value) / 10;
    seekBar.style.background = `linear-gradient(to right, #1ed760 ${progress}%, #535353 ${progress}%)`;
  }
});
audio.addEventListener("ended", playNext);
audio.addEventListener("error", () => {
  document.querySelector(".subtitle").textContent = "Could not load this song.";
});

function seekToPosition() {
  if (currentIndex < 0) return;
  const position = Number(seekBar.value) / 1000;
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime = position * audio.duration;
    pendingSeek = null;
  } else {
    pendingSeek = position;
  }
}

seekBar.addEventListener("input", seekToPosition);
seekBar.addEventListener("change", () => {
  seekToPosition();
  if (audio.paused && currentIndex !== -1) {
    audio.play().catch((error) => console.error("Unable to play from this position:", error));
  }
});
document.querySelector("#volumeBar").addEventListener("input", (event) => {
  audio.volume = Number(event.target.value);
});

audio.volume = 0.75;
if (musicFiles.length) selectSong(0, false);
