(() => {
  const clip = document.getElementById('snow-example');
  if (!clip) return;
  const video = clip.querySelector('video');
  const transport = clip.querySelector('.dm-transport');
  const frames = clip.querySelectorAll('[data-time]');

  function markFrame() {
    for (const frame of frames) {
      const selected = video.paused && Math.abs(video.currentTime - Number(frame.dataset.time)) < 0.05;
      if (selected) frame.setAttribute('aria-current', 'true');
      else frame.removeAttribute('aria-current');
    }
  }
  for (const frame of frames) {
    frame.addEventListener('click', () => {
      video.pause();
      video.currentTime = Number(frame.dataset.time);
    });
  }
  video.addEventListener('seeked', markFrame);
  video.addEventListener('play', markFrame);
  video.addEventListener('pause', markFrame);
  transport.hidden = false;
})();
