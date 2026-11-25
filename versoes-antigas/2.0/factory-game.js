(() => {
  const canvas = document.getElementById('factoryCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dialogue = document.getElementById('factoryDialogue');
  const speaker = document.getElementById('factorySpeaker');
  const message = document.getElementById('factoryText');
  const choices = document.getElementById('factoryChoices');
  const prompt = document.getElementById('factoryPrompt');
  const status = document.getElementById('factoryStatus');
  const evidenceList = document.getElementById('factoryEvidenceList');
  const objective = document.getElementById('factoryObjective');
  const startOverlay = document.querySelector('.factory-start');

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const FLOOR = 424;
  const WORLD = 2720;
  const PLAYER_SPEED = 230;
  const DISTANCE = 82;

  const evidence = [
    {
      id: 'order', x: 390, name: 'Ordem de serviço', short: 'OS-048',
      text: 'A OS-048 é da prensa 04. No cabeçalho, três serviços aparecem como concluídos às 14:12.'
    },
    {
      id: 'witness', x: 720, name: 'Relato de Marta', short: 'TESTEMUNHA',
      text: 'Marta confirma: “Eu só lubrifiquei o eixo. Não troquei rolamento nem sensor neste turno.”'
    },
    {
      id: 'log', x: 1030, name: 'Livro de manutenção', short: 'LOG 14:12',
      text: 'O log tem três linhas para a mesma OS. A coluna servicos contém “lubrificar, trocar rolamento, calibrar sensor”.'
    },
    {
      id: 'machine', x: 1240, name: 'Etiqueta da prensa', short: 'MÁQUINA 04',
      text: 'A placa identifica a prensa como M-04. O relatório impresso mostra o código M-40 em uma linha: há também um erro de digitação.'
    }
  ];

  const stations = [
    { id: 'order', x: 390, kind: 'clipboard', label: 'OS-048', title: 'Ordem de serviço' },
    { id: 'witness', x: 720, kind: 'worker', label: 'MARTA', title: 'Operadora' },
    { id: 'log', x: 1030, kind: 'paper', label: 'LIVRO', title: 'Livro de manutenção' },
    { id: 'machine', x: 1240, kind: 'tag', label: 'M-04', title: 'Etiqueta da prensa' },
    { id: 'relation', x: 1510, kind: 'terminal', label: 'RELACIONAR', title: 'Mapa de ordens' },
    { id: 'normalization', x: 1810, kind: 'bench', label: '1FN', title: 'Bancada de dados' },
    { id: 'join', x: 2120, kind: 'monitor', label: 'CONSULTA', title: 'Terminal de consulta' },
    { id: 'transaction', x: 2320, kind: 'terminal', label: 'TCL', title: 'Console de transação' },
    { id: 'safety', x: 2520, kind: 'press', label: 'PRENSA 04', title: 'Painel de segurança' }
  ];

  const puzzles = {
    relation: {
      speaker: 'MAPA DE ORDENS · RELACIONAMENTO',
      intro: 'A OS-048 aparece em mais de uma linha, e o relato de Marta diverge do cabeçalho. Como modelar isso sem copiar a ordem em cada lugar?',
      clue: ['order', 'witness'],
      success: 'O mapa ficou coerente: uma ordem pode ter várias manutenções; cada manutenção guarda a chave da sua ordem. Isso permite comparar o que foi solicitado com o que foi realmente feito.',
      options: [
        { correct: true, label: 'Uma ordem tem várias manutenções; cada manutenção referencia uma ordem por chave estrangeira.', feedback: 'Correto: a relação é 1:N, com a chave da ordem nas linhas de manutenção.' },
        { label: 'Uma ordem e uma manutenção são a mesma entidade; misture todos os campos.', feedback: 'Assim você perde a separação entre o pedido e cada execução realizada.' },
        { label: 'Cada manutenção pode apontar para várias ordens sem uma tabela de ligação.', feedback: 'O modelo precisa expressar a cardinalidade e indicar onde fica a chave estrangeira.' }
      ]
    },
    normalization: {
      speaker: 'BANCADA DE DADOS · 1FN',
      intro: 'O livro guarda três serviços dentro de um único campo. Você precisa preparar registros que possam ser consultados sem lista de texto.',
      clue: ['log'],
      success: 'A lista virou linhas atômicas, cada uma ligada à manutenção. Agora dá para contar e consultar cada serviço separadamente.',
      options: [
        { label: 'Criar colunas serviço1, serviço2 e serviço3 para sempre.', feedback: 'Colunas repetidas limitam a quantidade de serviços e continuam difíceis de consultar.' },
        { correct: true, label: 'Separar cada serviço em uma linha, com um valor por campo e vínculo à manutenção.', feedback: 'Isso atende à 1FN: valores atômicos e sem grupos repetidos.' },
        { label: 'Manter a lista por vírgula e criar um índice sobre o texto inteiro.', feedback: 'Índice não corrige a estrutura: os serviços continuam agrupados em um campo.' }
      ]
    },
    join: {
      speaker: 'TERMINAL DE CONSULTA · JOIN',
      intro: 'Cruze manutenção, técnico e máquina usando as chaves. Qual resultado da consulta corresponde ao que as evidências sustentam?',
      clue: ['order', 'witness', 'log', 'machine'],
      success: 'O JOIN relacionou as chaves certas. A consulta mostra o registro suspeito sem tratar o cabeçalho como prova de execução: a fala de Marta e o log precisam ser confrontados.',
      options: [
        { label: 'Apagar a OS-048 e retornar somente a placa M-04.', feedback: 'Isso não relaciona as tabelas nem preserva o histórico que precisa ser auditado.' },
        { label: 'Juntar por descrição do serviço e considerar todos os serviços concluídos.', feedback: 'A descrição não é uma chave confiável; além disso, o relato contradiz o cabeçalho.' },
        { correct: true, label: 'Relacionar manutenção.id_tecnico e manutencao.id_maquina às tabelas correspondentes e exibir OS, técnico e máquina.', feedback: 'Certo: JOIN usa as chaves relacionadas para montar a visão; a divergência vira evidência, não algo a esconder.' }
      ]
    },
    transaction: {
      speaker: 'CONSOLE DE SEGURANÇA · TCL',
      intro: 'Você encontrou um registro M-40 inconsistente e três serviços que não batem com o relato. Qual sequência preserva o que está correto e permite reverter só a mudança suspeita?',
      clue: ['order', 'witness', 'log', 'machine'],
      success: 'A transação preservou a manutenção confirmada, voltou ao SAVEPOINT para desfazer a alteração suspeita e registrou a revisão. A prensa permanece bloqueada para inspeção.',
      options: [
        { label: 'Apagar todas as linhas da OS, dar COMMIT e ligar a prensa.', feedback: 'Isso destrói evidências e libera o equipamento sem inspeção.' },
        { label: 'Dar ROLLBACK total, ignorar o alerta e seguir a produção.', feedback: 'O ROLLBACK total perde alterações válidas; a falha de segurança continua sem tratamento.' },
        { correct: true, label: 'Registrar a manutenção confirmada, criar SAVEPOINT, revisar a máquina, fazer ROLLBACK TO do ajuste suspeito e COMMIT do restante após validação.', feedback: 'Sequência segura: o ponto de salvamento limita o desfazimento e o histórico fica íntegro.' }
      ]
    }
  };

  const state = {
    active: false,
    finished: false,
    dialogOpen: false,
    x: 90,
    camera: 0,
    lastFrame: 0,
    keys: Object.create(null),
    found: new Set(),
    solved: new Set(),
    mistakes: 0,
    previousCorrectSlot: -1,
    outcome: ''
  };

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function textAt(text, x, y, color = '#f0d88b', size = 12, align = 'center') {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = align;
    ctx.fillText(text, Math.round(x), Math.round(y));
  }

  function drawSky() {
    rect(0, 0, WIDTH, HEIGHT, '#172832');
    rect(0, 0, WIDTH, 118, '#1b2931');
    // Factory windows, roof beams, and warning lights.
    for (let i = 0; i < 8; i += 1) {
      const x = i * 145 - (state.camera * 0.16) % 145;
      rect(x + 7, 36, 100, 72, '#28404a');
      rect(x + 12, 41, 90, 61, i % 2 ? '#b58c4c' : '#76908a');
      rect(x + 53, 41, 5, 61, '#263640');
      rect(x + 7, 67, 100, 5, '#263640');
      rect(x - 7, 119, 9, 195, '#394b53');
    }
    rect(0, 121, WIDTH, 10, '#82908a');
    rect(0, 304, WIDTH, 10, '#52656b');
    rect(0, 314, WIDTH, 8, '#87928a');
    // Distinct zones make progress through the factory legible.
    const zones = [
      { x: 0, name: 'LINHA 4 · RELATOS', color: '#3b6a67' },
      { x: 820, name: 'ARQUIVO · EVIDÊNCIAS', color: '#778c69' },
      { x: 1570, name: 'SALA DE DADOS', color: '#927547' },
      { x: 2220, name: 'PRENSA 04 · ACESSO CONTROLADO', color: '#a65347' }
    ];
    zones.forEach(zone => {
      const sx = zone.x - state.camera;
      if (sx > WIDTH || sx < -500) return;
      rect(sx, 155, 4, 120, zone.color);
      textAt(zone.name, sx + 20, 151, '#c4c7b5', 10, 'left');
    });
    // Suspended conduit and a slow conveyor with parts.
    rect(0, 277, WIDTH, 7, '#59676a');
    rect(0, FLOOR + 2, WIDTH, 12, '#9a8a5d');
    rect(0, FLOOR + 14, WIDTH, HEIGHT - FLOOR - 14, '#46545b');
    for (let x = -((state.camera * 0.7) % 56); x < WIDTH; x += 56) {
      rect(x, FLOOR + 24, 26, 7, '#d1aa4d');
      rect(x + 26, FLOOR + 24, 27, 7, '#33434a');
      rect(x + 5, FLOOR + 67, 34, 4, '#657277');
    }
    for (let x = 0; x < WORLD; x += 370) {
      const sx = x - state.camera;
      if (sx > -30 && sx < WIDTH + 30) {
        rect(sx, FLOOR + 91, 4, 25, '#77847f');
        rect(sx - 11, FLOOR + 112, 28, 4, '#77847f');
      }
    }
  }

  function drawWorker(x, y, npc = false) {
    const stride = !npc && !state.dialogOpen && (state.keys.ArrowRight || state.keys.d || state.keys.D || state.keys.ArrowLeft || state.keys.a || state.keys.A)
      ? Math.sin(state.lastFrame * 0.018) * 2 : 0;
    const shirt = npc ? '#4b9f94' : '#e9b84f';
    const pants = npc ? '#303d51' : '#273b4c';
    rect(x - 13, y - 50 + stride, 26, 28, shirt);
    rect(x - 10, y - 64 + stride, 20, 15, '#dfb78f');
    rect(x - 12, y - 68 + stride, 24, 7, npc ? '#d8d0be' : '#f2d06c');
    rect(x - 10, y - 43 + stride, 7, 19, '#f2d06c');
    rect(x + 3, y - 43 + stride, 7, 19, '#f2d06c');
    rect(x - 12, y - 23 + stride, 9, 16, pants);
    rect(x + 3, y - 23 + stride, 9, 16, pants);
    rect(x - 15, y - 8 + stride, 13, 5, '#17232b');
    rect(x + 2, y - 8 + stride, 13, 5, '#17232b');
    rect(x + 4, y - 58 + stride, 3, 3, '#2a2830');
  }

  function drawStation(station) {
    const x = station.x - state.camera;
    if (x < -120 || x > WIDTH + 120) return;
    const done = state.found.has(station.id) || state.solved.has(station.id);
    const c = done ? '#87c49a' : '#e8c66b';
    if (station.kind === 'clipboard') {
      rect(x - 30, FLOOR - 98, 60, 92, '#a37b48');
      rect(x - 24, FLOOR - 91, 48, 75, '#e7d9b4');
      rect(x - 9, FLOOR - 96, 18, 9, '#d1b35c');
      for (let row = 0; row < 4; row += 1) rect(x - 17, FLOOR - 78 + row * 14, 34, 3, '#718481');
      rect(x - 17, FLOOR - 23, 20, 6, '#b45043');
    } else if (station.kind === 'worker') {
      rect(x - 32, FLOOR - 6, 64, 6, '#304149');
      drawWorker(x, FLOOR - 3, true);
    } else if (station.kind === 'paper') {
      rect(x - 35, FLOOR - 74, 70, 67, '#d6c79e');
      rect(x - 28, FLOOR - 68, 56, 8, '#53666a');
      for (let row = 0; row < 3; row += 1) {
        rect(x - 25, FLOOR - 49 + row * 14, 50, 3, row === 1 ? '#b65a4c' : '#71827b');
        rect(x - 25, FLOOR - 42 + row * 14, 29, 3, '#939882');
      }
    } else if (station.kind === 'tag') {
      rect(x - 44, FLOOR - 68, 88, 61, '#4c5d61');
      rect(x - 36, FLOOR - 60, 72, 45, '#ead584');
      textAt('M-04', x, FLOOR - 31, '#283c42', 18);
      rect(x - 25, FLOOR - 24, 50, 3, '#83918a');
    } else if (station.kind === 'terminal') {
      rect(x - 44, FLOOR - 125, 88, 120, '#44575d');
      rect(x - 36, FLOOR - 115, 72, 63, '#243a42');
      rect(x - 30, FLOOR - 107, 60, 7, '#84ad8e');
      rect(x - 30, FLOOR - 92, 41, 4, '#c3aa62');
      rect(x - 30, FLOOR - 81, 53, 4, '#7c9d91');
      rect(x - 21, FLOOR - 48, 42, 10, '#63757a');
    } else if (station.kind === 'bench') {
      rect(x - 58, FLOOR - 72, 116, 13, '#8b744c');
      rect(x - 48, FLOOR - 59, 9, 53, '#526268');
      rect(x + 39, FLOOR - 59, 9, 53, '#526268');
      const colors = ['#78b39a', '#d7b45b', '#b75d4e'];
      colors.forEach((color, idx) => {
        rect(x - 38 + idx * 30, FLOOR - 95, 25, 23, color);
        rect(x - 33 + idx * 30, FLOOR - 87, 15, 4, '#e8e0bd');
      });
    } else if (station.kind === 'monitor') {
      rect(x - 47, FLOOR - 117, 94, 111, '#41545a');
      rect(x - 39, FLOOR - 108, 78, 65, '#1c3239');
      for (let row = 0; row < 4; row += 1) {
        rect(x - 31, FLOOR - 98 + row * 13, 57 - row * 5, 4, row === 2 ? '#dc8d56' : '#8bb29c');
      }
      rect(x - 27, FLOOR - 36, 54, 6, '#7d8a7d');
    } else if (station.kind === 'press') {
      rect(x - 68, FLOOR - 148, 136, 142, '#58666a');
      rect(x - 53, FLOOR - 136, 106, 95, '#263a40');
      rect(x - 43, FLOOR - 129, 86, 17, '#d3ad52');
      rect(x - 13, FLOOR - 110, 26, 67, state.finished && state.outcome === 'safe' ? '#6eaa83' : '#bd5548');
      rect(x - 59, FLOOR - 40, 118, 11, '#a9a28a');
      rect(x - 61, FLOOR - 156, 122, 9, '#bf5147');
      for (let i = 0; i < 4; i += 1) rect(x - 50 + i * 33, FLOOR - 151, 16, 3, '#edc66e');
    }
    const label = done ? '✓ ' + station.label : station.label;
    textAt(label, x, FLOOR - (station.kind === 'press' ? 168 : station.kind === 'terminal' || station.kind === 'monitor' ? 137 : station.kind === 'worker' ? 89 : 110), c, 11);
  }

  function draw() {
    ctx.imageSmoothingEnabled = false;
    drawSky();
    stations.forEach(drawStation);
    // A few sparks make the factory feel active without obscuring text.
    for (let i = 0; i < 7; i += 1) {
      const x = (i * 167 + state.lastFrame * 0.24) % WIDTH;
      rect(x, 190 + Math.sin(state.lastFrame * 0.003 + i) * 11, 3, 3, i % 2 ? '#d2ab55' : '#75a792');
    }
    drawWorker(state.x - state.camera, FLOOR - 3);
    if (state.active && !state.finished) {
      rect(16, 15, 235, 43, '#0a151de8');
      textAt('TURNO EM ALERTA · 2.0', 27, 34, '#f0d88b', 13, 'left');
      textAt('← → / A D ANDAR · E INVESTIGAR', 27, 50, '#c1c9bd', 9, 'left');
    }
  }

  function nearestStation() {
    return stations
      .map(station => ({ station, distance: Math.abs(station.x - state.x) }))
      .filter(item => item.distance <= DISTANCE)
      .sort((a, b) => a.distance - b.distance)[0] || null;
  }

  function updatePrompt() {
    const nearby = nearestStation();
    if (!state.active) prompt.textContent = 'Comece a investigação';
    else if (!nearby) prompt.textContent = 'Procure pistas e pessoas pelo chão de fábrica';
    else {
      const completed = state.found.has(nearby.station.id) || state.solved.has(nearby.station.id);
      prompt.textContent = `${completed ? '✓' : 'E'} · ${nearby.station.title}`;
    }
  }

  function renderEvidence() {
    const found = evidence.filter(item => state.found.has(item.id));
    evidenceList.replaceChildren();
    if (!found.length) {
      const empty = document.createElement('span');
      empty.className = 'factory-evidence-empty';
      empty.textContent = 'Ainda sem pistas — procure papéis, pessoas e registros na fábrica.';
      evidenceList.appendChild(empty);
    } else {
      found.forEach(item => {
        const chip = document.createElement('span');
        chip.className = 'factory-evidence-chip';
        chip.textContent = item.short;
        chip.title = item.text;
        evidenceList.appendChild(chip);
      });
    }
    const solvedCount = state.solved.size;
    const foundCount = state.found.size;
    status.textContent = `${foundCount}/4 evidências · ${solvedCount}/4 análises · ${state.mistakes} tentativa(s) refeita(s)`;
    objective.textContent = state.finished
      ? (state.outcome === 'safe' ? 'Prensa isolada; aguarde inspeção técnica.' : 'Quase acidente registrado; reveja as evidências e tente novamente.')
      : state.found.size < evidence.length
        ? 'Investigue os registros antes de concluir o que aconteceu.'
        : state.solved.size < 4
          ? 'Compare as pistas, resolva as análises e decida o próximo passo.'
          : 'Todas as evidências foram cruzadas. Vá ao painel da prensa e decida com segurança.';
  }

  function closeDialogue() {
    dialogue.hidden = true;
    state.dialogOpen = false;
    updatePrompt();
  }

  function present(speakerName, body, actions = [{ label: 'Continuar', run: closeDialogue }]) {
    speaker.textContent = speakerName;
    message.textContent = body;
    choices.replaceChildren();
    actions.forEach(action => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = action.label;
      if (action.correct) button.dataset.correct = 'true';
      button.addEventListener('click', () => action.run(button));
      choices.appendChild(button);
    });
    dialogue.hidden = false;
    state.dialogOpen = true;
    choices.querySelector('button')?.focus();
  }

  function collectEvidence(item) {
    if (state.found.has(item.id)) {
      present(item.name.toUpperCase(), item.text, [{ label: 'Fechar diário', run: closeDialogue }]);
      return;
    }
    state.found.add(item.id);
    renderEvidence();
    present(`PISTA REGISTRADA · ${item.name.toUpperCase()}`, item.text, [
      { label: 'Anotar no diário', run: closeDialogue }
    ]);
  }

  function shuffled(options) {
    const result = options.map(option => ({ ...option }));
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    let correct = result.findIndex(option => option.correct);
    if (correct === state.previousCorrectSlot && correct >= 0) {
      const next = (correct + 1 + Math.floor(Math.random() * (result.length - 1))) % result.length;
      [result[correct], result[next]] = [result[next], result[correct]];
      correct = next;
    }
    state.previousCorrectSlot = correct;
    return result;
  }

  function openPuzzle(key) {
    const puzzle = puzzles[key];
    if (state.solved.has(key)) {
      present(puzzle.speaker, puzzle.success, [{ label: 'Voltar à investigação', run: closeDialogue }]);
      return;
    }
    const missing = puzzle.clue.filter(id => !state.found.has(id));
    if (missing.length) {
      const missingNames = missing.map(id => evidence.find(item => item.id === id).short).join(', ');
      present('ANÁLISE BLOQUEADA', `Não conclua só pela ordem de serviço. Ainda faltam evidências: ${missingNames}. Explore a fábrica e registre essas pistas primeiro.`);
      return;
    }
    present(puzzle.speaker, puzzle.intro, shuffled(puzzle.options).map(option => ({
      label: option.label,
      correct: option.correct,
      run: button => {
        if (!option.correct) {
          state.mistakes += 1;
          button.classList.add('wrong-choice');
          message.textContent = `Ainda não. ${option.feedback}`;
          renderEvidence();
          return;
        }
        state.solved.add(key);
        renderEvidence();
        present('ANÁLISE REGISTRADA', `${option.feedback} ${puzzle.success}`, [{ label: 'Continuar investigação', run: closeDialogue }]);
      }
    })));
  }

  function finishInvestigation(choice) {
    state.finished = true;
    state.active = true;
    state.outcome = choice;
    renderEvidence();
    draw();
    if (choice === 'safe') {
      present('FINAL · PARADA SEGURA', 'Você manteve a prensa isolada, registrou a divergência sem apagar histórico e pediu inspeção antes de liberar a produção. A evidência indica registros incompatíveis — não prova quem os alterou. O turno termina com a máquina bloqueada e a equipe protegida.', [
        { label: 'Investigar de novo', run: start },
        { label: 'Voltar para Outros', run: () => document.getElementById('factoryBackButton').click() }
      ]);
    } else if (choice === 'erase') {
      present('FINAL · EVIDÊNCIA APAGADA', 'As linhas foram excluídas para “limpar” o relatório e a prensa foi liberada sem inspeção. A divergência desapareceu da tela, não da máquina. O supervisor interrompe a produção: o histórico precisa ser restaurado e a investigação recomeçada.', [
        { label: 'Rever a investigação', run: start },
        { label: 'Voltar para Outros', run: () => document.getElementById('factoryBackButton').click() }
      ]);
    } else {
      present('FINAL · ALERTA IGNORADO', 'A prensa voltou ao ciclo apesar do alerta. Um sensor vibra e a linha é parada pelo sistema de emergência. Não houve feridos, mas o quase acidente poderia ter sido evitado com uma parada segura e uma transação revisada.', [
        { label: 'Tentar novamente', run: start },
        { label: 'Voltar para Outros', run: () => document.getElementById('factoryBackButton').click() }
      ]);
    }
  }

  function openSafetyPanel() {
    if (state.solved.size < 4) {
      present('PAINEL BLOQUEADO', `A parada exige as quatro análises completas. Até agora: ${state.solved.size}/4. Revise relação entre tabelas, 1FN, JOIN e a transação antes de decidir.`);
      return;
    }
    present('PAINEL DA PRENSA · DECISÃO FINAL', 'As pistas estão cruzadas e as análises foram registradas. O que você faz com a prensa 04?', shuffled([
      {
        correct: true,
        label: 'Manter bloqueada, sinalizar a área, registrar a divergência e solicitar inspeção antes de religar.',
        run: () => finishInvestigation('safe')
      },
      {
        label: 'Apagar os registros duplicados e liberar a máquina para não atrasar a produção.',
        run: () => finishInvestigation('erase')
      },
      {
        label: 'Ignorar a divergência e reiniciar a prensa; o relatório diz que está tudo certo.',
        run: () => finishInvestigation('ignore')
      }
    ]).map(option => ({ label: option.label, run: option.run })));
  }

  function interact() {
    if (!state.active || state.dialogOpen || state.finished) return;
    const nearby = nearestStation();
    if (!nearby) return;
    const id = nearby.station.id;
    if (id === 'order') return collectEvidence(evidence[0]);
    if (id === 'witness') return collectEvidence(evidence[1]);
    if (id === 'log') return collectEvidence(evidence[2]);
    if (id === 'machine') return collectEvidence(evidence[3]);
    if (id === 'relation') return openPuzzle('relation');
    if (id === 'normalization') return openPuzzle('normalization');
    if (id === 'join') return openPuzzle('join');
    if (id === 'transaction') return openPuzzle('transaction');
    if (id === 'safety') return openSafetyPanel();
  }

  function start() {
    state.active = true;
    state.finished = false;
    state.dialogOpen = false;
    state.x = 90;
    state.camera = 0;
    state.found.clear();
    state.solved.clear();
    state.mistakes = 0;
    state.previousCorrectSlot = -1;
    state.outcome = '';
    state.keys = Object.create(null);
    dialogue.hidden = true;
    startOverlay.hidden = true;
    renderEvidence();
    present('CHEFE DE TURNO · CASO PR-04', 'A prensa 04 foi parada após um ciclo irregular. A OS-048 afirma que três serviços foram concluídos; a operadora relata outra coisa. Investigue primeiro. Não religue a máquina e não apague registros.', [{ label: 'Aceitar o turno', run: closeDialogue }]);
    canvas.focus();
  }

  function frame(timestamp) {
    const delta = Math.min(0.045, Math.max(0, (timestamp - state.lastFrame) / 1000));
    state.lastFrame = timestamp;
    if (state.active && !state.dialogOpen && !state.finished) {
      const left = state.keys.ArrowLeft || state.keys.a || state.keys.A;
      const right = state.keys.ArrowRight || state.keys.d || state.keys.D;
      if (left) state.x -= PLAYER_SPEED * delta;
      if (right) state.x += PLAYER_SPEED * delta;
      state.x = Math.max(38, Math.min(WORLD - 48, state.x));
      state.camera = Math.max(0, Math.min(WORLD - WIDTH, state.x - WIDTH * 0.4));
      updatePrompt();
    }
    draw();
    requestAnimationFrame(frame);
  }

  document.getElementById('factoryStart').addEventListener('click', start);
  document.getElementById('factoryReset').addEventListener('click', start);
  document.getElementById('factoryInteract').addEventListener('click', interact);
  document.getElementById('factoryBackButton').addEventListener('click', () => {
    state.active = false;
    state.dialogOpen = false;
    dialogue.hidden = true;
    startOverlay.hidden = false;
  });

  document.querySelectorAll('[data-move]').forEach(button => {
    const key = button.dataset.move;
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      state.keys[key] = true;
      button.setPointerCapture?.(event.pointerId);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
      button.addEventListener(type, () => { state.keys[key] = false; });
    });
  });

  document.addEventListener('keydown', event => {
    if (!state.active) return;
    if (['ArrowLeft', 'ArrowRight', ' ', 'e', 'E'].includes(event.key)) event.preventDefault();
    if (event.key === 'Escape' && !dialogue.hidden) {
      closeDialogue();
      return;
    }
    if (event.key === 'e' || event.key === 'E') {
      if (!state.dialogOpen) interact();
    }
    state.keys[event.key] = true;
  });

  document.addEventListener('keyup', event => {
    state.keys[event.key] = false;
  });

  renderEvidence();
  updatePrompt();
  requestAnimationFrame(frame);
  window.FactoryGame = {
    start,
    stop() {
      state.active = false;
      state.dialogOpen = false;
      dialogue.hidden = true;
      startOverlay.hidden = false;
    }
  };
})();
