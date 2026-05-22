const STORAGE_KEY = "ozlem-dua-progress";
const RECITATION_PLAYLIST = [
  {
    title: "Fatiha Suresi",
    src: "https://cdn.myquran.com/audio/surah/1.mp3",
  },
  {
    title: "Ihlas Suresi",
    src: "https://cdn.myquran.com/audio/surah/112.mp3",
  },
  {
    title: "Felak Suresi",
    src: "https://cdn.myquran.com/audio/surah/113.mp3",
  },
  {
    title: "Nas Suresi",
    src: "https://cdn.myquran.com/audio/surah/114.mp3",
  },
];

const readingButtons = [...document.querySelectorAll("[data-reading-id]")];
const progressCount = document.querySelector("#progressCount");
const resetButton = document.querySelector("#resetProgress");
const audioElement = document.querySelector("#quranAudio");
const playRecitationButton = document.querySelector("#playRecitation");
const nowPlaying = document.querySelector("#nowPlaying");
const audioNotice = document.querySelector("#audioNotice");

let currentTrackIndex = 0;

const readProgress = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

const writeProgress = (progress) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
};

const syncTrackLabel = () => {
  const track = RECITATION_PLAYLIST[currentTrackIndex];

  if (nowPlaying) {
    nowPlaying.textContent = track ? track.title : "Hazırlanıyor...";
  }
};

const loadTrack = (index) => {
  if (!audioElement) {
    return;
  }

  currentTrackIndex = index % RECITATION_PLAYLIST.length;
  audioElement.src = RECITATION_PLAYLIST[currentTrackIndex].src;
  syncTrackLabel();
};

const startRecitation = async () => {
  if (!audioElement) {
    return;
  }

  try {
    if (!audioElement.src) {
      loadTrack(0);
    }

    await audioElement.play();

    if (audioNotice) {
      audioNotice.textContent = "Tilavet oynatılıyor. Sureler sırayla devam edecek.";
    }
  } catch {
    if (audioNotice) {
      audioNotice.textContent = "Tarayıcı otomatik sesi engelledi. Lütfen 'Tilaveti Başlat' düğmesine dokunun.";
    }
  }
};

const renderProgress = () => {
  const progress = readProgress();
  let completed = 0;

  readingButtons.forEach((button) => {
    const readingId = button.dataset.readingId;
    const isComplete = Boolean(progress[readingId]);
    const card = button.closest("[data-reading-card]");

    button.classList.toggle("is-active", isComplete);
    button.textContent = isComplete ? "Tamamlandi" : "Okudum";
    card?.classList.toggle("is-complete", isComplete);

    if (isComplete) {
      completed += 1;
    }
  });

  progressCount.textContent = `${completed} / ${readingButtons.length}`;
};

readingButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const progress = readProgress();
    const readingId = button.dataset.readingId;
    progress[readingId] = !progress[readingId];
    writeProgress(progress);
    renderProgress();
  });
});

resetButton?.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderProgress();
});

audioElement?.addEventListener("ended", () => {
  loadTrack(currentTrackIndex + 1);
  startRecitation();
});

playRecitationButton?.addEventListener("click", () => {
  startRecitation();
});

loadTrack(0);
renderProgress();
startRecitation();
