(()=>{'use strict';
function tidy(){
 const root=document.getElementById('bag-page');if(!root)return;
 for(const label of root.querySelectorAll('.cartline .ms-line-label')){
  if(label.closest('details.ms-cart-options'))continue;
  const d=document.createElement('details'),s=document.createElement('summary');
  d.className='ms-cart-options';s.textContent='Agregar observación (opcional)';
  if(label.querySelector('input')?.value)d.open=true;
  label.before(d);d.append(s,label);
 }
 const next=root.querySelector('a.ms-next');if(next&&next.textContent!=='Continuar pedido →')next.textContent='Continuar pedido →';
 const summary=root.querySelector('.cart-summary');
 if(summary&&!window.MS_TRADE_APPROVED&&!summary.querySelector('.ms-company-cart')){
  // Guest checkout: no commercial progress bar or repeated explanations.
  for(const n of Array.from(summary.children)){
   if(n.matches('.progress,details')||(n.matches('p')&&/^(Solicitá una cuenta comercial|Mayorista desde )/.test(n.textContent.trim())))n.remove();
  }
  const a=document.createElement('a');a.className='ms-company-cart';a.href='portal-mayorista.html?registro=1';a.textContent='¿Comprás para tu negocio? Registrá tu empresa';summary.append(a);
 }
}
let mounted=false;function mount(){if(mounted)return;const root=document.getElementById('bag-page');if(!root)return;mounted=true;tidy();new MutationObserver(tidy).observe(root,{childList:true,subtree:true});}
document.addEventListener('ms-store-ready',mount,{once:true});
if(document.getElementById('bag-page')?.querySelector('.cartline'))mount();
})();
