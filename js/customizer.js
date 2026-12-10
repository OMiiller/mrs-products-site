/* Editor de placas: opções fechadas, elementos móveis e compartilhamento local. */
export function initCustomizer({whatsapp}) {
  const root=document.getElementById('panel-custom');
  const $=selector=>root.querySelector(selector);
  const $$=selector=>[...root.querySelectorAll(selector)];
  const canvas=$('#custom-canvas'), preview=canvas.getContext('2d');
  const face=document.createElement('canvas');face.width=600;face.height=850;
  const ctx=face.getContext('2d');
  const fields=Object.fromEntries(['target','background','ink','title','subtitle','selected','x','y','quantity','notes'].map(id=>[id,$('#custom-'+id)]));
  const names={pix:'Pix',instagram:'Instagram',google:'Avaliações Google',whatsapp:'WhatsApp',menu:'Cardápio',other:'Outro destino'};
  const techNames={nfc:'NFC',qr:'QR Code',both:'NFC + QR Code'};
  const colors={black:{name:'Preto',hex:'#15191e'},white:{name:'Branco',hex:'#f5f5f5'},blue:{name:'Azul',hex:'#1565c0'},red:{name:'Vermelho',hex:'#bf2929'},yellow:{name:'Amarelo',hex:'#f4ca22'},green:{name:'Verde',hex:'#237846'}};
  const labels={logo:'Símbolo e nome',top:'Texto superior',bottom:'Texto inferior',nfc:'Símbolo NFC',qr:'QR Code'};
  const phone=String(whatsapp).replace(/\D/g,'');
  let view='front',positions={},drag=null,sharing=false;
  const state=()=>({destination:$('[name="custom-destination"]:checked').value,technology:$('[name="custom-tech"]:checked').value,background:fields.background.value,ink:fields.ink.value,title:fields.title.value.trim(),subtitle:fields.subtitle.value.trim(),quantity:Number(fields.quantity.value),target:fields.target.value.trim(),notes:fields.notes.value.trim()});
  function defaultPositions(){const s=state(),hasQr=s.technology!=='nfc';positions={logo:{x:300,y:hasQr?165:290},top:{x:300,y:65},bottom:{x:300,y:785},nfc:{x:300,y:hasQr?660:620},qr:{x:300,y:425}};}

  const PIX_PATH = "M40 9Q50-1 60 9L80 29H71Q66 29 62 33L51 44Q50 45 49 44L38 33Q34 29 29 29H20ZM20 34H29Q31 34 34 37L45 48Q50 53 55 48L66 37Q69 34 72 34H84L95 45Q100 50 95 55L84 66H72Q69 66 66 63L55 52Q50 47 45 52L34 63Q31 66 29 66H16L5 55Q0 50 5 45ZM20 71H29Q34 71 38 67L49 56Q50 55 51 56L62 67Q66 71 71 71H80L60 91Q50 101 40 91Z";
  function icon(kind, x, y, size, color) {
    ctx.save(); ctx.translate(x,y); ctx.scale(size/100,size/100); ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
    if (kind==='pix') {
      ctx.fill(new Path2D(PIX_PATH));
    } else if (kind==='instagram') {
      ctx.beginPath();ctx.roundRect(10,10,80,80,22);ctx.stroke();ctx.beginPath();ctx.arc(50,50,20,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(75,25,5,0,Math.PI*2);ctx.fill();
    } else if (kind==='google') {
      ctx.font='bold 88px Arial';ctx.textAlign='center';ctx.fillText('G',50,82);
    } else if (kind==='whatsapp') {
      ctx.beginPath();ctx.arc(50,46,37,.7,Math.PI*2+.3);ctx.stroke();ctx.beginPath();ctx.moveTo(20,70);ctx.lineTo(12,93);ctx.lineTo(37,83);ctx.stroke();ctx.beginPath();ctx.moveTo(34,30);ctx.bezierCurveTo(29,51,50,68,69,63);ctx.lineTo(72,54);ctx.lineTo(61,49);ctx.lineTo(55,55);ctx.lineTo(43,43);ctx.lineTo(47,36);ctx.lineTo(38,27);ctx.stroke();
    } else if (kind==='menu') {
      ctx.beginPath();ctx.roundRect(20,5,65,90,6);ctx.stroke();[28,48,68].forEach(y=>{ctx.beginPath();ctx.moveTo(34,y);ctx.lineTo(70,y);ctx.stroke();});
    } else {
      ctx.beginPath();ctx.roundRect(12,30,50,28,14);ctx.stroke();ctx.beginPath();ctx.roundRect(40,47,50,28,14);ctx.stroke();
    }
    ctx.restore();
  }
  function nfc(x,y,size,color) {
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.strokeStyle=color;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.ellipse(50,50,35,43,0,0,Math.PI*2);ctx.stroke();
    [12,25,38].forEach(r=>{ctx.beginPath();ctx.arc(34,50,r,-.85,.85);ctx.stroke();});ctx.restore();
  }
  function qrPreview(x,y,size) {
    ctx.save();ctx.translate(x,y);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,size,size);const unit=size/25;ctx.fillStyle='#10151b';
    [[2,2],[16,2],[2,16]].forEach(([a,b])=>{ctx.fillRect(a*unit,b*unit,7*unit,7*unit);ctx.fillStyle='#fff';ctx.fillRect((a+1)*unit,(b+1)*unit,5*unit,5*unit);ctx.fillStyle='#10151b';ctx.fillRect((a+2)*unit,(b+2)*unit,3*unit,3*unit);});
    [[11,2],[11,4],[13,6],[11,8],[18,17],[21,20],[16,21],[12,18],[10,22],[22,15],[16,14],[12,13],[20,11]].forEach(([a,b])=>ctx.fillRect(a*unit,b*unit,2*unit,2*unit));
    ctx.fillStyle='#fff';ctx.fillRect(0,10*unit,size,5*unit);ctx.fillStyle='#10151b';ctx.font='bold '+Math.round(size*.095)+'px Arial';ctx.textAlign='center';ctx.fillText('PRÉVIA',size/2,13.5*unit);ctx.restore();
  }
  function fitText(text,y,maxWidth,size,color) {
    ctx.fillStyle=color;ctx.textAlign='center';ctx.font='500 '+size+'px Arial';
    while(ctx.measureText(text).width>maxWidth && size>16) { size--;ctx.font='500 '+size+'px Arial'; }
    ctx.fillText(text,300,y);
  }

  // Geometria usada no desenho, movimento e resumo do pedido.
  function elements(){
    const s=state(),hasQr=s.technology!=='nfc';
    const size=hasQr?90:175,label=s.destination==='pix'?'pix':names[s.destination],font=s.destination==='pix'?hasQr?42:80:hasQr?30:40;
    ctx.font=font+'px Arial';
    const result=[{id:'logo',width:Math.max(size,Math.min(510,ctx.measureText(label).width))+18,height:size+font+25,size,label,font}];
    [['top',s.title],['bottom',s.subtitle]].forEach(([id,text])=>{if(text){let font=40;ctx.font=font+'px Arial';while(ctx.measureText(text).width>510&&font>18){font--;ctx.font=font+'px Arial';}result.push({id,text,font,width:ctx.measureText(text).width+16,height:font+20});}});
    if(s.technology!=='qr')result.push({id:'nfc',width:hasQr?115:160,height:hasQr?115:160});
    if(hasQr)result.push({id:'qr',width:230,height:260});
    return result;
  }
  function clamp(element){const p=positions[element.id];p.x=Math.max(element.width/2+15,Math.min(585-element.width/2,p.x));p.y=Math.max(element.height/2+15,Math.min(835-element.height/2,p.y));}
  function updatePositionControls(){const p=positions[fields.selected.value];fields.x.value=Math.round(p.x/6);fields.y.value=Math.round(p.y/8.5);$('#custom-x-value').value=fields.x.value;$('#custom-y-value').value=fields.y.value;}
  function setView(next){view=next;$('#custom-model').dataset.view=next;canvas.style.touchAction=next==='front'?'none':'pan-y';$$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===next)));$('#canvas-help').textContent=next==='front'?'Arraste o símbolo ou os textos. As setas do teclado movem o elemento selecionado.':'Vista '+(next==='side'?'lateral':'traseira')+'. Volte à frente para mover os elementos.';}
  function colorExtra(s){return !['black','white'].includes(s.background)||!['black','white'].includes(s.ink);}
  const money=value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  function summaryLines(){const s=state(),quantity=Number.isInteger(s.quantity)&&s.quantity>0?s.quantity:1,unit=quantity>=2?39.97:49.90;
    return ['Olá! Tudo bem? Quero fazer um orçamento desta placa da MR’s Products.','Destino: '+names[s.destination],'Acesso: '+techNames[s.technology],'Cor da placa: '+colors[s.background].name,'Cor dos símbolos/textos: '+colors[s.ink].name,'Texto superior: '+(s.title||'Sem texto'),'Texto inferior: '+(s.subtitle||'Sem texto'),'Quantidade: '+quantity,'Preço base: '+money(unit)+' por unidade ('+money(unit*quantity)+' de base no pedido).',colorExtra(s)?'Adicional de cor: a combinar.':'Cores preto/branco, sem adicional de cor.','Reposicionamento de textos e símbolos: sem adicional.',...elements().map(e=>labels[e.id]+': horizontal '+Math.round(positions[e.id].x/6)+'%, vertical '+Math.round(positions[e.id].y/8.5)+'%.'),'Link/chave/instrução: '+(s.target||'A combinar'),'Observações: '+(s.notes||'Nenhuma'),'Prévia ilustrativa de frente, lateral e costas anexada ou enviada em seguida. Valores finais, disponibilidade e frete a confirmar.'];
  }
  function render(){
    const s=state(),ink=colors[s.ink].hex,bg=colors[s.background].hex;
    ctx.clearRect(0,0,600,850);ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(4,4,592,842,12);ctx.fill();
    const list=elements();
    list.forEach(e=>{clamp(e);const p=positions[e.id];
      if(e.id==='logo'){icon(s.destination,p.x-e.size/2,p.y-e.height/2,e.size,ink);ctx.fillStyle=ink;ctx.font=e.font+'px Arial';ctx.textAlign='center';ctx.fillText(e.label,p.x,p.y+e.height/2-10);}
      else if(e.id==='nfc')nfc(p.x-e.width/2,p.y-e.height/2,e.width,ink);
      else if(e.id==='qr'){qrPreview(p.x-115,p.y-130,230);ctx.fillStyle=ink;ctx.font='20px Arial';ctx.textAlign='center';ctx.fillText('QR ilustrativo',p.x,p.y+125);}
      else {ctx.fillStyle=ink;ctx.font=e.font+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.text,p.x,p.y);ctx.textBaseline='alphabetic';}
    });
    ctx.strokeStyle='#647487';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(4,4,592,842,12);ctx.stroke();
    preview.clearRect(0,0,600,850);preview.drawImage(face,0,0);
    // O contorno de seleção aparece só no editor, nunca na imagem exportada.
    const selected=list.find(e=>e.id===fields.selected.value);
    if(selected&&view==='front'){const p=positions[selected.id];preview.strokeStyle='#00b3ff';preview.lineWidth=3;preview.setLineDash([12,9]);preview.strokeRect(p.x-selected.width/2-5,p.y-selected.height/2-5,selected.width+10,selected.height+10);preview.setLineDash([]);}
    $('#custom-model').style.setProperty('--custom-plate-color',bg);
    $('#custom-tech-badge').textContent=techNames[s.technology];$('#custom-preview-caption').textContent=names[s.destination]+' · '+techNames[s.technology];
    $('#custom-summary').textContent=names[s.destination]+' · '+techNames[s.technology]+' · '+colors[s.background].name+' · '+(s.quantity||'—')+' unidade(s)';
    const validQuantity=Number.isInteger(s.quantity)&&s.quantity>=1&&s.quantity<=999;
    const unit=s.quantity>=2?39.97:49.90;
    $('#custom-price-summary').textContent=validQuantity?'Base: '+money(unit*s.quantity)+' ('+money(unit)+' cada)':'Informe uma quantidade válida.';
    $('#custom-price-note').textContent=colorExtra(s)?'Adicional das cores a combinar. Total final, disponibilidade e frete confirmados no atendimento.':'Preto e branco sem adicional de cor. Reposicionamento gratuito. Frete e detalhes finais a combinar.';
    $('#color-warning').textContent=s.background===s.ink?'A placa e os símbolos estão na mesma cor. Escolha cores diferentes para melhorar a leitura.':'';
    const overlap=selected&&list.some(e=>e!==selected&&Math.abs(positions[e.id].x-positions[selected.id].x)<(e.width+selected.width)/2&&Math.abs(positions[e.id].y-positions[selected.id].y)<(e.height+selected.height)/2);
    $('#custom-position-status').textContent=!selected?'Adicione o texto para vê-lo e posicioná-lo.':overlap?'Alguns elementos se sobrepõem. Ajuste a posição se quiser separá-los.':labels[selected.id]+' selecionado. Arraste na placa ou use os controles.';
    for(const option of fields.selected.options)option.disabled=(option.value==='nfc'&&s.technology==='qr')||(option.value==='qr'&&s.technology==='nfc');
    updatePositionControls();
    $$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===s.background)));
    $('#custom-whatsapp').href='https://wa.me/'+phone+'?text='+encodeURIComponent(summaryLines().join('\n'));
  }
  Object.entries(colors).forEach(([key,color])=>{const b=document.createElement('button');b.type='button';b.dataset.color=key;b.setAttribute('aria-label',color.name);b.innerHTML='<span aria-hidden="true"></span><span></span>';b.firstElementChild.style.background=color.hex;b.lastElementChild.textContent=color.name;b.addEventListener('click',()=>{fields.background.value=key;render();});$('#custom-swatches').append(b);});
  $$('[name="custom-destination"]').forEach(input=>input.addEventListener('change',render));
  $$('[name="custom-tech"]').forEach(input=>input.addEventListener('change',()=>{defaultPositions();fields.selected.value='logo';render();}));
  ['background','ink','target','quantity','notes'].forEach(id=>fields[id].addEventListener('input',render));
  ['title','subtitle'].forEach((id,i)=>fields[id].addEventListener('input',()=>{fields.selected.value=i?'bottom':'top';render();}));
  fields.selected.addEventListener('change',()=>{setView('front');render();});
  ['x','y'].forEach(axis=>fields[axis].addEventListener('input',()=>{positions[fields.selected.value][axis]=Number(fields[axis].value)*(axis==='x'?6:8.5);setView('front');render();}));
  $$('[data-position]').forEach(b=>b.addEventListener('click',()=>{positions[fields.selected.value]={x:300,y:{top:115,center:425,bottom:735}[b.dataset.position]};setView('front');render();}));
  $$('[data-view]').forEach(b=>b.addEventListener('click',()=>{setView(b.dataset.view);render();}));
  $('#custom-layout-reset').addEventListener('click',()=>{defaultPositions();render();});
  $('#custom-reset').addEventListener('click',()=>{fields.background.value='black';fields.ink.value='white';fields.title.value='';fields.subtitle.value='';fields.target.value='';fields.notes.value='';fields.quantity.value='1';$('[name="custom-destination"][value="pix"]').checked=true;$('[name="custom-tech"][value="nfc"]').checked=true;fields.selected.value='logo';defaultPositions();setView('front');render();$('#custom-status').textContent='Modelo original restaurado.';});

  // Arrastar move um elemento existente; não há desenho livre.
  const pointer=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*600/r.width,y:(e.clientY-r.top)*850/r.height};};
  canvas.addEventListener('pointerdown',e=>{if(view!=='front'||e.button!==0||drag)return;const p=pointer(e);const hit=elements().reverse().find(item=>Math.abs(p.x-positions[item.id].x)<=item.width/2&&Math.abs(p.y-positions[item.id].y)<=item.height/2);if(!hit)return;e.preventDefault();fields.selected.value=hit.id;const current=positions[hit.id];drag={id:e.pointerId,element:hit.id,dx:p.x-current.x,dy:p.y-current.y};canvas.setPointerCapture(e.pointerId);render();});
  canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=pointer(e);positions[drag.element]={x:p.x-drag.dx,y:p.y-drag.dy};render();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,()=>{drag=null;}));
  canvas.addEventListener('keydown',e=>{if(view!=='front'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const p=positions[fields.selected.value],step=e.shiftKey?20:5;if(e.key==='ArrowLeft')p.x-=step;if(e.key==='ArrowRight')p.x+=step;if(e.key==='ArrowUp')p.y-=step;if(e.key==='ArrowDown')p.y+=step;render();});

  // Uma folha reúne as três vistas e os detalhes, sem acesso a servidores.
  function makeSheet(){
    const s=state(),out=document.createElement('canvas');out.width=1400;out.height=1200;const g=out.getContext('2d');g.fillStyle='#071321';g.fillRect(0,0,1400,1200);g.fillStyle='#fff';g.font='bold 34px Arial';g.fillText('MR’s Products · Orçamento de placa',65,65);g.font='22px Arial';g.fillStyle='#b6d3ea';g.fillText('Prévia ilustrativa · frente, lateral e costas',65,106);
    g.drawImage(face,65,155,350,496);g.fillStyle=colors[s.background].hex;g.strokeStyle='#647487';g.lineWidth=2;
    g.beginPath();g.moveTo(65,651);g.lineTo(415,651);g.lineTo(394,682);g.lineTo(44,682);g.closePath();g.fill();g.stroke();
    // Projeção lateral ilustrativa: face inclinada, espessura e base em L.
    g.save();g.translate(545,164);g.transform(.46,-.07,.08,.58,0,0);g.drawImage(face,0,0);g.restore();
    g.beginPath();g.moveTo(820,122);g.lineTo(836,130);g.lineTo(904,625);g.lineTo(888,615);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(613,657);g.lineTo(888,615);g.lineTo(960,639);g.lineTo(685,681);g.closePath();g.fill();g.stroke();
    g.fillStyle=colors[s.background].hex;g.beginPath();g.roundRect(1030,155,300,496,8);g.fill();g.stroke();g.beginPath();g.moveTo(1030,651);g.lineTo(1330,651);g.lineTo(1350,682);g.lineTo(1050,682);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff';g.textAlign='center';g.font='24px Arial';g.fillText('Frente',240,725);g.fillText('Lateral',745,725);g.fillText('Costas · sem impressão',1180,725);g.textAlign='left';
    const lines=[names[s.destination]+' | '+techNames[s.technology]+' | '+s.quantity+' unidade(s)','Placa: '+colors[s.background].name+' | Símbolos e textos: '+colors[s.ink].name,'Texto superior: '+(s.title||'Sem texto'),'Texto inferior: '+(s.subtitle||'Sem texto'),colorExtra(s)?'Cor especial: adicional a combinar.':'Preto/branco: sem adicional de cor.','Reposicionamento sem adicional. Preço final, disponibilidade e frete a confirmar.','Contato MR’s Products: '+whatsapp,'O QR desta prévia é ilustrativo. Não usar para pagamento.'];
    g.font='23px Arial';lines.forEach((line,i)=>g.fillText(line,65,800+i*43,1270));
    return out;
  }
  function makeFile(){const data=makeSheet().toDataURL('image/png').split(',')[1],binary=atob(data),bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);return new File([bytes],'minha-placa-mrs-tres-vistas.png',{type:'image/png'});}
  function download(file){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  const canShareFile=file=>{try{return !!navigator.share&&!!navigator.canShare&&navigator.canShare({files:[file]});}catch{return false;}};
  function validOrder(){if(!fields.quantity.reportValidity())return false;if(!/^\d{10,15}$/.test(phone)){$('#custom-status').textContent='O contato está indisponível. Use os canais ao final da página.';return false;}return true;}
  function fallback(file){download(file);window.open($('#custom-whatsapp').href,'_blank','noopener,noreferrer');$('#custom-status').textContent='A imagem com as três vistas foi baixada. Anexe esse PNG na conversa do WhatsApp e confirme o envio. Se a conversa não abriu, use o link acima.';}
  $('#custom-download').addEventListener('click',()=>{if(!validOrder())return;download(makeFile());$('#custom-status').textContent='Prévia com as três vistas baixada.';});
  $('#custom-quote').addEventListener('click',async()=>{
    if(sharing||!validOrder())return;
    const file=makeFile(),status=$('#custom-status');
    if(!canShareFile(file)){fallback(file);return;}
    sharing=true;$('#custom-quote').disabled=true;
    try{await navigator.share({files:[file],title:'Orçamento MR’s Products',text:summaryLines().join('\n')});status.textContent='Prévia entregue ao compartilhamento do dispositivo. Confira o contato e conclua o envio no WhatsApp.';}
    catch(error){status.textContent=error.name==='AbortError'?'Compartilhamento cancelado. Seu projeto continua aqui.':'Não foi possível compartilhar. Baixe a prévia e abra a conversa pelo link acima.';}
    finally{sharing=false;$('#custom-quote').disabled=false;}
  });
  const sampleFile=new File(['preview'],'preview.png',{type:'image/png'});
  $('#custom-share-help').textContent=canShareFile(sampleFile)?'Escolha WhatsApp e o contato '+whatsapp+' no menu de compartilhamento.':'Neste navegador, o botão baixa a imagem e abre o WhatsApp da MR’s Products. Basta anexar o PNG na conversa.';
  $('#custom-show-preview').addEventListener('click',()=>$('.custom-stage').scrollIntoView({block:'start',behavior:'instant'}));
  $('#custom-show-options').addEventListener('click',()=>$('.custom-options').scrollIntoView({block:'start',behavior:'instant'}));
  defaultPositions();setView('front');render();
}
