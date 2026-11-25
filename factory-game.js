(() => {
  const canvas = document.getElementById('factoryCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const box = document.getElementById('factoryDialogue');
  const speaker = document.getElementById('factorySpeaker');
  const text = document.getElementById('factoryText');
  const choices = document.getElementById('factoryChoices');
  const prompt = document.getElementById('factoryPrompt');
  const status = document.getElementById('factoryStatus');
  const startOverlay = document.querySelector('.factory-start');
  const WORLD = 2400;
  const stations = [
    {x:450, name:'Marta · Operadora', type:'npc'},
    {x:900, name:'Terminal de ordens', type:'orders'},
    {x:1370, name:'Bancada de registros', type:'first'},
    {x:1820, name:'Painel da prensa', type:'join'},
    {x:2180, name:'Console de segurança', type:'transaction'}
  ];
  const tasks = [false,false,false,false,false];
  const state = {x:100, keys:{}, last:0, active:false, complete:false, dialog:false, camera:0, frame:0};
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const line=(x,y,w,h,c)=>rect(x,y,w,h,c);
  function drawWorker(x,y){
    const bob=state.keys.ArrowRight||state.keys.ArrowLeft||state.keys.a||state.keys.d?Math.sin(state.frame*.018)*2:0;
    rect(x-13,y-45+bob,26,30,'#e78c45'); rect(x-10,y-58+bob,20,15,'#eac49a');
    rect(x-12,y-62+bob,24,7,'#f2c84b'); rect(x-9,y-67+bob,18,6,'#b83e35');
    rect(x-11,y-40+bob,8,18,'#f0c247'); rect(x+3,y-40+bob,8,18,'#f0c247');
    rect(x-12,y-22+bob,9,15,'#293a4a'); rect(x+3,y-22+bob,9,15,'#293a4a');
    rect(x-15,y-8+bob,13,5,'#182531'); rect(x+2,y-8+bob,13,5,'#182531');
    rect(x+4,y-53+bob,3,3,'#2a2830');
  }
  function draw(){
    const w=canvas.width,h=canvas.height, floor=414;
    ctx.imageSmoothingEnabled=false; rect(0,0,w,h,'#182a35');
    // distant factory windows and steel roof
    rect(0,0,w,100,'#202d35'); for(let i=0;i<8;i++){rect(i*150-state.camera*.18%150,38,92,72,'#263d48');rect(i*150+8-state.camera*.18%150,46,76,55,'#d49b4b');rect(i*150+43-state.camera*.18%150,46,5,55,'#263d48');}
    rect(0,112,w,12,'#65747a'); for(let i=0;i<12;i++){rect(i*104-state.camera*.35%104,124,7,170,'#334751');rect(i*104+7-state.camera*.35%104,274,83,8,'#3d535d');}
    // pipes, warning lights
    rect(0,300,w,14,'#53666d'); rect(0,314,w,8,'#8e9a91');
    const positions=[450,900,1370,1820,2180];
    positions.forEach((wx,i)=>{const x=wx-state.camera;if(x < -90||x>w+90)return;
      if(i===0){rect(x-32,330,64,84,'#40525a');rect(x-19,343,38,35,'#d29a51');rect(x-7,350,14,28,'#754536');}
      else if(i===1){rect(x-38,290,76,124,'#34464f');rect(x-31,300,62,42,'#82aa91');rect(x-22,309,44,23,'#1e313a');rect(x-29,354,58,8,'#d7b45d');}
      else if(i===2){rect(x-47,326,94,88,'#465960');rect(x-39,339,78,53,'#243842');for(let r=0;r<3;r++)for(let c=0;c<3;c++)rect(x-32+c*22,346+r*13,15,7,['#e4b75c','#80a997','#bd6554'][(r+c)%3]);}
      else if(i===3){rect(x-55,286,110,128,'#4b5960');rect(x-41,300,82,102,'#263840');rect(x-36,304,72,20,'#d8aa4e');rect(x-8,325,16,76,'#b5473b');rect(x-47,395,94,19,'#89938b');rect(x-51,270,102,16,'#c8a455');}
      else {rect(x-35,318,70,96,'#354850');rect(x-27,329,54,42,'#9d5345');rect(x-19,338,38,21,'#e2c46b');rect(x-26,380,52,8,'#9db19a');}
      const label=['MARTA','ORDENS','1FN','JOIN','TCL'][i];ctx.fillStyle=tasks[i]?'#91c99f':'#e8c668';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText(tasks[i]?'OK ✓':label,x,266);
      if(i>0&&!tasks[i-1]){rect(x-42,432,84,5,'#bb5546');}
    });
    // floor and hazard stripes
    rect(0,floor,w,126,'#58636a');rect(0,floor,w,10,'#9a8e63');
    for(let x=-(state.camera%48);x<w;x+=48){rect(x,floor+20,24,8,'#d0ab52');rect(x+24,floor+20,24,8,'#38474c');}
    // floor markings and machine parts
    for(let wx=160;wx<WORLD;wx+=320){const x=wx-state.camera;if(x>-30&&x<w+30){rect(x,floor+55,80,3,'#89918a');rect(x+22,floor+47,3,19,'#89918a');}}
    const px=state.x-state.camera;drawWorker(px,floor-3);
    // tiny ambience sparks
    for(let i=0;i<5;i++){const sx=(i*191+state.frame*.3)%w;rect(sx,165+Math.sin(state.frame*.025+i)*7,3,3,i%2?'#e8b850':'#84b19d');}
    ctx.textAlign='left';
    if(state.active){ctx.fillStyle='rgba(5,12,16,.75)';ctx.fillRect(18,18,260,44);ctx.fillStyle='#e9d79f';ctx.font='bold 14px monospace';ctx.fillText('TURNO EM ALERTA',30,37);ctx.fillStyle='#b7c6bf';ctx.font='12px monospace';ctx.fillText('E: interagir   ← →: andar',30,54);}
  }
  function nearest(){return stations.map((s,i)=>({s,i,d:Math.abs(s.x-state.x)})).filter(a=>a.d<72).sort((a,b)=>a.d-b.d)[0];}
  function updatePrompt(){const n=nearest();prompt.textContent=n?(tasks[n.i]?'Interagir novamente':'E  ·  '+n.s.name):'Explore a fábrica';}
  function say(who,message,answers){speaker.textContent=who;text.textContent=message;choices.replaceChildren();(answers||[{label:'Continuar',ok:true}]).forEach(a=>{const b=document.createElement('button');b.type='button';b.textContent=a.label;b.addEventListener('click',()=>{if(a.ok){box.hidden=true;state.dialog=false;}else{b.classList.add('wrong');text.textContent=a.feedback||'Ainda não. Observe os registros e tente de novo.';}});choices.appendChild(b);});box.hidden=false;state.dialog=true;choices.querySelector('button')?.focus();}
  function interact(){const hit=nearest();if(!hit)return;const i=hit.i;
    if(i===0){say('MARTA · OPERADORA',tasks[0]?'A máquina está parada e sinalizada. Boa. Agora precisamos entender por que os registros não batem.':'A prensa deu um tranco fora do ritmo. A ordem diz “inspeção concluída”, mas ninguém lembra de ter feito o serviço. Primeiro: nada de colocar a mão na máquina. Vamos conferir os dados.',[{label:tasks[0]?'Seguir para os registros':'Verificar e sinalizar a prensa',ok:true}]);if(!tasks[0]){tasks[0]=true;state.complete=false;}}
    if(i===1){say('TERMINAL · ORDENS',tasks[1]?'A relação continua clara: uma ordem pode ter várias manutenções.':'O cadastro mostra a mesma ordem repetida para cada serviço. Qual relação faz sentido no banco?',[
      {label:'Uma ordem pode ter várias manutenções; cada manutenção aponta para uma ordem.',ok:true},
      {label:'Cada manutenção precisa ser copiada em uma tabela sem relação.',ok:false,feedback:'Isso não explica a chave estrangeira. Pense na relação 1:N.'}
    ]);if(!tasks[1]){const buttons=choices.querySelectorAll('button');buttons[0].addEventListener('click',()=>{tasks[1]=true;updateStatus();});}}
    if(i===2){say('BANCADA · REGISTROS',tasks[2]?'Os serviços agora estão em linhas separadas, sem lista dentro de uma célula.':'Um campo contém “lubrificar, alinhar, testar”. Para organizar pela 1FN, como registrar esses serviços?',[
      {label:'Uma linha por serviço, ligada à manutenção; um valor por campo.',ok:true},
      {label:'Criar colunas serviço1, serviço2, serviço3 para sempre.',ok:false,feedback:'Colunas repetidas não resolvem a lista variável. A 1FN pede valores atômicos.'}
    ]);if(!tasks[2])choices.querySelector('button')?.addEventListener('click',()=>{tasks[2]=true;updateStatus();});}
    if(i===3){say('PAINEL · PRENSA 04',tasks[3]?'A consulta junta manutenção, técnico e máquina pelas chaves relacionadas.':'Precisamos descobrir qual técnico atendeu a prensa e em qual máquina. Qual consulta traz dados relacionados de tabelas diferentes?',[
      {label:'JOIN entre manutenção, técnico e máquina usando suas chaves.',ok:true},
      {label:'Apagar as linhas antigas e olhar só a tabela de máquinas.',ok:false,feedback:'Apagar dados não responde à investigação. Use JOIN para relacionar as tabelas.'}
    ]);if(!tasks[3])choices.querySelector('button')?.addEventListener('click',()=>{tasks[3]=true;updateStatus();});}
    if(i===4){if(!tasks[0]||!tasks[1]||!tasks[2]||!tasks[3]){say('CONSOLE DE SEGURANÇA','O relatório ainda está incompleto. Resolva as inconsistências nos terminais antes de autorizar a parada.');return;}say('CONSOLE · TRANSAÇÃO SEGURA',tasks[4]?'A alteração suspeita foi revertida ao SAVEPOINT e a prensa continua isolada.':'Há uma mudança errada no registro da máquina, mas a ordem e a manutenção estão corretas. Como desfazer só a mudança posterior ao SAVEPOINT e manter o restante?',[
      {label:'ROLLBACK TO antes_maquina; depois revisar e COMMIT do restante.',ok:true},
      {label:'ROLLBACK de tudo e religar a prensa imediatamente.',ok:false,feedback:'Não religue equipamento sem inspeção. Volte somente ao SAVEPOINT e mantenha a parada segura.'}
    ]);if(!tasks[4])choices.querySelector('button')?.addEventListener('click',()=>{tasks[4]=true;updateStatus();setTimeout(()=>{say('TURNO CONCLUÍDO','A prensa ficou isolada e sinalizada. Os registros foram relacionados, normalizados e revisados com segurança. Boa investigação, operador!',[{label:'Jogar de novo',ok:true},{label:'Voltar para Outros',ok:true}]);choices.children[0]?.addEventListener('click',start,{once:true});choices.children[1]?.addEventListener('click',()=>document.getElementById('factoryBackButton').click(),{once:true});},100);});}
    updateStatus();
  }
  function updateStatus(){const count=tasks.filter(Boolean).length;status.textContent=`${count}/5 etapas · ${tasks[4]?'PRENSA ISOLADA':'objetivo: investigar os registros e parar com segurança'}`;}
  function loop(t){const dt=Math.min(.04,(t-state.last)/1000||0);state.last=t;state.frame=t;if(state.active&&!state.dialog){const left=state.keys.ArrowLeft||state.keys.a||state.keys.A,right=state.keys.ArrowRight||state.keys.d||state.keys.D;if(left)state.x-=210*dt;if(right)state.x+=210*dt;state.x=Math.max(35,Math.min(WORLD-35,state.x));state.camera=Math.max(0,Math.min(WORLD-canvas.width,state.x-canvas.width*.42));updatePrompt();}draw();requestAnimationFrame(loop);}
  function start(){state.active=true;state.complete=false;state.x=100;state.camera=0;tasks.fill(false);box.hidden=true;startOverlay.hidden=true;updateStatus();say('CHEFE DE TURNO','A prensa 04 registrou três manutenções incompatíveis com o relatório do turno. Investigue os dados. A segurança vem primeiro: não tente religar a máquina.',[{label:'Começar o turno',ok:true}]);canvas.focus();}
  document.getElementById('factoryStart').addEventListener('click',start);
  document.getElementById('factoryInteract').addEventListener('click',interact);
  document.querySelectorAll('[data-move]').forEach(button=>{const k=button.dataset.move;button.addEventListener('pointerdown',e=>{e.preventDefault();state.keys[k]=true;button.setPointerCapture?.(e.pointerId);});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>button.addEventListener(ev,()=>{state.keys[k]=false;}));});
  document.addEventListener('keydown',e=>{if(!state.active)return;if(['ArrowLeft','ArrowRight',' ','e','E'].includes(e.key))e.preventDefault();if(e.key==='Escape'&&!box.hidden){box.hidden=true;state.dialog=false;}if(e.key==='e'||e.key==='E'){if(!state.dialog)interact();}state.keys[e.key]=true;});
  document.addEventListener('keyup',e=>{state.keys[e.key]=false;});
  document.getElementById('factoryReset').addEventListener('click',start);
  document.getElementById('factoryBackButton').addEventListener('click',()=>{state.active=false;box.hidden=true;state.dialog=false;startOverlay.hidden=false;});
  requestAnimationFrame(loop);
  window.FactoryGame={start,stop(){state.active=false;box.hidden=true;state.dialog=false;startOverlay.hidden=false;}};
})();
