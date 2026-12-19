function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function setupOriginalPlayer(player) {
  const audio = player.querySelector('audio');
  const tracks = [...player.querySelectorAll('.original-track')];
  const stack = [...player.querySelectorAll('[data-stack-cover]')];
  const toggles = [...player.querySelectorAll('[data-player-toggle]')];
  const seek = player.querySelector('[data-player-seek] input');
  const volume = player.querySelector('[data-player-volume] input');
  const elapsedLabel = player.querySelector('[data-player-elapsed]');
  const durationLabel = player.querySelector('[data-player-duration]');
  const thumbnail = player.querySelector('[data-player-thumbnail]');
  const error = player.querySelector('[data-player-error]');
  const search = player.querySelector('[data-player-search]');
  const filters = { category: '', genre: '' };
  const results = player.querySelector('[data-player-results]');
  const previousButton = player.querySelector('[data-player-previous]');
  const nextButton = player.querySelector('[data-player-next]');
  let visible = tracks.map((_, i) => i);
  let index = 0;
  let playbackAttempt = 0;
  let playbackDownload;
  let seekDownload;
  let bufferedUrl;

  function syncPlayback() {
    const playing = !audio.paused && !audio.ended;
    player.toggleAttribute('data-playing', playing);
    toggles.forEach(toggle => toggle.setAttribute('aria-label', playing ? 'Pause' : 'Play'));
    tracks.forEach((track, i) => {
      const action = i === index && playing ? 'Pause' : 'Play';
      track.querySelector('.track-action').textContent = action;
      const title = track.querySelector('[data-track-title]').textContent;
      const artist = track.querySelector('[data-track-artist]').textContent;
      stack[i].setAttribute('aria-label', `${action} ${title} by ${artist}`);
    });
  }

  function syncTime() {
    const loaded = Number.isFinite(audio.duration) && audio.duration > 0;
    const duration = loaded ? audio.duration : Number(tracks[index].dataset.duration);
    const elapsed = loaded ? audio.currentTime : 0;
    seek.disabled = !loaded;
    seek.max = duration;
    seek.value = elapsed;
    seek.setAttribute('aria-valuetext', `${formatTime(elapsed)} of ${formatTime(duration)}`);
    elapsedLabel.textContent = formatTime(elapsed);
    durationLabel.textContent = formatTime(duration);
  }

  function displayTrack(nextIndex) {
    tracks[index].removeAttribute('aria-current');
    index = nextIndex;
    const track = tracks[index];
    track.setAttribute('aria-current', 'true');
    const title = track.querySelector('[data-track-title]').textContent;
    const artist = track.querySelector('[data-track-artist]').textContent;
    for (const el of player.querySelectorAll('[data-player-title]')) el.textContent = title;
    for (const el of player.querySelectorAll('[data-player-artist]')) el.textContent = artist;
    thumbnail.replaceChildren(track.querySelector('.player-sleeve').cloneNode(true));
    const positions = ['center', 'right', 'far-right'];
    stack.forEach((cover, i) => {
      const offset = (i - index + stack.length) % stack.length;
      if (offset === stack.length - 1 && stack.length > 2) cover.dataset.position = 'left';
      else if (positions[offset]) cover.dataset.position = positions[offset];
      else cover.dataset.position = offset === stack.length - 2 ? 'far-left' : 'hidden';
    });
  }

  function filterTracks() {
    const query = search.value.trim().toLocaleLowerCase();
    visible = [];
    tracks.forEach((track, i) => {
      const title = track.querySelector('[data-track-title]').textContent;
      const artist = track.querySelector('[data-track-artist]').textContent;
      const matches = (!filters.category || track.dataset.creditCategory === filters.category)
        && (!filters.genre || track.dataset.genres.split(' ').includes(filters.genre))
        && `${title} ${artist}`.toLocaleLowerCase().includes(query);
      track.parentElement.hidden = !matches;
      if (matches) visible.push(i);
    });
    previousButton.disabled = nextButton.disabled = !visible.length;
    results.hidden = visible.length > 0;
    results.textContent = visible.length ? '' : query ? 'No tracks match your search.' : 'No tracks match these filters.';
  }

  function adjacentTrack(direction) {
    const current = visible.indexOf(index);
    if (!visible.length) return;
    if (current < 0) return direction > 0 ? visible[0] : visible.at(-1);
    return visible[(current + direction + visible.length) % visible.length];
  }

  function showError(message = '') {
    error.textContent = message;
    error.hidden = !message;
  }

  async function fetchTrack(signal) {
    const response = await fetch(tracks[index].href, { signal });
    if (!response.ok) throw new Error('Audio download failed');
    return response.blob();
  }

  function useBufferedTrack(blob, position) {
    if (bufferedUrl) URL.revokeObjectURL(bufferedUrl);
    bufferedUrl = URL.createObjectURL(blob);
    audio.src = bufferedUrl;
    audio.currentTime = position;
  }

  function cancelPlaybackDownload() {
    playbackDownload?.abort();
    playbackDownload = undefined;
  }

  async function retryPlayback(attempt) {
    if (attempt !== playbackAttempt || playbackDownload || bufferedUrl || seekDownload) return;
    const download = new AbortController();
    playbackDownload = download;
    showError('Loading this track…');
    try {
      const blob = await fetchTrack(download.signal);
      if (attempt !== playbackAttempt) return;
      useBufferedTrack(blob, audio.currentTime);
      await audio.play();
      if (attempt === playbackAttempt) showError();
    } catch (failure) {
      if (attempt === playbackAttempt && playbackDownload === download) showError(failure.name === 'NotAllowedError'
        ? 'Press Play again to start this track.'
        : 'Couldn’t load this track. Press Play to try again.');
    } finally {
      if (playbackDownload === download) playbackDownload = undefined;
      syncPlayback();
    }
  }

  async function play() {
    showError();
    const attempt = ++playbackAttempt;
    const stalled = bufferedUrl ? undefined : setTimeout(() => retryPlayback(attempt), 4500);
    try {
      await audio.play();
      if (attempt === playbackAttempt && playbackDownload && !bufferedUrl) {
        cancelPlaybackDownload();
        showError();
      }
    } catch (failure) {
      if (attempt !== playbackAttempt || failure.name === 'AbortError') return;
      if (failure.name === 'NotAllowedError') showError('Press Play again to start this track.');
      else if (bufferedUrl) showError('Couldn’t play this track. Press Play to try again.');
      else await retryPlayback(attempt);
    } finally {
      clearTimeout(stalled);
      syncPlayback();
    }
  }

  function select(nextIndex, shouldPlay) {
    if (nextIndex === undefined) return;
    if (nextIndex !== index) {
      playbackAttempt++;
      cancelPlaybackDownload();
      seekDownload?.controller.abort();
      seekDownload = undefined;
      showError();
      displayTrack(nextIndex);
      audio.src = tracks[index].href;
      if (bufferedUrl) {
        URL.revokeObjectURL(bufferedUrl);
        bufferedUrl = undefined;
      }
      syncTime();
      syncPlayback();
    }
    if (shouldPlay) play();
  }

  function togglePlayback() {
    if ((audio.paused || audio.ended) && !playbackDownload) play();
    else {
      playbackAttempt++;
      cancelPlaybackDownload();
      showError();
      audio.pause();
    }
  }

  for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, syncPlayback);
  for (const event of ['timeupdate', 'loadedmetadata', 'durationchange', 'emptied']) audio.addEventListener(event, syncTime);
  audio.addEventListener('ended', () => {
    const next = visible.find(i => i > index);
    if (next !== undefined) select(next, true);
  });

  function bindTrackLink(link, i) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (i === index) togglePlayback();
      else select(i, true);
    });
  }
  tracks.forEach(bindTrackLink);
  stack.forEach(bindTrackLink);
  toggles.forEach(toggle => toggle.addEventListener('click', togglePlayback));
  previousButton.addEventListener('click', () => {
    if (audio.currentTime > 3 && visible.includes(index)) audio.currentTime = 0;
    else select(adjacentTrack(-1), !audio.paused);
  });
  nextButton.addEventListener('click', () => select(adjacentTrack(1), !audio.paused));
  search.addEventListener('input', filterTracks);
  for (const key of Object.keys(filters)) {
    const attribute = `data-player-${key}`;
    const chips = player.querySelectorAll(`[${attribute}]`);
    for (const button of chips) {
      button.addEventListener('click', () => {
        filters[key] = button.getAttribute(attribute);
        chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip === button)));
        filterTracks();
      });
    }
  }
  for (const button of player.querySelectorAll('[data-player-artist-filter]')) {
    button.addEventListener('click', () => {
      search.value = button.dataset.playerArtistFilter;
      filterTracks();
      search.focus();
    });
  }
  seek.addEventListener('input', async () => {
    if (seek.disabled || playbackDownload) return;
    const position = Number(seek.value);
    if (seekDownload) {
      seekDownload.position = position;
      return;
    }

    if (audio.seekable.length && audio.seekable.end(audio.seekable.length - 1) >= position) {
      audio.currentTime = position;
      syncTime();
      return;
    }

    // Some hosts serve an MP3 without byte ranges. Download it only when seeking needs it.
    const download = { controller: new AbortController(), position };
    seekDownload = download;
    showError('Preparing to seek…');
    try {
      const blob = await fetchTrack(download.controller.signal);
      if (seekDownload !== download) return;
      const resume = !audio.paused;
      useBufferedTrack(blob, download.position);
      showError();
      if (resume) play();
    } catch {
      if (seekDownload === download) showError('Seeking is temporarily unavailable. The track can still play.');
    } finally {
      if (seekDownload === download) seekDownload = undefined;
    }
  });
  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
  audio.addEventListener('volumechange', () => { volume.value = audio.volume; });

  audio.controls = false;
  audio.hidden = true;
  for (const element of player.querySelectorAll('[data-player-toggle], [data-player-transport], [data-player-seek], [data-player-volume], [data-player-filters]')) {
    element.hidden = false;
  }
  syncTime();
  syncPlayback();
}
