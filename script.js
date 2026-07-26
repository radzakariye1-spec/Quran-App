let currentAudio = null;
let fullAudioList = [];
let fullAudioIndex = 0;
let isPlayingFullAudio = false;
let currentTab = 'surahs';

// Default Reciter Folder (Mishary Rashid Alafasy)
const DEFAULT_AUDIO_FOLDER = 'Alafasy_128kbps';

// Curated list of Quranic Duas
const QURANIC_DUAS = [
  { id: 1, name: "Guidance to the Straight Path", arabicName: "دعاء الهداية", surah: 1, ayahs: [1, 2, 3, 4, 5, 6, 7] },
  { id: 2, name: "Good in This Life & Hereafter", arabicName: "ربنا آتنا في الدنيا حسنة", surah: 2, ayahs: [201] },
  { id: 3, name: "Ayat Al-Kursi (Protection)", arabicName: "آية الكرسي", surah: 2, ayahs: [255] },
  { id: 4, name: "Patience and Firmness", arabicName: "ربنا أفرغ علينا صبرا", surah: 2, ayahs: [250] },
  { id: 5, name: "Forgiveness & Mercy", arabicName: "ربنا لا تؤاخذنا", surah: 2, ayahs: [286] },
  { id: 6, name: "Firmness of Faith", arabicName: "ربنا لا تزغ قلوبنا", surah: 3, ayahs: [8, 9] },
  { id: 7, name: "For Parents and Believers", arabicName: "ربنا اغفر لي ولوالدي", surah: 14, ayahs: [40, 41] },
  { id: 8, name: "Dua for Knowledge", arabicName: "رب زدني علما", surah: 20, ayahs: [114] },
  { id: 9, name: "Removal of Hardship (Yunus)", arabicName: "دعاء يونس عليه السلام", surah: 21, ayahs: [87] },
  { id: 10, name: "Patience During Trials (Ayyub)", arabicName: "دعاء أيوب عليه السلام", surah: 21, ayahs: [83] },
  { id: 11, name: "Spouse & Offspring Blessing", arabicName: "ربنا هب لنا من أزواجنا", surah: 25, ayahs: [74] },
  { id: 12, name: "Dua of Prophet Musa", arabicName: "رب اشرح لي صدري", surah: 20, ayahs: [25, 26, 27, 28] }
];

window.onload = () => {
  loadSurahGrid();
  loadJuzGrid();
  loadDuaGrid();
  switchMainTab('surahs');
};

// Explicit Tab Switcher
function switchMainTab(tabName) {
  currentTab = tabName;

  document.getElementById('tab-surahs').classList.toggle('active', tabName === 'surahs');
  document.getElementById('tab-juzs').classList.toggle('active', tabName === 'juzs');
  document.getElementById('tab-duas').classList.toggle('active', tabName === 'duas');

  document.getElementById('surah-grid').style.display = tabName === 'surahs' ? 'grid' : 'none';
  document.getElementById('juz-grid').style.display = tabName === 'juzs' ? 'grid' : 'none';
  document.getElementById('dua-grid').style.display = tabName === 'duas' ? 'grid' : 'none';
  document.getElementById('practice-view').style.display = 'none';
}

// Generate direct audio URL
function getAudioUrl(surahNumber, ayahNumber) {
  const paddedSurah = String(surahNumber).padStart(3, '0');
  const paddedAyah = String(ayahNumber).padStart(3, '0');
  return `https://everyayah.com/data/${DEFAULT_AUDIO_FOLDER}/${paddedSurah}${paddedAyah}.mp3`;
}

// Load Surahs Grid
async function loadSurahGrid() {
  const gridContainer = document.getElementById('surah-grid');
  gridContainer.innerHTML = "<p>Loading Surahs...</p>";

  try {
    const response = await fetch('https://api.alquran.cloud/v1/surah');
    const data = await response.json();
    gridContainer.innerHTML = ""; 

    data.data.forEach(surah => {
      const card = document.createElement('div');
      card.className = 'surah-card';
      card.onclick = () => loadSelectedSurah(surah.number);

      card.innerHTML = `
        <div class="card-left">
          <div class="badge-number">${surah.number}</div>
          <div class="surah-info">
            <h3 class="english-name">${surah.englishName}</h3>
            <p class="english-meaning">${surah.englishNameTranslation}</p>
          </div>
        </div>
        <div class="card-right">
          <h3 class="arabic-name">${surah.name}</h3>
          <span class="ayah-count">${surah.numberOfAyahs} Ayahs</span>
        </div>
      `;

      gridContainer.appendChild(card);
    });
  } catch (error) {
    gridContainer.innerHTML = "<p>Failed to load Surah list.</p>";
  }
}

// Load Juzs Grid
function loadJuzGrid() {
  const gridContainer = document.getElementById('juz-grid');
  gridContainer.innerHTML = "";

  for (let i = 1; i <= 30; i++) {
    const card = document.createElement('div');
    card.className = 'juz-card';
    card.onclick = () => loadSelectedJuz(i);

    card.innerHTML = `
      <div class="card-left">
        <div class="badge-number">${i}</div>
        <div class="surah-info">
          <h3 class="english-name">Juz ${i}</h3>
          <p class="english-meaning">Part ${i} of Quran</p>
        </div>
      </div>
      <div class="card-right">
        <h3 class="arabic-name">الجزء ${i}</h3>
      </div>
    `;

    gridContainer.appendChild(card);
  }
}

// Load Duas Grid
function loadDuaGrid() {
  const gridContainer = document.getElementById('dua-grid');
  gridContainer.innerHTML = "";

  QURANIC_DUAS.forEach((dua) => {
    const card = document.createElement('div');
    card.className = 'dua-card';
    card.onclick = () => loadSelectedDua(dua);

    card.innerHTML = `
      <div class="card-left">
        <div class="badge-number">🤲</div>
        <div class="surah-info">
          <h3 class="english-name">${dua.name}</h3>
          <p class="english-meaning">Surah ${dua.surah}:${dua.ayahs.join('-')}</p>
        </div>
      </div>
      <div class="card-right">
        <h3 class="arabic-name">${dua.arabicName}</h3>
      </div>
    `;

    gridContainer.appendChild(card);
  });
}

// Load Surah Practice View
async function loadSelectedSurah(surahNumber) {
  stopAllAudio();
  showPracticeView();
  const displayDiv = document.getElementById('quran-display');
  displayDiv.innerHTML = "<p style='text-align:center;'>Loading verses...</p>";

  try {
    const [arabicRes, englishRes] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`),
      fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/en.sahih`)
    ]);

    const arabicData = await arabicRes.json();
    const englishData = await englishRes.json();
    
    displayDiv.innerHTML = ""; 

    if (surahNumber != 1 && surahNumber != 9) {
      const bismillahHeader = document.createElement('div');
      bismillahHeader.className = 'bismillah-card';
      bismillahHeader.innerText = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
      displayDiv.appendChild(bismillahHeader);
    }

    renderAyahCards(arabicData.data.ayahs, englishData.data.ayahs, surahNumber != 1, surahNumber);
  } catch (error) {
    displayDiv.innerHTML = "<p style='text-align:center;'>Error loading Surah.</p>";
  }
}

// Load Juz Practice View
async function loadSelectedJuz(juzNumber) {
  stopAllAudio();
  showPracticeView();
  const displayDiv = document.getElementById('quran-display');
  displayDiv.innerHTML = `<p style='text-align:center;'>Loading Juz ${juzNumber} verses...</p>`;

  try {
    const [arabicRes, englishRes] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/juz/${juzNumber}/quran-uthmani`),
      fetch(`https://api.alquran.cloud/v1/juz/${juzNumber}/en.sahih`)
    ]);

    const arabicData = await arabicRes.json();
    const englishData = await englishRes.json();

    displayDiv.innerHTML = "";

    let currentSurahNumber = null;
    const arabicAyahs = arabicData.data.ayahs;
    const englishAyahs = englishData.data.ayahs;

    fullAudioList = arabicAyahs.map(a => getAudioUrl(a.surah.number, a.numberInSurah));

    arabicAyahs.forEach((ayah, index) => {
      if (ayah.surah.number !== currentSurahNumber) {
        currentSurahNumber = ayah.surah.number;

        const surahHeader = document.createElement('div');
        surahHeader.className = 'surah-header-card';
        surahHeader.innerHTML = `<h2 class="surah-header-title">${ayah.surah.name} (${ayah.surah.englishName})</h2>`;
        displayDiv.appendChild(surahHeader);

        if (currentSurahNumber !== 1 && currentSurahNumber !== 9) {
          const bismillahHeader = document.createElement('div');
          bismillahHeader.className = 'bismillah-card';
          bismillahHeader.innerText = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
          displayDiv.appendChild(bismillahHeader);
        }
      }

      let arabicText = ayah.text;
      if (ayah.surah.number !== 1 && ayah.numberInSurah === 1) {
        const words = arabicText.split(' ');
        if (words.length > 4) {
          arabicText = words.slice(4).join(' ');
        }
      }

      const audioUrl = getAudioUrl(ayah.surah.number, ayah.numberInSurah);

      const ayahCard = document.createElement('div');
      ayahCard.className = 'ayah-card';
      ayahCard.innerHTML = `
        <div class="ayah-header">
          <span class="verse-key">${ayah.surah.number}:${ayah.numberInSurah}</span>
          <button class="play-btn" onclick="playSingleAudio('${audioUrl}')">▶ Play Ayah</button>
        </div>
        <div class="ayah-content blur-target">
          <div class="arabic-text">${arabicText} ﴿${ayah.numberInSurah}﴾</div>
          <div class="english-text">${englishAyahs[index].text}</div>
        </div>
      `;

      displayDiv.appendChild(ayahCard);
    });

  } catch (error) {
    displayDiv.innerHTML = "<p style='text-align:center;'>Error loading Juz verses.</p>";
  }
}

// Load Dua Practice View
async function loadSelectedDua(dua) {
  stopAllAudio();
  showPracticeView();
  const displayDiv = document.getElementById('quran-display');
  displayDiv.innerHTML = `<p style='text-align:center;'>Loading ${dua.name}...</p>`;

  try {
    const [arabicRes, englishRes] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/surah/${dua.surah}/quran-uthmani`),
      fetch(`https://api.alquran.cloud/v1/surah/${dua.surah}/en.sahih`)
    ]);

    const arabicData = await arabicRes.json();
    const englishData = await englishRes.json();

    displayDiv.innerHTML = "";

    const header = document.createElement('div');
    header.className = 'surah-header-card';
    header.innerHTML = `<h2 class="surah-header-title">${dua.name} (${dua.arabicName})</h2>`;
    displayDiv.appendChild(header);

    const targetAyahsArabic = arabicData.data.ayahs.filter(a => dua.ayahs.includes(a.numberInSurah));
    const targetAyahsEnglish = englishData.data.ayahs.filter(a => dua.ayahs.includes(a.numberInSurah));

    renderAyahCards(targetAyahsArabic, targetAyahsEnglish, false, dua.surah);
  } catch (error) {
    displayDiv.innerHTML = "<p style='text-align:center;'>Error loading Dua.</p>";
  }
}

// Helper to Render Ayah Cards
function renderAyahCards(arabicAyahs, englishAyahs, stripBismillah, fallbackSurahNum = 1) {
  const displayDiv = document.getElementById('quran-display');
  
  fullAudioList = arabicAyahs.map(a => {
    const surahNum = (a.surah && a.surah.number) ? a.surah.number : fallbackSurahNum;
    return getAudioUrl(surahNum, a.numberInSurah);
  });

  arabicAyahs.forEach((ayah, index) => {
    let arabicText = ayah.text;

    if (stripBismillah && ayah.numberInSurah === 1) {
      const words = arabicText.split(' ');
      if (words.length > 4) {
        arabicText = words.slice(4).join(' ');
      }
    }

    const surahNum = (ayah.surah && ayah.surah.number) ? ayah.surah.number : fallbackSurahNum;
    const audioUrl = getAudioUrl(surahNum, ayah.numberInSurah);

    const ayahCard = document.createElement('div');
    ayahCard.className = 'ayah-card';

    ayahCard.innerHTML = `
      <div class="ayah-header">
        <span class="verse-key">${surahNum}:${ayah.numberInSurah}</span>
        <button class="play-btn" onclick="playSingleAudio('${audioUrl}')">▶ Play Ayah</button>
      </div>
      <div class="ayah-content blur-target">
        <div class="arabic-text">${arabicText} ﴿${ayah.numberInSurah}﴾</div>
        <div class="english-text">${englishAyahs[index].text}</div>
      </div>
    `;

    displayDiv.appendChild(ayahCard);
  });
}

// Playback logic
function toggleFullAudio() {
  const btn = document.getElementById('full-audio-btn');

  if (isPlayingFullAudio) {
    stopAllAudio();
  } else {
    if (fullAudioList.length === 0) return;
    isPlayingFullAudio = true;
    fullAudioIndex = 0;
    btn.innerText = "⏸ Pause Audio";
    playNextFullAudioTrack();
  }
}

function playNextFullAudioTrack() {
  if (!isPlayingFullAudio || fullAudioIndex >= fullAudioList.length) {
    stopAllAudio();
    return;
  }

  currentAudio = new Audio(fullAudioList[fullAudioIndex]);
  currentAudio.play();
  currentAudio.onended = () => {
    fullAudioIndex++;
    playNextFullAudioTrack();
  };
}

function playSingleAudio(audioUrl) {
  stopAllAudio();
  currentAudio = new Audio(audioUrl);
  currentAudio.play();
}

function stopAllAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  isPlayingFullAudio = false;
  fullAudioIndex = 0;
  const btn = document.getElementById('full-audio-btn');
  if (btn) btn.innerText = "▶ Play Full Audio";
}

// Navigation View Triggers
function showPracticeView() {
  document.getElementById('surah-grid').style.display = 'none';
  document.getElementById('juz-grid').style.display = 'none';
  document.getElementById('dua-grid').style.display = 'none';
  document.getElementById('practice-view').style.display = 'flex';
}

function showGrid() {
  stopAllAudio();
  switchMainTab(currentTab);
  
  const displayDiv = document.getElementById('quran-display');
  displayDiv.classList.remove('hidden');
}

function toggleHide() {
  const displayDiv = document.getElementById('quran-display');
  displayDiv.classList.toggle('hidden');
}