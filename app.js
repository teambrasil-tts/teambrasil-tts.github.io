// Keeps an old copy of the page from staying in the browser: ask the site for its version and move to it.
{
  const mine = (/v=(\w+)/.exec(document.currentScript?.src) || [])[1];
  if (!window.claude) fetch('index.html', { cache: 'no-store' }).then(r => r.text()).then(t => { const v = (/core\.js\?v=(\w+)/.exec(t) || [])[1]; if (v && mine && v !== mine && !location.search.includes(v)) location.replace('?v=' + v); }).catch(() => { });
}
{
const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const L = {
  pt: { title: 'Replay de partida', load: 'Abrir partida', paste: 'Cole o código da partida', open: 'Abrir', file: 'ou escolha um arquivo (dá para arrastar aqui)', demo: 'Abrir exemplo', sel: 'Unidade', help: 'Ajudas na mesa', aura: 'Aura ou alcance', free: 'Onde uma reserva inimiga cabe', dang: 'Áreas que o inimigo enxerga', dangh: 'A visão termina na ruína. Listrado: quem está dentro dela pode ser visto.', los: 'Linhas de visão', eng: 'Distância de engajamento', vars: 'E se?', varhelp: 'Mova qualquer unidade e uma variação é criada. A partida real nunca muda.', del: 'Apagar', real: 'Mostrar a posição real tracejada', train: 'Modo treino', trainhelp: 'Esconde o turno seguinte. Monte sua jogada e depois revele a real.', trainon: 'Treinar', reveal: 'Revelar jogada real', share: 'Compartilhar', sharehelp: 'O código leva a partida, as variações, os desenhos e as anotações.', copy: 'Copiar código', save: 'Baixar arquivo', numbers: 'Números', ms: 'Missões', toturn: 'Ir à virada',
    lossh: 'Baixas', army: 'Quanto do exército resta, em %. Clique em um turno para ver na mesa.', thist: 'Neste turno', wiped: 'destruída', lostn: n => n === 1 ? 'perdeu 1 modelo' : `perdeu ${n} modelos`, wentRes: 'voltou para a reserva', awayt: 'saiu da mesa e voltou depois', backt: 'entrou na mesa', camet: 'chegou da reserva', nothing: 'Nenhuma baixa neste turno.', dead: 'Baixas do turno (✕)', deadr: r => `destruída no R${r}`, nolost: 'Nenhuma baixa registrada.', nores1: 'Ninguém em reserva.',
    with: 'Junto com', linkto: 'Juntar a outra unidade…', unlink: 'Separar', resv: 'Reservas', edge: 'Faixa de reservas na borda', block: 'O que bloqueia a visão', high: 'Altura que bloqueia', coh: 'Marcar toda a mesa fora da coesão', layers: 'Camadas', zone: 'Zona de deploy', terr: 'Terreno', objs: 'Objetivos e controle (OC)', names: 'Nomes das unidades', ini: 'Iniciais nos modelos', flipt: 'Virada: a liderança mudou de lado aqui', quar: 'Quartos e centro da mesa', real_: 'Paredes medidas na mesa', area: 'Área inteira do terreno', both: 'As duas', deep: 'Deep Strike', strat: 'Reserva estratégica', transport: 'Em transporte', norv: 'Sem tipo', nores: 'Ninguém em reserva neste turno.', place: 'Colocar na mesa', placing: 'Toque na mesa onde a unidade vai chegar.', arrived: 'Chegou neste turno', toRes: 'Mandar para reserva', far: d => `A mais de ${d}″ de todo inimigo`, inEdge: d => `Inteira a até ${d}″ da borda`, yes: 'sim', no: 'não', cohOk: 'Coesão (2″ e 9″)', form: 'Formação', fline: 'Linha', fblock: 'Bloco', fspread: 'Espalhar', selhelp: 'Arraste para mover. Para pegar só alguns modelos, desenhe uma caixa na mesa ou dê dois cliques em um modelo.', edit: 'Ajustar unidade', name: 'Nome', bw: 'Base: largura (mm)', bl: 'Base: comprimento (mm)', oc: 'OC por modelo', mv: 'Movimento (″)', how: 'Como chega', of: 'de',
    unit: 'Unidade', model: 'Modelo', pen: 'Caneta', arrow: 'Seta', circle: 'Círculo', ruler: 'Régua', text: 'Texto', erase: 'Borracha', undo: 'Desfazer', redo: 'Refazer', clear: 'Limpar desenhos', concede: (r, n) => `${n} desistiu no round ${r}`, time: r => `O tempo acabou no round ${r}`, agreed: r => `Encerrada em comum acordo no round ${r}`, deploy: 'Posicionamento inicial', end: (r, n) => `Round ${r}, fim do turno de ${n}`, real0: 'Partida real', vari: 'Variação', pick: 'Toque em uma unidade na mesa.', moved: 'Moveu', rot: 'Girar', kill: 'Remover da mesa', tgt: 'Alvo', gap: 'Distância', seen: 'Você vê', back: 'Vê você', shot: 'Escondida', hid: 'Unidades escondidas', hd: 'Infantaria, besta ou enxame', fr: 'Mede pelo modelo, não pela base (Frame)', hullr: 'contorno do modelo', hullb: 'caixa em volta do modelo', dr: 'Detecção (″)', lo: 'Lone Operative (″)', hidf: (n, c, d) => `Escondidos: ${n} de ${c}. Só são vistos a até ${d}″.`, lof: d => `Lone Operative: só é vista a até ${d}″.`, hidt: (n, d) => `${n} fora da detecção de ${d}″`, chg: 'Carga', gaps: 'Uma reserva inimiga alcançaria os objetivos', nogap: 'Nenhum objetivo aberto para reservas inimigas', bad: 'Não consegui ler esse código. Confira se ele foi copiado inteiro.', copied: 'Código copiado.', saved: 'Arquivo salvo.', nosave: 'O arquivo não foi salvo.', sample: 'Partida de exemplo', turnf: (n, r) => `${n} virou o jogo no round ${r}`, noturn: 'A liderança não mudou', bys: (r, v) => `Maior mudança: round ${r}, ${v} pontos`, dice: 'Média dos dados', pri: 'Primária', sec: 'Secundárias', cp: 'CP no fim', total: 'Total', fixed: 'fixa', secs: 'Pontos de secundária', drawn: 'comprada', scored: 'pontuou', discarded: 'descartada', redrawn: 'recomprada', failed: 'não pontuou', tie: 'empate', textph: 'Escreva e toque na mesa', none: 'Nenhuma registrada', pause: 'Pausar', hidden: 'Treino: próximo turno escondido',
    hsub: 'Reveja sua partida turno a turno, teste outras jogadas e estude o jogo.', cont: 'Continuar a última partida', pasteh: 'Colou, abriu. O código sai do botão SALVAR PARTIDA, na mesa.', pickf: 'Escolher arquivo', demo1: 'Ver exemplo', mine: 'Minhas partidas', mineh: 'Ficam salvas só neste navegador. Exporte para não perder ou para levar a outro aparelho.', none1: 'Nenhuma partida salva ainda. Abra uma e clique em Salvar no histórico.', find1: 'Buscar por jogador, exército ou nome', nofind: 'Nenhuma partida com esse texto.', exp: 'Exportar tudo', imp: 'Importar', keepm: 'Salvar no histórico', kept: 'Salva no histórico', unkept: 'Não está salvando. Exporte ou baixe o arquivo', ren: 'Renomear', sure: 'Apagar mesmo?', broken: 'Não abriu: os dados desta partida estão com defeito.', dupt: 'Essa partida já está em Minhas partidas.', dup1: 'Abrir a salva', dup2: 'Abrir só o código', nodb: 'Este navegador não deixa o site salvar partidas (acontece em aba anônima). Use Baixar arquivo, na aba Planos.', full1: 'Não deu para salvar. O navegador pode estar sem espaço: exporte e apague partidas antigas.', imped: (n, d, b) => `${n} ${n === 1 ? 'partida importada' : 'partidas importadas'}` + (d ? `, ${d} já ${d === 1 ? 'estava' : 'estavam'} aqui` : '') + (b ? `, ${b} com defeito` : '') + '.', big: 'Arquivo grande demais.', wait: 'Importando…', close: 'Fechar', nturn: 'Anotação do turno', nall: 'Anotação da partida', nturnp: 'O que aconteceu neste turno?', nallp: 'O que você aprendeu nesta partida?', nhelp: 'As anotações vão junto no código e no arquivo. Quem receber consegue ler.', hasn: 'Tem anotação', nocopy1: 'O navegador não deixou copiar. Selecione o texto abaixo.',
    tabs: ['Unidade', 'Ajudas', 'Camadas', 'Planos', 'Notas'], who: 'Editar nomes e exércitos', noarmy: 'Colocar exército e detachment', wname: 'Nome', warmy: 'Exército', wdet: 'Detachment', okb: 'Salvar', cancel: 'Cancelar', chart: 'Pontos no fim de cada turno. Clique em um turno para ver na mesa.', w: 'W', wounds: 'de vida', hurt: 'feridos', tags: 'Etiquetas', tagst: 'Uma etiqueta por unidade no lugar dos modelos', kind: 'Tipo', kinds: ['Infantaria', 'Montada, besta ou enxame', 'Veículo', 'Monstro'], turn1: 'turno', turnof: 'Jogou este turno', die: 'Dados', dicet: n => `Média de ${n} dados rolados neste turno`, wmis: 'Missão', wevt: 'Evento, rodada ou mesa', secc: 'Secundária', held: 'na mão', shot_: 'Salvar imagem', png: 'Salvar imagem', pngc: 'Copiar imagem', savedp: 'Imagem salva.', copiedp: 'Imagem copiada. É só colar no Discord.', nocopyp: 'O navegador não deixou copiar. Use Salvar imagem.', grid: 'Grade de 1″', nums: 'Polegadas até a borda', trail: 'Movimento desde o turno anterior', keys: 'Atalhos', keyh: 'Setas: turno, ou mover a unidade selecionada. Espaço: play. Ctrl + roda do mouse: zoom. Botão direito e arrastar: mover o mapa. Ctrl + Z: desfazer. Esc: soltar a seleção.', zin: 'Aproximar', zout: 'Afastar', zfit: 'Mesa inteira', full: 'Tela cheia', prev: 'Turno anterior', next: 'Próximo turno', dep0: 'Início', out: 'fora', inres: 'reserva',
    join: 'Team Brasil no Discord', joinp: 'Scrims mensais no TTS, podcast e o caminho até o WTC.', how3: 'Como gravar sua partida', h1: 'Jogue na Team Brasil Competitive Table. Quando a partida começar, diga sim para gravar.', h2: 'Clique em SALVAR PARTIDA na mesa e copie o código.', h3: 'Clique em Abrir partida aqui, cole e reveja o jogo.', cred: 'Créditos', cr1: 'Mesa, gravador e replay desenvolvidos por', cr1b: 'para o Team Brasil TTS.', cr2: 'Mesa original por', cr3: 'Scripts de base por', cr4: 'Projeto de fãs, gratuito e não oficial.' },
  en: { title: 'Match replay', load: 'Open match', paste: 'Paste the match code', open: 'Open', file: 'or choose a file (you can drop it here)', demo: 'Open example', sel: 'Unit', help: 'Board tools', aura: 'Aura or range', free: 'Where enemy reserves fit', dang: 'Areas the enemy can see', dangh: 'Sight ends at the ruin. Striped: a unit inside it can be seen.', los: 'Sight lines', eng: 'Engagement distance', vars: 'What if?', varhelp: 'Move any unit and a variation is created. The real match never changes.', del: 'Delete', real: 'Show the real position dashed', train: 'Training mode', trainhelp: 'Hides the next turn. Set up your play, then reveal the real one.', trainon: 'Train', reveal: 'Reveal the real play', share: 'Share', sharehelp: 'The code carries the match, variations, drawings and notes.', copy: 'Copy code', save: 'Download file', numbers: 'Numbers', ms: 'Missions', toturn: 'Go to turning point',
    lossh: 'Losses', army: 'How much of each army is left, in %. Click a turn to see it on the board.', thist: 'This turn', wiped: 'destroyed', lostn: n => n === 1 ? 'lost 1 model' : `lost ${n} models`, wentRes: 'went back to reserves', awayt: 'left the table and came back later', backt: 'entered the table', camet: 'arrived from reserves', nothing: 'No losses this turn.', dead: 'Losses of the turn (✕)', deadr: r => `destroyed in R${r}`, nolost: 'No losses recorded.', nores1: 'Nobody in reserves.',
    with: 'Attached to', linkto: 'Attach to another unit…', unlink: 'Separate', resv: 'Reserves', edge: 'Reserves edge band', block: 'What blocks sight', high: 'Blocking height', coh: 'Mark everyone out of coherency', layers: 'Layers', zone: 'Deployment zone', terr: 'Terrain', objs: 'Objectives and control (OC)', names: 'Unit names', ini: 'Initials on models', flipt: 'Turning point: the lead changed hands here', quar: 'Table quarters and centre', real_: 'Walls measured on the table', area: 'Whole terrain area', both: 'Both', deep: 'Deep Strike', strat: 'Strategic Reserves', transport: 'In transport', norv: 'No type', nores: 'Nobody in reserve this turn.', place: 'Put on the board', placing: 'Tap the board where the unit arrives.', arrived: 'Arrived this turn', toRes: 'Send to reserves', far: d => `More than ${d}″ from every enemy`, inEdge: d => `Wholly within ${d}″ of an edge`, yes: 'yes', no: 'no', cohOk: 'Coherency (2″ and 9″)', form: 'Formation', fline: 'Line', fblock: 'Block', fspread: 'Spread', selhelp: 'Drag to move. To take only some models, draw a box on the board or double-click a model.', edit: 'Adjust unit', name: 'Name', bw: 'Base: width (mm)', bl: 'Base: length (mm)', oc: 'OC per model', mv: 'Move (″)', how: 'How it arrives', of: 'of',
    unit: 'Unit', model: 'Model', pen: 'Pen', arrow: 'Arrow', circle: 'Circle', ruler: 'Ruler', text: 'Text', erase: 'Eraser', undo: 'Undo', redo: 'Redo', clear: 'Clear drawings', concede: (r, n) => `${n} conceded in round ${r}`, time: r => `Time ran out in round ${r}`, agreed: r => `Ended by agreement in round ${r}`, deploy: 'Deployment', end: (r, n) => `Round ${r}, end of ${n}'s turn`, real0: 'Real match', vari: 'Variation', pick: 'Tap a unit on the board.', moved: 'Moved', rot: 'Rotate', kill: 'Take off the board', tgt: 'Target', gap: 'Distance', seen: 'You see', back: 'Sees you', shot: 'Hidden', hid: 'Hidden units', hd: 'Infantry, beast or swarm', fr: 'Measured from the model, not the base (Frame)', hullr: 'outline of the model', hullb: 'box around the model', dr: 'Detection (″)', lo: 'Lone Operative (″)', hidf: (n, c, d) => `Hidden: ${n} of ${c}. Only seen within ${d}″.`, lof: d => `Lone Operative: only seen within ${d}″.`, hidt: (n, d) => `${n} outside ${d}″ detection`, chg: 'Charge', gaps: 'Enemy reserves could reach objectives', nogap: 'No objective is open to enemy reserves', bad: 'I could not read this code. Check that all of it was copied.', copied: 'Code copied.', saved: 'File saved.', nosave: 'The file was not saved.', sample: 'Example match', turnf: (n, r) => `${n} took the lead for good in round ${r}`, noturn: 'The lead never changed', bys: (r, v) => `Biggest swing: round ${r}, ${v} points`, dice: 'Average die', pri: 'Primary', sec: 'Secondaries', cp: 'CP at the end', total: 'Total', fixed: 'fixed', secs: 'Secondary points', drawn: 'drawn', scored: 'scored', discarded: 'discarded', redrawn: 'redrawn', failed: 'not scored', tie: 'tied', textph: 'Write, then tap the board', none: 'None recorded', pause: 'Pause', hidden: 'Training: next turn hidden',
    hsub: 'Watch your match again turn by turn, test other plays and study the game.', cont: 'Continue the last match', pasteh: 'Paste it and it opens. The code comes from the SAVE MATCH button on the table.', pickf: 'Choose a file', demo1: 'See an example', mine: 'My matches', mineh: 'Saved in this browser only. Export them so you never lose them, or to take them to another device.', none1: 'No saved matches yet. Open one and click Save to my matches.', find1: 'Search by player, army or name', nofind: 'No match with that text.', exp: 'Export all', imp: 'Import', keepm: 'Save to my matches', kept: 'Saved in my matches', unkept: 'Not saving. Export or download the file', ren: 'Rename', sure: 'Delete it?', broken: 'It did not open: the data of this match is damaged.', dupt: 'This match is already in My matches.', dup1: 'Open the saved one', dup2: 'Open just the code', nodb: 'This browser does not let the site save matches (it happens in private windows). Use Download file, in the Plans tab.', full1: 'It could not be saved. The browser may be out of space: export and delete old matches.', imped: (n, d, b) => `${n} ${n === 1 ? 'match' : 'matches'} imported` + (d ? `, ${d} already here` : '') + (b ? `, ${b} damaged` : '') + '.', big: 'This file is too big.', wait: 'Importing…', close: 'Close', nturn: 'Notes on this turn', nall: 'Notes on the match', nturnp: 'What happened this turn?', nallp: 'What did you learn from this match?', nhelp: 'Notes go with the code and the file. Whoever receives them can read them.', hasn: 'Has notes', nocopy1: 'The browser blocked copying. Select the text below.',
    tabs: ['Unit', 'Tools', 'Layers', 'Plans', 'Notes'], who: 'Edit names and armies', noarmy: 'Add army and detachment', wname: 'Name', warmy: 'Army', wdet: 'Detachment', okb: 'Save', cancel: 'Cancel', chart: 'Points at the end of each turn. Click a turn to see it on the board.', w: 'W', wounds: 'wounds', hurt: 'damaged', tags: 'Labels', tagst: 'One label per unit instead of models', kind: 'Kind', kinds: ['Infantry', 'Mounted, beast or swarm', 'Vehicle', 'Monster'], turn1: 'turn', turnof: 'Played this turn', die: 'Dice', dicet: n => `Average of ${n} dice rolled this turn`, wmis: 'Mission', wevt: 'Event, round or table', secc: 'Secondary', held: 'held', shot_: 'Save image', png: 'Save image', pngc: 'Copy image', savedp: 'Image saved.', copiedp: 'Image copied. Paste it on Discord.', nocopyp: 'The browser blocked copying. Use Save image.', grid: '1″ grid', nums: 'Inches to the nearest edge', trail: 'Movement since the last turn', keys: 'Shortcuts', keyh: 'Arrows: change turn, or move the selected unit. Space: play. Ctrl + mouse wheel: zoom. Right-click and drag: move the map. Ctrl + Z: undo. Esc: drop the selection.', zin: 'Zoom in', zout: 'Zoom out', zfit: 'Whole table', full: 'Full screen', prev: 'Previous turn', next: 'Next turn', dep0: 'Start', out: 'gone', inres: 'reserve',
    join: 'Team Brasil on Discord', joinp: 'Monthly TTS scrims, a podcast and the road to the WTC.', how3: 'Record your own match', h1: 'Play on the Team Brasil Competitive Table. When the match starts, say yes to recording it.', h2: 'Click SAVE MATCH on the table and copy the code.', h3: 'Click Open match here, paste it and watch the game again.', cred: 'Credits', cr1: 'Table, recorder and replay developed by', cr1b: 'for Team Brasil TTS.', cr2: 'Original table by', cr3: 'Base scripts by', cr4: 'A free, unofficial fan project.' }
};
const COL = ['var(--ink)', '#e0a800', '#d6336c', '#0c8599', 'var(--bg)'], KEY = 'match-replay-v1';
const svg = d => `<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { unit: 'M6 8a2 2 0 1 0 0-.01M14 8a2 2 0 1 0 0-.01M10 15a2 2 0 1 0 0-.01', model: 'M10 7a3 3 0 1 0 0-.01M4 17c0-4 3-6 6-6s6 2 6 6', pen: 'M4 16l1-4 8-8 3 3-8 8z', arrow: 'M4 16L16 4M9 4h7v7', circle: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0', ruler: 'M3 13L13 3l4 4L7 17zM7 9l2 2M10 6l2 2', text: 'M4 5h12M10 5v11', erase: 'M8 16l-5-5 8-8 6 6-7 7zM8 16h9', undo: 'M8 5L4 9l4 4M4 9h8a4 4 0 0 1 0 8h-2', redo: 'M12 5l4 4-4 4M16 9H8a4 4 0 0 0 0 8h2', clear: 'M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11', play: 'M6 4l10 6-10 6z', pause: 'M7 4v12M13 4v12' };
// The example's names, in English and Portuguese.
const DEMO = [['Red Player', 'Jogador Red'], ['Blue Player', 'Jogador Blue'], ['Scouts', 'Batedores'], ['Walker', 'Caminhante'], ['Transport A', 'Transporte A'], ['Transport B', 'Transporte B'], ['Dreadnought', 'Couraçado'], ['Heavies', 'Pesados'], ['Gunship', 'Aeronave'], ['Gunners', 'Atiradores'], ['Infiltrators', 'Infiltradores'],
  ['Take out the leader', 'Eliminar líder'], ['Flank', 'Flanquear'], ['Signal', 'Sinalizar'], ['Hold the position', 'Defender posição'], ['Heavy strike', 'Golpe pesado'], ['Clear the area', 'Limpar área'], ['Break the armour', 'Derrubar blindado'], ['No quarter', 'Sem prisioneiros'], ['No man\'s land', 'Terra de ninguém']];
const demoWords = () => { if (!isDemo) return; const to = lang === 'pt' ? 1 : 0, f = n => DEMO.find(d => d[1 - to] === n)?.[to] || n; m.names = m.names.map(f); m.units.forEach(u => u.n = f(u.n)); m.snaps.forEach(q => q.ms.forEach(x => x.n = f(x.n))); };
let asTags = false, picked = false, lang = 'en', tab = 0, zoom = null, pan = null, m, isDemo = true, s = 0, cur = null, sel = [], tool = 'unit', col = 2, undo = [], redo = [], timer = null, last = {}, ued = false, train = null, down = null, placing = null, zonePath = [], box = null, G = [], area = { free: [], dang: [] };
const t = k => L[lang][k], fmt = (n, d = 1) => n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = v => String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
const V = () => m.vars.find(v => v.id === cur), pos = () => V()?.pos || m.snaps[s].pos, side = p => p === 1 ? 'var(--a)' : 'var(--b)';
const marks = () => V()?.draw || (m.notes[s] ||= []);
const LET = { deep: 'D', strat: 'S', transport: 'T' }, kind = r => ({ D: t('deep'), S: t('strat'), T: t('transport') + (r.length > 1 ? ' ' + r[1] : '') })[r[0]] || t('norv');
const shot = () => (V() || m.snaps[s]).sh;
const res = () => V()?.res || m.snaps[s].res;
const pic = () => JSON.stringify({ vars: m.vars, notes: m.notes, units: m.units, sh: m.snaps.map(q => q.sh), cur, s });
const keep = () => { undo.push(pic()); if (undo.length > 80) undo.shift(); redo = []; };
const back = (from, to) => { if (!from.length) return; to.push(pic()); const d = JSON.parse(from.pop()); m.vars = d.vars; m.notes = d.notes; m.units = d.units; d.sh.forEach((v, i) => m.snaps[i].sh = v); Core.shapes(m); placing = null; build(); cur = d.cur; s = d.s; sel = sel.filter(i => pos()[i]); draw(); store(); };
const spot = () => V() ? m.vars.indexOf(V()) + 1 : null;   // reading a match numbers its variations again
const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ lang, picked, asTags, isDemo, code: Core.write(m), s, cur: spot(), hid })); } catch { } auto(); };
const limit = () => train == null ? m.snaps.length - 1 : train;

// All models of unit u on the board, then those of the units attached to it.
const whole = u => Core.mates(m, u).sort((a, b) => (b === u) - (a === u)).flatMap(k => Core.idx(m, pos(), x => x.u === k));
function variation() {
  if (V()) return V();
  const id = Math.max(0, ...m.vars.map(v => v.id)) + 1;
  m.vars.push({ id, name: t('vari') + ' ' + id, s, pos: m.snaps[s].pos.map(p => p && [...p]), res: [...m.snaps[s].res], sh: [...m.snaps[s].sh], draw: JSON.parse(JSON.stringify(m.notes[s] || [])) });
  cur = id; return V();
}
function shift(dx, dy, from) {
  const v = V(), base = from || v.pos;
  for (const i of sel) { const p = base[i], [a, b, c, d] = Core.extent(m.models[i], p); dx = Math.max(a - p[0], Math.min(m.w - c - p[0], dx)); dy = Math.max(b - p[1], Math.min(m.h - d - p[1], dy)); }
  for (const i of sel) v.pos[i] = [base[i][0] + dx, base[i][1] + dy, base[i][2] || 0];
}
// zoom = [x, y, width] of the visible part, null for the whole table.
function view() { const z = zoom || [0, 0, m.w]; $('board').setAttribute('viewBox', `${z[0]} ${z[1]} ${z[2]} ${z[2] * m.h / m.w}`); $('zfit').hidden = !zoom; }
function zoomBy(k, c) {
  const z = zoom || [0, 0, m.w], w = Math.max(10, Math.min(m.w, z[2] / k)), h = w * m.h / m.w; c ||= sel.length ? pos()[sel[0]] : [z[0] + z[2] / 2, z[1] + z[2] * m.h / m.w / 2];
  zoom = w > m.w - .5 ? null : hold([c[0] - (c[0] - z[0]) * w / z[2], c[1] - (c[1] - z[1]) * w / z[2], w], h); view();
}
const hold = (z, h) => [Math.max(0, Math.min(m.w - z[2], z[0])), Math.max(0, Math.min(m.h - h, z[1])), z[2]];
const ping = u => { $('fx').textContent = ''; const a = Core.idx(m, pos(), x => x.u === u); if (a.length) el('circle', { class: 'ping', cx: a.reduce((n, i) => n + pos()[i][0], 0) / a.length, cy: a.reduce((n, i) => n + pos()[i][1], 0) / a.length, r: 0 }, $('fx')); };
// Like a playmat: 1-inch squares, a stronger line every 6 inches from the centre, and the distance to the nearest edge.
function grid() {
  const g = $('grid'), W = m.w, H = m.h, thin = [], bold = [], mid = `M${W / 2} 0V${H}M0 ${H / 2}H${W}`; g.textContent = $('gnum').textContent = '';
  const put = (size, line, label) => { for (let k = size / 2 % 1; k < size; k++) { const d = Math.abs(k - size / 2); if (!k || !d) continue; if (d % 6) thin.push(line(k)); else { bold.push(line(k)); label(k, Math.min(k, size - k)); } } };
  const text = (x, y, n) => el('text', { x, y, 'text-anchor': 'middle' }, $('gnum')).textContent = n;
  put(W, k => `M${k} 0V${H}`, (k, n) => { text(k, .95, n); text(k, H - .35, n); }); put(H, k => `M0 ${k}H${W}`, (k, n) => { text(.75, k + .3, n); text(W - .75, k + .3, n); });
  text(W / 2, .95, W / 2); text(W / 2, H - .35, W / 2); text(.75, H / 2 + .3, H / 2); text(W - .75, H / 2 + .3, H / 2);
  [[thin, .035, .17], [bold, .06, .34], [[mid], .09, .5]].forEach(([d, w, o]) => g.prepend(el('path', { d: d.join(''), 'stroke-width': w, opacity: o }, g)));
}
// A model's shape around its position: the base, or the whole outline of a FRAME model. grow = inches added all around.
const body = (x, a, g, p, grow = 0) => { const at = p ? { transform: `translate(${p[0]} ${p[1]}) rotate(${p[2] || 0})` } : {}; return x.q ? el('path', { d: x.d, ...at, ...a, ...(grow ? { stroke: a.fill, 'stroke-width': 2 * grow, 'stroke-linejoin': 'round' } : {}) }, g) : el('ellipse', { rx: x.r + x.h + grow, ry: x.r + grow, ...at, ...a }, g); };
// A small mark on the front of a FRAME model.
const nose = (x, g) => { const c = 0, y = Math.max(x.b[1] * .7, -x.r * .7); el('path', { d: `M${c - .45} ${y + .55}L${c} ${y}L${c + .45} ${y + .55}`, fill: 'none', stroke: 'var(--mat)', 'stroke-width': .2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, g); };
function build() {
  view(); grid();
  for (const id of ['ter', 'areas', 'objs', 'models']) $(id).textContent = '';
  if (m.hm && m.res) {
    const cls = [[v => v < 0 || v > 0, .3], [v => v > 0, .45], [v => v > 1, .55], [v => v > 2, .75]];
    cls.forEach(([on, o]) => el('path', { d: Core.outline(m, i => on(m.hm[i])), fill: 'var(--ter)', opacity: o, 'fill-rule': 'evenodd' }, $('ter')));
  }
  zonePath = m.zones.map(z => z && Core.outline(m, i => z.has(m.lab[i])));
  $('rects').textContent = '';
  if (!m.lab) m.fp.forEach(r => el('rect', { x: -r[2] / 2, y: -r[3] / 2, width: r[2], height: r[3], fill: 'var(--ter)', opacity: .28, transform: `translate(${r[0]} ${r[1]}) rotate(${r[4]})` }, $('areas')));
  if (!m.fp.length || !m.hm) m.ter.forEach(r => el('rect', { x: -r[2] / 2, y: -r[3] / 2, width: r[2], height: r[3], rx: .2, ...(m.hm ? { fill: 'none', stroke: 'var(--ter)', 'stroke-width': .12, 'stroke-dasharray': '.5 .4' } : { fill: 'var(--ter)' }), transform: `translate(${r[0]} ${r[1]}) rotate(${r[4]})` }, $('rects')));
  G = m.models.map((x, i) => { const g = el('g', { 'data-i': i }, $('models')); body(x, { fill: side(x.p), stroke: 'var(--mat)', 'stroke-width': .12 }, g); if (x.q) nose(x, g); g.setAttribute('aria-label', m.units[x.u].n); return g; });
  $('time').max = m.snaps.length - 1;
}
const heat = (cells, fill) => cells.length && el('path', { d: cells.map(c => `M${c[0] - .5} ${c[1] - .5}h1v1h-1z`).join(''), fill, opacity: .3 }, $('heat'));
function compute() {
  const p = placing ? 3 - m.models[placing[0]].p : sel.length ? m.models[sel[0]].p : 1;
  area.free = Core.free(m, pos(), p, +$('rFree').value);
  const u = sel.length ? m.models[sel[0]].u : -1;
  area.dang = $('cDang').checked ? Core.danger(m, pos(), 3 - p, +$('rDang').value, m.units[u], Core.choice(u, shot())) : null;
}
function shape(d, g) {
  const p = d.p, c = COL[d.c], a = { fill: 'none', stroke: c, 'stroke-width': .35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  if (d.t === 'text') { el('text', { x: p[0], y: p[1], style: `fill:${c};font-size:1.6px` }, g).textContent = d.s; return; }
  if (d.t === 'pen') { el('polyline', { ...a, points: p.join(' ') }, g); return; }
  const n = Math.hypot(p[2] - p[0], p[3] - p[1]);
  if (d.t === 'circle') { el('circle', { ...a, cx: p[0], cy: p[1], r: n }, g); el('text', { x: p[0], y: p[1], 'text-anchor': 'middle' }, g).textContent = fmt(n) + '″'; return; }
  el('line', { ...a, x1: p[0], y1: p[1], x2: p[2], y2: p[3], ...(d.t === 'ruler' ? { 'stroke-dasharray': '1 .7' } : {}) }, g);
  if (d.t === 'ruler') el('text', { x: (p[0] + p[2]) / 2, y: (p[1] + p[3]) / 2 - .5, 'text-anchor': 'middle' }, g).textContent = fmt(n) + '″';
  else { const b = Math.atan2(p[3] - p[1], p[2] - p[0]); el('path', { ...a, d: [2.6, -2.6].map(k => `M${p[2]} ${p[3]}L${p[2] + 1.6 * Math.cos(b + k)} ${p[3] + 1.6 * Math.sin(b + k)}`).join('') }, g); }
}
const mission = p => m.mis[p] || m.pm[p] || '?', versus = () => [...m.mis, ...m.pm].some(Boolean);
// Small signs for the labels, drawn in a 2 x 2 box: infantry, mounted, vehicle, monster.
const SIGN = { i: 'M1 .25a.38.38 0 1 0 .01 0M.35 1.8c0-.9.3-1.250.65-1.250s.65.35.65 1.250z', m: 'M1 .2L1.8 1L1 1.8L.2 1z', v: 'M.2 .75h.45v-.4h.7v.4h.45v.9h-1.600z', b: 'M.25 1.750L.25 .3L.7 .9L1 .25L1.3 .9L1.750 .3L1.750 1.750z' }, short = u => u.n.length > 20 ? u.n.slice(0, 19).trim() + '…' : u.n;
const life = u => Core.health(m, s, u, pos(), res()), hue = h => h.left / h.max > .5 ? '#6cc24a' : h.left / h.max > .25 ? '#ffd23f' : '#ff5a47';
const inkc = (() => { const c = document.createElement('canvas').getContext('2d'); return s => { c.font = "600 100px 'Chakra Petch',sans-serif"; return c.measureText(s).width / 100 + .02 * s.length; }; })();
const inkw = (() => { const c = document.createElement('canvas').getContext('2d'); return s => { c.font = '600 100px Barlow,sans-serif'; return c.measureText(s).width / 100 * 1.1; }; })(), tagText = u => short(u) + (u.ch ? ' ★' : '');
// Two or three letters for each unit, different for units with different names (weapons after "with" do not count): Storm Speeder = SS, Impulsor = IMP.
let codes = [];
function initials(names) {
  const got = new Map(), used = new Set();
  return names.map(n => {
    const all = n.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/\[.*?\]|\(.*?\)/g, ' ').replace(/\s(with|com)\s.*$/i, '').split(/[^A-Za-z0-9]+/).filter(Boolean);
    let w = all.filter(x => !/^(the|of|in|on|and|a|squad|team|de|do|da|e)$/i.test(x)); if (!w.length) w = all.length ? all : ['?'];
    const key = w.map(x => x.toLowerCase().replace(/([^s])s$/, '$1')).join(' '); if (got.has(key)) return got.get(key);   // Poxwalker and Poxwalkers are the same
    const a = w[0], b = w[1] || '', tries = [w.length > 1 ? w.slice(0, 3).map(x => x[0]).join('') : a.slice(0, 3), a.slice(0, 3), a.slice(0, 2) + (b[0] || ''), a[0] + b.slice(0, 2)];
    for (let k = 3; k < a.length; k++) tries.push(a.slice(0, 2) + a[k]);
    for (let k = 2; k < 100; k++) tries.push(a.slice(0, 2) + k);
    const c = tries.map(x => x.toUpperCase()).find(x => x.length > 1 && !used.has(x)) || tries[0].toUpperCase();
    used.add(c); got.set(key, c); return c;
  });
}
// Which models carry the letters: every big base, and one model in the middle of a unit on small ones.
function marked(P) {
  codes = initials(m.units.map(u => u.n)); const out = new Set();
  m.units.forEach((u, k) => {
    const a = Core.idx(m, P, x => x.u === k); if (!a.length) return;
    if (m.models[a[0]].r >= .7) { a.forEach(i => out.add(i)); return; }
    const x = a.reduce((n, i) => n + P[i][0], 0) / a.length, y = a.reduce((n, i) => n + P[i][1], 0) / a.length;
    out.add(a.reduce((n, i) => Math.hypot(P[i][0] - x, P[i][1] - y) < Math.hypot(P[n][0] - x, P[n][1] - y) ? i : n));
  });
  return out;
}
function tags(P, mine, hid) {
  Core.labels(m, P, u => inkw(tagText(u)) + 3, $('cObj').checked ? m.obj.map(o => [o[0], o[1] + .75, 5.4, 3.1]) : []).forEach(l => {
    const u = m.units[l.u], g = el('g', { 'data-i': l.i, class: 'tag', transform: `translate(${l.x} ${l.y})` }, $('tags')), on = mine.includes(l.u);
    el('rect', { x: -l.w / 2, y: -1.050, width: l.w, height: 2.1, rx: .25, fill: side(u.p), stroke: on ? 'var(--sun)' : '#050a07', 'stroke-width': on ? .3 : .14, 'fill-opacity': m.models.some((x, i) => x.u === l.u && hid[i]) && $('cHid').checked ? .7 : 1 }, g);
    el('path', { d: SIGN[u.ty], transform: `translate(${-l.w / 2 + .25} -1)`, fill: '#06101c' }, g); el('text', { x: -l.w / 2 + 2.4, y: .42 }, g).textContent = tagText(u);
    const h = life(l.u); if (h && h.left < h.max) { el('rect', { x: -l.w / 2 + .2, y: .72, width: l.w - .4, height: .22, fill: '#06101c' }, g); el('rect', { x: -l.w / 2 + .2, y: .72, width: (l.w - .4) * h.left / h.max, height: .22, fill: hue(h) }, g); }
  });
}
// The words for what happened to a unit in a turn: [text, is it a loss].
const what = e => [e.lost.length && [e.wiped ? t('wiped') : t('lostn')(e.lost.length), 1], e.toRes.length && [t('wentRes'), 0], e.away.length && [t('awayt'), 0], e.came.length && [t('camet'), 0], e.back.length && [t('backt'), 0]].filter(Boolean);
const evline = (e, x) => `<p class="ev"><b style="color:${side(e.p)}">${esc(m.units[e.u].n)}</b> <span${x[1] ? '' : ' class="mut"'}>${x[0]}</span></p>`;
// Player p's secondary cards at the end of this turn: what is held, and what was drawn or left the hand in it.
function cards(p) {
  const h = Core.hand(m, s, p); if (!h.length) return '';
  return `<div class="cards"><span class="mut">${t('sec')}</span>${h.map(c => `<span class="${c.e}">${esc(c.n)}${c.e === 'held' ? '' : ` <small>${t(c.e)}</small>`}</span>`).join('')}</div>`;
}
// quick = true while dragging: skips the slow area maps and the side panel.
function draw(quick) {
  const P = pos(), snap = m.snaps[s], real = snap.pos, v = V(), hid = P.map((p, i) => !!p && Core.hidden(m, i, Core.within(m, m.models[i], p), shot())), mark = $('cHid').checked;
  if (!quick) compute();
  $('board').classList.toggle('live', !!quick);
  G.forEach((g, i) => { g.style.display = P[i] ? '' : 'none'; if (P[i]) g.style.transform = `translate(${P[i][0]}px,${P[i][1]}px) rotate(${P[i][2] || 0}deg)`; g.firstChild.setAttribute('stroke', sel.includes(i) ? 'var(--sun)' : 'var(--mat)'); g.firstChild.setAttribute('stroke-width', sel.includes(i) ? .3 : hid[i] && mark ? .16 : .12); g.firstChild.setAttribute('fill-opacity', hid[i] && mark ? .5 : 1); });
  for (const id of ['tags', 'trail', 'det', 'aura', 'ghost', 'lines', 'draws', 'objs', 'zone']) $(id).textContent = '';
  $('grid').style.display = $('cGrid').checked ? '' : 'none'; $('gnum').style.display = $('cNum').checked ? '' : 'none'; $('areas').style.display = $('ter').style.display = $('cTer').checked ? '' : 'none'; $('rects').style.display = $('cTer').checked && (!m.hm || m.view.mode !== 'real') ? '' : 'none';
  const ini = $('cIni').checked && !asTags ? marked(P) : new Set();
  const Z = $('zone'), seg = (a, b, c, d, stroke, w = .22, dash = '') => el('line', { x1: a, y1: b, x2: c, y2: d, stroke, 'stroke-width': w, 'stroke-dasharray': dash }, Z);
  if ($('cZone').checked) { m.dep.l.forEach(l => seg(...l.slice(0, 4), side(l[4]))); m.dep.c.forEach(c => el('circle', { cx: c[0], cy: c[1], r: c[2], fill: 'none', stroke: 'var(--mut)', 'stroke-width': .2 }, Z)); }
  if ($('cQuar').checked) { seg(m.w / 2, 0, m.w / 2, m.h, 'var(--mut)', .12, '.6 .5'); seg(0, m.h / 2, m.w, m.h / 2, 'var(--mut)', .12, '.6 .5'); [3, 6].forEach(r => { el('circle', { cx: m.w / 2, cy: m.h / 2, r, fill: 'none', stroke: 'var(--mut)', 'stroke-width': .16, 'stroke-dasharray': '.6 .5' }, Z); el('text', { x: m.w / 2 + .25, y: m.h / 2 - r - .25, style: 'font-size:.9px' }, $('lines')).textContent = r + '″'; }); }
  if ($('cEdge').checked) { const e = +$('rEdge').value; el('path', { d: `M0 0H${m.w}V${m.h}H0zM${e} ${e}V${m.h - e}H${m.w - e}V${e}z`, fill: '#0c8599', opacity: .16, 'fill-rule': 'evenodd' }, Z); }
  if ($('cObj').checked) m.obj.forEach((o, i) => {
    const n = Core.control(m, P, i), own = n[0] > n[1] ? side(1) : n[1] > n[0] ? side(2) : 'var(--mut)';
    if (zonePath[i]) el('path', { d: zonePath[i], fill: own, 'fill-opacity': n[0] === n[1] ? .06 : .2, stroke: own, 'stroke-width': .22, 'fill-rule': 'evenodd' }, $('objs')); else
    el('circle', { cx: o[0], cy: o[1], r: 3.79, fill: 'none', stroke: n[0] > n[1] ? side(1) : n[1] > n[0] ? side(2) : 'var(--mut)', 'stroke-width': .2, 'stroke-dasharray': '.6 .5' }, $('objs')); el('text', { x: o[0], y: o[1] + .4, 'text-anchor': 'middle' }, $('lines')).textContent = i + 1; if (!asTags) G.forEach((g, k) => { if (P[k] && Core.onObjective(m, m.models[k], P[k], i)) el('circle', { cx: P[k][0], cy: P[k][1] + (ini.has(k) && m.models[k].r >= .7 ? m.models[k].r * .72 : 0), r: Math.min(.22, m.models[k].r / (ini.has(k) ? 5 : 2.5)), fill: 'var(--mat)' }, $('lines')); }); if (n[0] + n[1]) el('text', { x: o[0], y: o[1] + (zonePath[i] ? 1.9 : 5), 'text-anchor': 'middle' }, $('lines')).textContent = `OC ${n[0]} × ${n[1]}`;
  });
  if (!quick) { $('heat').textContent = ''; if (area.dang) [[1, '#e0a800', .3], [2, 'url(#hatch)', .55]].forEach(([k, fill, opacity]) => { const d = Core.outline({ w: m.w, h: m.h, res: 4 }, i => area.dang[i] === k); if (d) el('path', { d, fill, opacity, 'fill-rule': 'evenodd' }, $('heat')); }); if ($('cFree').checked || placing) heat(area.free, '#d62f2f'); }
  if (sel.length && $('cAura').checked) sel.forEach(i => m.models[i].q ? body(m.models[i], { fill: side(m.models[i].p) }, $('aura'), P[i], +$('rAura').value) : Core.dots(m.models[i], P[i]).forEach(d => el('circle', { cx: d[0], cy: d[1], r: m.models[i].r + +$('rAura').value, fill: side(m.models[i].p) }, $('aura'))));
  if (mark) sel.forEach(i => { const u = m.units[m.models[i].u], d = Math.min(u.lo || 99, hid[i] ? u.dr : 99); if (d < 99) m.models[i].q ? body(m.models[i], { fill: '#0c8599' }, $('det'), P[i], d) : Core.dots(m.models[i], P[i]).forEach(q => el('circle', { cx: q[0], cy: q[1], r: m.models[i].r + d, fill: '#0c8599' }, $('det'))); });
  const mine = [...new Set(sel.map(i => m.models[i].u))];
  Core.loose(m, P, Core.idx(m, P, x => $('cCoh').checked || mine.includes(x.u))).forEach(i => m.models[i].q ? body(m.models[i], { fill: 'none', stroke: 'var(--bad)', 'stroke-width': .3 }, $('lines'), P[i]) : el('circle', { cx: P[i][0], cy: P[i][1], r: m.models[i].r + .5, fill: 'none', stroke: 'var(--bad)', 'stroke-width': .3 }, $('lines')));
  mine.forEach(u => { const w = Core.widest(m, P, u); if (w && w.gap > 9.01) { const [a, b] = [P[w.a], P[w.b]]; el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'var(--bad)', 'stroke-width': .2, 'stroke-dasharray': '.4 .3' }, $('lines')); el('text', { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - .4, 'text-anchor': 'middle' }, $('lines')).textContent = fmt(w.gap) + '″'; } });
  if (box) el('rect', { x: Math.min(box[0], box[2]), y: Math.min(box[1], box[3]), width: Math.abs(box[2] - box[0]), height: Math.abs(box[3] - box[1]), fill: 'var(--sun)', 'fill-opacity': .15, stroke: 'var(--sun)', 'stroke-width': .15 }, $('lines'));
  ini.forEach(i => {
    const x = m.models[i], c = codes[x.u], big = x.r >= .7, f = big ? Math.min(1.05, x.r * 1.5 / inkc(c)) : .8, q = x.q ? (P[i][2] || 0) * Math.PI / 180 : null, back = x.r * .3;   // behind the mark on the front
    el('text', { x: P[i][0] - (q === null ? 0 : Math.sin(q) * back), y: big ? P[i][1] + f * .35 + (q === null ? 0 : Math.cos(q) * back) : P[i][1] - x.r - .2, 'text-anchor': 'middle', class: 'ini', style: `font:600 ${f}px 'Chakra Petch',sans-serif;letter-spacing:.02em;stroke-width:.18px` }, $('lines')).textContent = c;
  });
  if ($('cName').checked && !asTags) m.units.forEach((u, k) => { const a = Core.idx(m, P, x => x.u === k); if (a.length) el('text', { x: a.reduce((n, i) => n + P[i][0], 0) / a.length, y: Math.min(...a.map(i => P[i][1] - m.models[i].r)) - .5, 'text-anchor': 'middle' }, $('lines')).textContent = u.n; });
  if ($('cMove').checked && s) m.snaps[s - 1].pos.forEach((p, i) => { const q = P[i]; if (p && q && Core.dist(p, q) > .5) { el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: side(m.models[i].p), 'stroke-width': .16, opacity: .5, 'stroke-dasharray': '.7 .35' }, $('trail')); el('circle', { cx: p[0], cy: p[1], r: .22, fill: side(m.models[i].p), opacity: .6 }, $('trail')); } });
  if ($('cDead').checked && !v) Core.events(m, s).forEach(e => e.lost.forEach(i => { const p = m.snaps[s - 1].pos[i], r = Math.max(.45, m.models[i].r * .6); if (!p) return; body(m.models[i], { fill: side(e.p), opacity: .16 }, $('trail'), p); el('path', { d: `M${p[0] - r} ${p[1] - r}l${2 * r} ${2 * r}M${p[0] + r} ${p[1] - r}l${-2 * r} ${2 * r}`, stroke: side(e.p), 'stroke-width': .28, 'stroke-linecap': 'round' }, $('trail')); }));
  $('board').classList.toggle('labels', asTags); if (asTags) tags(P, mine, hid);
  const ring = (p, i) => body(m.models[i], { fill: 'none', stroke: side(m.models[i].p), 'stroke-width': .15, 'stroke-dasharray': '.4 .3' }, $('ghost'), p);
  if (v && $('cReal').checked) real.forEach((p, i) => { if (p && (!P[i] || Core.dist(p, P[i]) > .05)) ring(p, i); });
  if (train != null && train > s) m.snaps[train].pos.forEach((p, i) => { if (p && (!P[i] || Core.dist(p, P[i]) > .05)) ring(p, i); });
  const T = Core.targets(m, P, sel, shot());
  if ($('cLos').checked) T.forEach(o => { const q = o.line || o.near; el('line', { x1: q[0][0], y1: q[0][1], x2: q[1][0], y2: q[1][1], stroke: o.line ? '#0c8599' : 'var(--mut)', 'stroke-width': o.line ? .28 : .12, ...(o.line ? {} : { 'stroke-dasharray': '.5 .6' }) }, $('lines')); });
  const move = sel.length ? Math.max(0, ...sel.map(i => real[i] && P[i] ? Core.dist(real[i], P[i]) : 0)) : 0;
  if (move > .05) { const i = sel[0]; el('text', { x: P[i][0], y: P[i][1] - m.models[i].r - .6, 'text-anchor': 'middle' }, $('lines')).textContent = fmt(move) + '″'; }
  marks().forEach(d => shape(d, $('draws')));
  if (quick) return;
  const was = m.snaps[s - 1], fresh = i => s && real[i] && !was.pos[i];
  $('info').innerHTML = placing ? `<p><b>${t('placing')}</b></p>` : !sel.length ? `<p class="mut">${t('pick')} ${t('selhelp')}</p>` : (() => {
    const x = m.models[sel[0]], u = m.units[x.u], eng = +$('rEng').value, open = Core.open(m, area.free), yes = (k, ok) => `<br>${k}: <b${ok ? '' : ' style="color:var(--bad)"'}>${t(ok ? 'yes' : 'no')}</b>`;
    const far = +$('rFree').value, edge = +$('rEdge').value, late = u.rv === 'deep' || u.rv === 'strat' || sel.some(fresh);
    const lf = life(x.u), hurt = lf && u.c > 1 ? sel.map(i => m.snaps[s].hp[i]).filter(h => h && h[0] < h[1]).map(h => h.join('/')) : [];
    const kin = Core.mates(m, x.u).filter(k => k !== x.u), step = k => { const a = Core.idx(m, P, y => y.u === k), b = Core.idx(m, P, y => y.u === x.u); return a.length ? Math.min(...a.flatMap(i => b.map(j => Core.gap(m.models[i], P[i], m.models[j], P[j])))) : 1e9; };
    const over = sel.some(i => real[i] && P[i] && m.units[m.models[i].u].mv && Core.dist(real[i], P[i]) > m.units[m.models[i].u].mv + .05);
    const join = `<div class="row" style="margin-bottom:10px">${kin.length ? `<span class="mut">${t('with')}</span>${kin.map(k => `<button data-un="${k}" title="${t('unlink')}">${esc(m.units[k].n)} ✕</button>`).join('')}` : ''}<select id="ulink" aria-label="${t('linkto')}" style="min-height:44px;max-width:100%"><option value="">${t('linkto')}</option>${m.units.map((_, k) => [k, step(k)]).filter(([k, d]) => m.units[k].p === x.p && k !== x.u && !kin.includes(k) && d < 1e9).sort((a, b) => a[1] - b[1]).slice(0, 10).map(([k, d]) => `<option value="${k}">${esc(m.units[k].n)} (${fmt(Math.max(0, d))}″)</option>`).join('')}</select></div>`;
    return `<p><b style="color:${side(x.p)}">${esc(m.units[x.u].n)}</b>${lf ? ` · <b style="color:${hue(lf)}">${lf.left}/${lf.max} ${t('wounds')}</b>${hurt.length ? ` (${t('hurt')}: ${hurt.join(', ')})` : ''}` : ''} · ${sel.filter(i => m.models[i].u === x.u).length} × ${x.q ? `${fmt(x.b[2] - x.b[0])} × ${fmt(x.b[3] - x.b[1])}″ (${t(x.real ? 'hullr' : 'hullb')})` : `${fmt(u.mm, u.mm % 1 ? 1 : 0)}${u.ml > u.mm ? ' × ' + fmt(u.ml, 0) : ''} mm`} · ${t('moved')} <span${over ? ' style="color:var(--bad);font-weight:600"' : ''}>${fmt(move)}″${u.mv ? ` ${t('of')} ${u.mv}″` : ''}</span>${sel.some(fresh) ? ' · ' + t('arrived') : ''}${sel.length > 1 ? yes(t('cohOk'), !Core.loose(m, P, sel).length) : ''}${late ? yes(t('far')(far), !T.length || T[0].gap > far) : ''}${u.rv === 'strat' ? yes(t('inEdge')(edge), Core.byEdge(m, P, sel, edge)) : ''}</p>${join}<div class="row" style="margin-bottom:10px"><button data-r="-15">↺ ${t('rot')}</button><button data-r="15">${t('rot')} ↻</button><button data-k>${t('kill')}</button><button data-v>${t('toRes')}</button><button data-s aria-pressed="${sel.some(i => hid[i])}">${t('shot')}</button></div>${sel.some(i => hid[i]) ? `<p>${t('hidf')(sel.filter(i => hid[i]).length, sel.length, u.dr)}</p>` : ''}${u.lo ? `<p>${t('lof')(u.lo)}</p>` : ''}${sel.length > 1 ? `<div class="row" style="margin-bottom:10px"><span class="mut">${t('form')}</span>${['fline', 'fblock', 'fspread'].map(k => `<button data-f="${k}">${t(k)}</button>`).join('')}</div>` : ''}
<table><tr><th>${t('tgt')}<th>${t('gap')}<th>${t('seen')}<th>${t('back')}<th>${t('chg')}</tr>${T.slice(0, 8).map(o => { const n = Core.need(o.gap, eng); return `<tr><td>${esc(m.units[o.u].n)}${o.hid ? `<br><span class="mut">${t('hidt')(o.hid, o.lim)}</span>` : ''}<td>${fmt(o.gap)}″<td>${o.seen}/${o.total}<td>${o.back}/${sel.length}<td>${n > 12 ? '-' : n + '+ (' + Math.round(Core.chance(n) * 100) + '%)'}`; }).join('')}</table>
<details id="ued"${ued ? ' open' : ''}><summary>${t('edit')}</summary><label class="f">${t('name')}<input id="un" data-u="n" maxlength="60" value="${esc(u.n)}"></label><div class="two">${[['mm', 'bw', 10, 400], ['ml', 'bl', 10, 400], ['oc', 'oc', 0, 99], ['mv', 'mv', 0, 99], ['dr', 'dr', 9, 30], ['lo', 'lo', 0, 30]].map(f => `<label class="f">${t(f[1])}<input id="u${f[0]}" data-u="${f[0]}" type="number" min="${f[2]}" max="${f[3]}" step="any" value="${u[f[0]]}"></label>`).join('')}</div><label class="c"><input type="checkbox" data-u="hd"${u.hd ? ' checked' : ''}>${t('hd')}</label><label class="c"><input type="checkbox" data-u="fr"${u.fr ? ' checked' : ''}>${t('fr')}</label><label class="f">${t('kind')}<select id="uty" data-u="ty">${['i', 'm', 'v', 'b'].map((k, n) => `<option value="${k}"${k === u.ty ? ' selected' : ''}>${t('kinds')[n]}</option>`).join('')}</select></label><label class="f">${t('how')}<select id="urv" data-u="rv">${['', 'deep', 'strat', 'transport'].map(k => `<option value="${k}"${k === u.rv ? ' selected' : ''}>${t(k || 'norv')}</option>`).join('')}</select></label></details>
${m.obj.length ? `<p style="margin-top:10px">${open.length ? `${t('gaps')} ${open.join(', ')}.` : t('nogap') + '.'}</p>` : ''}`;
  })();
  $('ued')?.addEventListener('toggle', e => ued = e.target.open);
  // Reserves of each player, one group per way of waiting. Transports by number, like the strips on the table.
  const wait = [{}, {}], order = k => 'DSTR'.indexOf(k[0]) * 10 + (+k[1] || 9);
  res().forEach((on, i) => { if (on) ((wait[m.models[i].p - 1][on] ||= {})[m.models[i].u] ||= []).push(i); });
  $('resv').innerHTML = wait.map((g, p) => `<div class="rv"><h3 style="color:${side(p + 1)}">${esc(m.names[p])}</h3>${Object.keys(g).sort((x, y) => order(x) - order(y)).map(k => `<h4>${kind(k)}</h4>${Object.keys(g[k]).map(u => `<button data-w="${u}" aria-pressed="${!!placing && g[k][u].includes(placing[0])}">${esc(m.units[u].n)}${g[k][u].length > 1 ? ' × ' + g[k][u].length : ''}<br><span class="mut" style="color:inherit">${t('place')}</span></button>`).join('')}`).join('') || `<p class="mut">${t('nores1')}</p>`}</div>`).join('');
  $('turnev').hidden = !s; const E = Core.events(m, s);
  $('evs').innerHTML = [1, 2].map(p => E.filter(e => e.p === p).map(e => what(e).map(x => evline(e, x)).join('')).join('')).join('') || `<p class="mut">${t('nothing')}</p>`;
  const r = Math.ceil(snap.k / 2);
  $('when').textContent = m.fin.w && s === m.snaps.length - 1 ? t(m.fin.w)(m.fin.r, m.names[m.fin.p - 1]) : snap.k ? t('end')(r, m.names[(snap.t || 1) - 1]) : t('deploy');
  written(); $('mark').textContent = train != null && train === s ? t('hidden') : isDemo ? t('sample') : [m.ev, m.layout].filter(Boolean).join(' · ');
  const old = m.snaps[s - 1], cell = (k, a, b) => `<i><u>${t(k)}</u><s>${t(k)[0]}</s> ${a}${b > 0 ? `<em>+${b}</em>` : ''}</i>`;
  $('score').innerHTML = [0, 1].map(p => { const n = snap.dice[p * 2 + 1], av = n && fmt(snap.dice[p * 2] / n, 2); return `<button data-edit title="${t('who')}"><span>${esc(m.names[p])}${snap.t === p + 1 ? `<mark title="${t('turnof')}">${t('turn1')}</mark>` : ''}</span><small>${[m.armies[p], m.dets[p]].filter(Boolean).map(esc).join(' · ') || t('noarmy')}</small><small class="bx">${cell('pri', snap.pri[p], old && snap.pri[p] - old.pri[p])}${cell('secc', snap.sec[p], old && snap.sec[p] - old.sec[p])}<i>CP ${snap.cp[p]}</i>${n ? `<i title="${t('dicet')(n)}"><u>${t('die')}</u><s>D6</s> ${av}</i>` : ''}</small></button>`; }).join(`<b><q style="background:var(--a)"></q>${snap.vp[0]} × ${snap.vp[1]}<q style="background:var(--b)"></q></b>`);
  $('mis').hidden = !versus(); $('mis').innerHTML = versus() ? `<span style="color:var(--a)" title="${esc(m.pm[0])}">${esc(mission(0))}</span> vs <span style="color:var(--b)" title="${esc(m.pm[1])}">${esc(mission(1))}</span>` : '';
  $('time').value = s; $('toturn').hidden = !Core.stats(m).turn; const flip = train == null && Core.stats(m).turn?.s;
  $('track').innerHTML = m.snaps.slice(0, limit() + 1).map((q, n) => { const d = q.vp[0] - q.vp[1]; return `<button data-n="${n}" aria-current="${n === s}" class="${n === flip ? 'flip' : ''}" title="${esc(q.k ? t('end')(Math.ceil(q.k / 2), m.names[(q.t || 1) - 1]) : t('deploy'))}${n === flip ? '. ' + esc(t('flipt')) : ''}" style="border-bottom-color:${q.k && d ? side(d > 0 ? 1 : 2) : 'var(--line)'}"><span>${q.k ? `<span style="color:${side(q.t || 1)}">●</span> R${Math.ceil(q.k / 2)}` : t('dep0')}</span><b>${q.vp[0]}-${q.vp[1]}</b>${m.txt.s[n] ? `<i class="nb" title="${t('hasn')}">✎</i>` : ''}</button>`; }).join('');
  { const c = $('track').children[s], k = $('track'); if (c) k.scrollLeft = c.offsetLeft - k.offsetLeft - (k.clientWidth - c.offsetWidth) / 2; }
  $('army').innerHTML = [1, 2].map(p => `<div><h2 style="color:${side(p)}">${esc(m.names[p - 1])}</h2>${cards(p)}${m.units.map((u, k) => { if (u.p !== p) return ''; const a = m.models.flatMap((x, i) => x.u === k ? [i] : []), on = a.filter(i => P[i]).length, wt = a.some(i => res()[i]), h = life(k); return `<button data-u="${k}" aria-pressed="${mine.includes(k)}" class="${on || wt ? '' : 'out'}">${`<span>${esc(u.n)}${u.g ? ` <small style="opacity:.75">+ ${Core.mates(m, k).filter(j => j !== k).map(j => esc(m.units[j].n)).join(', ')}</small>` : ''}</span>`}<span>${wt && !on ? t('inres') : !on ? (d => d ? t('deadr')(Math.ceil(m.snaps[d].k / 2)) : t('out'))(Core.deadAt(m, k, s)) : a.length > 1 || !h ? on + '/' + a.length : h.left + '/' + h.max + ' ' + t('w')}</span>${h && (on || wt) ? `<i style="width:${h.left / h.max * 100}%;background:${hue(h)}" title="${h.left}/${h.max} ${t('wounds')}"></i>` : ''}</button>`; }).join('')}</div>`).join('');
  $('vsel').innerHTML = `<option value="">${t('real0')}</option>` + m.vars.map(q => `<option value="${q.id}">${esc(q.name)} (${m.snaps[q.s].k ? 'R' + Math.ceil(m.snaps[q.s].k / 2) : t('deploy')})</option>`).join('');
  $('vsel').value = cur ?? ''; $('vname').hidden = $('vdel').hidden = !v; if (v && document.activeElement !== $('vname')) $('vname').value = v.name;
  $('btrain').setAttribute('aria-pressed', train != null); $('breveal').hidden = train == null || train > s || s >= m.snaps.length - 1;
  document.querySelector('.stats').hidden = train != null;
}
// Puts a waiting unit on the board in a block around q.
function putDown(q) {
  keep(); const v = variation(), c = Math.min(5, Math.ceil(Math.sqrt(placing.length * 1.6))), rows = Math.ceil(placing.length / c), gx = 2 * Math.max(...placing.map(i => m.models[i].r + m.models[i].h)) + .2, gy = 2 * Math.max(...placing.map(i => m.models[i].r)) + .2;
  placing.forEach((i, k) => { v.pos[i] = [q[0] + (k % c - (c - 1) / 2) * gx, q[1] + (Math.floor(k / c) - (rows - 1) / 2) * gy, 0]; v.res[i] = ''; });
  sel = placing; placing = null; shift(0, 0); draw(); store();
}
// Rearranges the selected models around their centre: shoulder to shoulder in a line or a block, or as wide as coherency allows.
function shapeUp(kind, v) {
  const n = sel.length, c = [0, 1].map(k => sel.reduce((a, i) => a + v.pos[i][k], 0) / n), w = Math.max(...sel.map(i => 2 * (m.models[i].r + m.models[i].h))), gapIn = kind === 'fspread' ? 1.95 : .05;
  const first = v.pos[sel[0]], lastP = v.pos[sel.at(-1)], a = kind === 'fblock' ? 0 : Math.atan2(lastP[1] - first[1], lastP[0] - first[0]), most = Math.floor((8.95 + w) / (w + .05)) + 1, cols = kind === 'fblock' ? Math.min(5, Math.ceil(Math.sqrt(n * 1.6))) : Math.min(n, most), rows = Math.ceil(n / cols);
  const step = Math.min(w + gapIn, cols > 1 ? (8.7 + w) / Math.hypot(cols - 1, rows - 1) : 99);   // never wider than the 9-inch coherency limit
  sel.forEach((i, k) => { const x = (k % cols - (cols - 1) / 2) * step, y = (Math.floor(k / cols) - (rows - 1) / 2) * step; v.pos[i] = [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), v.pos[i][2] || 0]; });
  shift(0, 0);
}
function stats() {
  const S = Core.stats(m), last = m.snaps.at(-1);
  const lead = S.turn ? t('turnf')(m.names[S.turn.d > 0 ? 0 : 1], S.turn.r) : t('noturn'), end = m.fin.w && t(m.fin.w)(m.fin.r, m.names[m.fin.p - 1]);
  $('find').textContent = end || lead;
  // Two lines, one per player, over the turns. Click a turn to go there.
  const plot = (val, tall, step, unit) => {
    const Q = m.snaps, W = 420, H = 214, x0 = 30, x1 = 318, y0 = 182, X = n => Q.length > 1 ? x0 + 8 + n * (x1 - x0 - 8) / (Q.length - 1) : x0 + 8, Y = v => y0 - v / tall * (y0 - 14), end = [0, 1].map(p => val(Q.length - 1, p));
    const grid = Array.from({ length: tall / step + 1 }, (_, k) => `<path d="M${x0} ${Y(k * step)}H${x1}" stroke="var(--line)"/><text x="${x0 - 7}" y="${Y(k * step) + 4}" text-anchor="end">${k * step}</text>`).join('');
    const names = Q.map((q, n) => !q.k || (q.k % 2 === 0 || n === Q.length - 1) ? `<text x="${X(n)}" y="${y0 + 20}" text-anchor="middle">${q.k ? 'R' + Math.ceil(q.k / 2) : t('dep0')}</text>` : '').join('');
    const flip = S.turn && !unit ? `<path d="M${X(S.turn.s)} 8V${y0}" stroke="var(--sun)" stroke-dasharray="4 4"/>` : '';
    const lines = [0, 1].map(p => `<polyline points="${Q.map((q, n) => X(n) + ',' + Y(val(n, p))).join(' ')}" fill="none" stroke="${side(p + 1)}" stroke-width="3" stroke-linejoin="round"/>` + Q.map((q, n) => `<circle cx="${X(n)}" cy="${Y(val(n, p))}" r="4" fill="${side(p + 1)}"/>`).join('')).join('');
    let e = end.map(Y); if (Math.abs(e[0] - e[1]) < 34) { const up = e[0] <= e[1] ? 0 : 1, mid = Math.min(y0 - 17, (e[0] + e[1]) / 2); e[up] = mid - 17; e[1 - up] = mid + 17; }
    const tags = [0, 1].map(p => `<text x="${x1 + 12}" y="${e[p]}" style="font-weight:600;fill:${side(p + 1)}">${esc(m.names[p].length > 12 ? m.names[p].slice(0, 11) + '…' : m.names[p])}</text><text x="${x1 + 12}" y="${e[p] + 16}" style="fill:var(--ink)">${end[p]}${unit}</text>`).join('');
    const hits = Q.map((q, n) => { const w = Q.length > 1 ? X(1) - X(0) : 40; return `<rect data-n="${n}" x="${X(n) - w / 2}" y="0" width="${w}" height="${H}" fill="transparent"><title>${esc(q.k ? t('end')(Math.ceil(q.k / 2), m.names[(q.t || 1) - 1]) : t('deploy'))}: ${val(n, 0)}${unit} × ${val(n, 1)}${unit}</title></rect>`; }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.names[0])} ${end[0]}${unit}, ${esc(m.names[1])} ${end[1]}${unit}">${grid}${names}${flip}${lines}${tags}${hits}</svg>`;
  };
  const max = Math.max(20, ...m.snaps.flatMap(q => q.vp)), step = max > 60 ? 20 : 10, left = Core.strength(m).left;
  $('bars').innerHTML = `<p class="mut">${t('chart')}</p>${plot((n, p) => m.snaps[n].vp[p], Math.ceil(max / step) * step, step, '')}<p>${S.turn ? `<span style="color:var(--sun)">┆</span> ` : ''}${esc(lead)}</p>`;
  $('lossc').innerHTML = `<p class="mut">${t('army')}</p>${plot((n, p) => left[n][p], 100, 25, '%')}`;
  $('losst').innerHTML = m.snaps.flatMap((q, n) => Core.events(m, n).flatMap(e => what(e).filter(x => x[0] !== t('camet') && x[0] !== t('backt')).map(x => `<tr data-n="${n}"><td><span style="color:${side(q.t || 1)}">●</span> R${Math.max(1, Math.ceil(q.k / 2))}<td style="color:${side(e.p)}">${esc(m.units[e.u].n)}<td${x[1] ? '' : ' class="mut"'}>${x[0]}</tr>`))).join('') || `<tr><td>${t('nolost')}</tr>`;
  const row = (k, a, b) => `<tr><td>${k}<td>${a}<td>${b}</tr>`;
  $('nums').innerHTML = `<tr><th><th>${esc(m.names[0])}<th>${esc(m.names[1])}</tr>` + S.rounds.map(r => row('Round ' + r.r, ...r.vp)).join('') + row(t('pri'), ...last.pri) + row(t('sec'), ...last.sec) + row(t('cp'), ...last.cp) + row(t('dice'), ...S.dice.map(d => d == null ? '-' : fmt(d, 2)));
  // Points no card explains (fixed ones, or two cards scored in one turn) get a line of their own.
  $('mst').innerHTML = m.snaps.flatMap((q, n) => [...q.ms, ...(n ? [0, 1].map(p => ({ p: p + 1, n: t('secs'), v: q.sec[p] - m.snaps[n - 1].sec[p] - q.ms.reduce((a, x) => a + (x.p === p + 1 && x.e === 'scored' ? x.v : 0), 0) })).filter(x => x.v > 0) : [])].map(x => `<tr><td>R${Math.max(1, Math.ceil(q.k / 2))}<td style="color:${side(x.p)}">${esc(m.names[x.p - 1])}<td>${esc(x.n)}<td>${x.e ? t(x.e) : ''}${x.v ? ' +' + x.v : ''}</tr>`)).join('') || `<tr><td>${t('none')}</tr>`;
}
const playing = () => { $('play').innerHTML = svg(ICON[timer ? 'pause' : 'play']); $('play').setAttribute('aria-label', timer ? t('pause') : 'Play'); };
function tabs() {
  $('tabs').innerHTML = t('tabs').map((n, k) => `<button role="tab" data-p="${k}" aria-selected="${k === tab}" aria-controls="p${k}">${n}</button>`).join('');
  [0, 1, 2, 3, 4].forEach(k => $('p' + k).hidden = k !== tab);
}
function words() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'; $('len').setAttribute('aria-pressed', lang === 'en'); $('lpt').setAttribute('aria-pressed', lang === 'pt'); demoWords();
  for (const k of ['zin', 'zout', 'zfit', 'full', 'shot_', 'prev', 'next']) { const e = $(k.replace('_', '')); e.title = t(k); e.setAttribute('aria-label', t(k)); }
  $('vsel').setAttribute('aria-label', t('vari')); $('vname').setAttribute('aria-label', t('name')); tabs();
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $('txt').placeholder = t('textph');
  $('tools').innerHTML = ['unit', 'model', 'pen', 'arrow', 'circle', 'ruler', 'text', 'erase'].map((k, n) => `${n === 2 ? '<i></i>' : ''}<button data-tool="${k}" aria-pressed="${k === tool}" title="${t(k)}" aria-label="${t(k)}">${svg(ICON[k])}${n < 2 ? t(k) : ''}</button>`).join('') + `<i></i><button data-do="tags" aria-pressed="${asTags}" title="${t('tagst')}">${svg('M3 5h9l5 5-5 5H3zM7 10h4')}${t('tags')}</button><i></i>` + ['undo', 'redo', 'clear'].map(k => `<button data-do="${k}" title="${t(k)}" aria-label="${t(k)}">${svg(ICON[k])}</button>`).join('');
  $('mode').innerHTML = ['real', 'area', 'both'].map(k => `<option value="${k}">${t(k === 'real' ? 'real_' : k)}</option>`).join('');
  $('nt').placeholder = t('nturnp'); $('ng').placeholder = t('nallp'); $('hfind').placeholder = t('find1'); $('hfind').setAttribute('aria-label', t('find1')); $('hx').setAttribute('aria-label', t('close'));
  playing(); sync(); stats(); draw(); flag();
}
const sync = () => { $('mode').disabled = !m.hm; $('mode').value = m.view.mode; $('rHigh').disabled = !m.hm; $('rHigh').value = m.view.h; outs(); };
const outs = () => document.querySelectorAll('aside .r').forEach(r => r.querySelector('output').textContent = r.querySelector('input').value + '″');
function go(n) { s = Math.max(0, Math.min(limit(), n)); cur = null; placing = null; sel = sel.filter(i => pos()[i]); draw(); store(); }
function stop() { clearInterval(timer); timer = null; playing(); }
function open(text, demo) { const d = Core.read(text); flush(); m = d; hid = null; isDemo = !!demo; s = 0; cur = null; sel = []; undo = []; redo = []; train = null; placing = null; zoom = null; stop(); if (isDemo) demoWords(); build(); sync(); stats(); draw(); }
// A code that breaks half-way must not take the open match with it.
const swap = (text, demo) => { const was = [m, isDemo, s, hid]; try { open(text, demo); } catch (e) { if (m !== was[0]) { [m, isDemo, s, hid] = was; build(); sync(); stats(); draw(); } throw e; } };
const spotAt = (n, c) => { s = Math.max(0, Math.min(n | 0, m.snaps.length - 1)); cur = m.vars.some(v => v.id === c) ? c : null; if (cur) s = V().s; };

// My matches: only in this browser (IndexedDB), nothing is sent anywhere.
// What comes back from it goes through Core.read like any pasted code.
let hid = null, base = null, due = null, sick = false, dup = null, bad = new Set(), rows = [];
const DB = () => base ||= new Promise((ok, no) => {
  const q = indexedDB.open('match-replay', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('matches', { keyPath: 'id', autoIncrement: true });
  q.onsuccess = () => { q.result.onversionchange = () => { q.result.close(); base = null; }; ok(q.result); };
  q.onerror = q.onblocked = () => no(q.error);
}).catch(e => { base = null; throw e; });
const db = async (mode, f) => { const d = await DB(); return new Promise((ok, no) => { const x = d.transaction('matches', mode), q = f(x.objectStore('matches')); x.oncomplete = () => ok(q.result); x.onerror = x.onabort = () => no(x.error); }); };
// The same match keeps its key whatever the player edits, draws or writes on it.
const keyOf = m => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of JSON.stringify([m.w, m.h, m.units.map(u => [u.p, u.c]), m.snaps.map(q => [q.k, q.t, q.vp, q.pos.map(p => p && [Math.round(p[0] * 10), Math.round(p[1] * 10)])])])) { const n = c.charCodeAt(); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const record = (m, code, s, c) => ({ key: keyOf(m), code, s, cur: c, n: m.names, a: m.armies, ev: m.ev, vp: m.snaps[m.snaps.length - 1].vp });
const flag = () => { $('hist').hidden = isDemo; $('hist').textContent = sick ? '⚠ ' + t('unkept') : hid != null ? '✓ ' + t('kept') : t('keepm'); $('hist').classList.toggle('go', !sick && hid == null); };
function flush() {
  if (due == null) return; clearTimeout(due); due = null;
  const id = hid, now = record(m, Core.write(m), s, spot());
  db('readwrite', st => { const q = st.get(id); q.onsuccess = () => { if (q.result) st.put({ ...q.result, ...now }); else if (hid === id) { hid = null; flag(); } }; return q; }).then(() => { if (sick) { sick = false; flag(); } }, () => { sick = true; flag(); });
}
function auto() { if (hid == null) return; clearTimeout(due); due = setTimeout(flush, 600); }
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
$('hist').onclick = async () => {
  if (hid != null) { flush(); home(); return; }
  try { const was = m, id = await db('readwrite', st => st.add({ at: Date.now(), name: '', ...record(m, Core.write(m), s, spot()) })); if (m === was) hid = id; sick = false; store(); navigator.storage?.persist?.().catch(() => { }); }
  catch { sick = true; const why = base ? 'full1' : 'nodb'; home(); said(why); }
  flag();
};
const day = at => { const d = new Date(+at); return isNaN(d) ? '' : d.toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
const pair = (v, k) => String(Array.isArray(v) ? v[k] ?? '' : '');
function listed() {
  const q = $('hfind').value.trim().toLowerCase(), hit = rows.filter(x => !q || [x.name, x.ev, pair(x.n, 0), pair(x.n, 1), pair(x.a, 0), pair(x.a, 1), day(x.at)].join(' ').toLowerCase().includes(q));
  $('hfind').hidden = rows.length < 5; $('hexp').hidden = !rows.length;
  $('hlist').innerHTML = hit.map(x => `<li data-id="${+x.id}"${x.id === hid ? ' class="now"' : ''}><button class="hopen"><b>${x.name ? esc(x.name) : `<span style="color:var(--a)">${esc(pair(x.n, 0))}</span> × <span style="color:var(--b)">${esc(pair(x.n, 1))}</span>`}</b><span class="hvp">${+pair(x.vp, 0) || 0} × ${+pair(x.vp, 1) || 0}</span><small>${[day(x.at), x.name && pair(x.n, 0) + ' × ' + pair(x.n, 1), [pair(x.a, 0), pair(x.a, 1)].filter(Boolean).join(' × '), x.ev].filter(Boolean).map(esc).join(' · ')}</small>${bad.has(x.id) ? `<small style="color:var(--bad)">${t('broken')}</small>` : ''}</button><span class="row"><button data-h="ren">${t('ren')}</button><button data-h="del">${t('del')}</button></span></li>`).join('') || `<li class="mut">${t(rows.length ? 'nofind' : 'none1')}</li>`;
}
async function refresh() { try { rows = (await db('readonly', st => st.getAll())).sort((a, b) => (+b.at || 0) - (+a.at || 0) || b.id - a.id); $('hdb').textContent = t('mineh'); } catch { rows = []; $('hdb').textContent = t('nodb'); } listed(); }
function home() { $('cont').hidden = isDemo; $('contd').textContent = isDemo ? '' : `${m.names[0]} ${m.snaps.at(-1).vp.join(' × ')} ${m.names[1]}`; $('err').textContent = ''; $('dup').hidden = true; if (!$('home').open) $('home').showModal(); if (matchMedia('(pointer:fine)').matches) $('code').focus(); else $('home').focus(); return refresh(); }
function opened() { $('home').close(); $('code').value = ''; flag(); store(); }
const tell = v => { $('err').textContent = v; $('err').scrollIntoView({ block: 'nearest' }); }, said = k => tell(t(k));
// Everything that comes in (paste, file, drop) enters here.
async function take(text, sure) {
  $('err').textContent = ''; $('dup').hidden = true; let d;
  if (text.length > 6e7) return said('big');
  try { if (/^\s*\{\s*"app"/.test(text)) return await bring(JSON.parse(text)); d = Core.read(text); } catch { return said('bad'); }
  if (!sure) { const key = keyOf(d); const old = await db('readonly', st => st.getAll()).then(a => a.find(x => x.key === key)).catch(() => null); if (old) { dup = { id: old.id, text }; $('dup').hidden = false; $('dup1').focus(); return; } }
  try { swap(text); } catch { return said('bad'); } opened();
}
async function saved(id) {
  const x = await db('readonly', st => st.get(id)).catch(() => null);
  try { swap(x.code); } catch { bad.add(id); $('dup').hidden = true; return listed(); }
  hid = id; sick = false; spotAt(x.s, x.cur); draw(); opened();
}
// Export and import: the file brings matches in, it never removes or replaces one.
async function bring(d) {
  if (d.app !== 'match-replay' || !Array.isArray(d.matches)) return said('bad');
  $('err').textContent = t('wait'); let n = 0, same = 0, wrong = Math.max(0, d.matches.length - 500);
  let have; try { have = new Set((await db('readonly', st => st.getAll())).map(x => x.code)); } catch { return said('nodb'); }
  for (const x of d.matches.slice(0, 500)) {
    let q, code; try { q = Core.read(JSON.stringify(x.match)); code = Core.write(q); Core.stats(q); } catch { wrong++; continue; }
    if (have.has(code)) { same++; continue; }
    const at = +x.at > 1.7e12 && +x.at <= Date.now() ? +x.at : Date.now();
    try { await db('readwrite', st => st.add({ at, name: String(x.name ?? '').slice(0, 60), ...record(q, code, Math.max(0, Math.min(x.s | 0, q.snaps.length - 1)), null) })); have.add(code); n++; } catch { await refresh(); return said('full1'); }
  }
  await refresh(); tell(t('imped')(n, same, wrong));
}
const give = (name, data) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$('hexp').onclick = async () => { flush(); const all = await db('readonly', st => st.getAll()).catch(() => []), out = all.flatMap(x => { try { return [{ name: x.name, at: x.at, s: x.s, match: JSON.parse(x.code) }]; } catch { return []; } }), text = JSON.stringify({ app: 'match-replay', v: 1, matches: out }), name = `my-matches-${new Date().toISOString().slice(0, 10)}.json`; if (window.claude) { try { (await window.claude.use('downloads')).save({ filename: name, data: text }); } catch { said('nosave'); } } else give(name, text); };
$('hlist').onclick = async e => {
  const b = e.target.closest('button'), li = e.target.closest('[data-id]'); if (!b || !li) return; const id = +li.dataset.id;
  if (b.classList.contains('hopen')) return saved(id);
  if (b.dataset.h === 'ren') { const x = rows.find(x => x.id === id), f = document.createElement('form'); f.className = 'row hren'; f.innerHTML = `<input type="text" maxlength="60" aria-label="${t('name')}"><button class="go">${t('okb')}</button>`; f.firstChild.value = x.name || pair(x.n, 0) + ' × ' + pair(x.n, 1); f.onsubmit = async e => { e.preventDefault(); const name = f.firstChild.value.trim(); try { await db('readwrite', st => { const q = st.get(id); q.onsuccess = () => q.result && st.put({ ...q.result, name }); return q; }); } catch { said('full1'); } refresh(); }; li.replaceChildren(f); f.firstChild.select(); return; }
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t('sure'); b.classList.add('warn'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t('del'); b.classList.remove('warn'); } }, 4000); return; }
  if (hid === id) { clearTimeout(due); due = null; hid = null; flag(); store(); }
  try { await db('readwrite', st => st.delete(id)); } catch { said('full1'); } refresh();
};
$('hfind').oninput = listed; $('hfind').onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); };
$('cont').onclick = $('hx').onclick = () => $('home').close();
$('dup1').onclick = () => saved(dup.id); $('dup2').onclick = () => take(dup.text, true);
$('home').onclose = () => { $('code').value = ''; dup = null; };
$('home').addEventListener('paste', e => { if (e.target.closest?.('#hfind,.hren')) return; const v = e.clipboardData?.getData('text'); if (e.target === $('code')) setTimeout(() => take($('code').value)); else if (v) { e.preventDefault(); $('code').value = v; take(v); } });
// Notes: one for the match, one for each turn.
let wrote = [];
const written = () => { if (wrote[0] === m && wrote[1] === s) return; wrote = [m, s]; $('nt').value = m.txt.s[s] || ''; $('ng').value = m.txt.g; };
$('nt').oninput = () => { const had = !!m.txt.s[s], v = $('nt').value; if (v.trim()) m.txt.s[s] = v; else delete m.txt.s[s]; if (had !== !!m.txt.s[s]) draw(); store(); };
$('ng').oninput = () => { m.txt.g = $('ng').value; store(); }; $('nt').onfocus = $('ng').onfocus = stop;

const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('board').getScreenCTM().inverse()); return [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]; };
const near = (d, q) => { if (d.t === 'text') return Math.abs(q[1] - d.p[1] + .5) < 1.5 && q[0] > d.p[0] - 1 && q[0] < d.p[0] + d.s.length * .9 + 1; if (d.t === 'circle') { const r = Math.hypot(d.p[2] - d.p[0], d.p[3] - d.p[1]); return Math.abs(Core.dist(q, d.p) - r) < 1 || Core.dist(q, d.p) < 1; } for (let i = 0; i + 3 < d.p.length; i += 2) { const [a, b, c, e] = d.p.slice(i, i + 4), l = (c - a) ** 2 + (e - b) ** 2 || 1, k = Math.max(0, Math.min(1, ((q[0] - a) * (c - a) + (q[1] - b) * (e - b)) / l)); if (Math.hypot(q[0] - a - k * (c - a), q[1] - b - k * (e - b)) < 1) return true; } return false; };
const wipe = q => { const i = marks().findLastIndex(d => near(d, q)); if (i >= 0) { if (!down.kept) { keep(); down.kept = true; } marks().splice(i, 1); draw(true); } };
$('board').onpointerdown = e => {
  if (e.button || down) return; const q = at(e), id = e.target.closest?.('[data-i]')?.dataset.i;
  if (placing) { putDown(q); return; }
  if (tool === 'unit' || tool === 'model') {
    if (id == null) { stop(); down = { q, box: true, add: e.shiftKey ? [...sel] : [] }; $('board').setPointerCapture(e.pointerId); return; }
    const now = Date.now(), twice = last.i === +id && now - last.t < 400; last = { i: +id, t: now };
    const x = m.models[id], group = tool === 'model' || twice ? [+id] : whole(x.u);
    if (e.shiftKey && sel.length && m.models[sel[0]].p === x.p) sel = [...new Set([...sel, ...group])]; else if (twice || !sel.includes(+id) || (tool === 'model' && sel.length > 1 && !e.shiftKey)) sel = group;
    stop(); $('tip').hidden = true; if (tab) { tab = 0; tabs(); } down = { q, moved: false }; draw();
  } else if (tool === 'text') { const w = $('txt').value.trim(); if (!w) { $('txt').focus(); e.preventDefault(); return; } keep(); marks().push({ t: 'text', c: col, p: q, s: w }); $('txt').value = ''; draw(); store(); return; }
  else if (tool === 'erase') { down = { q }; wipe(q); }
  else { keep(); down = { q, d: { t: tool, c: col, p: tool === 'pen' ? [...q, ...q] : [...q, ...q], s: '' } }; marks().push(down.d); }
  $('board').setPointerCapture(e.pointerId);
};
$('board').onpointermove = e => {
  if (!down) return; const q = at(e);
  if (down.box) { box = [...down.q, ...q]; draw(true); return; }
  if (down.d) { const p = down.d.p; if (tool === 'pen') { if (p.length < 800 && Core.dist(q, p.slice(-2)) > .25) p.push(...q); } else { p[2] = q[0]; p[3] = q[1]; } draw(true); }
  else if (tool === 'erase') wipe(q);
  else { if (!down.moved) { if (Core.dist(q, down.q) < .3) return; keep(); variation(); down.moved = true; down.from = V().pos.map(p => p && [...p]); } shift(q[0] - down.q[0], q[1] - down.q[1], down.from); draw(true); }
};
$('board').onpointerup = $('board').onpointercancel = () => {
  if (down?.box) {
    const b = box; box = null; sel = down.add;
    if (b && Math.hypot(b[2] - b[0], b[3] - b[1]) > .5) {
      const hit = Core.idx(m, pos(), (x, i) => { const p = pos()[i]; return p[0] >= Math.min(b[0], b[2]) && p[0] <= Math.max(b[0], b[2]) && p[1] >= Math.min(b[1], b[3]) && p[1] <= Math.max(b[1], b[3]); });
      const p = sel.length ? m.models[sel[0]].p : hit.length ? m.models[hit[0]].p : 0; sel = [...new Set([...sel, ...hit.filter(i => m.models[i].p === p)])];
    }
    down = null; draw(); return;
  }
  if (!down) return; if (down.d && tool !== 'pen' && Core.dist(down.d.p.slice(0, 2), down.d.p.slice(2)) < .3) { marks().pop(); undo.pop(); } down = null; draw(); store(); };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape' && placing) { placing = null; draw(); return; }
  if (e.target.matches('input,textarea,select')) return;
  if (e.key === 'Escape' && sel.length) { sel = []; draw(); return; }
  if (e.key === ' ' && !e.target.closest('button,summary,a')) { e.preventDefault(); $('play').click(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? back(redo, undo) : back(undo, redo); return; }
  const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return;
  if (sel.length) { e.preventDefault(); keep(); variation(); shift(...k); draw(); store(); } else if (k[0]) go(s + k[0]);
});
$('info').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; keep();
  if (b.dataset.un != null) { Core.unlink(m, +b.dataset.un); sel = whole(m.models[sel[0]].u); draw(); store(); return; }
  if (b.dataset.s != null) { const us = [...new Set(sel.map(i => m.models[i].u))], q = V() || m.snaps[s], on = b.getAttribute('aria-pressed') === 'true'; q.sh = [...q.sh.filter(k => !us.includes(k) && !us.includes(-1 - k)), ...us.map(u => on ? u : -1 - u)]; draw(); store(); return; }
  const v = variation();
  if (b.dataset.v != null) { sel.forEach(i => { v.pos[i] = null; v.res[i] = LET[m.units[m.models[i].u].rv] || 'R'; }); sel = []; } else if (b.dataset.f) shapeUp(b.dataset.f, v); else
  if (b.dataset.k != null) { sel.forEach(i => v.pos[i] = null); sel = []; }
  else { const a = b.dataset.r * Math.PI / 180, c = [0, 1].map(k => sel.reduce((n, i) => n + v.pos[i][k], 0) / sel.length); sel.forEach(i => { const [x, y] = [v.pos[i][0] - c[0], v.pos[i][1] - c[1]]; v.pos[i] = [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), (v.pos[i][2] || 0) + +b.dataset.r]; }); shift(0, 0); }
  draw(); store();
};
$('info').onchange = e => {
  if (e.target.id === 'ulink') { if (e.target.value === '') return; keep(); const u = m.models[sel[0]].u; Core.link(m, u, +e.target.value); sel = whole(u); draw(); store(); return; }
  const k = e.target.dataset.u; if (!k) return; const u = m.units[m.models[sel[0]].u]; keep();
  if (k === 'n') u.n = e.target.value.trim().slice(0, 60) || u.n; else if (k === 'hd') u.hd = e.target.checked; else if (k === 'fr') u.fr = e.target.checked ? 1 : 0; else if (k === 'rv' || k === 'ty') u[k] = e.target.value;
  else if (Number.isFinite(e.target.valueAsNumber)) { u[k] = Math.max(+e.target.min, Math.min(+e.target.max, e.target.valueAsNumber)); if (k === 'mm') u.ml = Math.max(u.ml, u.mm); if (k === 'ml') u.mm = Math.min(u.mm, u.ml); }
  Core.shapes(m); build(); stats(); draw(); store();
};
$('resv').onclick = e => { const b = e.target.closest('button'); if (!b) return; stop(); const w = res().flatMap((on, i) => on && Core.mates(m, +b.dataset.w).includes(m.models[i].u) && res()[i] ? [i] : []); placing = placing?.[0] === w[0] ? null : w; sel = []; draw(); if (placing && innerWidth < 1000) $('board').scrollIntoView({ block: 'center' }); };
$('mode').onchange = e => { m.view.mode = e.target.value; draw(); };
$('rHigh').oninput = e => { m.view.h = +e.target.value; outs(); draw(); };
$('tools').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.do === 'tags') { asTags = !asTags; b.setAttribute('aria-pressed', asTags); draw(); store(); return; }
  if (b.dataset.do === 'undo') back(undo, redo); else if (b.dataset.do === 'redo') back(redo, undo); else if (b.dataset.do === 'clear') { if (marks().length) { keep(); marks().length = 0; draw(); store(); } }
  else { tool = b.dataset.tool; document.querySelectorAll('[data-tool]').forEach(x => x.setAttribute('aria-pressed', x === b)); const d = !['unit', 'model'].includes(tool); $('board').classList.toggle('draw', d); $('pens').hidden = !d || tool === 'erase'; $('txt').hidden = tool !== 'text'; }
};
$('cols').innerHTML = COL.map((c, i) => `<button class="sw" data-c="${i}" aria-label="Cor ${i + 1}" aria-pressed="${i === col}" style="background:${c}"></button>`).join('');
$('cols').onclick = e => { const b = e.target.closest('button'); if (b) { col = +b.dataset.c; document.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === b)); } };
$('prev').onclick = () => { stop(); go(s - 1); }; $('next').onclick = () => { stop(); go(s + 1); }; $('time').oninput = e => { stop(); go(+e.target.value); };
$('play').onclick = () => { if (timer) return stop(); if (s >= limit()) go(0); timer = setInterval(() => { go(s + 1); if (s >= limit()) stop(); }, 1400); playing(); };
$('toturn').onclick = () => { stop(); train = null; go(Core.stats(m).turn.s); };
$('btrain').onclick = () => { stop(); train = train == null ? s : null; draw(); };
$('breveal').onclick = () => { train = s + 1; draw(); };
$('vsel').onchange = e => { cur = +e.target.value || null; if (V()) { s = V().s; if (train != null) train = Math.max(train, s); } sel = []; draw(); store(); };
$('vname').oninput = e => { if (V()) { V().name = e.target.value; store(); } }; $('vname').onchange = () => draw();
$('vdel').onclick = () => { keep(); m.vars = m.vars.filter(v => v.id !== cur); cur = null; draw(); store(); };
for (const id of ['cAura', 'cFree', 'cDang', 'cLos', 'cHid', 'cReal', 'cEdge', 'cCoh', 'cZone', 'cTer', 'cObj', 'cName', 'cIni', 'cQuar', 'cMove', 'cDead', 'cGrid', 'cNum', 'rAura', 'rFree', 'rDang', 'rEng', 'rEdge']) $(id).oninput = () => { outs(); draw(); };
for (const [id, k] of [['len', 'en'], ['lpt', 'pt']]) $(id).onclick = () => { lang = k; picked = true; words(); store(); };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = +b.dataset.p; tabs(); } };
// Names, armies and detachments: click a player on the scoreboard.
$('score').onclick = e => { if (!e.target.closest('[data-edit]')) return; [0, 1].forEach(p => [['n', m.names], ['a', m.armies], ['d', m.dets], ['m', m.mis]].forEach(([k, v]) => $('w' + k + p).value = v[p])); $('wev').value = m.ev; $('who').showModal(); };
$('who').onclose = () => { if ($('who').returnValue !== 'ok') return; [0, 1].forEach(p => { m.names[p] = $('wn' + p).value.trim() || m.names[p]; m.armies[p] = $('wa' + p).value.trim(); m.dets[p] = $('wd' + p).value.trim(); m.mis[p] = $('wm' + p).value.trim(); }); m.ev = $('wev').value.trim(); stats(); draw(); store(); };
$('bars').onclick = $('lossc').onclick = $('losst').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; stop(); go(+b.dataset.n); $('stage').scrollIntoView({ block: 'start', behavior: 'smooth' }); };
$('track').onclick = e => { const b = e.target.closest('button'); if (b) { stop(); go(+b.dataset.n); } };
$('army').onclick = e => { const b = e.target.closest('button'); if (!b) return; stop(); placing = null; const u = +b.dataset.u; sel = whole(u); tab = 0; tabs(); draw(); ping(u); if (sel.length && $('board').getBoundingClientRect().bottom < 200) $('stage').scrollIntoView({ block: 'start' }); };
$('zin').onclick = () => zoomBy(1.4); $('zout').onclick = () => zoomBy(1 / 1.4); $('zfit').onclick = () => { zoom = null; view(); };
if (document.fullscreenEnabled) { $('full').hidden = false; $('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen().catch(() => { }); }; }
$('board').addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !document.fullscreenElement) return; e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, at(e)); }, { passive: false });
// Right button: drag the map while zoomed in.
$('board').oncontextmenu = e => e.preventDefault();
$('board').addEventListener('pointerdown', e => { if (e.button === 2 && zoom && !down) { pan = [e.clientX, e.clientY, ...zoom]; $('board').setPointerCapture(e.pointerId); $('board').classList.add('pan'); } });
$('board').addEventListener('pointermove', e => {
  if (pan) { const k = pan[4] / $('board').clientWidth; zoom = hold([pan[2] - (e.clientX - pan[0]) * k, pan[3] - (e.clientY - pan[1]) * k, pan[4]], pan[4] * m.h / m.w); view(); return; }
  const id = down || e.pointerType === 'touch' ? null : e.target.closest?.('#models [data-i], #tags [data-i]')?.dataset.i, T = $('tip'); T.hidden = id == null; if (id == null) return;
  const x = m.models[id], u = m.units[x.u], P = pos(), a = Core.idx(m, P, q => q.u === x.u), h = Core.hidden(m, +id, Core.within(m, x, P[id]), shot()), g = sel.length && m.models[sel[0]].p !== x.p ? Math.max(0, Math.min(...sel.flatMap(i => a.map(j => Core.gap(m.models[i], P[i], m.models[j], P[j]))))) : null;
  T.innerHTML = `<b style="color:${side(x.p)}">${esc(u.n)}</b><br>${a.length}/${u.c} · OC ${u.oc}${u.mv ? ` · M ${u.mv}″` : ''}${m.snaps[s].hp[id] ? ` · ${m.snaps[s].hp[id].join('/')} ${t('w')}` : ''}${h ? '<br>' + t('shot') + ' · ' + u.dr + '″' : ''}${g != null ? '<br>' + t('gap') + ': ' + fmt(g) + '″' : ''}`;
  T.style.left = Math.min(innerWidth - T.offsetWidth - 8, e.clientX + 16) + 'px'; T.style.top = Math.min(innerHeight - T.offsetHeight - 8, e.clientY + 16) + 'px';
});
$('board').addEventListener('pointerleave', () => $('tip').hidden = true);
for (const k of ['pointerup', 'pointercancel']) $('board').addEventListener(k, () => { pan = null; $('board').classList.remove('pan'); });
$('bload').onclick = () => { stop(); home(); };
$('go').onclick = () => take($('code').value); $('demo').onclick = () => { swap(Core.sample(), true); opened(); };
const load = async f => { if (!f) return; if (f.size > 6e7) return said('big'); await take(await f.text()); };
$('pickf').onclick = $('himp').onclick = () => $('file').click();
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; load(f); };
$('copy').onclick = async () => { const c = Core.write(m); try { await navigator.clipboard.writeText(c); $('out').hidden = true; $('said').textContent = t('copied'); } catch { $('out').hidden = false; $('out').value = c; $('out').select(); $('said').textContent = t('nocopy1'); } };
// Files: the browser saves them itself on the public site; inside Claude its own save is used.
if (!window.claude) {
  $('save').hidden = false;
  $('save').onclick = () => { give('match-replay.json', Core.write(m)); $('said').textContent = t('saved'); };
}
// The board as it is on the screen (zoom, layers, drawings), under the score, as a PNG.
async function picture() {
  const W = 1600, top = 210, vb = $('board').getAttribute('viewBox').split(' ').map(Number), H = Math.round(W * vb[3] / vb[2]), css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
  const c = $('board').cloneNode(true); c.setAttribute('class', asTags ? 'labels' : ''); c.querySelector('#fx').remove();
  const letters = [...c.querySelectorAll('.ini')]; letters.forEach(e => e.remove());   // a picture made from SVG has no web fonts: these are written on the canvas
  c.setAttribute('xmlns', NS); c.setAttribute('width', W); c.setAttribute('height', H); c.removeAttribute('style');
  const st = document.createElementNS(NS, 'style'); st.textContent = `svg{${['--bg', '--ink', '--mut', '--line', '--sun', '--mat', '--ter', '--a', '--b', '--bad'].map(n => n + ':' + v(n)).join(';')}}text{font:600 1.1px Barlow,Arial,sans-serif;fill:var(--ink);paint-order:stroke;stroke:#101a14;stroke-width:.28px}.tag text{fill:#06101c;stroke:none}.labels #models{opacity:.45}#gnum text{font-size:.85px;opacity:.6}#grid path{fill:none;stroke:#dfe8d8}`; c.prepend(st);
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const [board, logo] = await Promise.all([load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c))), load(getComputedStyle(document.querySelector('.logo')).backgroundImage.slice(5, -2))]);
  await document.fonts.ready;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = top + H + 56; const x = cv.getContext('2d'), snap = m.snaps[s];
  const put = (txt, px, py, font, color, align = 'left', max) => { x.font = font; x.fillStyle = color; x.textAlign = align; x.fillText(txt, px, py, max); }, F = "'Barlow Condensed',Arial,sans-serif", G = 'Barlow,Arial,sans-serif';
  x.fillStyle = '#060d09'; x.fillRect(0, 0, W, cv.height); x.fillStyle = '#14201a'; x.fillRect(0, top, W, H); x.drawImage(logo, 30, 22, 160, 164);
  const score = `${snap.vp[0]} × ${snap.vp[1]}`; put(score, W / 2, 108, `700 96px ${F}`, v('--sun'), 'center'); const half = x.measureText(score).width / 2;
  [0, 1].forEach(p => {
    const d = p ? 1 : -1, px = W / 2 + d * (half + 64), al = p ? 'left' : 'right'; x.beginPath(); x.arc(W / 2 + d * (half + 32), 76, 12, 0, 7); x.fillStyle = v(p ? '--b' : '--a'); x.fill();
    put(m.names[p], px, 70, `700 46px ${F}`, v('--ink'), al, 380); put([m.armies[p], m.dets[p]].filter(Boolean).join(' · '), px, 102, `400 22px ${G}`, v('--mut'), al, 380);
    put(`${t('pri')} ${snap.pri[p]}   ${t('secc')} ${snap.sec[p]}   CP ${snap.cp[p]}`, px, 138, `500 24px ${G}`, v('--ink'), al, 380);
  });
  put([m.ev, $('when').textContent, versus() && mission(0) + ' vs ' + mission(1), V() && `${t('vars')} ${V().name}`, m.layout].filter(Boolean).join('  ·  '), W / 2, 184, `500 24px ${G}`, v('--mut'), 'center', 1150);
  x.drawImage(board, 0, top, W, H);
  x.save(); x.beginPath(); x.rect(0, top, W, H); x.clip(); x.lineJoin = 'round'; if ('letterSpacing' in x) x.letterSpacing = '0px';
  letters.forEach(e => {
    const k = W / vb[2], f = parseFloat(e.style.fontSize) * k, px = (e.getAttribute('x') - vb[0]) * k, py = top + (e.getAttribute('y') - vb[1]) * k;
    if ('letterSpacing' in x) x.letterSpacing = f * .02 + 'px';
    x.font = `600 ${f}px 'Chakra Petch',Arial,sans-serif`; x.textAlign = 'center'; x.strokeStyle = '#101a14'; x.lineWidth = .18 * k; x.strokeText(e.textContent, px, py);
    x.fillStyle = v('--ink'); x.fillText(e.textContent, px, py);
  });
  x.restore(); put('Team Brasil Competitive Table  ·  teambrasil-tts.github.io', W / 2, cv.height - 19, `500 22px ${G}`, v('--mut'), 'center');
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(), 'image/png'));
}
const imageName = () => `match-replay-${m.snaps[s].k ? 'r' + Math.ceil(m.snaps[s].k / 2) + (m.snaps[s].t === 2 ? '-blue' : '-red') : 'start'}.png`;
const savePng = async () => {
  try {
    const b = await picture();
    if (window.claude) { const d = await window.claude.use('downloads'); await d.save({ filename: imageName(), data: b }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = imageName(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    $('said').textContent = t('savedp');
  } catch { $('said').textContent = t('nosave'); }
};
$('shot').onclick = $('png').onclick = savePng;
$('pngc').onclick = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture() })]); $('said').textContent = t('copiedp'); } catch { $('said').textContent = t('nocopyp'); } };
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (!f || $('who').open) return; home(); load(f); });
window.claude?.use?.('downloads').then(d => { if (!d) return; $('save').hidden = false; $('save').onclick = async () => { try { await d.save({ filename: 'match-replay.json', data: Core.write(m) }); $('said').textContent = t('saved'); } catch { $('said').textContent = t('nosave'); } }; }).catch(() => { });

let old = null; try { old = JSON.parse(localStorage.getItem(KEY)); } catch { }
try { if (!old) throw 0; picked = !!old.picked; asTags = !!old.asTags; lang = picked && old.lang === 'pt' ? 'pt' : 'en'; open(old.code, old.isDemo); spotAt(old.s, old.cur); if (!isDemo && Number.isInteger(old.hid)) hid = old.hid; }
catch { open(Core.sample(), true); s = 4; sel = Core.idx(m, pos(), x => x.u === 7); }
$('pens').hidden = true; outs(); words(); home();
if (hid != null) db('readonly', st => st.getKey(hid)).then(k => { if (k == null) { hid = null; flag(); } }, () => { hid = null; flag(); });
}
