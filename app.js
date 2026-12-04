const checklistData = [
  { id: 'day1', text: 'Day 1: Setup local vector DB' },
  { id: 'day2', text: 'Day 2: Integrate Gemma 4 API' },
  { id: 'day3', text: 'Day 3: Configure Tailscale mesh' },
  { id: 'day4', text: 'Day 4: Finalize CoS automation' }
];

// --- LLM Router Logic ---
const routerInput = document.getElementById('router-input');
const tierCards = document.querySelectorAll('.tier-card[data-tier]');

function updateRouter() {
  const val = routerInput.value.toLowerCase();
  
  // Reset all cards
  tierCards.forEach(c => c.classList.remove('active'));

  if (val.length === 0) return;

  // Simple heuristic for simulation
  if (val.includes('hello') || val.includes('hi') || val.includes('time')) {
    // Tier 1: Fast/Simple
    tierCards[0].classList.add('active');
  } else if (
    val.length > 50 || 
    ['physics', 'calculus', 'proof', 'debug', 'async', 'essay', 'plan', 'analyze', 'deep'].some(word => val.includes(word))
  ) {
    // Tier 3: Complex/Deep reasoning
    tierCards[2].classList.add('active');
  } else {
    // Tier 2: Balanced
    tierCards[1].classList.add('active');
  }
}

routerInput.addEventListener('input', updateRouter);

// --- TTS Logic ---
let synth = window.speechSynthesis;
let currentVoiceProfile = 'chatterbox_natural';

function setVoice(profile, defaultSpeed) {
  currentVoiceProfile = profile;
  const slider = document.getElementById('tts-speed-slider');
  slider.value = defaultSpeed;
  updateSpeedDisplay();
}

function updateSpeedDisplay() {
  const slider = document.getElementById('tts-speed-slider');
  document.getElementById('speed-val').innerText = parseFloat(slider.value).toFixed(2);
}

function previewTTS() {
  if (synth.speaking) synth.cancel();
  
  const text = document.getElementById('tts-input').value;
  const speed = parseFloat(document.getElementById('tts-speed-slider').value);
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = speed;

  // Attempt to find a British voice for Kokoro profile
  if (currentVoiceProfile === 'kokoro_british') {
    const voices = synth.getVoices();
    const britishVoice = voices.find(v => v.lang.startsWith('en-GB'));
    if (britishVoice) utterance.voice = britishVoice;
  }

  synth.speak(utterance);
}

function stopTTS() {
  synth.cancel();
}

// Speed slider listener
document.getElementById('tts-speed-slider').addEventListener('input', updateSpeedDisplay);

// --- Checklist Logic ---
const checklistContainer = document.getElementById('checklist-container');

function initChecklist() {
  const savedState = JSON.parse(localStorage.getItem('cos_checklist') || '{}');
  
  checklistContainer.innerHTML = '';
  checklistData.forEach(item => {
    const isChecked = !!savedState[item.id];
    const div = document.createElement('div');
    div.className = 'checklist-item';
    div.innerHTML = `
      <input type="checkbox" id="${item.id}" ${isChecked ? 'checked' : ''}>
      <label for="${item.id}" class="${isChecked ? 'checked-text' : ''}">${item.text}</label>
    `;
    
    const checkbox = div.querySelector('input');
    const label = div.querySelector('label');

    checkbox.addEventListener('change', () => {
      const newState = JSON.parse(localStorage.getItem('cos_checklist') || '{}');
      newState[item.id] = checkbox.checked;
      localStorage.setItem('cos_checklist', JSON.stringify(newState));
      
      if (checkbox.checked) {
        label.classList.add('checked-text');
      } else {
        label.classList.remove('checked-text');
      }
    });

    checklistContainer.appendChild(div);
  });
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
  initChecklist();
  // Pre-load voices for TTS logic
  window.speechSynthesis.getVoices();
});
