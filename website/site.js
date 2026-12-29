// Moves the page: dogs' ears and eyes, the collar tags, the approval window and the pipeline.
// Everything is drawn from numbers in this file, so nothing here waits for the network.
{
  const $ = (selector, from = document) => from.querySelector(selector);
  const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- One loop for everything that moves. It stops as soon as nothing does.
  const movers = [];
  let frame = 0, last = 0;
  const wake = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
  function tick(now) {
    frame = 0;
    const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
    last = now;
    let busy = false;
    for (const move of movers) if (move(dt)) busy = true;
    if (busy) frame = requestAnimationFrame(tick);
  }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  calm.addEventListener('change', wake);

  // ---- Dogs. Each part of an ear has three poses: hanging down (-1), folded (0) and up (1).
  const POSES = {
    ear: [
      'M26 12.3C19.5 7.8 12 10 8.6 16.8C5 24 3.3 33.5 5.2 39.3C6.5 43.3 11 43.8 13.6 40.3C17 35.7 17.3 30.3 18.8 25.7C20.1 21.7 23.3 20 26 18C28.3 16.2 28.2 13.8 26 12.3Z',
      'M27 12C23 6.5 14 4.5 9.3 8.6C5 12.5 4.2 21.5 6 28.5C6.9 31.7 10.2 32 12 29.3C13.75 26.65 16 24.32 18.48 22.32C20.95 20.32 23.65 18.65 26.3 17.3C28.2 16.2 28.3 13.8 27 12Z',
      'M27 14.5C25.5 11 23 7.8 19.5 5.9C16 4 12.2 2.6 10.2 4.4C8.4 6 8.3 8.6 8.6 11C9 15 10.6 19.8 12.2 22.4C12.8 23.6 13.3 24.7 14 25.4C18.5 22 22.8 18.2 27 14.5Z'
    ],
    shade: [
      'M27.4 14.3C27.7 15.7 27.3 17 26 18C23.3 20 20.1 21.7 18.8 25.7C17.3 30.3 17 35.7 13.6 40.3C12.5 41.8 11 42.6 9.5 42.6C13 36 12.5 29 15 23C17 18.3 21.5 15.5 27.4 14.3Z',
      'M27.3 12.6C28.2 14.3 27.9 16.4 26.3 17.3C23.65 18.65 20.95 20.32 18.48 22.32C16 24.32 13.75 26.65 12 29.3C10.9 31 9.2 31.5 7.9 30.9C8.95 27.7 11.22 24.23 14.52 21C17.82 17.77 22.15 14.8 27.3 12.6Z',
      'M27 14.5C22.8 18.2 18.5 22 14 25.4C13.3 24.7 12.8 23.6 12.2 22.4C10.6 19.8 9 15 8.6 11C8.4 9 8.4 7.5 9 6C9.6 11 11.5 16.5 14.5 20.5C18.5 19 23 16.8 27 14.5Z'
    ],
    light: [
      'M12.5 15.5C9.2 20 7.3 27 7.3 32.5C8.7 26 11 19.5 16.5 13.5C15 13.5 13.6 14.2 12.5 15.5Z',
      'M11 10.5C8 13.5 7.3 18 7.6 22C9 17.5 12.5 12.5 17.5 9C15 8.5 12.5 9 11 10.5Z',
      'M20 7.4C16.5 5 12.8 4 11.3 5.2C13.5 5.6 17 7.6 20.5 10.4C21 9.4 20.7 8.2 20 7.4Z'
    ]
  };
  const numbers = (path) => path.match(/-?\d*\.?\d+/g).map(Number);
  for (const part in POSES) POSES[part] = POSES[part].map(numbers);

  function shape(part, pose) {
    const from = POSES[part][1], to = POSES[part][pose < 0 ? 0 : 2], far = Math.abs(pose);
    let path = '';
    for (let i = 0; i < from.length; i += 1) {
      path += (i === 0 ? 'M' : (i - 2) % 6 === 0 ? 'C' : ' ') + (from[i] + (to[i] - from[i]) * far).toFixed(2);
    }
    return path + 'Z';
  }

  const parts = $('#dog');
  const dogs = $$('.dog').map((el) => {
    // Give this dog ears of its own in place of the shared drawing.
    el.replaceChildren(...[...parts.children].map((child) => child.cloneNode(true)));
    const rest = el.dataset.dog.split(' ').map(Number);
    const ears = $$('[data-ear]', el).map((ear, i) => ({
      pose: rest[i], speed: 0, drawn: 9,
      shapes: $$('[data-part]', ear).filter((part) => part.dataset.part in POSES),
      inner: $('[data-part=inner]', ear), cast: $('[data-part=cast]', ear),
    }));
    return { el, rest, ears, stars: $$('.stars', el), eyes: $$('.eye', el), near: false, up: -1 };
  });
  const byElement = new Map(dogs.map((dog) => [dog.el, dog]));

  // Only dogs on or near the screen are measured and drawn.
  const watcher = new IntersectionObserver((seen) => {
    for (const { target, isIntersecting } of seen) {
      byElement.get(target).near = isIntersecting;
      target.classList.toggle('near', isIntersecting);
    }
    wake();
  }, { rootMargin: '25% 0px' });
  for (const dog of dogs) watcher.observe(dog.el);

  // How far something has come into view: 0 as it enters from below, 1 when it is well on screen.
  function progress(el) {
    const tall = innerHeight, box = el.getBoundingClientRect(), end = document.documentElement.scrollHeight - tall;
    if (end < 100) return 0;
    const middle = box.top + scrollY + box.height / 2;
    let from = middle - tall * 0.9, to = middle - tall * 0.5;
    if (from < 0) { from = 0; to = Math.max(to, tall * 0.3); }
    if (to > end) { to = end; from = Math.min(from, to - tall * 0.3); }
    const x = clamp((scrollY - from) / (to - from), 0, 1);
    return x * x * (3 - 2 * x);
  }

  movers.push((dt) => {
    let busy = false;
    const seen = dogs.filter((dog) => dog.near);
    const heights = seen.map((dog) => (calm.matches ? 0 : progress(dog.el))); // measure first, then draw
    seen.forEach((dog, n) => {
      const up = heights[n];
      if (up !== dog.up) {
        dog.up = up;
        for (const star of dog.stars) { star.style.opacity = up; star.style.display = up > 0.01 ? 'inline' : 'none'; }
      }
      dog.ears.forEach((ear, i) => {
        const goal = dog.rest[i] + (1 - dog.rest[i]) * up;
        if (calm.matches) { ear.pose = goal; ear.speed = 0; } else {
          ear.speed += ((goal - ear.pose) * (i ? 150 : 190) - ear.speed * 15) * dt;
          ear.pose += ear.speed * dt;
          if (Math.abs(goal - ear.pose) < 0.002 && Math.abs(ear.speed) < 0.01) { ear.pose = goal; ear.speed = 0; } else busy = true;
        }
        const pose = clamp(ear.pose, -1.1, 1.14);
        if (pose === ear.drawn) return;
        ear.drawn = pose;
        for (const part of ear.shapes) part.setAttribute('d', shape(part.dataset.part, pose));
        ear.inner.setAttribute('opacity', clamp((pose - 0.45) / 0.55, 0, 1).toFixed(2));
        ear.cast.setAttribute('opacity', Math.max(0, 0.1 * (1 - Math.abs(pose))).toFixed(3));
      });
    });
    return busy;
  });

  // ---- The name in the footer comes in like a title card. The letters rise, the dog pops up and takes
  // hold, and the ball bounces in to finish the word. Then the ball hops now and then, and the dog
  // glances at it and wags. It runs on its own time, not with the scroll, so it stays smooth.
  const sign = $('#sign'), ball = $('#ball'), hop = $('i', ball), spin = $('svg', ball);
  const glance = $$('.eye', sign), tail = $('.tail', sign);
  let playing = [];
  const move = (el, frames, options) => playing.push(el.animate(frames, { fill: 'backwards', ...options }));
  const at = (offset, up, wide = 1, high = 1, easing = 'ease-out') => ({ offset, easing, transform: `translateY(${-up}em) scale(${wide}, ${high})` });
  const look = (offset, x, y) => ({ offset, easing: 'ease-out', transform: `translate(${x}px, ${y}px)` });
  const wag = (offset, turn) => ({ offset, easing: 'ease-in-out', transform: `rotate(${turn}deg)` });
  const turned = (offset, turn) => ({ offset, transform: `rotate(${turn}deg)` });
  const across = (offset, x) => ({ offset, transform: `translateX(${x}em)` });
  const rise = (from) => [{ transform: `translateY(${from})`, opacity: 0 }, { offset: 0.25, opacity: 1 }, { transform: 'translateY(0)', opacity: 1 }];

  function rest() {
    for (const one of playing) one.cancel();
    playing = [];
  }
  function title() {
    rest();
    const settle = 'cubic-bezier(.2,1.3,.4,1)';
    $$('.l', sign).forEach((letter, i) => move(letter, rise('340px'), { duration: 620, delay: i * 70, easing: settle }));
    move($('.dog', sign), rise('.8em'), { duration: 560, delay: 700, easing: settle });
    $$('.paw', sign).forEach((paw, i) => move(paw, rise('-.12em'), { duration: 260, delay: 1130 + i * 90, easing: 'ease-in' }));
    bounce(1350);
  }
  function bounce(delay) {
    const come = { duration: 1700, delay }, again = { duration: 3000, delay: delay + 2300, iterations: Infinity, fill: 'none' };
    // It hits the top of the last letter, hops over it and drops into its place.
    move(ball, [across(0, 1.15), across(0.28, 0.41), across(0.58, 0), across(1, 0)], come);
    move(spin, [turned(0, 266), turned(0.58, 0), turned(1, 0)], come);
    move(hop, [
      at(0, 0.95, 1, 1, 'ease-in'), at(0.28, 0.495, 1.05, 0.93), at(0.4, 0.72, 1, 1, 'ease-in'), at(0.58, 0, 1.08, 0.9),
      at(0.7, 0.16, 1, 1, 'ease-in'), at(0.82, 0, 1.04, 0.95), at(0.89, 0.04, 1, 1, 'ease-in'), at(0.96, 0), at(1, 0),
    ], come);
    // Half a turn of the ball looks the same, so this can repeat for ever.
    move(spin, [turned(0, 0), turned(0.06, 0), turned(0.3, -180), turned(1, -180)], again);
    move(hop, [
      at(0, 0), at(0.06, 0, 1.07, 0.9), at(0.18, 0.24, 0.98, 1.03, 'ease-in'), at(0.3, 0, 1.07, 0.91),
      at(0.37, 0.06, 1, 1, 'ease-in'), at(0.44, 0, 1.02, 0.97), at(0.48, 0), at(1, 0),
    ], again);
    move(tail, [wag(0, 0), wag(0.5, 0), wag(0.6, 9), wag(0.68, -7), wag(0.76, 9), wag(0.84, -7), wag(0.92, 5), wag(1, 0)], come);
    move(tail, [wag(0, 0), wag(0.1, 8), wag(0.17, -6), wag(0.24, 8), wag(0.31, -6), wag(0.38, 7), wag(0.46, 0), wag(1, 0)], again);
    for (const eye of glance) {
      move(eye, [look(0, 1.1, -1), look(0.28, 1.2, -0.7), look(0.58, 1.2, 0.8), look(0.7, 1.2, 0.2), look(0.88, 1.1, 0.8), look(1, 0, 0)], come);
      move(eye, [look(0, 0, 0), look(0.06, 1.2, 0.7), look(0.18, 1.2, -0.2), look(0.3, 1.2, 0.8), look(0.46, 1.1, 0.7), look(0.56, 0, 0), look(1, 0, 0)], again);
    }
  }
  ball.addEventListener('click', () => { if (!calm.matches) { rest(); bounce(0); } });
  new IntersectionObserver(([entry]) => {
    if (calm.matches) { rest(); sign.classList.remove('waiting'); return; }
    if (!entry.isIntersecting) {
      rest();
      sign.classList.add('waiting');
    } else if (!playing.length && entry.intersectionRatio >= 0.3) {
      sign.classList.remove('waiting');
      title();
    }
  }, { threshold: [0, 0.3] }).observe(sign);

  // ---- The approval window on the first screen
  const host = byElement.get($('#host'));
  const answers = {
    ask: { title: 'An agent wants to change data', rest: [0, 0], says: 'The Tabrador dog, waiting for your answer' },
    preview: { title: 'Preview of an agent’s change', rest: [1, 0], says: 'The Tabrador dog, one ear up, watching' },
    saved: { title: 'Tabrador', rest: [0.3, 0.3], lick: 1, says: 'The Tabrador dog with its tongue out, pleased' },
    denied: { title: 'Tabrador', rest: [-1, -1], says: 'The Tabrador dog with its ears down' },
  };
  $('#ask').addEventListener('click', (event) => {
    const button = event.target.closest('[data-go]');
    if (!button) return;
    const step = button.dataset.go, { title, rest, lick = 0, says } = answers[step];
    for (const el of $$('.step')) el.classList.toggle('on', el.dataset.step === step);
    $('#ask-title').textContent = title;
    host.rest = rest;
    host.el.style.setProperty('--lick', lick);
    host.el.setAttribute('aria-label', says);
    $(`.step[data-step=${step}] button`).focus({ preventScroll: true });
    wake();
  });

  // ---- The pipeline: switch a stage off and the ones after it work with what is left.
  const orders = [
    [1284, 'Chennai', 'shipped', 1249], [1283, 'Kochi', 'shipped', 399.5], [1282, 'Chennai', 'shipped', 75], [1281, 'Bengaluru', 'cancelled', 2100],
    [1280, 'Bengaluru', 'shipped', 640.25], [1279, 'Chennai', 'paid', 980], [1278, 'Kochi', 'shipped', 129], [1277, 'Madurai', 'shipped', 455.75],
  ].map(([number, city, status, total]) => ({ number, city, status, total }));
  const run = [
    (docs) => docs.filter((doc) => doc.status === 'shipped'),
    (docs) => {
      const cities = new Map();
      for (const { city, total } of docs) {
        const sum = cities.get(city) || { _id: city, orders: 0, total: 0 };
        sum.orders += 1; sum.total += total;
        cities.set(city, sum);
      }
      return [...cities.values()];
    },
    (docs) => [...docs].sort((a, b) => b.total - a.total),
  ];
  const line = (doc) => (doc._id
    ? `{ _id: "${doc._id}", orders: ${doc.orders}, total: ${doc.total} }`
    : `{ number: ${doc.number}, city: "${doc.city}", total: ${doc.total} }`);
  const rows = $$('.stage-row');
  function flow() {
    let docs = orders;
    rows.forEach((row, i) => {
      const on = $('.switch', row).getAttribute('aria-checked') === 'true';
      if (on) docs = run[i](docs);
      const more = docs.length - 3;
      const lines = on ? docs.slice(0, 3).map(line).concat(more > 0 ? `and ${more} more` : []) : [];
      $('.count', row).textContent = on ? `${docs.length} documents after this stage` : 'Off. It is not a part of the command.';
      $('.out', row).replaceChildren(...lines.map((text) => Object.assign(document.createElement('li'), { textContent: text })));
    });
  }
  $('#stages').addEventListener('click', (event) => {
    const button = event.target.closest('.switch');
    if (!button) return;
    button.setAttribute('aria-checked', button.getAttribute('aria-checked') !== 'true');
    flow();
  });

  // ---- The collar: tags swing like bells, ring when pressed and choose the answer.
  const list = $('.tags'), pointer = $('.pointer'), wearer = byElement.get($('#wearer'));
  const tags = $$('[role=tab]', list).map((el) => ({ el, answer: $('#' + el.getAttribute('aria-controls')), angle: 0, speed: 0 }));
  let chosen = 0, loud = true, sound = null, listNear = false, lastY = scrollY, gaze = null;
  new IntersectionObserver(([entry]) => { listNear = entry.isIntersecting; wake(); }, { rootMargin: '20% 0px' }).observe(list);

  // Four quiet tones make a small bell, with a note for each tag. Nothing is downloaded.
  function chime(i) {
    if (!loud || !window.AudioContext) return;
    sound = sound || new AudioContext();
    if (sound.state === 'suspended') sound.resume();
    const note = [1046.5, 1174.7, 1318.5, 1568, 1760][i], out = sound.createGain();
    out.gain.value = 0.05;
    out.connect(sound.destination);
    for (const [wait, strike] of [[0, 1], [0.09, 0.45]]) {
      for (const [pitch, level, long] of [[1, 1, 0.9], [2.76, 0.5, 0.5], [5.4, 0.25, 0.25], [8.93, 0.12, 0.12]]) {
        const tone = sound.createOscillator(), fade = sound.createGain(), at = sound.currentTime + wait;
        tone.frequency.value = note * pitch;
        fade.gain.setValueAtTime(0.0001, at);
        fade.gain.exponentialRampToValueAtTime(level * strike, at + 0.004);
        fade.gain.exponentialRampToValueAtTime(0.0001, at + long);
        tone.connect(fade); fade.connect(out);
        tone.start(at); tone.stop(at + long + 0.02);
      }
    }
  }

  function choose(i) {
    chime(i);
    const from = chosen;
    chosen = i;
    tags.forEach((tag, n) => {
      const on = n === i;
      tag.el.setAttribute('aria-selected', on);
      tag.el.tabIndex = on ? 0 : -1;
      tag.answer.classList.toggle('on', on);
      tag.speed += on ? (i < from ? -6 : 6) : (n < i ? -2.2 : 2.2) / Math.abs(n - i);
    });
    for (const ear of wearer.ears) ear.speed += 7;
    if (!calm.matches) tags[i].answer.animate([{ transform: 'translateY(16px)', opacity: 0 }, {}], { duration: 360, easing: 'cubic-bezier(.2,.75,.25,1)' });
    wake();
  }
  tags.forEach((tag, i) => {
    tag.el.addEventListener('click', () => choose(i));
    tag.el.addEventListener('pointerenter', () => { tag.speed += tag.angle < 0 ? -1.1 : 1.1; wake(); });
  });
  list.addEventListener('keydown', (event) => {
    const to = { ArrowRight: chosen + 1, ArrowLeft: chosen - 1, Home: 0, End: tags.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    choose((to + tags.length) % tags.length);
    tags[chosen].el.focus({ preventScroll: true });
  });

  movers.push((dt) => {
    const pushed = clamp(lastY - scrollY, -60, 60);
    lastY = scrollY;
    if (!listNear) return false;
    let busy = false;
    const wide = innerWidth >= 760;
    const home = pointer.parentElement.getBoundingClientRect(), eyes = wearer.el.getBoundingClientRect();
    const tag = tags[chosen].el, at = list.getBoundingClientRect().left + tag.offsetLeft + tag.offsetWidth / 2;
    tags.forEach((one, i) => {
      if (calm.matches) { one.angle = 0; one.speed = 0; } else {
        one.speed += pushed * 0.012 * (i % 2 ? -1 : 1) * (1 + i * 0.12);
        one.speed = clamp(one.speed + (-62 * Math.sin(one.angle) - 2.1 * one.speed) * dt, -7, 7);
        one.angle += one.speed * dt;
        if (Math.abs(one.angle) < 0.002 && Math.abs(one.speed) < 0.02) { one.angle = 0; one.speed = 0; } else busy = true;
      }
      const slack = !wide && i > 2 ? 0.4 : 0.62; // tags on a long strap swing less
      one.el.style.transform = one.angle ? `rotate(${(one.angle * 57.3 * slack).toFixed(2)}deg)` : '';
    });
    // The answer's pointer and the dog's eyes follow the chosen tag.
    const x = clamp((at - eyes.left - eyes.width / 2) / (innerWidth * 0.3), -1.25, 1.25), left = at - home.left - 16;
    if (!gaze || calm.matches) gaze = { x, left };
    const ease = 1 - Math.exp(-dt * 11);
    gaze.x += (x - gaze.x) * ease;
    gaze.left += (left - gaze.left) * ease;
    if (Math.abs(x - gaze.x) > 0.01 || Math.abs(left - gaze.left) > 0.4) busy = true; else gaze = { x, left };
    for (const eye of wearer.eyes) eye.setAttribute('transform', `translate(${gaze.x.toFixed(2)} .7)`);
    pointer.style.left = gaze.left.toFixed(1) + 'px';
    return busy;
  });

  const mute = $('#sound');
  mute.hidden = !window.AudioContext;
  mute.addEventListener('click', () => {
    loud = !loud;
    mute.classList.toggle('muted', !loud);
    $('span', mute).textContent = loud ? 'Bell sound is on' : 'Bell sound is off';
    chime(chosen);
  });

  wake();
}
