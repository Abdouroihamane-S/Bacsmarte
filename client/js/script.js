const QUIZ_QUESTIONS = [
  {
    question: "Quelle est la dérivée de f(x) = x³ + 2x² - 5x + 1 ?",
    options: ["f'(x) = 3x² + 4x - 5", "f'(x) = x² + 2x - 5", "f'(x) = 3x + 4", "f'(x) = 3x² + 2x - 5"],
    answer: 0
  },
  {
    question: "Une suite arithmétique de premier terme u₀ = 3 et de raison r = 4. Quelle est u₅ ?",
    options: ["23", "19", "27", "15"],
    answer: 0
  },
  {
    question: "Quelle est la solution de l'équation 2x + 6 = 0 ?",
    options: ["x = 3", "x = -3", "x = 6", "x = -6"],
    answer: 1
  },
  {
    question: "Le discriminant Δ de ax² + bx + c = 0 avec a=1, b=-5, c=6 vaut :",
    options: ["1", "25", "-1", "49"],
    answer: 0
  },
  {
    question: "La limite de (sin x)/x quand x tend vers 0 vaut :",
    options: ["0", "1", "+∞", "Indéterminée"],
    answer: 1
  }
];

const state = {
  user: JSON.parse(localStorage.getItem('bacsmart_user') || 'null'),
  authTab: 'login',
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: false,
  quizFinished: false
};

function saveUser(user) {
  state.user = user;
  if (user) {
    localStorage.setItem('bacsmart_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('bacsmart_user');
  }
  updateAuthUI();
  loadProgress();
}

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');
}

function clearAuthAlerts() {
  const errorEl = document.getElementById('authError');
  const successEl = document.getElementById('authSuccess');
  if (errorEl) errorEl.hidden = true;
  if (successEl) successEl.hidden = true;
}

function setAuthLoading(loading) {
  const submit = document.getElementById('authSubmit');
  const spinner = document.getElementById('authSpinner');
  const text = submit?.querySelector('.auth-submit-text');
  if (!submit) return;
  submit.disabled = loading;
  if (spinner) spinner.hidden = !loading;
  if (text) text.style.opacity = loading ? '0.7' : '1';
}

function closeUserMenu() {
  document.getElementById('userMenu')?.setAttribute('hidden', '');
  document.getElementById('userMenuOverlay')?.setAttribute('hidden', '');
}

function toggleUserMenu() {
  const menu = document.getElementById('userMenu');
  const overlay = document.getElementById('userMenuOverlay');
  if (!menu || !overlay) return;

  const isOpen = menu.hidden;
  menu.hidden = !isOpen;
  overlay.hidden = !isOpen;
}

function updateAuthUI() {
  const openAuth = document.getElementById('openAuth');
  const quizPrompt = document.getElementById('quizLoginPrompt');
  const progressPrompt = document.getElementById('progressLoginPrompt');

  if (!openAuth) return;

  if (state.user) {
    const initials = getInitials(state.user.name);
    openAuth.className = 'btn-nav is-logged';
    openAuth.innerHTML = `<span class="btn-nav-avatar">${initials}</span>${state.user.name.split(' ')[0]}`;
    openAuth.title = 'Mon compte';

    const userAvatar = document.getElementById('userAvatar');
    const userMenuName = document.getElementById('userMenuName');
    const userMenuEmail = document.getElementById('userMenuEmail');
    if (userAvatar) userAvatar.textContent = initials;
    if (userMenuName) userMenuName.textContent = state.user.name;
    if (userMenuEmail) userMenuEmail.textContent = state.user.email;

    if (quizPrompt) quizPrompt.hidden = true;
    if (progressPrompt) progressPrompt.hidden = true;
  } else {
    openAuth.className = 'btn-nav';
    openAuth.textContent = 'Connexion';
    openAuth.title = '';
    closeUserMenu();
    if (quizPrompt) quizPrompt.hidden = false;
    if (progressPrompt) progressPrompt.hidden = false;
  }
}

function openAuthModal(tab = 'login') {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  closeUserMenu();
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  setAuthTab(tab);
  clearAuthAlerts();
  setAuthLoading(false);
  setTimeout(() => document.getElementById('authEmail')?.focus(), 100);
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.hidden = true;
  document.body.style.overflow = '';
  clearAuthAlerts();
  setAuthLoading(false);
  document.getElementById('authForm')?.reset();
}

function setAuthTab(tab) {
  state.authTab = tab;
  const isLogin = tab === 'login';

  document.querySelectorAll('.auth-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  const title = document.getElementById('authTitle');
  const subtitle = document.getElementById('authSubtitle');
  const nameField = document.getElementById('authNameField');
  const submitText = document.querySelector('#authSubmit .auth-submit-text');
  const switchText = document.getElementById('authSwitchText');
  const switchTab = document.getElementById('authSwitchTab');
  const passwordInput = document.getElementById('authPassword');

  if (title) title.textContent = isLogin ? 'Connexion' : 'Inscription';
  if (subtitle) {
    subtitle.textContent = isLogin
      ? 'Accédez à votre tableau de bord et suivez votre progression.'
      : 'Créez votre compte gratuit pour sauvegarder vos scores et progresser.';
  }
  if (nameField) nameField.hidden = isLogin;
  if (submitText) submitText.textContent = isLogin ? 'Se connecter' : "Créer mon compte";
  if (switchText) switchText.textContent = isLogin ? 'Pas encore de compte ?' : 'Déjà inscrit ?';
  if (switchTab) switchTab.textContent = isLogin ? 'Créer un compte' : 'Se connecter';
  if (passwordInput) {
    passwordInput.autocomplete = isLogin ? 'current-password' : 'new-password';
  }

  clearAuthAlerts();
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('authName').value.trim();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const errorEl = document.getElementById('authError');
  const successEl = document.getElementById('authSuccess');
  const endpoint = state.authTab === 'login' ? '/api/auth/login' : '/api/auth/register';
  const body = state.authTab === 'login' ? { email, password } : { name, email, password };

  clearAuthAlerts();

  if (state.authTab === 'register' && !name) {
    errorEl.textContent = 'Veuillez entrer votre nom complet.';
    errorEl.hidden = false;
    return;
  }

  if (!email || !password) {
    errorEl.textContent = 'Veuillez remplir tous les champs obligatoires.';
    errorEl.hidden = false;
    return;
  }

  setAuthLoading(true);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (!res.ok) {
      errorEl.textContent = data.message || 'Erreur de connexion';
      errorEl.hidden = false;
      setAuthLoading(false);
      return;
    }

    successEl.textContent = state.authTab === 'login'
      ? `Bienvenue, ${data.user.name.split(' ')[0]} !`
      : 'Compte créé avec succès. Bienvenue sur BacSmart !';
    successEl.hidden = false;
    setAuthLoading(false);

    setTimeout(() => {
      saveUser(data.user);
      closeAuthModal();
    }, 800);
  } catch {
    errorEl.textContent = 'Impossible de contacter le serveur.';
    errorEl.hidden = false;
    setAuthLoading(false);
  }
}

function renderQuizQuestion() {
  const questionEl = document.getElementById('quizQuestionText');
  const optionsEl = document.getElementById('quizOptions');
  const counterEl = document.getElementById('quizCounter');
  const barEl = document.getElementById('quizBarFill');
  const scoreEl = document.getElementById('quizScore');
  const nextBtn = document.getElementById('quizNext');
  const restartBtn = document.getElementById('quizRestart');
  const feedbackEl = document.getElementById('quizFeedback');

  if (!questionEl || state.quizFinished) return;

  const q = QUIZ_QUESTIONS[state.quizIndex];
  const total = QUIZ_QUESTIONS.length;
  const progress = ((state.quizIndex + 1) / total) * 100;

  questionEl.textContent = q.question;
  counterEl.textContent = `Question ${state.quizIndex + 1} / ${total}`;
  barEl.style.width = `${progress}%`;
  scoreEl.textContent = `${state.quizScore} / ${total}`;
  feedbackEl.textContent = '';
  state.quizAnswered = false;
  nextBtn.disabled = true;
  nextBtn.hidden = false;
  restartBtn.hidden = true;

  optionsEl.innerHTML = q.options.map((opt, i) => {
    const letter = String.fromCharCode(65 + i);
    return `<button type="button" class="option" data-index="${i}">${letter}. ${opt}</button>`;
  }).join('');

  optionsEl.querySelectorAll('.option').forEach(btn => {
    btn.addEventListener('click', () => selectQuizAnswer(Number(btn.dataset.index)));
  });
}

function selectQuizAnswer(index) {
  if (state.quizAnswered || state.quizFinished) return;

  const q = QUIZ_QUESTIONS[state.quizIndex];
  const optionsEl = document.getElementById('quizOptions');
  const nextBtn = document.getElementById('quizNext');
  const feedbackEl = document.getElementById('quizFeedback');
  const isCorrect = index === q.answer;

  state.quizAnswered = true;
  if (isCorrect) state.quizScore += 1;

  optionsEl.querySelectorAll('.option').forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.answer) btn.classList.add('correct');
    if (i === index && !isCorrect) btn.classList.add('wrong');
  });

  feedbackEl.textContent = isCorrect
    ? 'Bonne réponse !'
    : `Mauvaise réponse. La bonne réponse était : ${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`;
  feedbackEl.className = `quiz-feedback ${isCorrect ? 'success' : 'error'}`;
  document.getElementById('quizScore').textContent = `${state.quizScore} / ${QUIZ_QUESTIONS.length}`;
  nextBtn.disabled = false;
  nextBtn.textContent = state.quizIndex === QUIZ_QUESTIONS.length - 1 ? 'Terminer' : 'Suivant';
}

async function finishQuiz() {
  state.quizFinished = true;
  const total = QUIZ_QUESTIONS.length;
  const nextBtn = document.getElementById('quizNext');
  const restartBtn = document.getElementById('quizRestart');
  const feedbackEl = document.getElementById('quizFeedback');

  nextBtn.hidden = true;
  restartBtn.hidden = false;
  feedbackEl.textContent = `Quiz terminé ! Vous avez obtenu ${state.quizScore} / ${total}.`;
  feedbackEl.className = 'quiz-feedback success';

  if (state.user) {
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: state.user.email,
          subject: 'Mathématiques',
          score: state.quizScore,
          total
        })
      });
      loadProgress();
    } catch {
      feedbackEl.textContent += ' (Score non enregistré — serveur indisponible)';
    }
  }
}

function restartQuiz() {
  state.quizIndex = 0;
  state.quizScore = 0;
  state.quizAnswered = false;
  state.quizFinished = false;
  renderQuizQuestion();
}

function nextQuizStep() {
  if (!state.quizAnswered) return;
  if (state.quizIndex < QUIZ_QUESTIONS.length - 1) {
    state.quizIndex += 1;
    renderQuizQuestion();
  } else {
    finishQuiz();
  }
}

async function loadProgress() {
  const dashboard = document.getElementById('dashboard');
  if (!dashboard) return;

  if (!state.user) {
    dashboard.classList.add('dashboard-muted');
    return;
  }

  dashboard.classList.remove('dashboard-muted');

  try {
    const res = await fetch(`/api/progress/${encodeURIComponent(state.user.email)}`);
    if (!res.ok) throw new Error('fetch failed');
    const items = await res.json();
    renderProgress(items);
  } catch {
    renderProgress([]);
  }
}

function renderProgress(items) {
  const successRateEl = document.getElementById('dashSuccessRate');
  const successBarEl = document.getElementById('dashSuccessBar');
  const completedEl = document.getElementById('dashCompleted');
  const lastActivityEl = document.getElementById('dashLastActivity');
  const bestSubjectEl = document.getElementById('dashBestSubject');
  const bestScoreEl = document.getElementById('dashBestScore');
  const progressBarsEl = document.getElementById('progressBars');

  if (!items.length) {
    successRateEl.textContent = '—';
    successBarEl.style.width = '0%';
    completedEl.textContent = '0';
    lastActivityEl.textContent = '—';
    bestSubjectEl.textContent = '—';
    bestScoreEl.textContent = '—';
    progressBarsEl.innerHTML = '<p class="progress-empty">Aucun quiz enregistré pour le moment.</p>';
    return;
  }

  const rates = items.map(item => (item.score / item.total) * 100);
  const avgRate = Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
  successRateEl.textContent = `${avgRate}%`;
  successBarEl.style.width = `${avgRate}%`;
  completedEl.textContent = String(items.length);

  const latest = items[0];
  lastActivityEl.textContent = new Date(latest.createdAt).toLocaleDateString('fr-FR');

  const bySubject = {};
  items.forEach(item => {
    if (!bySubject[item.subject]) bySubject[item.subject] = [];
    bySubject[item.subject].push((item.score / item.total) * 100);
  });

  let bestSubject = '—';
  let bestAvg = 0;
  Object.entries(bySubject).forEach(([subject, values]) => {
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    if (avg > bestAvg) {
      bestAvg = avg;
      bestSubject = subject;
    }
  });

  bestSubjectEl.textContent = bestSubject;
  bestScoreEl.textContent = bestAvg ? `Score moyen : ${Math.round(bestAvg)}%` : '—';

  progressBarsEl.innerHTML = Object.entries(bySubject).map(([subject, values]) => {
    const pct = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    return `
      <div class="prog-row">
        <span>${subject}</span>
        <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
        <span>${pct}%</span>
      </div>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('nav');

  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.querySelectorAll('.serie').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.serie').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.getElementById('openAuth')?.addEventListener('click', () => {
    if (state.user) {
      toggleUserMenu();
    } else {
      openAuthModal('login');
    }
  });

  document.getElementById('closeAuth')?.addEventListener('click', closeAuthModal);
  document.getElementById('authModal')?.addEventListener('click', e => {
    if (e.target.id === 'authModal') closeAuthModal();
  });

  document.getElementById('userMenuOverlay')?.addEventListener('click', closeUserMenu);
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    saveUser(null);
    closeUserMenu();
  });
  document.getElementById('goProgress')?.addEventListener('click', () => {
    closeUserMenu();
    document.getElementById('progression')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('authSwitchTab')?.addEventListener('click', () => {
    setAuthTab(state.authTab === 'login' ? 'register' : 'login');
  });

  document.getElementById('togglePassword')?.addEventListener('click', () => {
    const input = document.getElementById('authPassword');
    const btn = document.getElementById('togglePassword');
    if (!input || !btn) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.textContent = isPassword ? '🙈' : '👁';
    btn.setAttribute('aria-label', isPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeAuthModal();
      closeUserMenu();
    }
  });

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => setAuthTab(tab.dataset.tab));
  });

  document.getElementById('authForm')?.addEventListener('submit', handleAuthSubmit);
  document.getElementById('quizOpenAuth')?.addEventListener('click', () => openAuthModal('login'));
  document.getElementById('progressOpenAuth')?.addEventListener('click', () => openAuthModal('login'));
  document.getElementById('quizNext')?.addEventListener('click', nextQuizStep);
  document.getElementById('quizRestart')?.addEventListener('click', restartQuiz);

  const sendMessage = document.getElementById('sendMessage');
  if (sendMessage) {
    sendMessage.addEventListener('click', async () => {
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();

      if (!name || !email || !message) {
        alert('Veuillez remplir tous les champs.');
        return;
      }

      try {
        const res = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, message })
        });

        if (res.ok) {
          alert('Message envoyé avec succès !');
          document.getElementById('name').value = '';
          document.getElementById('email').value = '';
          document.getElementById('message').value = '';
        } else {
          alert("Erreur lors de l'envoi.");
        }
      } catch {
        alert('Impossible de contacter le serveur.');
      }
    });
  }

  renderQuizQuestion();
  updateAuthUI();
  loadProgress();
});
