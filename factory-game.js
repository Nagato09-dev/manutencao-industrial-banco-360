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
  const WORLD_WIDTH = 1800;
  const WORLD_HEIGHT = 1200;
  const PLAYER_SPEED = 230;
  const DISTANCE = 82;

  const evidence = [
    {
      id: 'order', x: 270, y: 260, name: 'Ordem de serviço', short: 'OS-048',
      text: 'A OS-048 é da prensa 04. No cabeçalho, três serviços aparecem como concluídos às 14:12.'
    },
    {
      id: 'witness', x: 500, y: 300, name: 'Relato de Marta', short: 'TESTEMUNHA',
      text: 'Marta confirma: “Eu só lubrifiquei o eixo. Não troquei rolamento nem sensor neste turno.”'
    },
    {
      id: 'log', x: 280, y: 850, name: 'Livro de manutenção', short: 'LOG 14:12',
      text: 'O log tem três linhas para a mesma OS. A coluna servicos contém “lubrificar, trocar rolamento, calibrar sensor”.'
    },
    {
      id: 'machine', x: 1120, y: 270, name: 'Etiqueta da prensa', short: 'MÁQUINA 04',
      text: 'A placa identifica a prensa como M-04. O relatório impresso mostra o código M-40 em uma linha: há também um erro de digitação.'
    }
  ];

  const stations = [
    { id: 'order', x: 270, y: 260, kind: 'clipboard', label: 'OS-048', title: 'Ordem de serviço' },
    { id: 'witness', x: 500, y: 300, kind: 'worker', label: 'MARTA', title: 'Operadora' },
    { id: 'log', x: 280, y: 850, kind: 'paper', label: 'LIVRO', title: 'Livro de manutenção' },
    { id: 'machine', x: 1120, y: 270, kind: 'tag', label: 'M-04', title: 'Etiqueta da prensa' },
    { id: 'relation', x: 1110, y: 820, kind: 'terminal', label: 'RELACIONAR', title: 'Mapa de ordens' },
    { id: 'normalization', x: 1310, y: 820, kind: 'bench', label: '1FN', title: 'Bancada de dados' },
    { id: 'join', x: 1500, y: 820, kind: 'monitor', label: 'CONSULTA', title: 'Terminal de consulta' },
    { id: 'transaction', x: 1600, y: 940, kind: 'terminal', label: 'TCL', title: 'Console de transação' },
    { id: 'safety', x: 1480, y: 340, kind: 'press', label: 'PRENSA 04', title: 'Painel de segurança' }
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
    x: 1370,
    y: 340,
    cameraX: 840,
    cameraY: 70,
    storyOpening: true,
    pressBlocked: false,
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

  function drawFactoryMap() {
    rect(0, 0, WIDTH, HEIGHT, '#18262d');
    for (let y = Math.floor(state.cameraY / 64) * 64; y < state.cameraY + HEIGHT + 64; y += 64) {
      for (let x = Math.floor(state.cameraX / 64) * 64; x < state.cameraX + WIDTH + 64; x += 64) {
        const sx = x - state.cameraX;
        const sy = y - state.cameraY;
        rect(sx, sy, 62, 62, (x / 64 + y / 64) % 2 ? '#39494d' : '#3d4d50');
        rect(sx + 5, sy + 5, 2, 2, '#53605f');
      }
    }
    const zones = [
      { x: 80, y: 90, w: 590, h: 390, name: 'ESCRITÓRIO DO TURNO', color: '#40565a' },
      { x: 1040, y: 90, w: 650, h: 390, name: 'LINHA DE PRODUÇÃO · PRENSA 04', color: '#555148' },
      { x: 80, y: 720, w: 590, h: 390, name: 'ARQUIVO DE MANUTENÇÃO', color: '#475449' },
      { x: 1040, y: 720, w: 650, h: 390, name: 'SALA DE DADOS', color: '#424e55' },
      { x: 670, y: 90, w: 370, h: 1020, name: 'CORREDOR CENTRAL', color: '#3b4b50' },
      { x: 80, y: 480, w: 1610, h: 240, name: 'PASSAGEM INDUSTRIAL', color: '#3b4b50' }
    ];
    zones.forEach(zone => {
      const sx = zone.x - state.cameraX;
      const sy = zone.y - state.cameraY;
      rect(sx, sy, zone.w, zone.h, zone.color);
      rect(sx + 4, sy + 4, zone.w - 8, 3, '#78827a');
      rect(sx + 4, sy + zone.h - 7, zone.w - 8, 3, '#78827a');
      textAt(zone.name, sx + 18, sy + 25, '#d4d0b7', 11, 'left');
    });
    // Conveyor belts, aisle markings, racks, pallets and safety posts give each sector a distinct floor plan.
    [145, 365].forEach(y => {
      const sy = y - state.cameraY;
      rect(1150 - state.cameraX, sy, 390, 62, '#263638');
      rect(1150 - state.cameraX, sy + 5, 390, 5, '#b59653');
      rect(1150 - state.cameraX, sy + 52, 390, 5, '#b59653');
      for (let x = 1170; x < 1530; x += 34) rect(x - state.cameraX, sy + 22, 18, 18, '#677477');
    });
    for (let x = 130; x < 600; x += 115) {
      rect(x - state.cameraX, 770 - state.cameraY, 72, 22, '#6a5940');
      rect(x - state.cameraX, 905 - state.cameraY, 72, 22, '#6a5940');
      for (let row = 0; row < 3; row += 1) rect(x + 8 - state.cameraX, 774 + row * 6 - state.cameraY, 54, 3, '#b69d66');
    }
    for (let x = 750; x < 1000; x += 50) {
      rect(x - state.cameraX, 595 - state.cameraY, 28, 5, '#cfaa4f');
      rect(x + 28 - state.cameraX, 595 - state.cameraY, 22, 5, '#303d40');
    }
    [760, 1000].forEach(x => [180, 430, 760, 1030].forEach(y => {
      rect(x - state.cameraX, y - state.cameraY, 18, 18, '#c5984b');
      rect(x + 4 - state.cameraX, y + 4 - state.cameraY, 10, 10, '#e0c36e');
    }));
    rect(80 - state.cameraX, 90 - state.cameraY, WORLD_WIDTH - 160, 10, '#202c30');
    rect(80 - state.cameraX, WORLD_HEIGHT - 100 - state.cameraY, WORLD_WIDTH - 160, 10, '#202c30');
    rect(80 - state.cameraX, 90 - state.cameraY, 10, WORLD_HEIGHT - 180, '#202c30');
    rect(WORLD_WIDTH - 90 - state.cameraX, 90 - state.cameraY, 10, WORLD_HEIGHT - 180, '#202c30');
  }

  function drawWorker(x, y, npc = false) {
    const moving = !npc && !state.dialogOpen && Object.values(state.keys).some(Boolean);
    const bob = moving ? Math.sin(state.lastFrame * 0.025) * 1.5 : 0;
    rect(x - 12, y + 7, 24, 7, '#202a2a');
    rect(x - 10, y - 9 + bob, 20, 20, npc ? '#3c9c8b' : '#dfaa3e');
    rect(x - 8, y - 15 + bob, 16, 12, '#d6b18e');
    rect(x - 9, y - 18 + bob, 18, 7, npc ? '#d8d4c4' : '#f0d268');
    rect(x - 13, y - 5, 5, 12, npc ? '#3c9c8b' : '#dfaa3e');
    rect(x + 8, y - 5, 5, 12, npc ? '#3c9c8b' : '#dfaa3e');
    if (!npc && state.storyOpening) {
      rect(x + 10, y - 7, 13, 3, '#c4c9bd');
      rect(x + 20, y - 10, 3, 8, '#c4c9bd');
    }
    rect(x - 6, y + 10 + bob, 5, 7, '#273740');
    rect(x + 2, y + 10 + bob, 5, 7, '#273740');
  }

  function drawStation(station) {
    const x = station.x - state.cameraX;
    const y = station.y - state.cameraY;
    if (x < -100 || x > WIDTH + 100 || y < -100 || y > HEIGHT + 100) return;
    const done = state.found.has(station.id) || state.solved.has(station.id);
    const c = done ? '#87c49a' : '#f0ce70';
    if (station.kind === 'clipboard') {
      rect(x - 34, y - 22, 68, 46, '#6d5840'); rect(x - 26, y - 18, 52, 36, '#d8ceb0');
      rect(x - 5, y - 16, 10, 5, '#c19f50');
      for (let r = 0; r < 3; r += 1) rect(x - 18, y - 8 + r * 8, 36, 2, '#60716e');
    } else if (station.kind === 'worker') {
      rect(x - 22, y + 16, 44, 6, '#2b3c3d'); drawWorker(x, y, true);
    } else if (station.kind === 'paper') {
      rect(x - 35, y - 26, 70, 52, '#65553e'); rect(x - 27, y - 19, 54, 38, '#ddd1aa');
      for (let r = 0; r < 4; r += 1) rect(x - 20, y - 12 + r * 8, 40, 2, r === 2 ? '#b55f4f' : '#77847a');
    } else if (station.kind === 'tag') {
      rect(x - 34, y - 28, 68, 56, '#4b5b5a'); rect(x - 25, y - 20, 50, 40, '#e8d581');
      textAt('M-04', x, y + 5, '#263b40', 16);
    } else if (station.kind === 'terminal' || station.kind === 'monitor') {
      rect(x - 30, y - 24, 60, 48, '#576467'); rect(x - 22, y - 18, 44, 30, '#20383c');
      rect(x - 16, y - 12, 32, 4, '#83b193'); rect(x - 16, y - 3, 24, 3, '#d2ac5c');
      rect(x - 8, y + 12, 16, 6, '#9ba198');
    } else if (station.kind === 'bench') {
      rect(x - 38, y - 24, 76, 48, '#7b6848'); rect(x - 31, y - 17, 62, 34, '#aa9160');
      ['#75aa8d', '#d9b44f', '#b75c4b'].forEach((color, i) => rect(x - 24 + i * 22, y - 8, 16, 16, color));
    } else if (station.kind === 'press') {
      rect(x - 70, y - 62, 140, 124, '#596568'); rect(x - 56, y - 50, 112, 96, '#25383b');
      rect(x - 43, y - 40, 86, 18, '#d0ae58');
      const pressColor = state.finished && state.outcome === 'safe' ? '#68a47a' : state.pressBlocked ? '#bd5548' : '#68a47a';
      rect(x - 18, y - 18, 36, 42, pressColor);
      rect(x - 60, y + 30, 120, 12, '#a9a28a'); rect(x - 66, y - 58, 132, 8, '#bf5147');
    }
    textAt((done ? '✓ ' : '') + station.label, x, y - (station.kind === 'press' ? 72 : 34), c, 10);
  }

  function draw() {
    ctx.imageSmoothingEnabled = false;
    drawFactoryMap();
    stations.forEach(drawStation);
    drawWorker(state.x - state.cameraX, state.y - state.cameraY);
    if (state.active && !state.finished) {
      rect(16, 15, 235, 43, '#0a151de8');
      textAt('TURNO EM ALERTA', 27, 34, '#f0d88b', 13, 'left');
      textAt('↑ ↓ ← → / W A S D · E INVESTIGAR', 27, 50, '#c1c9bd', 9, 'left');
    }
  }

  function nearestStation() {
    return stations
      .map(station => ({ station, distance: Math.hypot(station.x - state.x, station.y - state.y) }))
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
        ? 'Investigue a OS-048, confirme os serviços e corrija a inconsistência antes de liberar a prensa.'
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
      present('FINAL · REGISTRO CORRIGIDO COM SEGURANÇA', 'Você preservou a lubrificação confirmada, desfez apenas os lançamentos suspeitos usando o SAVEPOINT e corrigiu, após conferir a placa, o código M-40 para M-04 no registro revisado. O histórico ficou íntegro. Como a inconsistência pode esconder uma falha real, você manteve a prensa isolada e pediu inspeção antes de liberar a produção.', [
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
        label: 'Corrigir a OS-048 com uma transação segura, sinalizar a área e manter a prensa bloqueada até inspeção.',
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
    const beginInvestigation = () => {
      state.storyOpening = false;
      closeDialogue();
    };
    const showSupervisorBriefing = () => present('CHEFE DE TURNO · MISSÃO', 'Não force a partida nem apague o histórico. Confira a OS-048, converse com Marta, compare o livro de manutenção e a placa da máquina. Depois corrija apenas o que as evidências confirmam e mantenha a prensa bloqueada até a inspeção.', [
      { label: 'Ir investigar', run: beginInvestigation }
    ]);
    const showDatabaseAlert = () => {
      state.pressBlocked = true;
      draw();
      present('ALERTA DO SISTEMA · PRENSA 04', 'ERRO NO BANCO DE DADOS: a OS-048 mostra três serviços concluídos, mas a operadora confirma apenas uma lubrificação. O registro está inconsistente, então o sistema bloqueou a prensa.', [
        { label: 'Chamar o chefe de turno', run: showSupervisorBriefing }
      ]);
    };
    state.active = true;
    state.finished = false;
    state.dialogOpen = false;
    state.storyOpening = true;
    state.pressBlocked = false;
    state.x = 1370;
    state.y = 340;
    state.cameraX = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, state.x - WIDTH / 2));
    state.cameraY = Math.max(0, Math.min(WORLD_HEIGHT - HEIGHT, state.y - HEIGHT / 2));
    state.found.clear();
    state.solved.clear();
    state.mistakes = 0;
    state.previousCorrectSlot = -1;
    state.outcome = '';
    state.keys = Object.create(null);
    dialogue.hidden = true;
    startOverlay.hidden = true;
    renderEvidence();
    present('OPERADOR · PRENSA 04', 'Acabei de lubrificar o eixo. Vou iniciar a prensa e registrar o serviço no sistema.', [
      { label: 'Iniciar ciclo', run: showDatabaseAlert }
    ]);
    canvas.focus();
  }

  function frame(timestamp) {
    const delta = Math.min(0.045, Math.max(0, (timestamp - state.lastFrame) / 1000));
    state.lastFrame = timestamp;
    if (state.active && !state.dialogOpen && !state.finished) {
      const left = state.keys.ArrowLeft || state.keys.a || state.keys.A;
      const right = state.keys.ArrowRight || state.keys.d || state.keys.D;
      const up = state.keys.ArrowUp || state.keys.w || state.keys.W;
      const down = state.keys.ArrowDown || state.keys.s || state.keys.S;
      const dx = Number(Boolean(right)) - Number(Boolean(left));
      const dy = Number(Boolean(down)) - Number(Boolean(up));
      const scale = dx && dy ? Math.SQRT1_2 : 1;
      state.x = Math.max(100, Math.min(WORLD_WIDTH - 100, state.x + dx * PLAYER_SPEED * delta * scale));
      state.y = Math.max(110, Math.min(WORLD_HEIGHT - 110, state.y + dy * PLAYER_SPEED * delta * scale));
      state.cameraX = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, state.x - WIDTH / 2));
      state.cameraY = Math.max(0, Math.min(WORLD_HEIGHT - HEIGHT, state.y - HEIGHT / 2));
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
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'e', 'E'].includes(event.key)) event.preventDefault();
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
