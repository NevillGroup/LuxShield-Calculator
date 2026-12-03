export const catalog = Object.freeze({mirror:{name:'Mirror Solar Film',rate:2900,rolls:{1220:3500,1524:4000}},kit:{name:'Install Starter Kit',price:2700}});
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function quote(items){
 if(!Array.isArray(items)||items.length<1||items.length>50)throw Error('Add 1–50 basket lines.');
 let cut=0, lines=[];
 for(const i of items){
  if(!i||!Object.hasOwn(catalog,i.product))throw Error('Unknown product.');
  const p=catalog[i.product];
  if(!integer(i.qty,1,100))throw Error('Quantity must be 1–100.');
  if(i.product==='mirror'&&i.mode==='cut'){
   if(!integer(i.width,1,1524)||!integer(i.length,1,30000))throw Error('Width 1–1,524 mm; length 1–30,000 mm.');
   const amount=Math.max(1,Math.round(i.width*i.length*i.qty*p.rate/1000000));
   cut+=amount;
   lines.push({name:p.name,description:`${i.width} × ${i.length} mm; ${i.qty} exact cut piece(s); roll ${i.width<=1220?1220:1524} mm`,amount});
  }else if(i.product==='mirror'&&i.mode==='roll'){
   if(![1220,1524].includes(i.width)||!integer(i.qty,1,30))throw Error('Choose a roll width and 1–30 whole metres.');
   lines.push({name:p.name+' – roll',description:`${i.width} mm × ${i.qty} m continuous roll`,amount:p.rolls[i.width]*i.qty});
  }else if(i.product==='kit'&&i.mode==='standard'){
   lines.push({name:p.name,description:`${i.qty} kit(s)`,amount:p.price*i.qty});
  }else throw Error('Invalid product option.');
 }
 if(items.some(i=>i.mode==='cut')&&cut<catalog.mirror.rate)lines.push({name:'Minimum cut-to-size order adjustment',description:'Minimum charge equivalent to 1 m²; no additional film',amount:catalog.mirror.rate-cut});
 const total=lines.reduce((s,l)=>s+l.amount,0);
 if(total>9999999)throw Error('Order too large – contact LuxShield.');
 return {lines,total};
}
