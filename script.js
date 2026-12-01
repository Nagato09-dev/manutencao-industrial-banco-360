(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const dots = document.getElementById('dotNav');
  const overview = document.getElementById('overview');
  const videoPanel = document.getElementById('videoPanel');
  const othersPanel = document.getElementById('othersPanel');
  const quizPanel = document.getElementById('quizPanel');
  const factoryPanel = document.getElementById('factoryPanel');
  const groupVideo = document.getElementById('groupVideo');
  const videoPlaceholder = document.getElementById('videoPlaceholder');
  const grid = document.getElementById('overviewGrid');
  const currentLabel = document.getElementById('currentSlide');
  const progress = document.getElementById('progressBar');
  const panels = [videoPanel, othersPanel, quizPanel, factoryPanel];
  const entryModes = ['welcome-mode', 'video-mode', 'others-mode', 'quiz-mode', 'factory-mode'];
  const quizQuestions = [
    {
      question: 'Como interpretar a relação entre ORDEM e MANUTENÇÃO no modelo?',
      options: [
        'Uma ordem pode ter várias manutenções; cada manutenção pertence a uma ordem.',
        'Uma manutenção pode pertencer a várias ordens diferentes.',
        'Ordem e manutenção representam a mesma tabela.'
      ],
      answer: 0,
      explanation: 'No DER, id_ordem aparece como chave estrangeira em MANUTENÇÃO: uma ordem pode estar ligada a várias manutenções. Relembre o slide 6.'
    },
    {
      question: 'Qual mudança aplica a 1FN à lista de serviços de uma manutenção?',
      options: [
        'Guardar vários serviços juntos, separados por vírgula, em um único campo.',
        'Criar colunas fixas chamadas serviço1, serviço2 e serviço3.',
        'Registrar cada serviço em uma linha associada à manutenção, sem colunas repetidas.'
      ],
      answer: 2,
      explanation: 'A 1FN pede um único valor por campo e elimina grupos de colunas repetidas. O exemplo usa uma tabela de associação. Relembre o slide 14.'
    },
    {
      question: 'No exemplo DQL, por que a consulta usa JOIN entre manutenção, técnico e máquina?',
      options: [
        'Para combinar dados relacionados e mostrar a descrição, o técnico e a máquina da manutenção.',
        'Para apagar os registros antigos de manutenção.',
        'Para transformar as três tabelas em uma tabela permanente.'
      ],
      answer: 0,
      explanation: 'O JOIN relaciona as tabelas pelas chaves e permite exibir essas informações juntas no resultado. Relembre o slide 10.'
    },
    {
      question: 'No exemplo TCL, o que ROLLBACK TO antes_maquina faz?',
      options: [
        'Cancela também a manutenção registrada e reabre a ordem.',
        'Desfaz só a alteração feita na máquina após o SAVEPOINT; o COMMIT confirma o restante.',
        'Confirma todas as alterações feitas desde o início da transação.'
      ],
      answer: 1,
      explanation: 'O ROLLBACK TO retorna ao SAVEPOINT e desfaz a mudança da máquina, mantendo os passos anteriores para o COMMIT. Relembre o slide 13.'
    },
    {
      question: 'Qual regra de 3FN aparece na apresentação?',
      options: [
        'Todo atributo precisa ser numérico.',
        'Uma tabela não pode ter chave estrangeira.',
        'Nenhum atributo não-chave depende de outro atributo não-chave.'
      ],
      answer: 2,
      explanation: 'A 3FN reduz dependências transitivas; no exemplo, dados de técnico e ordem ficam nas tabelas próprias e são ligados por chaves estrangeiras. Relembre o slide 16.'
    },
    {
      question: 'Para a consulta filtrada por status da ordem e prioridade, qual índice composto foi proposto?',
      options: [
        '(id_tecnico, id_maquina)',
        '(status_ordem, prioridade)',
        '(id_ordem, data_manutencao)'
      ],
      answer: 1,
      explanation: 'O índice composto cobre as duas colunas usadas no WHERE; no exemplo, a leitura estimada cai de cerca de 9.986 para 250 linhas. Relembre o slide 17.'
    }
  ];

  let index = 0;
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  const pad = n => String(n).padStart(2, '0');

  slides.forEach((slide, i) => {
    const title = slide.dataset.title || `Slide ${i + 1}`;
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Ir para slide ${i + 1}: ${title}`);
    dot.addEventListener('click', () => go(i));
    dots.appendChild(dot);

    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'overview-item';
    item.innerHTML = `<span class="item-num">${pad(i + 1)} / ${slides.length}</span><span class="item-title"></span>`;
    item.querySelector('.item-title').textContent = title;
    item.addEventListener('click', () => { go(i); closeOverview(); });
    grid.appendChild(item);
  });

  const dotButtons = [...dots.children];
  const items = [...grid.children];
  const quizQuestion = document.getElementById('quizQuestion');
  const quizQuestionCard = document.getElementById('quizQuestionCard');
  const quizOptions = document.getElementById('quizOptions');
  const quizFeedback = document.getElementById('quizFeedback');
  const quizNextButton = document.getElementById('quizNextButton');
  const quizProgress = document.getElementById('quizProgress');
  const quizProgressTrack = document.getElementById('quizProgressTrack');
  const quizResult = document.getElementById('quizResult');

  function stopGroupVideo() {
    if (!groupVideo) return;
    groupVideo.pause();
    try { groupVideo.currentTime = 0; } catch {}
  }

  function hidePanels() {
    panels.forEach(panel => { panel.hidden = true; });
  }

  function clearEntryModes() {
    document.body.classList.remove(...entryModes);
  }

  function setPanel(panel, mode, title) {
    stopGroupVideo();
    clearEntryModes();
    document.body.classList.add(`${mode}-mode`);
    hidePanels();
    panel.hidden = false;
    document.title = title;
  }

  function showMenu() {
    clearEntryModes();
    document.body.classList.add('welcome-mode');
    hidePanels();
    stopGroupVideo();
    document.title = 'Manutenção Industrial — Banco de Dados | SENAI';
  }

  function startPresentation() {
    clearEntryModes();
    hidePanels();
    stopGroupVideo();
    go(0);
    document.getElementById('menuButton').focus();
  }

  function openOthers(focusId = 'videoOption') {
    setPanel(othersPanel, 'others', 'Outros · Grupo Vingadores | SENAI');
    document.getElementById(focusId).focus();
  }

  function openVideo() {
    setPanel(videoPanel, 'video', 'Pose de equipe · Grupo Vingadores | SENAI');
    document.getElementById('videoBackButton').focus();
    if (groupVideo) groupVideo.play().catch(() => {});
  }

  function isEntryMode() {
    return entryModes.some(mode => document.body.classList.contains(mode));
  }

  function renderQuizQuestion() {
    const question = quizQuestions[quizIndex];
    quizAnswered = false;
    quizQuestionCard.hidden = false;
    quizResult.hidden = true;
    quizProgress.hidden = false;
    quizProgressTrack.hidden = false;
    quizNextButton.hidden = false;
    quizNextButton.disabled = true;
    quizNextButton.textContent = 'Escolha uma alternativa';
    document.getElementById('quizProgressLabel').textContent = `Pergunta ${quizIndex + 1} de ${quizQuestions.length}`;
    document.getElementById('quizScoreLabel').textContent = `Acertos: ${quizScore}`;
    quizQuestion.textContent = question.question;
    quizFeedback.textContent = '';
    quizFeedback.className = 'quiz-feedback';
    quizFeedback.hidden = true;
    quizProgressTrack.setAttribute('aria-valuenow', String(quizIndex + 1));
    document.getElementById('quizProgressBar').style.width = `${((quizIndex + 1) / quizQuestions.length) * 100}%`;
    quizOptions.replaceChildren();

    question.options.forEach((text, optionIndex) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'quiz-option';
      option.setAttribute('aria-pressed', 'false');
      const letter = document.createElement('span');
      letter.className = 'quiz-option-letter';
      letter.setAttribute('aria-hidden', 'true');
      letter.textContent = String.fromCharCode(65 + optionIndex);
      const label = document.createElement('span');
      label.className = 'quiz-option-text';
      label.textContent = text;
      option.append(letter, label);
      option.addEventListener('click', () => answerQuestion(optionIndex));
      quizOptions.appendChild(option);
    });
  }

  function answerQuestion(selectedIndex) {
    if (quizAnswered) return;
    quizAnswered = true;
    const question = quizQuestions[quizIndex];
    const correct = selectedIndex === question.answer;
    if (correct) quizScore += 1;

    [...quizOptions.children].forEach((option, optionIndex) => {
      option.disabled = true;
      if (optionIndex === question.answer) option.classList.add('is-correct');
      if (optionIndex === selectedIndex && !correct) option.classList.add('is-incorrect');
      option.setAttribute('aria-pressed', String(optionIndex === selectedIndex));
    });

    quizFeedback.textContent = `${correct ? 'Correto!' : 'Ainda não.'} ${question.explanation}`;
    quizFeedback.classList.add(correct ? 'is-correct' : 'is-incorrect');
    quizFeedback.hidden = false;
    document.getElementById('quizScoreLabel').textContent = `Acertos: ${quizScore}`;
    quizNextButton.disabled = false;
    quizNextButton.textContent = quizIndex === quizQuestions.length - 1 ? 'Ver resultado' : 'Próxima pergunta';
    quizNextButton.focus();
  }

  function showQuizResult() {
    quizQuestionCard.hidden = true;
    quizProgress.hidden = true;
    quizProgressTrack.hidden = true;
    quizNextButton.hidden = true;
    document.getElementById('quizResultTitle').textContent = `Você acertou ${quizScore} de ${quizQuestions.length}!`;
    const message = quizScore === quizQuestions.length
      ? 'Mandou bem! Você revisou os principais conceitos da apresentação.'
      : quizScore >= 4
        ? 'Boa! Você já domina boa parte do conteúdo. As explicações mostram onde revisar.'
        : 'Vale revisar alguns conceitos nos slides indicados nas explicações e tentar de novo.';
    document.getElementById('quizResultMessage').textContent = message;
    quizResult.hidden = false;
    document.getElementById('quizRestartButton').focus();
  }

  function resetQuiz() {
    quizIndex = 0;
    quizScore = 0;
    renderQuizQuestion();
    quizQuestion.focus();
  }

  function advanceQuiz() {
    if (!quizAnswered) return;
    if (quizIndex < quizQuestions.length - 1) {
      quizIndex += 1;
      renderQuizQuestion();
      quizQuestion.focus();
      return;
    }
    showQuizResult();
  }

  function go(next, updateHash = true) {
    index = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', String(!active));
      if (active) slide.scrollTop = 0;
      dotButtons[i].setAttribute('aria-current', String(active));
      items[i].classList.toggle('current', active);
    });
    currentLabel.textContent = pad(index + 1);
    progress.style.width = `${((index + 1) / slides.length) * 100}%`;
    document.getElementById('prevButton').disabled = index === 0;
    document.getElementById('nextButton').disabled = index === slides.length - 1;
    if (updateHash) history.replaceState(null, '', index === 0 ? location.pathname + location.search : `#slide-${index + 1}`);
    if (!isEntryMode()) document.title = `${slides[index].dataset.title} · Manutenção Industrial | SENAI`;
  }

  function openOverview() {
    overview.classList.add('open');
    overview.setAttribute('aria-hidden', 'false');
    document.getElementById('closeOverview').focus();
  }

  function closeOverview() {
    overview.classList.remove('open');
    overview.setAttribute('aria-hidden', 'true');
    document.getElementById('overviewButton').focus();
  }

  document.getElementById('startPresentationButton').addEventListener('click', startPresentation);
  document.getElementById('othersButton').addEventListener('click', () => openOthers());
  document.getElementById('othersBackButton').addEventListener('click', () => {
    showMenu();
    document.getElementById('othersButton').focus();
  });
  document.getElementById('videoOption').addEventListener('click', openVideo);
  document.getElementById('quizOption').addEventListener('click', () => {
    setPanel(quizPanel, 'quiz', 'Quiz de revisão · Grupo Vingadores | SENAI');
    resetQuiz();
  });
  document.getElementById('factoryOption').addEventListener('click', () => {
    setPanel(factoryPanel, 'factory', 'Turno em Alerta · Grupo Vingadores | SENAI');
    document.getElementById('factoryStart').focus();
  });
  document.getElementById('videoBackButton').addEventListener('click', () => openOthers('videoOption'));
  document.getElementById('quizBackButton').addEventListener('click', () => openOthers('quizOption'));
  document.getElementById('factoryBackButton').addEventListener('click', () => { window.FactoryGame?.stop(); openOthers('factoryOption'); });
  document.getElementById('quizNextButton').addEventListener('click', advanceQuiz);
  document.getElementById('quizRestartButton').addEventListener('click', resetQuiz);

  groupVideo.addEventListener('error', () => {
    groupVideo.hidden = true;
    videoPlaceholder.hidden = false;
  });

  document.querySelector('.skip-link').addEventListener('click', event => {
    if (isEntryMode()) {
      event.preventDefault();
      startPresentation();
    }
  });
  document.getElementById('menuButton').addEventListener('click', () => {
    showMenu();
    document.getElementById('startPresentationButton').focus();
  });
  document.getElementById('prevButton').addEventListener('click', () => go(index - 1));
  document.getElementById('nextButton').addEventListener('click', () => go(index + 1));
  document.getElementById('overviewButton').addEventListener('click', openOverview);
  document.getElementById('closeOverview').addEventListener('click', closeOverview);
  document.getElementById('fullscreenButton').addEventListener('click', async () => {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  });

  document.addEventListener('keydown', event => {
    if (document.body.classList.contains('welcome-mode')) return;
    if (document.body.classList.contains('video-mode')) {
      if (event.key === 'Escape') openOthers('videoOption');
      return;
    }
    if (document.body.classList.contains('others-mode')) {
      if (event.key === 'Escape') {
        showMenu();
        document.getElementById('othersButton').focus();
      }
      return;
    }
    if (document.body.classList.contains('quiz-mode')) {
      if (event.key === 'Escape') openOthers('quizOption');
      return;
    }
    if (document.body.classList.contains('factory-mode')) {
      if (event.key === 'Escape' && document.getElementById('factoryDialogue').hidden) openOthers('factoryOption');
      return;
    }
    if (overview.classList.contains('open')) {
      if (event.key === 'Escape' || event.key.toLowerCase() === 'o') {
        event.preventDefault();
        closeOverview();
      }
      return;
    }
    if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); go(index + 1); }
    if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); go(index - 1); }
    if (event.key === 'Home') { event.preventDefault(); go(0); }
    if (event.key === 'End') { event.preventDefault(); go(slides.length - 1); }
    if (event.key.toLowerCase() === 'o') openOverview();
    if (event.key.toLowerCase() === 'f') document.getElementById('fullscreenButton').click();
  });

  let touchX = 0;
  let touchY = 0;
  document.addEventListener('touchstart', event => {
    touchX = event.changedTouches[0].clientX;
    touchY = event.changedTouches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', event => {
    if (isEntryMode()) return;
    const dx = event.changedTouches[0].clientX - touchX;
    const dy = event.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  const restartLink = document.getElementById('restartLink');
  if (restartLink) restartLink.addEventListener('click', event => { event.preventDefault(); go(0); });
  const match = location.hash.match(/^#slide-(\d+)$/);
  go(match ? Number(match[1]) - 1 : 0, false);
})();
