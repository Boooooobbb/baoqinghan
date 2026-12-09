(() => {
  const card = document.querySelector('.pet-card');
  if (!card) return;

  const key = 'baoqinghan-pet-v1';
  const defaults = { full: 70, joy: 75, energy: 80, updated: Date.now() };
  const clamp = value => Math.max(0, Math.min(100, value));
  let pet = { ...defaults };

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && ['full', 'joy', 'energy', 'updated'].every(k => Number.isFinite(saved[k]))) {
      pet = { full: clamp(saved.full), joy: clamp(saved.joy), energy: clamp(saved.energy), updated: Math.min(Date.now(), saved.updated) };
    }
  } catch (_) { /* The companion still works when storage is unavailable. */ }

  const stage = card.querySelector('.pet-stage');
  const speech = document.getElementById('pet-speech');
  const mood = document.getElementById('pet-mood');
  const labels = {
    full: [document.getElementById('pet-full'), document.getElementById('pet-full-value')],
    joy: [document.getElementById('pet-joy'), document.getElementById('pet-joy-value')],
    energy: [document.getElementById('pet-energy'), document.getElementById('pet-energy-value')]
  };

  function advance() {
    const now = Date.now();
    const hours = Math.max(0, Math.min(24 * 30, (now - pet.updated) / 3600000));
    pet.full = clamp(pet.full - hours * 2);
    pet.joy = clamp(pet.joy - hours * 1.2);
    pet.energy = clamp(pet.energy - hours * 1.4);
    pet.updated = now;
  }

  function save() {
    try { localStorage.setItem(key, JSON.stringify(pet)); } catch (_) { /* Keep the current session interactive. */ }
  }

  function render(message) {
    const state = pet.energy < 25 ? 'sleepy' : pet.full < 25 ? 'hungry' : pet.joy < 25 ? 'lonely' : 'happy';
    const words = {
      sleepy: ['有点困', '呼……借我打个盹。'],
      hungry: ['肚子饿了', '喵，肚子在咕咕叫。'],
      lonely: ['想找你玩', '可以陪我玩一会儿吗？'],
      happy: ['心情不错', '喵，今天也一起发呆吗？']
    };
    stage.dataset.mood = state;
    mood.textContent = words[state][0];
    speech.textContent = message || words[state][1];
    for (const [name, [meter, output]] of Object.entries(labels)) {
      const value = Math.round(pet[name]);
      meter.value = value;
      meter.textContent = String(value);
      output.value = String(value);
      output.textContent = String(value);
    }
  }

  advance();
  render();
  save();

  const actions = {
    feed: { full: 22, joy: 4, energy: 0, message: '好吃！谢谢你喵。' },
    play: { full: -6, joy: 20, energy: -12, message: '再来一次！喵呜～' },
    rest: { full: -5, joy: 2, energy: 25, message: '睡醒啦，伸个懒腰。' }
  };
  card.querySelectorAll('[data-pet-action]').forEach(button => {
    button.addEventListener('click', () => {
      advance();
      const action = actions[button.dataset.petAction];
      if (!action) return;
      for (const name of ['full', 'joy', 'energy']) pet[name] = clamp(pet[name] + action[name]);
      render(action.message);
      save();
      stage.classList.remove('is-playing');
      void stage.offsetWidth;
      stage.classList.add('is-playing');
      window.setTimeout(() => stage.classList.remove('is-playing'), 950);
    });
  });
  window.setInterval(() => { advance(); render(); save(); }, 60000);
})();
