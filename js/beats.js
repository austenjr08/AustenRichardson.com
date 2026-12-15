// Beats page. EDIT HERE to add a beat:
//   1. Put the audio file (m4a or mp3) in the beats/audio/ folder.
//   2. Add a line to the list below: { name: 'Beat name', info: '140 BPM', file: 'audio/file-name.m4a' },
//      (info is optional small text next to the name)
// Beats show on the page in this order.
const BEATS = [
  { name: 'Flamethrower', info: '153 BPM', file: 'audio/flamethrower.m4a' },
];

(() => {
  const list = document.getElementById('beat-list');
  if (!BEATS.length) {
    list.innerHTML = '<li class="beat-empty">New beats coming soon.</li>';
    return;
  }

  const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
  const players = [];

  BEATS.forEach((beat, i) => {
    const li = document.createElement('li');
    li.className = 'beat';
    li.innerHTML = `
      <p class="beat-name" id="beat-${i}"><span class="beat-title"></span><span class="beat-info"></span></p>
      <div class="beat-row">
        <button class="beat-play" type="button" aria-describedby="beat-${i}" aria-label="Play">
          <svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
          <svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>
        </button>
        <div class="beat-bar" role="slider" tabindex="0" aria-label="Position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <div class="beat-fill"></div>
        </div>
        <span class="beat-time">0:00</span>
      </div>`;
    li.querySelector('.beat-title').textContent = beat.name;
    li.querySelector('.beat-info').textContent = beat.info || '';
    list.appendChild(li);

    // Plain audio element with no visible controls, so there's no download button or menu.
    const audio = new Audio();
    audio.preload = 'none';
    audio.setAttribute('controlsList', 'nodownload');
    audio.src = beat.file;

    const btn = li.querySelector('.beat-play');
    const bar = li.querySelector('.beat-bar');
    const fill = li.querySelector('.beat-fill');
    const time = li.querySelector('.beat-time');
    let counted = false;

    const sync = () => {
      const p = audio.duration ? audio.currentTime / audio.duration : 0;
      fill.style.width = `${p * 100}%`;
      bar.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      time.textContent = audio.duration ? `${fmt(audio.currentTime)} / ${fmt(audio.duration)}` : fmt(audio.currentTime);
    };
    const setPlaying = (on) => {
      li.classList.toggle('playing', on);
      btn.setAttribute('aria-label', on ? 'Pause' : 'Play');
    };

    btn.addEventListener('click', () => {
      if (audio.paused) {
        players.forEach((p) => { if (p !== audio) p.pause(); }); // one beat at a time
        audio.play().catch(() => {});
        if (!counted && window.siteStats) { counted = true; window.siteStats.send('beat play', beat.name); }
      } else audio.pause();
    });
    audio.addEventListener('play', () => setPlaying(true));
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('ended', () => { setPlaying(false); audio.currentTime = 0; sync(); });
    audio.addEventListener('timeupdate', sync);
    audio.addEventListener('loadedmetadata', sync);

    const seek = (p) => { if (audio.duration) { audio.currentTime = Math.min(1, Math.max(0, p)) * audio.duration; sync(); } };
    bar.addEventListener('click', (e) => { const r = bar.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); });
    bar.addEventListener('keydown', (e) => {
      if (!audio.duration) return;
      if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); sync(); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); sync(); e.preventDefault(); }
    });

    players.push(audio);
  });

  // No right-click "Save audio as..." on the players.
  list.addEventListener('contextmenu', (e) => e.preventDefault());
})();
