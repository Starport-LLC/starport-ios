// Two local clips, alternating with a decoded-frame crossfade. No audio or tracking.
(() => {
  const layer=document.createElement('div');layer.className='wallet-cinema';layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<video muted playsinline preload="none" tabindex="-1" disablepictureinpicture></video><video muted playsinline preload="none" tabindex="-1" disablepictureinpicture></video>';
  document.body.prepend(layer);
  const films = [...layer.querySelectorAll('video')];
  const sources = ['assets/starport-flight.mp4', 'assets/starport-orbit.mp4'];
  let active = 0, started = false, suspended = true;
  let mixing = false, ready = false, progress = 0, previous = 0, frameId = 0;
  const fadeSeconds = 2.4;
  const leadIn = .6, tailOut = 1.2;
  const startTime = video => Number.isFinite(video.duration) ? Math.min(leadIn,video.duration*.1) : 0;
  const endTime = video => video.duration - Math.min(tailOut,video.duration*.12);
  films.forEach(video => { video.muted = true; video.defaultMuted = true; });
  function play(video) {
    return video.play().catch(() => { /* Autoplay denied: retain a still frame and offer Play. */
      if (!suspended) { suspended = true; films.forEach(v => v.pause()); layer.dataset.playback='blocked'; }
    });
  }
  function startNext() {
    if (mixing || suspended) return;
    mixing = true; ready = false; progress = 0;
    const incoming = films[1-active];
    incoming.currentTime = startTime(incoming);
    // Begin fading only after the incoming video has a frame to show.
    incoming.addEventListener('playing', () => { ready = true; previous = performance.now(); }, {once:true});
    play(incoming);
  }
  function tick(now) {
    frameId = 0;
    if (suspended) return;
    const elapsed = Math.min((now-previous)/1000, .1); previous = now;
    const outgoing = films[active], incoming = films[1-active];
    if (!mixing && Number.isFinite(outgoing.duration) && outgoing.duration > 0 && endTime(outgoing)-outgoing.currentTime <= Math.min(fadeSeconds,outgoing.duration/3)) startNext();
    if (mixing && ready && incoming.readyState >= 3) {
      progress = Math.min(1,progress+elapsed/fadeSeconds);
      const blend = progress*progress*(3-2*progress);
      // Keep the outgoing image opaque underneath; fade the incoming on top.
      outgoing.style.zIndex = '0'; incoming.style.zIndex = '1';
      outgoing.style.opacity = '1'; incoming.style.opacity = String(blend);
      if (progress === 1) { outgoing.pause(); outgoing.style.opacity='0'; active=1-active; mixing=false; ready=false; }
    }
    frameId=requestAnimationFrame(tick);
  }
  function sync(stop) {
    if (stop) { suspended=true; films.forEach(v=>v.pause()); cancelAnimationFrame(frameId);frameId=0;return; }
    suspended=false;
    if (!started) {
      started=true;
      films.forEach((video,i)=>{video.addEventListener('loadedmetadata',()=>{video.currentTime=startTime(video);},{once:true});video.src=sources[i];video.preload='auto';video.load();video.style.opacity=i===0?'1':'0';});
    }
    play(films[active]);
    if(mixing) play(films[1-active]);
    previous=performance.now();
    if(!frameId)frameId=requestAnimationFrame(tick);
  }
  const backgroundButton = document.createElement('button');
  backgroundButton.id = 'background-toggle';
  backgroundButton.className = 'motion-toggle';
  backgroundButton.type = 'button';
  document.getElementById('motion-toggle')?.before(backgroundButton);
  let backgroundOff = localStorage.getItem('starport_background_off') === 'true';
  function applyBackground() {
    document.documentElement.classList.toggle('background-off', backgroundOff);
    backgroundButton.textContent = backgroundOff ? 'Background off' : 'Background on';
    backgroundButton.setAttribute('aria-pressed', String(!backgroundOff));
    backgroundButton.title = 'Switch between astronaut background and Starport gyroscope';
  }
  backgroundButton.addEventListener('click', () => {
    backgroundOff = !backgroundOff;
    localStorage.setItem('starport_background_off', String(backgroundOff));
    applyBackground();
  });
  applyBackground();
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>sync(backgroundOff || document.hidden || preference.matches || document.documentElement.classList.contains('motion-paused'));
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',update);
  preference.addEventListener('change',update);
  films.forEach(video=>video.addEventListener('ended',()=>{if(video===films[active])startNext();}));
  update();
})();
