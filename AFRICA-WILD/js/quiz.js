// AFRICA WILD — Quiz moduli
// 10, 20 va 30 savollik testlar, natijalar, qayta ishlash

let quizQuestions = [];      // Asosiy savollar bazasi (JSON dan)
let quizSession = [];        // Joriy test savollari
let quizIndex = 0;           // Joriy savol indeksi
let quizScore = 0;           // To'g'ri javoblar soni
let quizTotal = 0;           // Jami savollar soni
let quizAnswered = false;    // Joriy savolga javob berilganmi

/* ============================================================
   1. SAVOLLARNI YUKLASH
   ============================================================ */
async function loadQuiz() {
  try {
    const res = await fetch('data/quiz.json');
    const base = await res.json();
    quizQuestions = base;
  } catch (e) {
    // Fallback: localStorage yoki bo'sh massiv
    quizQuestions = JSON.parse(localStorage.getItem('aw_quiz') || '[]');
  }
  // Agar savollar bo'lmasa — xatolik holati
  if (!quizQuestions.length) {
    console.warn('Quiz savollari topilmadi!');
  }
  return quizQuestions;
}

/* ============================================================
   2. TESTNI BOSHLASH
   ============================================================ */
function startQuiz(count) {
  if (!quizQuestions.length) {
    showToast(t('toast_error') || 'Savollar yuklanmadi');
    return;
  }

  quizIndex = 0;
  quizScore = 0;
  quizAnswered = false;

  // Savollarni aralashtirish (Fisher-Yates)
  const shuffled = shuffleArray([...quizQuestions]);

  // Kerakli miqdorga yetkazish (agar bazada kam bo'lsa, takrorlash)
  let list = [];
  while (list.length < count) {
    list = list.concat(shuffled);
  }
  quizSession = list.slice(0, count);
  quizTotal = quizSession.length;

  // UI ni almashtirish
  const startEl = document.getElementById('quizStart');
  const playEl = document.getElementById('quizPlay');
  const resultEl = document.getElementById('quizResult');

  if (startEl) startEl.style.display = 'none';
  if (playEl) playEl.style.display = 'block';
  if (resultEl) resultEl.classList.remove('show');

  renderQuestion();
}

/* ============================================================
   3. SAVOLNI RENDER QILISH
   ============================================================ */
function renderQuestion() {
  const q = quizSession[quizIndex];
  if (!q) return;

  quizAnswered = false;

  // Progress bar
  const progressBar = document.getElementById('quizProgressBar');
  if (progressBar) {
    progressBar.style.width = ((quizIndex / quizTotal) * 100) + '%';
  }

  // Savol raqami
  const qNum = document.getElementById('quizQNum');
  if (qNum) qNum.textContent = `${quizIndex + 1} / ${quizTotal}`;

  // Savol matni
  const qText = document.getElementById('quizQuestion');
  if (qText) qText.textContent = q.question;

  // Variantlar
  const opts = document.getElementById('quizOptions');
  if (!opts) return;

  opts.innerHTML = q.options.map((o, i) =>
    `<button class="quiz-option" data-i="${i}">${o}</button>`
  ).join('');

  // Har bir variantga bosish hodisasi
  opts.querySelectorAll('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => selectAnswer(parseInt(btn.dataset.i)));
  });

  // "Keyingi" tugmasini yashirish
  const nextBtn = document.getElementById('quizNextBtn');
  if (nextBtn) nextBtn.style.display = 'none';
}

/* ============================================================
   4. JAVOBNI TANLASH
   ============================================================ */
function selectAnswer(selectedIndex) {
  if (quizAnswered) return; // Ikki marta bosishni oldini olish
  quizAnswered = true;

  const q = quizSession[quizIndex];
  const opts = document.querySelectorAll('.quiz-option');

  opts.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.correct) {
      btn.classList.add('correct');
    } else if (idx === selectedIndex && idx !== q.correct) {
      btn.classList.add('wrong');
    }
  });

  if (selectedIndex === q.correct) {
    quizScore++;
  }

  // "Keyingi" tugmasini ko'rsatish
  const nextBtn = document.getElementById('quizNextBtn');
  if (nextBtn) {
    nextBtn.style.display = 'inline-flex';
    nextBtn.textContent = (quizIndex + 1 >= quizTotal)
      ? (t('quiz_finish') || 'Yakunlash')
      : (t('quiz_next') || 'Keyingi');
  }
}

/* ============================================================
   5. KEYINGI SAVOLGA O'TISH
   ============================================================ */
function nextQuestion() {
  quizIndex++;
  if (quizIndex >= quizTotal) {
    finishQuiz();
  } else {
    renderQuestion();
  }
}

/* ============================================================
   6. TESTNI YAKUNLASH
   ============================================================ */
function finishQuiz() {
  const progressBar = document.getElementById('quizProgressBar');
  if (progressBar) progressBar.style.width = '100%';

  const playEl = document.getElementById('quizPlay');
  if (playEl) playEl.style.display = 'none';

  const resultEl = document.getElementById('quizResult');
  if (resultEl) resultEl.classList.add('show');

  const pct = Math.round((quizScore / quizTotal) * 100);

  // Natijani ko'rsatish
  const scoreVal = document.getElementById('quizScoreVal');
  const scorePct = document.getElementById('quizScorePct');
  const scoreMsg = document.getElementById('quizScoreMsg');

  if (scoreVal) scoreVal.textContent = `${quizScore} / ${quizTotal}`;
  if (scorePct) scorePct.textContent = `${pct}%`;

  if (scoreMsg) {
    if (pct >= 80) {
      scoreMsg.textContent = "Ajoyib natija! 🏆 Siz haqiqiy Afrika bilimdonisiz!";
    } else if (pct >= 50) {
      scoreMsg.textContent = "Yaxshi! 👍 Yana biroz mashq qilsangiz, mukammal bo'ladi.";
    } else {
      scoreMsg.textContent = "Yana urinib ko'ring! 💪 Materiallarni o'qib, qayta sinab ko'ring.";
    }
  }

  // Natijani localStorage ga saqlash (statistika uchun)
  saveQuizResult(quizScore, quizTotal, pct);
}

/* ============================================================
   7. NATIJANI SAQLASH (statistika uchun)
   ============================================================ */
function saveQuizResult(score, total, pct) {
  try {
    const history = JSON.parse(localStorage.getItem('aw_quiz_history') || '[]');
    history.push({
      score,
      total,
      pct,
      date: new Date().toISOString()
    });
    // Oxirgi 20 ta natijani saqlash
    if (history.length > 20) history.shift();
    localStorage.setItem('aw_quiz_history', JSON.stringify(history));
  } catch (e) {
    console.warn('Natija saqlanmadi:', e);
  }
}

/* ============================================================
   8. TESTNI QAYTA BOSHLASH
   ============================================================ */
function restartQuiz() {
  const resultEl = document.getElementById('quizResult');
  const startEl = document.getElementById('quizStart');
  const playEl = document.getElementById('quizPlay');

  if (resultEl) resultEl.classList.remove('show');
  if (playEl) playEl.style.display = 'none';
  if (startEl) startEl.style.display = 'block';

  quizIndex = 0;
  quizScore = 0;
  quizTotal = 0;
  quizSession = [];
  quizAnswered = false;
}

/* ============================================================
   9. YORDAMCHI FUNKSIYALAR
   ============================================================ */

// Massivni aralashtirish (Fisher-Yates)
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ============================================================
   10. INISIALIZATSIYA — hodisalarni bog'lash
   ============================================================ */
function initQuiz() {
  // Savol sonini tanlash tugmalari
  const start10 = document.getElementById('quizStart10');
  const start20 = document.getElementById('quizStart20');
  const start30 = document.getElementById('quizStart30');

  if (start10) start10.addEventListener('click', () => startQuiz(10));
  if (start20) start20.addEventListener('click', () => startQuiz(20));
  if (start30) start30.addEventListener('click', () => startQuiz(30));

  // "Keyingi" tugmasi
  const nextBtn = document.getElementById('quizNextBtn');
  if (nextBtn) nextBtn.addEventListener('click', nextQuestion);

  // "Qayta ishlash" tugmasi
  const restartBtn = document.getElementById('quizRestartBtn');
  if (restartBtn) restartBtn.addEventListener('click', restartQuiz);

  // Klaviatura qisqartmalari (1-4 raqamlar bilan javob tanlash)
  document.addEventListener('keydown', (e) => {
    if (!quizSession.length || quizAnswered) return;
    if (quizIndex >= quizTotal) return;
    if (e.key >= '1' && e.key <= '4') {
      const idx = parseInt(e.key) - 1;
      const opt = document.querySelector(`.quiz-option[data-i="${idx}"]`);
      if (opt && !opt.disabled) opt.click();
    }
    if (e.key === 'Enter' && quizAnswered) {
      const next = document.getElementById('quizNextBtn');
      if (next && next.style.display !== 'none') next.click();
    }
  });
}

/* ============================================================
   EKSPORT / GLOBAL
   ============================================================ */
window.loadQuiz = loadQuiz;
window.startQuiz = startQuiz;
window.initQuiz = initQuiz;
window.restartQuiz = restartQuiz;