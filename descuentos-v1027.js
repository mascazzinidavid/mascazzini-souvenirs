/* Importes en centavos de ARS; descuentos independientes sobre minorista. */
window.MS_DISCOUNTS=Object.freeze({prices(retail){if(!Number.isSafeInteger(retail)||retail<=0||retail>1e12)return {wholesale:null,reseller:null};return {wholesale:Math.round(retail*90/100),reseller:Math.round(retail*75/100)};}});
