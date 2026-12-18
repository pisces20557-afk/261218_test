(() => {
  const DEFAULT_THEME = {
    bg: '#fff5f2',
    accent: '#ff6b6b',
    soft: '#ffe3e3',
    textAccent: '#d94848',
  };

  const LOADING_EMOJIS = ['🍓', '🥭', '🍑', '🍋', '🫐', '🍍'];

  const state = {
    currentIndex: 0,
    answers: new Array(QUESTIONS.length).fill(null),
    isTransitioning: false,
    currentResult: null,
  };

  // DOM 요소
  const screens = {
    start: document.getElementById('start-screen'),
    quiz: document.getElementById('quiz-screen'),
    loading: document.getElementById('loading-screen'),
    result: document.getElementById('result-screen'),
  };

  const startBtn = document.getElementById('start-btn');
  const prevBtn = document.getElementById('prev-btn');
  const progressText = document.getElementById('progress-text');
  const progressBarTrack = document.getElementById('progress-bar-track');
  const progressFill = document.getElementById('progress-fill');
  const questionContainer = document.getElementById('question-container');
  const questionBadge = document.getElementById('question-badge');
  const questionText = document.getElementById('question-text');
  const optionsList = document.getElementById('options-list');
  const loadingEmoji = document.getElementById('loading-emoji');

  const resultEmoji = document.getElementById('result-emoji');
  const resultCode = document.getElementById('result-code');
  const resultFruit = document.getElementById('result-fruit');
  const resultNickname = document.getElementById('result-nickname');
  const resultDescription = document.getElementById('result-description');
  const resultStrengths = document.getElementById('result-strengths');
  const resultCaution = document.getElementById('result-caution');
  const bestEmoji = document.getElementById('best-emoji');
  const bestName = document.getElementById('best-name');
  const bestType = document.getElementById('best-type');
  const worstEmoji = document.getElementById('worst-emoji');
  const worstName = document.getElementById('worst-name');
  const worstType = document.getElementById('worst-type');

  const shareBtn = document.getElementById('share-btn');
  const retryBtn = document.getElementById('retry-btn');
  const toast = document.getElementById('toast');

  let toastTimer = null;

  function applyTheme(theme) {
    const root = document.documentElement;
    root.style.setProperty('--theme-bg', theme.bg);
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-soft', theme.soft);
    root.style.setProperty('--theme-text-accent', theme.textAccent);
  }

  function showScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      if (key === targetKey) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    if (targetKey === 'result') {
      document.body.classList.add('result-mode');
    } else {
      document.body.classList.remove('result-mode');
      applyTheme(DEFAULT_THEME);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderQuestion() {
    const total = QUESTIONS.length;
    const item = QUESTIONS[state.currentIndex];
    const step = state.currentIndex + 1;

    progressText.textContent = `${step} / ${total}`;
    progressBarTrack.setAttribute('aria-valuenow', String(step));
    progressFill.style.width = `${(step / total) * 100}%`;
    prevBtn.disabled = state.currentIndex === 0;

    questionBadge.textContent = `Q${step}`;
    questionText.textContent = item.question;

    optionsList.innerHTML = '';
    const selectedOptionIndex = state.answers[state.currentIndex];

    item.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      if (selectedOptionIndex === idx) {
        btn.classList.add('selected');
      }

      const keySpan = document.createElement('span');
      keySpan.className = 'option-key';
      keySpan.textContent = opt.label;

      const textSpan = document.createElement('span');
      textSpan.className = 'option-text';
      textSpan.textContent = opt.text;

      btn.appendChild(keySpan);
      btn.appendChild(textSpan);
      btn.addEventListener('click', () => handleSelectOption(idx, btn));
      optionsList.appendChild(btn);
    });
  }

  function handleSelectOption(optionIndex, clickedBtn) {
    if (state.isTransitioning) return;
    state.isTransitioning = true;

    state.answers[state.currentIndex] = optionIndex;

    const allOptionBtns = optionsList.querySelectorAll('.option-btn');
    allOptionBtns.forEach((b) => b.classList.remove('selected'));
    clickedBtn.classList.add('selected');

    setTimeout(() => {
      if (state.currentIndex < QUESTIONS.length - 1) {
        questionContainer.classList.add('is-switching');
        setTimeout(() => {
          state.currentIndex += 1;
          renderQuestion();
          questionContainer.classList.remove('is-switching');
          state.isTransitioning = false;
        }, 160);
      } else {
        state.isTransitioning = false;
        startLoadingAndShowResult();
      }
    }, 180);
  }

  function handlePrevQuestion() {
    if (state.isTransitioning || state.currentIndex === 0) return;
    state.currentIndex -= 1;
    renderQuestion();
  }

  function calculateResultType(answers) {
    const scores = {
      E: 0,
      I: 0,
      S: 0,
      N: 0,
      T: 0,
      F: 0,
      J: 0,
      P: 0,
    };

    QUESTIONS.forEach((q, idx) => {
      const answerIdx = answers[idx];
      if (answerIdx === null || answerIdx === undefined) return;
      const option = q.options[answerIdx];
      if (!option) return;
      option.traits.forEach((trait) => {
        scores[trait] += 1;
      });
    });

    const ei = scores.E >= scores.I ? 'E' : 'I';
    const sn = scores.S >= scores.N ? 'S' : 'N';
    const tf = scores.T >= scores.F ? 'T' : 'F';
    const jp = scores.J >= scores.P ? 'J' : 'P';

    return `${ei}${sn}${tf}${jp}`;
  }

  function startLoadingAndShowResult() {
    showScreen('loading');
    let tick = 0;
    loadingEmoji.textContent = LOADING_EMOJIS[0];

    const emojiInterval = setInterval(() => {
      tick = (tick + 1) % LOADING_EMOJIS.length;
      loadingEmoji.textContent = LOADING_EMOJIS[tick];
    }, 240);

    setTimeout(() => {
      clearInterval(emojiInterval);
      const typeCode = calculateResultType(state.answers);
      renderResult(typeCode);
      showScreen('result');
    }, 1500);
  }

  function renderResult(typeCode) {
    const data = FRUIT_RESULTS[typeCode];
    state.currentResult = data;

    applyTheme(data.theme);

    resultEmoji.textContent = data.emoji;
    resultEmoji.setAttribute('aria-label', data.fruit);
    resultCode.textContent = data.type;
    resultFruit.textContent = data.fruit;
    resultNickname.textContent = data.nickname;
    resultDescription.textContent = data.description;

    resultStrengths.innerHTML = '';
    data.strengths.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      resultStrengths.appendChild(li);
    });

    resultCaution.textContent = data.caution;

    const bestData = FRUIT_RESULTS[data.bestMatch];
    bestEmoji.textContent = bestData.emoji;
    bestName.textContent = bestData.fruit;
    bestType.textContent = bestData.type;

    const worstData = FRUIT_RESULTS[data.worstMatch];
    worstEmoji.textContent = worstData.emoji;
    worstName.textContent = worstData.fruit;
    worstType.textContent = worstData.type;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

  async function handleShare() {
    if (!state.currentResult) return;
    const { emoji, fruit, type, nickname } = state.currentResult;
    const shareUrl = window.location.href;
    const shareText = `나와 닮은 과일은 ${emoji} ${fruit} (${type})!\n"${nickname}"\n\n너도 테스트해 봐 👉 ${shareUrl}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        fallbackCopyText(shareText);
      }
      showToast('클립보드에 링크와 결과가 복사되었어요!');
    } catch {
      try {
        fallbackCopyText(shareText);
        showToast('클립보드에 링크와 결과가 복사되었어요!');
      } catch {
        showToast('복사에 실패했어요. 주소를 직접 복사해 주세요!');
      }
    }
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }

  function startQuiz() {
    state.currentIndex = 0;
    state.answers = new Array(QUESTIONS.length).fill(null);
    state.isTransitioning = false;
    state.currentResult = null;
    renderQuestion();
    showScreen('quiz');
  }

  function resetToStart() {
    state.currentIndex = 0;
    state.answers = new Array(QUESTIONS.length).fill(null);
    state.isTransitioning = false;
    state.currentResult = null;
    showScreen('start');
  }

  // 이벤트 바인딩
  startBtn.addEventListener('click', startQuiz);
  prevBtn.addEventListener('click', handlePrevQuestion);
  shareBtn.addEventListener('click', handleShare);
  retryBtn.addEventListener('click', resetToStart);
})();
