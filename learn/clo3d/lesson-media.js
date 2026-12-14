// Keep long lessons responsive: load each video poster only as it approaches the viewport.
(() => {
  const videos = [...document.querySelectorAll('video[data-poster]')];
  const showPoster = video => {
    video.poster = video.dataset.poster;
    delete video.dataset.poster;
  };

  if (!('IntersectionObserver' in window)) {
    videos.forEach(showPoster);
    return;
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      showPoster(entry.target);
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '700px 0px' });

  videos.forEach(video => observer.observe(video));
})();
