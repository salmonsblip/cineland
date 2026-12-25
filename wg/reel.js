(() => {
  const film = document.querySelector('video');
  const cover = document.querySelector('.cover');
  const error = document.querySelector('.error');
  const cues = [...document.querySelectorAll('.cue button')];
  const player = document.querySelector('.player');
  cover.hidden = false;
  function highlight() {
    const current = cues.filter(b => +b.dataset.time <= film.currentTime).pop();
    for (const b of cues) {
      if (b === current) b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    }
  }
  // The local preview server cannot serve byte ranges. Blob URLs support seeking.
  let localFile, requestId = 0;
  async function playAt(seconds) {
    const currentRequest = ++requestId;
    cover.hidden = true;

    const rect = player.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) player.scrollIntoView({block:'center'});
    film.focus({preventScroll:true});
    try {
      if (['localhost','127.0.0.1'].includes(location.hostname)) {
        localFile ??= fetch(film.src).then(response => {
          if (!response.ok) throw new Error('Video unavailable');
          return response.blob();
        }).then(blob => {film.src = URL.createObjectURL(blob)});
        await localFile;
        if (requestId !== currentRequest) return;
      }
      if (film.readyState >= 1) film.currentTime = seconds;
      else film.addEventListener('loadedmetadata', () => {
        if (currentRequest === requestId) film.currentTime = seconds;
      }, {once:true});
      await film.play();
      error.hidden = true;
    } catch (e) {
      if (e.name !== 'AbortError') {localFile = null; error.hidden = false;}
    }
  }
  cover.onclick = () => playAt(0);
  document.querySelectorAll('[data-time]').forEach(b => b.onclick = () => playAt(+b.dataset.time));
  film.addEventListener('play', () => {cover.hidden=true; highlight()});
  film.addEventListener('timeupdate',highlight);
  film.addEventListener('ended',()=>{cover.hidden=false;cues.forEach(b=>b.removeAttribute('aria-current'))});
  film.addEventListener('error',()=>{error.hidden=false; cover.hidden=true});
})();
