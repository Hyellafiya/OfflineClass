const topic = new URLSearchParams(location.search).get("topic");
if (topic) document.getElementById("concept").value = `Explain ${topic} in simple terms, with a clear example.`;
function fill(x){document.getElementById("concept").value=x}
async function explainConcept(){
  const input=document.getElementById("concept").value.trim();
  const out=document.getElementById("answer");
  if(!input){out.innerHTML='<span class="eyebrow">AI RESPONSE</span><p>Tell me what concept you want explained.</p>';return;}
  if(!navigator.onLine||localStorage.getItem("oc_demo_offline")){out.innerHTML='<span class="eyebrow">OFFLINE</span><p>AI Explain needs a connection, but your saved lessons remain available. Reconnect to request an explanation.</p>';return;}
  const button=document.querySelector('.ai-workspace .btn.primary');
  if(button){button.disabled=true;button.textContent='Explaining…';}
  out.innerHTML='<span class="eyebrow">AI RESPONSE</span><p>Connecting to Featherless AI…</p>';
  try{
    const r=await fetch('/api/explain',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:input})});
    const data=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(data.error||`Request failed (${r.status})`);
    const answer=String(data.answer||'').trim();
    if(!answer) throw new Error('Featherless returned an empty response.');
    out.innerHTML='<span class="eyebrow">AI RESPONSE</span><h3>Simple explanation</h3><div class="ai-response-text"></div><small class="text-muted">Powered by Featherless AI · '+escapeHtml(data.model||'')+'</small>';
    out.querySelector('.ai-response-text').textContent=answer;
  }catch(err){
    out.innerHTML='<span class="eyebrow">AI ERROR</span><h3>We could not generate the explanation</h3><p>'+escapeHtml(err.message)+'</p><p>Check your Vercel <code>FEATHERLESS_API_KEY</code> and, if set, <code>FEATHERLESS_MODEL</code> environment variables.</p>';
  }finally{if(button){button.disabled=false;button.textContent='Explain simply';}}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
