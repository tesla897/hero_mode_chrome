const HERO_DURATION_SECONDS = 90 * 60; // 25 minutes for a proper focus session

const heroBtn = document.getElementById('hero-btn');
const timerDiv = document.getElementById('timer');

function formatTime(secs) {
    const h = Math.floor(secs / 3600).toString().padStart(2, '0');
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
}

let timerInterval = null;

function playAlarm() {
    // Simple beep using Web Audio API
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 880;
    g.gain.value = 0.1;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    setTimeout(() => {
        o.stop();
        ctx.close();
    }, 1200);
}

heroBtn.addEventListener('click', () => {
    heroBtn.style.display = 'none';
    timerDiv.style.display = 'block';
    let secondsLeft = HERO_DURATION_SECONDS;
    timerDiv.textContent = formatTime(secondsLeft);
    document.title = formatTime(secondsLeft) + ' - Hero Mode';
    chrome.runtime.sendMessage({ heroMode: 'on' });
    timerInterval = setInterval(() => {
        secondsLeft--;
        timerDiv.textContent = formatTime(secondsLeft);
        document.title = formatTime(secondsLeft) + ' - Hero Mode';
        if (secondsLeft <= 0) {
            clearInterval(timerInterval);
            timerDiv.textContent = "Time's up!";
            document.title = "Hero Mode Complete!";
            playAlarm();
            chrome.runtime.sendMessage({ heroMode: 'off' });
        }
    }, 1000);
});

window.addEventListener('beforeunload', () => {
    chrome.runtime.sendMessage({ heroMode: 'off' });
});
