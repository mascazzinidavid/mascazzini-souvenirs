/* Precios en centavos de ARS. Reemplazable desde Mascazzini Gestión. */
(()=>{const prices={}; for(const p of DATA.products){const v=prices[p.sku];if(!v)continue;for(const k of ["retail","wholesale","reseller"]){if(Object.hasOwn(v,k)&&(v[k]===null||Number.isSafeInteger(v[k])&&v[k]>=0))p[k]=v[k];}}})();
