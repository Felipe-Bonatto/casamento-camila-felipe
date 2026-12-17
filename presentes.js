'use strict';

// Pix estático: payload lido da imagem original, sem valor. Nenhuma confirmação bancária automática.
const ORIGINAL_PIX = '00020126580014BR.GOV.BCB.PIX013609b796ab-e935-421a-abee-9465821929195204000053039865802BR5924Camila de Campos Persuhn6009SAO PAULO62140510eofcVUULAV6304BAD7';
const categories = [
  {
    "id": "mimos",
    "title": "Mimos para os noivos"
  },
  {
    "id": "vida-real",
    "title": "Casamento na vida real"
  },
  {
    "id": "aventuras",
    "title": "Aventuras do nosso trio"
  },
  {
    "id": "felizes",
    "title": "Patrocine nosso feliz para sempre"
  }
];
const gifts = [
  {
    "name": "Café da manhã na cama",
    "amount": 1500,
    "note": "Um café bem caprichado para começar o dia juntinhos.",
    "category": "mimos"
  },
  {
    "name": "Um brinde aos recém-casados",
    "amount": 2500,
    "note": "Um brinde ao amor, às risadas e aos novos começos!",
    "category": "mimos"
  },
  {
    "name": "Estoque de chocolate da noiva",
    "amount": 3500,
    "note": "Porque chocolate nunca é demais, principalmente durante os preparativos.",
    "category": "mimos"
  },
  {
    "name": "Jantar romântico",
    "amount": 7500,
    "note": "Uma noite a dois, com direito a sobremesa.",
    "category": "mimos"
  },
  {
    "name": "Cota da lua de mel",
    "amount": 15000,
    "note": "Um pedacinho das nossas primeiras aventuras de casados.",
    "category": "mimos"
  },
  {
    "name": "Um dia sem lavar a louça",
    "amount": 2000,
    "note": "O sonho de todo casal depois daquele jantar caprichado.",
    "category": "vida-real"
  },
  {
    "name": "Curso para o marido adivinhar pensamentos",
    "amount": 3500,
    "note": "Matrículas abertas! A primeira lição é descobrir o que a Camila quer jantar.",
    "category": "vida-real"
  },
  {
    "name": "Dose extra de paciência conjugal",
    "amount": 4000,
    "note": "Uma dose reforçada de amor, bom humor e compreensão.",
    "category": "vida-real"
  },
  {
    "name": "Fundo emergencial do iFood",
    "amount": 5000,
    "note": "Para aqueles dias em que ninguém quer cozinhar.",
    "category": "vida-real"
  },
  {
    "name": "Sorvete para o trio",
    "amount": 3000,
    "note": "Três sorvetes e muitas histórias para contar.",
    "category": "aventuras"
  },
  {
    "name": "Cinema e pipoca em família",
    "amount": 6000,
    "note": "Uma sessão especial para o nosso trio.",
    "category": "aventuras"
  },
  {
    "name": "Pizza sem discussão sobre o sabor",
    "amount": 8500,
    "note": "Um sabor para cada um e paz na mesa!",
    "category": "aventuras"
  },
  {
    "name": "Uma corrida de kart para os meninos",
    "amount": 10000,
    "note": "Felipe e Lipi na pista, com a Camila na torcida.",
    "category": "aventuras"
  },
  {
    "name": "Uma aventura inesquecível em família",
    "amount": 30000,
    "note": "Memórias que vamos guardar para sempre.",
    "category": "aventuras"
  },
  {
    "name": "Uma sementinha de felicidade",
    "amount": 1000,
    "note": "Todo gesto de carinho ajuda nossa felicidade a florescer.",
    "category": "felizes"
  },
  {
    "name": "Fada madrinha do nosso lar",
    "amount": 25000,
    "note": "Um toque de magia para o nosso cantinho.",
    "category": "felizes"
  },
  {
    "name": "Título de convidado favorito",
    "amount": 50000,
    "note": "O título é simbólico, mas nossa gratidão é de verdade!",
    "category": "felizes"
  },
  {
    "name": "O valor que seu coração mandar",
    "amount": null,
    "note": "Porque carinho não tem tabela de preços e todo gesto de amor merece ser celebrado.",
    "category": "livre"
  }
];
const byId = id => document.getElementById(id);
const money = cents => (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const shortMoney = cents => cents===null ? 'Valor livre' : money(cents);
const dialog = byId('selection');
const help = byId('explain');
const form = byId('amount-form');
const amount = byId('amount');
const copyButton = byId('copy-button');
let currentGift;
let sample = '';
let selectedCents = null;
let originalMode = false;
let revision = 0;

function parseCents(text) {
  const s = text.trim().replace(/^R\$\s*/i,'');
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(s) &&
      !/^\d+\.\d{1,2}$/.test(s) && !/^[,.]\d{1,2}$/.test(s)) return null;
  const normalized = s.includes(',') || /^\d{1,3}(?:\.\d{3})+$/.test(s)
    ? s.replace(/\./g,'').replace(',','.') : s;
  const [whole, decimal=''] = normalized.split('.');
  const cents=Number(whole) * 100 + Number(decimal.padEnd(2,'0'));
  return Number.isSafeInteger(cents) && cents>=1 && cents<=999999999999 ? cents : null;
}

// Preserva os dados do QR original; insere o campo 54 (valor) e recalcula CRC16.
function crc16(text) {
  let crc=0xffff;
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8;
    for(let i=0;i<8;i++) crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4,'0');
}
function tlv(id, value) {
  const length=new TextEncoder().encode(value).length;
  if(length>99) throw new Error('Campo Pix muito longo');
  return id+String(length).padStart(2,'0')+value;
}
function pixWithAmount(cents) {
  if(crc16(ORIGINAL_PIX.slice(0,-4))!==ORIGINAL_PIX.slice(-4)) throw new Error('CRC do Pix original inválido');
  const fields=[];
  let cursor=0;
  while(cursor<ORIGINAL_PIX.length){
    const id=ORIGINAL_PIX.slice(cursor,cursor+2);
    const length=Number(ORIGINAL_PIX.slice(cursor+2,cursor+4));
    const end=cursor+4+length;
    if(!Number.isInteger(length)||end>ORIGINAL_PIX.length) throw new Error('Campo Pix inválido');
    if(id!=='54'&&id!=='63') fields.push([id,ORIGINAL_PIX.slice(cursor+4,end)]);
    cursor=end;
  }
  const amountValue=Math.floor(cents/100)+'.'+String(cents%100).padStart(2,'0');
  fields.push(['54',amountValue]);
  fields.sort((a,b)=>Number(a[0])-Number(b[0]));
  const body=fields.map(([id,value])=>tlv(id,value)).join('')+'6304';
  return body+crc16(body);
}
function makeQR(text) {
  const cells = WeddingQR(text);
  const count = cells.length+8;
  let paths = '';
  cells.forEach((row,y)=>row.forEach((dark,x)=>{
    if(dark) paths += 'M'+(x+4)+' '+(y+4)+'h1v1h-1z';
  }));
  byId('qr').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR Code Pix com o valor escolhido" viewBox="0 0 '+count+' '+count+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="#000" d="'+paths+'"/></svg>';
}
function updatePix() {
  clearCopy();
  sample = originalMode ? ORIGINAL_PIX : pixWithAmount(selectedCents);
  byId('manual-code').value=sample;
  if(originalMode){
    const image=document.createElement('img');
    image.src='assets/qr-code.jpeg';
    image.alt='QR Code Pix original, sem valor definido';
    image.width=319; image.height=318;
    byId('qr').appendChild(image);
  } else makeQR(sample);
  byId('qr-toggle').setAttribute('aria-pressed',String(originalMode));
  byId('qr-toggle').textContent=originalMode?'Voltar ao QR Code com valor':'Usar QR Code original (sem valor)';
  byId('qr-instruction').textContent=originalMode?'Este QR Code não tem valor preenchido. Digite '+money(selectedCents)+' no app do banco.':'Escaneie pelo app do banco ou copie o código abaixo.';
}

function clearCopy() {
  revision++;
  sample = '';
  copyButton.disabled=false;
  copyButton.classList.remove('done');
  byId('copy-label').textContent='Copiar Pix';
  byId('copy-icon').setAttribute('href','#copy');
  byId('manual').open = false;
  byId('manual-code').value='';
  byId('result').textContent='';
  byId('qr').replaceChildren();
}
function showReceipt(cents) {
  selectedCents=cents;
  originalMode=false;
  updatePix();
  byId('total').textContent = money(cents);
  byId('change').hidden = currentGift.amount!==null;
  form.hidden = true;
  byId('receipt').hidden = false;
  dialog.scrollTop=0;
}
function editAmount() {
  clearCopy();
  byId('receipt').hidden = true;
  form.hidden = false;
  amount.removeAttribute('aria-invalid');
  byId('error').textContent='';
  dialog.scrollTop=0;
  if(dialog.open) {amount.focus(); amount.select();}
}
function showGift(index) {
  currentGift = gifts[index];
  byId('gift-art').className='illustration art-'+index;
  byId('gift-title').textContent=currentGift.name;
  byId('joke').textContent=currentGift.note;
  amount.value = '';
  if (currentGift.amount === null) editAmount();
  else showReceipt(currentGift.amount);
  dialog.showModal();
  dialog.scrollTop=0;
  if(currentGift.amount===null) amount.focus({preventScroll:true});
  else byId('gift-title').focus({preventScroll:true});
}
function confetti() {
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<13;i++){
    const heart=document.createElement('span');
    heart.setAttribute('aria-hidden','true');
    heart.className='spark';
    heart.style.setProperty('--x', ((i-6)*22)+'px');
    heart.style.setProperty('--y', (-59-Math.random()*85)+'px');
    heart.style.setProperty('--r', (-65+Math.random()*130)+'deg');
    heart.innerHTML='<svg viewBox="0 0 24 24" fill="'+['#de5387','#b389d9','#ffb65f'][i%3]+'"><use href="#heart"/></svg>';
    copyButton.parentNode.appendChild(heart);
    setTimeout(()=>heart.remove(),1000);
  }
}

async function copyPix() {
  if(!sample || copyButton.disabled) return;
  const version=revision;
  const code=sample;
  copyButton.disabled=true;
  let copied=false;
  try {
    if(navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(code);
      copied=true;
    }
  } catch (_) { /* O navegador pode solicitar a seleção manual. */ }
  if(version!==revision || !dialog.open) return;
  if(!copied){
    byId('manual').open=true;
    const block=byId('manual-code');
    block.value=code;
    block.focus({preventScroll:true});
    block.select();
    block.setSelectionRange(0,code.length);
    try{ copied=document.execCommand('copy'); }catch(_){ copied=false; }
    if(copied) byId('manual').open=false;
    else block.scrollIntoView({block:'nearest'});
  }
  copyButton.disabled=false;
  if(copied){
    copyButton.classList.add('done');
    byId('copy-label').textContent='Pix copiado!' ;
    byId('copy-icon').setAttribute('href','#check');
    byId('result').textContent='Nosso trio agradece o carinho! Cole o código no app do seu banco para concluir o Pix.';
    confetti();
  } else {
    byId('result').textContent='Use a opção Copiar do seu dispositivo.';
  }
}

const catalog = byId('catalog');
categories.forEach(category => {
  const section = document.createElement('section');
  section.className='gift-group';
  section.id=category.id;
  const heading=document.createElement('h3');
  heading.id=category.id+'-title';
  heading.innerHTML='<svg class="icon" aria-hidden="true"><use href="#heart"/></svg>';
  heading.append(document.createTextNode(category.title));
  section.setAttribute('aria-labelledby',heading.id);
  section.append(heading);
  const grid=document.createElement('div');
  grid.className='gift-grid';
  gifts.forEach((gift,index)=>{
    if(gift.category!==category.id) return;
    const card=document.createElement('article');
    card.className='card';
    const art=document.createElement('span');
    art.className='illustration art-'+index;
    art.setAttribute('aria-hidden','true');
    const title=document.createElement('h4');
    title.textContent=gift.name;
    const price=document.createElement('span');
    price.className='price';
    price.textContent=shortMoney(gift.amount);
    const button=document.createElement('button');
    button.type='button';
    button.className='present';
    button.innerHTML='<svg class="icon" aria-hidden="true"><use href="#heart"/></svg>Presentear';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label','Presentear: '+gift.name+' — '+shortMoney(gift.amount));
    button.addEventListener('click',()=>showGift(index));
    card.append(art,title,price,button);
    grid.appendChild(card);
  });
  section.appendChild(grid);
  catalog.appendChild(section);
});
byId('free-card').addEventListener('click',()=>showGift(gifts.length-1));
byId('free').addEventListener('click',()=>showGift(gifts.length-1));
byId('help').addEventListener('click',()=>help.showModal());
byId('start').addEventListener('click',()=>{
  help.close();
  byId('presentes').scrollIntoView();
  byId('catalog').querySelector('button').focus({preventScroll:true});
});
byId('change').addEventListener('click',editAmount);
amount.addEventListener('input',()=>{
  amount.removeAttribute('aria-invalid');
  byId('error').textContent='';
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  const cents=parseCents(amount.value);
  if(cents===null){
    amount.setAttribute('aria-invalid','true');
    byId('error').textContent='Digite um valor maior que zero, como 25,50.';
    amount.focus();
    return;
  }
  amount.blur();
  showReceipt(cents);
  byId('gift-title').focus({preventScroll:true});
});
copyButton.addEventListener('click',copyPix);
byId('qr-toggle').addEventListener('click',()=>{originalMode=!originalMode;updatePix();});
[dialog,help].forEach(panel=>{
  panel.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>panel.close()));
  panel.addEventListener('click',event=>{
    if(event.target!==panel) return;
    const bounds=panel.getBoundingClientRect();
    if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) panel.close();
  });
});
dialog.addEventListener('close',clearCopy);
