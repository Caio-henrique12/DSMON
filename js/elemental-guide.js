/* Guia de consulta não modal: acessível no menu e durante a luta. */
(function(root){
  'use strict';
  const E=root.DSMONElements;
  function tableMarkup(){
    const headings=E.ORDER.map(t=>`<th scope="col" title="${E.INFO[t].name}">${E.INFO[t].icon}<span>${E.INFO[t].name}</span></th>`).join('');
    const rows=E.ORDER.map(a=>`<tr><th scope="row">${E.INFO[a].icon} ${E.INFO[a].name}</th>${E.ORDER.map(d=>{
      const m=E.multiplier(a,d);const cls=m>1?'strong':m<1?'weak':'neutral';
      return `<td class="${cls}" title="${E.INFO[a].name} → ${E.INFO[d].name}: ${m} vezes">${m.toLocaleString('pt-BR')}×</td>`;
    }).join('')}</tr>`).join('');
    return `<p class="elemental-intro">O elemento do GOLPE aparece na linha; o defensor, na coluna.</p>
      <div class="elemental-scroll"><table class="elemental-chart"><thead><tr><th>ATQ ↓ / DEF →</th>${headings}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="elemental-legend"><strong>▲ 1,5×</strong> Super efetivo &nbsp; <strong>▼ 0,75×</strong> Resistido &nbsp; 1× Neutro</p>
      <p class="elemental-note">👻 Fantasma tem vantagem ofensiva contra os outros quatro tipos, mas não recebe bônus adicional de atributos.</p>`;
  }
  function install(button,panel){
    if(!button||!panel)return;
    const body=panel.querySelector('.elemental-guide-body');
    if(body)body.innerHTML=tableMarkup();
    const close=()=>{panel.hidden=true;button.setAttribute('aria-expanded','false')};
    const toggle=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden))};
    button.addEventListener('click',e=>{e.stopPropagation();toggle()});
    panel.querySelector('.elemental-guide-close')?.addEventListener('click',close);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();e.stopPropagation()}});
    return {close,toggle};
  }
  root.DSMONElementGuide=Object.freeze({tableMarkup,install});
  if(typeof document!=='undefined'&&document.getElementById('adventure-type-guide-button')){
    install(document.getElementById('adventure-type-guide-button'),document.getElementById('adventure-type-guide'));
  }
  if(typeof document!=='undefined'&&document.getElementById('menuScreen')){
    const backdrop=document.createElement('div');
    backdrop.className='elemental-global-backdrop';
    backdrop.id='elemental-global-backdrop';
    backdrop.hidden=true;
    backdrop.innerHTML=`<section class="elemental-guide elemental-global-card" role="dialog" aria-modal="true" aria-label="Tabela de tipos">
      <div class="elemental-guide-top"><strong>GUIA ELEMENTAL DSMON</strong><button class="elemental-guide-close" type="button">FECHAR ✕</button></div>
      <div class="elemental-guide-body">${tableMarkup()}</div></section>`;
    document.body.appendChild(backdrop);
    const close=()=>{backdrop.hidden=true};
    const open=()=>{backdrop.hidden=false;backdrop.querySelector('.elemental-guide-close')?.focus()};
    backdrop.addEventListener('click',e=>{if(e.target===backdrop)close()});
    backdrop.querySelector('.elemental-guide-close').addEventListener('click',close);
    document.addEventListener('keydown',e=>{if(!backdrop.hidden&&e.key==='Escape'){close();e.stopImmediatePropagation();e.preventDefault()}},true);
    root.DSMONGlobalTypeGuide=Object.freeze({open,close});
    // O atalho grande não aparece mais no menu nem na luta.
    // A tabela permanece disponível de modo discreto em Opções.
    document.getElementById('openElementalGuide')?.addEventListener('click',open);
  }
})(typeof window!=='undefined'?window:globalThis);
