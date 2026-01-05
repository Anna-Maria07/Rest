const gameArea = document.getElementById('gameArea');
const santa = document.getElementById('santa');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');

const bravoMessage = document.createElement('div');
bravoMessage.id = 'bravoMessage';
bravoMessage.innerText = '';
gameArea.appendChild(bravoMessage);

let bravoHideTimeout = null;

function showBravo() {
  bravoMessage.innerText = 'Браво!';
  bravoMessage.style.opacity = '1';

  if (bravoHideTimeout) window.clearTimeout(bravoHideTimeout);
  bravoHideTimeout = window.setTimeout(() => {
    bravoMessage.style.opacity = '0';
  }, 600);
}

let santaPos = 0;
let gifts = [];
let chimneys = [];
let score = 0;
let timeLeft = 60;
let gameWidth = 800;
let gameHeight = 600;

const CHIMNEY_SIZE = 40;
const MAX_CHIMNEYS = 4;
const CHIMNEY_MIN_LIFETIME_MS = 1200;
const CHIMNEY_MAX_LIFETIME_MS = 3200;
const CHIMNEY_FADE_MS = 200;

function updateGameSize() {
  gameWidth = gameArea.clientWidth;
  gameHeight = gameArea.clientHeight;
  // center santa initially, or clamp to new bounds
  if (santaPos === 0) {
    santaPos = Math.floor((gameWidth - santa.offsetWidth) / 2);
  }
  if (santaPos < 0) santaPos = 0;
  if (santaPos > gameWidth - santa.offsetWidth) santaPos = gameWidth - santa.offsetWidth;
  santa.style.left = santaPos + 'px';
}

window.addEventListener('resize', updateGameSize);
updateGameSize();

// движение на Дядо Коледа
document.addEventListener('keydown', (e) => {
  if(e.key === 'ArrowLeft') santaPos -= 20;
  if(e.key === 'ArrowRight') santaPos += 20;
  if(santaPos < 0) santaPos = 0;
  if(santaPos > gameWidth - santa.offsetWidth) santaPos = gameWidth - santa.offsetWidth;
  santa.style.left = santaPos + 'px';
  if(e.key === ' ' || e.code === 'Space') throwGift();
});

// създаване на комини
function createChimney() {
  if (chimneys.length >= MAX_CHIMNEYS) return;

  const chimney = document.createElement('div');
  chimney.classList.add('chimney');
  chimney.style.left = Math.random() * Math.max(0, (gameWidth - CHIMNEY_SIZE)) + 'px';
  chimney.style.top = -CHIMNEY_SIZE + 'px';
  chimney.style.opacity = '0';

  const lifetime = CHIMNEY_MIN_LIFETIME_MS + Math.random() * (CHIMNEY_MAX_LIFETIME_MS - CHIMNEY_MIN_LIFETIME_MS);
  chimney.dataset.expiresAt = String(Date.now() + Math.floor(lifetime));

  gameArea.appendChild(chimney);
  requestAnimationFrame(() => {
    chimney.style.opacity = '1';
  });
  chimneys.push(chimney);
}

// хвърляне на подарък
function throwGift() {
  const gift = document.createElement('div');
  gift.classList.add('gift');
  // center gift under Santa (gift width is 20px)
  gift.style.left = (santaPos + (santa.offsetWidth - 20) / 2) + 'px';
  gift.style.bottom = '70px';
  gameArea.appendChild(gift);
  gifts.push(gift);
}

// движение на подаръците и колизии
function moveGifts() {
  gifts.forEach((gift, gIndex) => {
    let bottom = parseInt(gift.style.bottom);
    bottom += 10;
    gift.style.bottom = bottom + 'px';

    // проверка за колизия с комин
    chimneys.forEach((chimney, cIndex) => {
      const giftRect = gift.getBoundingClientRect();
      const chimneyRect = chimney.getBoundingClientRect();
      if(
        giftRect.x < chimneyRect.x + chimneyRect.width &&
        giftRect.x + giftRect.width > chimneyRect.x &&
        giftRect.y < chimneyRect.y + chimneyRect.height &&
        giftRect.y + giftRect.height > chimneyRect.y
      ) {
        score++;
        scoreDisplay.innerText = 'Score: ' + score;
        showBravo();
        gameArea.removeChild(gift);
        gifts.splice(gIndex, 1);
      }
    });

    if(bottom > gameHeight) {
      gameArea.removeChild(gift);
      gifts.splice(gIndex, 1);
    }
  });
}

// движение на комините
function moveChimneys() {
  const now = Date.now();

  for (let index = chimneys.length - 1; index >= 0; index--) {
    const chimney = chimneys[index];

    const expiresAt = Number(chimney.dataset.expiresAt || 0);
    if (expiresAt && now >= expiresAt) {
      chimney.style.opacity = '0';
      setTimeout(() => {
        if (chimney.parentElement === gameArea) gameArea.removeChild(chimney);
      }, CHIMNEY_FADE_MS);
      chimneys.splice(index, 1);
      continue;
    }

    let top = parseFloat(chimney.style.top);
    if (Number.isNaN(top)) top = -CHIMNEY_SIZE;

    top += 5;
    chimney.style.top = top + 'px';

    if (top > gameHeight) {
      if (chimney.parentElement === gameArea) gameArea.removeChild(chimney);
      chimneys.splice(index, 1);
    }
  }
}

// таймер
function countdown() {
  if(timeLeft > 0) {
    timeLeft--;
    timerDisplay.innerText = 'Time: ' + timeLeft;
  } else {
    alert('Времето свърши! Твоят резултат: ' + score);
    window.location.reload();
  }
}

// интервали
setInterval(createChimney, 2200);
setInterval(moveGifts, 50);
setInterval(moveChimneys, 50);
setInterval(countdown, 1000);
    