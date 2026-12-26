/* Adapted from the supplied thinking/typing UI. Formatting preserves mathematics. */
window.newayCleanText=raw=>String(raw||'').replace(/^\s*#{1,6}\s+/gm,'').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/__([^_]+)__/g,'$1').replace(/^\s*[-*_]{3,}\s*$/gm,'').replace(/```(?:[a-z]+)?\n?([\s\S]*?)```/g,'$1').replace(/`([^`]+)`/g,'$1').replace(/\n{3,}/g,'\n\n').trim();
window.newayThinkingBubble=()=>{
 const messages=document.getElementById('messages'),el=document.createElement('div');el.className='message assistant thinking-message';
 const label=document.createElement('small');label.textContent='ORBIT';const status=document.createElement('div');status.className='thinking-box';status.setAttribute('role','status');status.innerHTML='<span class="thinking-sparkle" aria-hidden="true">✦</span><span>Waiting for the AI response…</span><span class="thinking-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
 el.append(label,status);messages.append(el);messages.scrollTop=messages.scrollHeight;
 return {element:el,async finish(text,heading){status.remove();label.textContent=heading;el.classList.remove('thinking-message');el.setAttribute('aria-busy','true');
  const body=document.createElement('span');body.className='answer-body';body.setAttribute('aria-hidden','true');el.append(body);const clean=window.newayCleanText(text);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)body.textContent=clean;
  else{const chunks=clean.match(/[\s\S]{1,45}/g)||[];for(const chunk of chunks){body.textContent+=chunk;if(messages.scrollHeight-messages.scrollTop-messages.clientHeight<180)messages.scrollTop=messages.scrollHeight;await new Promise(r=>setTimeout(r,12));}}
  body.removeAttribute('aria-hidden');el.setAttribute('aria-busy','false');return el;
 }};
};
