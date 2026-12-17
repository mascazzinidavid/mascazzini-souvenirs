/* Tarifas minoristas de referencia, en centavos. */
(function(g){'use strict';
const rates=Object.freeze({'Souvenirs':60000,'Centros de mesa':220000});
const cents=p=>Object.hasOwn(rates,typeof p==='string'?p:p?.category)?rates[typeof p==='string'?p:p.category]:null;
const money=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:0,maximumFractionDigits:2}).format(n/100);
function message(p,qty){const rate=cents(p);let lines=['Hola Mascazzini, quiero solicitar un producto personalizado.'];if(p&&typeof p==='object'){lines.push('Modelo: '+p.name+' ('+p.sku+')','Tipo: '+p.category);if(p.size)lines.push('Medidas de referencia: '+p.size);}else if(typeof p==='string'&&rate!==null)lines.push('Tipo: '+p);if(rate!==null)lines.push('Precio unitario personalizado de referencia: '+money(rate));else if(!p)lines.push('Souvenirs personalizados: $600 c/u. Centros de mesa personalizados: $2.200 c/u.');else lines.push('Precio a consultar con el taller.');if(Number.isSafeInteger(qty)&&qty>0&&qty<=10000)lines.push('Cantidad inicial: '+qty);lines.push('Les envío nombre o frase, cantidad definitiva y fecha del evento para confirmar diseño, precio y disponibilidad.');return lines.join('\n')}
const href=(p,qty,phone='5493855184583')=>'https://wa.me/'+String(phone).replace(/\D/g,'')+'?text='+encodeURIComponent(message(p,qty));
const api={rates,cents,money,message,href};if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MS_CUSTOM=api;
})(typeof window!=='undefined'?window:globalThis);
