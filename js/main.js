export const CONTACT = { whatsapp: '+55 19 99274-2985', email: 'joaomiillerdev@gmail.com', instagram: '@miillerdev' };
import { initCustomizer } from './customizer.js';
// Navegação e contatos mantidos em um só lugar.
const menu=document.querySelector('.menu');
const nav=document.querySelector('#main-nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
const phone=CONTACT.whatsapp.replace(/\D/g,'');
document.querySelectorAll('.whatsapp-link').forEach(a=>{a.href='https://wa.me/'+phone+'?text='+encodeURIComponent('Olá! Gostaria de um orçamento para uma placa.');a.target='_blank';a.rel='noopener noreferrer';});
const email=document.querySelector('[data-contact="email"]');email.textContent=CONTACT.email;email.href='mailto:'+CONTACT.email;
const instagram=document.querySelector('[data-contact="instagram"]');instagram.textContent=CONTACT.instagram;instagram.href='https://www.instagram.com/'+encodeURIComponent(CONTACT.instagram.replace(/^@/,''))+'/';
initCustomizer({whatsapp:CONTACT.whatsapp});
