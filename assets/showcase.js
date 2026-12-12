// The video, captions and image links also work without this enhancement.
(() => {
  const player = document.querySelector('.demo-video video');
  const chapters = document.querySelector('.chapters');
  const cover = document.querySelector('.demo-play');
  if (player && chapters && cover) {
    function revealControls() {
      cover.hidden = true;
      player.controls = true;
    }
    function playAt(seconds) {
      revealControls();
      player.currentTime = seconds;
      player.play().catch(() => player.focus({preventScroll: true}));
    }
    cover.addEventListener('click', () => {
      playAt(0);
      player.focus({preventScroll: true});
    });
    player.addEventListener('play', revealControls, {once: true});
    if (player.paused && !player.currentTime) {
      player.controls = false;
      cover.hidden = false;
    }

    const cues = Array.from(chapters.querySelectorAll('button[data-start]'));
    const highlight = () => {
      let active = cues[0];
      for (const cue of cues) {
        if (player.currentTime < Number(cue.dataset.start)) break;
        active = cue;
      }
      for (const cue of cues) {
        if (cue === active) cue.setAttribute('aria-current', 'true');
        else cue.removeAttribute('aria-current');
      }
    };
    for (const cue of cues) {
      cue.addEventListener('click', () => {
        playAt(Number(cue.dataset.start));
        const rect = player.getBoundingClientRect();
        if (rect.top < 64 || rect.bottom > window.innerHeight) {
          player.scrollIntoView({block: 'center'});
        }
      });
    }
    player.addEventListener('timeupdate', highlight);
    player.addEventListener('seeked', highlight);
    chapters.hidden = false;
  }

  const toolbar = document.querySelector('.gallery-tools');
  if (!toolbar) return;
  const buttons = Array.from(toolbar.querySelectorAll('[aria-controls]'));
  const groups = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const [prev, next] = toolbar.querySelectorAll('.gallery-steps button');
  let current;
  function updateSteps() {
    prev.disabled = current.scrollLeft <= 1;
    next.disabled = current.scrollLeft + current.clientWidth >= current.scrollWidth - 1;
  }
  function select(index) {
    current = groups[index];
    groups.forEach((group, i) => {
      group.hidden = i !== index;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
    updateSteps();
  }
  function move(direction) {
    const [first, second] = current.children;
    const step = second.offsetLeft - first.offsetLeft;
    current.scrollBy({left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  groups.forEach(group => group.addEventListener('scroll', updateSteps, {passive: true}));
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  window.addEventListener('resize', updateSteps);
  select(0);
  toolbar.hidden = false;
})();
