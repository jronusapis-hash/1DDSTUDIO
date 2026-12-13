const keys={click:new Set(['hero_promo','promo_check','whatsapp','booking','map','tiktok']),exit:new Set(['home','promo','weddings','models','contact','map','faq','booking','reviews','care'])};
export async function onRequestPost({request,env}) {
 const origin=new URL(request.url).origin;
 if(origin!=='https://1ddstudio.pages.dev'||request.headers.get('Origin')!==origin||
  (request.headers.has('Sec-Fetch-Site')&&request.headers.get('Sec-Fetch-Site')!=='same-origin')) return new Response(null,{status:403});
 if(!/^text\/plain(?:;|$)/i.test(request.headers.get('Content-Type')||'')) return new Response(null,{status:415});
 const len=Number(request.headers.get('content-length')||0); if(len>90) return new Response(null,{status:413});
 let input=''; try{const reader=request.body.getReader(),decoder=new TextDecoder();let sum=0;
 while(true){const {value,done}=await reader.read();if(done)break;if((sum+=value.byteLength)>90){await reader.cancel();return new Response(null,{status:413});}input+=decoder.decode(value,{stream:true});}input+=decoder.decode();
 const d=JSON.parse(input); if(!d||Array.isArray(d)||Object.keys(d).length!==2||!Object.hasOwn(keys,d.kind)||!keys[d.kind].has(d.key)) return new Response(null,{status:400});
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 await env.VISITOR_STATS.prepare('INSERT INTO visitor_totals(day,kind,name,total) VALUES (?,?,?,1) ON CONFLICT(day,kind,name) DO UPDATE SET total=MIN(total+1,100000)').bind(day,d.kind,d.key).run();
 return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
 }catch{return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});}
}
