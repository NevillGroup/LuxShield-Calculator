import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {quote} from './pricing.mjs';
const port=Number(process.env.PORT||3000);
const base=process.env.PUBLIC_URL||'http://localhost:'+port;
const shipping=process.env.SHIPPING_PENCE??"950";
const key=process.env.STRIPE_SECRET_KEY;
const rate=new Map();
const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/luxshield-logo.webp':'luxshield-logo.webp'};
const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; img-src 'self' https://images.squarespace-cdn.com; style-src 'self'; script-src 'self'; frame-ancestors https://luxshield.co.uk https://www.luxshield.co.uk; base-uri 'none'; form-action 'self'"};
function json(res,status,data){res.writeHead(status,{...headers,'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function body(req){let size=0, chunks=[];for await(const chunk of req){size+=chunk.length;if(size>20000)throw Error('Basket too large.');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks));}
const server=http.createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,base).pathname;
  if(req.method==='GET'&&path==='/health'){return json(res,200,{ok:true});}
  if(req.method==='GET'&&files[path]){
   const file=files[path],data=await readFile(new URL('./public/'+file,import.meta.url));
   res.writeHead(200,{...headers,'Content-Type':file.endsWith('.webp')?'image/webp':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html; charset=utf-8'});return res.end(data);
  }
  if(req.method==='GET'&&path==='/pricing.mjs'){res.writeHead(200,{...headers,'Content-Type':'text/javascript'});return res.end(await readFile(new URL('./pricing.mjs',import.meta.url)));}
  if(req.method==='GET'&&path==='/success'){
   const id=new URL(req.url,base).searchParams.get('session_id');
   let paid=false;
   if(key&&id&&/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)){
    const response=await fetch('https://api.stripe.com/v1/checkout/sessions/'+id,{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(10000)});
    const session=await response.json();paid=response.ok&&session.payment_status==='paid';
   }
   res.writeHead(200,{...headers,'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
   return res.end(paid?'<h1>Payment received</h1><p>Thank you for your order. LuxShield will prepare your film.</p><a href="/?paid=1">Return to shop</a>':'<h1>Payment not yet confirmed</h1><p>Please check your email or contact LuxShield before placing another order.</p><a href="/">Return to shop</a>');
  }
  if(req.method!=='POST'||path!=='/checkout')return json(res,404,{error:'Not found'});
  if(req.headers.origin!==new URL(base).origin)return json(res,403,{error:'Invalid origin'});
  if(!key||!/^\d{1,6}$/.test(shipping))return json(res,503,{error:'Checkout is not configured. Contact LuxShield.'});
  const ip=req.socket.remoteAddress, now=Date.now();
  for(const [k,v] of rate)if(now-v.start>60000)rate.delete(k);
  const r=rate.get(ip)||{start:now,count:0};r.count++;rate.set(ip,r);
  if(r.count>15)return json(res,429,{error:'Please wait a minute.'});
  const {items}=await body(req);const q=quote(items);
  const params=new URLSearchParams({mode:'payment',success_url:base+'/success?session_id={CHECKOUT_SESSION_ID}',cancel_url:base+'/', 'shipping_address_collection[allowed_countries][0]':'GB','shipping_options[0][shipping_rate_data][type]':'fixed_amount','shipping_options[0][shipping_rate_data][fixed_amount][amount]':shipping,'shipping_options[0][shipping_rate_data][fixed_amount][currency]':'gbp','shipping_options[0][shipping_rate_data][display_name]':'UK delivery'});
  // Save a full fulfilment list on both the Checkout Session and PaymentIntent.
  // Each key is <40 characters, each value <500; no customer/card data included.
  const fulfilment=q.lines.map((line,n)=>`${n+1}. ${line.name}: ${line.description} | GBP ${(line.amount/100).toFixed(2)}`);
  const groups=[];
  for(const line of fulfilment){
   const last=groups.length-1;
   if(last>=0&&groups[last].length+1+line.length<=500)groups[last]+='\n'+line;
   else groups.push(line);
  }
  const metadata={source:'LuxShield calculator',shipping_gbp:(Number(shipping)/100).toFixed(2),material_subtotal_gbp:(q.total/100).toFixed(2)};
  groups.forEach((group,n)=>metadata['fulfilment_'+String(n+1).padStart(2,'0')]=group);
  for(const [name,value] of Object.entries(metadata)){
   params.set('metadata['+name+']',value);
   params.set('payment_intent_data[metadata]['+name+']',value);
  }
  params.set('payment_intent_data[description]','LuxShield order – '+items.length+' basket line(s); see fulfilment metadata');
  q.lines.filter(l=>l.amount>0).forEach((l,n)=>{
   const pre='line_items['+n+']';params.set(pre+'[quantity]','1');params.set(pre+'[price_data][currency]','gbp');params.set(pre+'[price_data][unit_amount]',String(l.amount));params.set(pre+'[price_data][product_data][name]',l.name);params.set(pre+'[price_data][product_data][description]',l.description);
  });
  const upstream=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/x-www-form-urlencoded'},body:params,signal:AbortSignal.timeout(15000)});
  
const data = await upstream.json();

if (!upstream.ok || !data.url) {
  const message = String(data.error?.message || 'Unknown error')
    .replace(/\b(?:sk|pk|rk|mk)_[A-Za-z0-9_-]+/g, '[REDACTED]');

  console.error('Stripe checkout error', {
    status: upstream.status,
    type: data.error?.type,
    code: data.error?.code,
    message: message,
    requestId: upstream.headers.get('request-id')
  });

  return json(res, 502, {
    error: 'Unable to start payment. Please try again.'
  });
}
if(!upstream.ok||!data.url){console.error('Stripe checkout error', {
  status: upstream.status,
  type: data.error?.type,
  code: data.error?.code,
  param: data.error?.param,
  requestId: upstream.headers.get('request-id')
}););return json(res,502,{error:'Unable to start payment. Please try again.'});}
  return json(res,200,{url:data.url});
 }catch(e){return json(res,400,{error:e instanceof SyntaxError?'Invalid basket':e.message==='fetch failed'?'Payment unavailable':String(e.message).slice(0,180)});}
});
server.listen(port,'0.0.0.0',()=>console.log('LuxShield listening on '+port));
