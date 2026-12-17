/* Product photographs are precomposed. Never cover the designs in the browser. */
(()=>{
function show(img){
 if(!(img instanceof HTMLImageElement)||!img.src.includes('/imagenes/miel/'))return;
 const box=img.closest('.modal-photo')?.parentElement?.querySelector('.modal-info');
 if(!box)return;
 let btn=box.querySelector('.ms-original');
 if(!btn){btn=document.createElement('button');btn.type='button';btn.className='ms-original';box.prepend(btn)}
 const honey=img.src;
 btn.textContent='Ver foto original';
 btn.onclick=()=>{
 const orig=img.src===honey;
 img.src=orig?honey.replace('/imagenes/miel/','/imagenes/opt-v1104/'):honey;
 btn.textContent=orig?'Volver al fondo miel':'Ver foto original'
 }
}
document.addEventListener('load',e=>show(e.target),true);
Array.from(document.images).forEach(show)
})();
