const derivedRolls=rate=>({1220:Math.round(rate*1.22),1524:Math.round(rate*1.524)});
export const catalog=Object.freeze({
 mirror:{name:'Mirror Solar Film',rate:2900,rolls:{1220:3500,1524:4000},tag:'Solar control',detail:'20% reflective silver · daytime privacy and glare reduction',image:'https://images.squarespace-cdn.com/content/v1/69f9e782f2a98007fe024e48/4303417f-5930-4f07-bb66-6092f3c5f15d/LuxShield-%2BMirror%2BFilm%2BExternal.png'},
 frosted:{name:'Frosted Privacy Film',rate:2049,rolls:derivedRolls(2049),tag:'Privacy',detail:'Etched-glass effect · day and night privacy',image:'https://images.squarespace-cdn.com/content/v1/69f9e782f2a98007fe024e48/e3128dac-b35b-4f50-83ae-499f0857a960/Luxshield%2BFrosted%2BInternal.png'},
 safety:{name:'Clear Safety Film',rate:2459,rolls:derivedRolls(2459),tag:'Safety',detail:'100 micron clear safety film · optical clarity',image:'https://images.squarespace-cdn.com/content/v1/69f9e782f2a98007fe024e48/f4c1cf1f-2451-485d-954a-2155627efb18/Luxshield%2BClear%2BSaftey%2Bfilm-%2Bunbroke.png'},
 reeded:{name:'Reeded Film',rate:5327,rolls:derivedRolls(5327),tag:'Decorative',detail:'Vertical fluted-glass effect · privacy with texture'},
 kit:{name:'Install Starter Kit',price:2700}
});
export const SHIPPING_PENCE=950;
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function quote(items){
 if(!Array.isArray(items)||items.length<1||items.length>50)throw Error('Add 1–50 basket lines.');
 let cut=0,area=0,weighted=0,lines=[];
 for(const i of items){
  if(!i||!Object.hasOwn(catalog,i.product))throw Error('Unknown product.');
  const p=catalog[i.product];
  if(!integer(i.qty,1,100))throw Error('Quantity must be 1–100.');
  if(p.rate&&i.mode==='cut'){
   if(!integer(i.width,1,1524)||!integer(i.length,1,30000))throw Error('Width 1–1,524 mm; length 1–30,000 mm.');
   const mm2=i.width*i.length*i.qty;
   const amount=Math.max(1,Math.round(mm2*p.rate/1000000));
   cut+=amount;area+=mm2;weighted+=mm2*p.rate;
   lines.push({name:p.name,description:`${i.width} × ${i.length} mm; ${i.qty} exact cut piece(s); roll ${i.width<=1220?1220:1524} mm`,amount});
  }else if(p.rate&&i.mode==='roll'){
   if(![1220,1524].includes(i.width)||!integer(i.qty,1,30))throw Error('Choose a roll width and 1–30 whole metres.');
   lines.push({name:p.name+' – roll',description:`${i.width} mm × ${i.qty} m continuous roll`,amount:p.rolls[i.width]*i.qty});
  }else if(i.product==='kit'&&i.mode==='standard'){
   lines.push({name:p.name,description:`${i.qty} kit(s)`,amount:p.price*i.qty});
  }else throw Error('Invalid product option.');
 }
 // Keep the original combined cut-area minimum. Mixed films use the area-weighted rate.
 if(area>0&&area<1000000){
  const minimum=Math.round(weighted/area);
  if(cut<minimum)lines.push({name:'Minimum cut-to-size order adjustment',description:'Minimum charge equivalent to 1 m² at the selected films’ area-weighted rate; no additional film',amount:minimum-cut});
 }
 const total=lines.reduce((sum,line)=>sum+line.amount,0);
 if(total>9999999)throw Error('Order too large – contact LuxShield.');
 return {lines,total,cutArea:area/1000000};
}
