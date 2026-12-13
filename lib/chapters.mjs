export const firstPages=[1,20,41,67,86,132,159,179,231,289,347,410,424,495,545,618,666,703,738,768,803,827,844,869,897,925,953,996]
export function reference(id){
 const i=Number(id.slice(1))-1
 return 'Walugembe, Principal Mathematics for East Africa (March 2026) · Chapter '+(i+1)+' · pp. '+firstPages[i]+'–'+(firstPages[i+1]-1)
}
