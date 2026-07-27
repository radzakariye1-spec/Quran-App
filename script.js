let currentAudio = null;
let fullAudioList = [];
let fullAudioIndex = 0;
let isPlayingFullAudio = false;
let currentTab = 'surahs';

// Default Reciter Folder (Mishary Rashid Alafasy)
const DEFAULT_AUDIO_FOLDER = 'Alafasy_128kbps';

// Official Quranic Sajdah Ayahs mapping (Surah -> Array of Ayah numbers)
const SAJDAH_MAP = {
  7: [206],
  13: [15],
  16: [50],
  17: [109],
  19: [58],
  22: [18, 77],
  25: [60],
  27: [26],
  32: [15],
  38: [24],
  41: [38],
  53: [62],
  84: [21],
  96: [19]
};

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

function surahHasSajdah(surahNum) {
  return SAJDAH_MAP[surahNum] !== undefined;
}

const SAJDAH_JUZS = [9, 13, 15, 16, 17, 19, 21, 24, 27, 30];
function juzHasSajdah(juzNum) {
  return SAJDAH_JUZS.includes(juzNum);
}

// Explicit Tab Switcher
function switchMainTab(tabName) {
  currentTab = tabName;

  document.getElementById('tab-surahs').classList.toggle('active', tabName === 'surahs');
  document.getElementById('tab-juzs').classList.toggle('active', tabName === 'juzs');
  document.getElementById('tab-duas').classList.toggle('active', tabName === 'duas');
  document.getElementById('tab-search').classList.toggle('active', tabName === 'search');

  document.getElementById('surah-grid').style.display = tabName === 'surahs' ? 'grid' : 'none';
  document.getElementById('juz-grid').style.display = tabName === 'juzs' ? 'grid' : 'none';
  document.getElementById('dua-grid').style.display = tabName === 'duas' ? 'grid' : 'none';
  document.getElementById('search-view').style.display = tabName === 'search' ? 'block' : 'none';
  document.getElementById('practice-view').style.display = 'none';
}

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

      const hasSajdah = surahHasSajdah(surah.number);
      const sajdahBadge = hasSajdah ? `<span class="grid-sajdah-badge" title="Contains Sajdah Ayah">۩ Sajdah</span>` : '';

      card.innerHTML = `
        <div class="card-left">
          <div class="badge-number">${surah.number}</div>
          <div class="surah-info">
            <h3 class="english-name">${surah.englishName}</h3>
            <p class="english-meaning">${surah.englishNameTranslation}</p>
          </div>
        </div>
        <div class="card-right" style="text-align: right;">
          <h3 class="arabic-name">${surah.name}</h3>
          <div style="display: flex; gap: 6px; justify-content: flex-end; align-items: center; margin-top: 2px;">
            ${sajdahBadge}
            <span class="ayah-count">${surah.numberOfAyahs} Ayahs</span>
          </div>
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

    const hasSajdah = juzHasSajdah(i);
    const sajdahBadge = hasSajdah ? `<span class="grid-sajdah-badge" title="Contains Sajdah Ayah">۩ Sajdah</span>` : '';

    card.innerHTML = `
      <div class="card-left">
        <div class="badge-number">${i}</div>
        <div class="surah-info">
          <h3 class="english-name">Juz ${i}</h3>
          <p class="english-meaning">Part ${i} of Quran</p>
        </div>
      </div>
      <div class="card-right" style="text-align: right;">
        <h3 class="arabic-name">الجزء ${i}</h3>
        <div style="margin-top: 4px;">${sajdahBadge}</div>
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

// Search Functionality
function handleSearchKeyPress(event) {
  if (event.key === 'Enter') {
    performSearch();
  }
}

async function performSearch() {
  const query = document.getElementById('search-input').value.trim();
  const resultsContainer = document.getElementById('search-results');

  if (!query) return;

  resultsContainer.innerHTML = "<p style='text-align:center;'>Searching Quran...</p>";

  try {
    const response = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(query)}/all/en.sahih`);
    const data = await response.json();

    if (!data.data || data.data.count === 0) {
      resultsContainer.innerHTML = "<p style='text-align:center;'>No matching Ayahs found. Try another word.</p>";
      return;
    }

    resultsContainer.innerHTML = `<p style='text-align:center; color:#0f766e; font-weight:600;'>Found ${data.data.count} result(s)</p>`;

    const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');

    data.data.matches.slice(0, 50).forEach(match => {
      const card = document.createElement('div');
      card.className = 'ayah-card searchable-card';
      card.onclick = () => loadSelectedSurah(match.surah.number, match.numberInSurah);

      const highlightedText = match.text.replace(regex, '<strong style="color: #0d9488; background: #ccfbf1; padding: 0 2px; border-radius: 4px;">$1</strong>');
      const isSajdah = SAJDAH_MAP[match.surah.number] && SAJDAH_MAP[match.surah.number].includes(match.numberInSurah);
      const sajdahIndicator = isSajdah ? `<span class="sajdah-inline-badge">۩ Sajdah Ayah</span>` : '';

      card.innerHTML = `
        <div class="ayah-header">
          <span class="verse-key">${match.surah.englishName} (${match.surah.number}:${match.numberInSurah}) ${sajdahIndicator}</span>
          <span style="font-size:12px; color:#0d9488; font-weight:600;">Click to open Surah →</span>
        </div>
        <div class="ayah-content">
          <div class="english-text" style="border:none; padding-top:0;">${highlightedText}</div>
        </div>
      `;

      resultsContainer.appendChild(card);
    });

  } catch (error) {
    resultsContainer.innerHTML = "<p style='text-align:center;'>Error performing search. Please check connection.</p>";
  }
}

// Load Surah Practice View
async function loadSelectedSurah(surahNumber, scrollToAyahNumber = null) {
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

    if (scrollToAyahNumber) {
      setTimeout(() => {
        const targetElement = document.getElementById(`ayah-${surahNumber}-${scrollToAyahNumber}`);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetElement.style.border = "2px solid #0d9488";
        }
      }, 300);
    }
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
      const isSajdah = SAJDAH_MAP[ayah.surah.number] && SAJDAH_MAP[ayah.surah.number].includes(ayah.numberInSurah);

      const ayahCard = document.createElement('div');
      ayahCard.className = `ayah-card ${isSajdah ? 'sajdah-card-highlight' : ''}`;
      ayahCard.id = `ayah-${ayah.surah.number}-${ayah.numberInSurah}`;
      
      let sajdahBanner = '';
      if (isSajdah) {
        sajdahBanner = `
          <div class="sajdah-instruction-box">
            <strong>۩ Sajdah Tilawah Required:</strong> When reciting or hearing this verse, perform one prostration (Sajdah) to Allah, then return to your recitation.
          </div>
        `;
      }

      ayahCard.innerHTML = `
        <div class="ayah-header">
          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
            <span class="verse-key">${ayah.surah.number}:${ayah.numberInSurah}</span>
            <span class="meta-badge">Juz ${ayah.juz}</span>
            <span class="meta-badge">Page ${ayah.page}</span>
            ${isSajdah ? '<span class="sajdah-inline-badge">۩ Sajdah Ayah</span>' : ''}
          </div>
          <button class="play-btn" onclick="playSingleAudio('${audioUrl}')">▶ Play Ayah</button>
        </div>
        ${sajdahBanner}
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
    const isSajdah = SAJDAH_MAP[surahNum] && SAJDAH_MAP[surahNum].includes(ayah.numberInSurah);

    const ayahCard = document.createElement('div');
    ayahCard.className = `ayah-card ${isSajdah ? 'sajdah-card-highlight' : ''}`;
    ayahCard.id = `ayah-${surahNum}-${ayah.numberInSurah}`;

    let sajdahBanner = '';
    if (isSajdah) {
      sajdahBanner = `
        <div class="sajdah-instruction-box">
          <strong>۩ Sajdah Tilawah Required:</strong> When reciting or hearing this verse, perform one prostration (Sajdah) to Allah, then return to your recitation.
        </div>
      `;
    }

    ayahCard.innerHTML = `
      <div class="ayah-header">
        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
          <span class="verse-key">${surahNum}:${ayah.numberInSurah}</span>
          <span class="meta-badge">Juz ${ayah.juz}</span>
          <span class="meta-badge">Page ${ayah.page}</span>
          ${isSajdah ? '<span class="sajdah-inline-badge">۩ Sajdah Ayah</span>' : ''}
        </div>
        <button class="play-btn" onclick="playSingleAudio('${audioUrl}')">▶ Play Ayah</button>
      </div>
      ${sajdahBanner}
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
  document.getElementById('search-view').style.display = 'none';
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