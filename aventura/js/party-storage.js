/* DSMON — uma única equipe e reserva. O terminal e o menu compartilham esta interface.
 * Este módulo nunca guarda uma segunda cópia dos DSMONs: edita Game.player.party/vault.
 */
const DsmonStorage = (() => {
  const LIMIT=6, PAGE_SIZE=12;
  let opened=false;
  const speciesName=c=>SPECIES[c?.species]?.name||c?.species||'DSMON';
  const source=c=>DSMON_ART[c?.species]?.idle||'';
  const healthy=c=>Number(c?.hp)>0;
  function normalize(p){
    if(!p)return;
    if(!Array.isArray(p.party))p.party=[];
    if(!Array.isArray(p.vault))p.vault=[];
    // Saves das versões anteriores já armazenavam a reserva em vault.
    p.vault=p.vault.filter(c=>c&&SPECIES[c.species]);
    p.party=p.party.filter(c=>c&&SPECIES[c.species]);
    // Apenas saves antigos inválidos podem ultrapassar seis. Não perder criaturas.
    if(p.party.length>LIMIT)p.vault.unshift(...p.party.splice(LIMIT));
  }
  function move(kind,from,to){
    const p=Game.player;normalize(p);
    const group=kind==='vault'?p.vault:p.party;
    if(!Number.isInteger(from)||from<0||from>=group.length)return false;
    if(!Number.isInteger(to)||to<0||to>=group.length)return false;
    if(from===to)return true;
    group.splice(to,0,group.splice(from,1)[0]);
    SaveSys.toLocal();return true;
  }
  function deposit(index){
    const p=Game.player;normalize(p);
    if(!Number.isInteger(index)||index<0||index>=p.party.length)return false;
    if(p.party.length<=1)return false;
    // Nunca ficar sem pelo menos um DSMON capaz de lutar.
    if(healthy(p.party[index]) && !p.party.some((c,i)=>i!==index&&healthy(c)))return false;
    p.vault.push(p.party.splice(index,1)[0]);SaveSys.toLocal();return true;
  }
  function withdraw(index){
    const p=Game.player;normalize(p);
    if(p.party.length>=LIMIT)return false;
    if(!Number.isInteger(index)||index<0||index>=p.vault.length)return false;
    p.party.push(p.vault.splice(index,1)[0]);SaveSys.toLocal();return true;
  }
  function swap(vaultIndex,partyIndex){
    const p=Game.player;normalize(p);
    if(!Number.isInteger(vaultIndex)||vaultIndex<0||vaultIndex>=p.vault.length ||
       !Number.isInteger(partyIndex)||partyIndex<0||partyIndex>=p.party.length)return false;
    if(healthy(p.party[partyIndex])&&!healthy(p.vault[vaultIndex]) &&
       !p.party.some((c,i)=>i!==partyIndex&&healthy(c)))return false;
    [p.party[partyIndex],p.vault[vaultIndex]]=[p.vault[vaultIndex],p.party[partyIndex]];
    SaveSys.toLocal();return true;
  }
  function summary(c){
    const moveNames=(c.moves||[]).map(m=>MOVES[m.id]?.name||m.id).join(' / ');
    return `${speciesName(c)} • Nv.${c.level} • HP ${c.hp}/${c.maxHp} • ${c.status||'NORMAL'}\n`+
      `EXP ${c.exp||0} • ATK ${c.atk||c.attack||'-'} • DEF ${c.def||c.defense||'-'}\n`+
      `ATAQUES: ${moveNames||'NENHUM'}`;
  }
  function open(){
    if(opened||!Game.player || Game.mode!=='overworld')return Promise.resolve(false);
    normalize(Game.player);
    opened=true;
    let page=0, selected=null, chosenPanel='party', message='Selecione um DSMON para ver as opções.';
    const root=document.createElement('section');root.className='dsmon-storage-screen';
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','GERENCIAR DSMON');
    root.tabIndex=-1;
    const host=document.getElementById('menu-layer');host.appendChild(root);
    Input.resetControls();
    let finish;
    const result=new Promise(resolve=>{finish=resolve;});
    function close(){
      if(!opened)return;
      opened=false;document.removeEventListener('keydown',onKey,true);
      root.remove();Input.resetControls();finish(true);
    }
    function card(c,panel,index,active){
      const button=document.createElement('button');button.type='button';button.className='dsmon-storage-card';
      if(active)button.classList.add('selected');
      button.dataset.panel=panel;button.dataset.index=index;
      const img=document.createElement('img');img.src=source(c);img.alt='';img.loading='lazy';
      const label=document.createElement('span');label.textContent=`${panel==='party'?`${index+1}. `:''}${speciesName(c)} · Nv.${c.level}`;
      const hp=document.createElement('small');hp.textContent=`HP ${c.hp}/${c.maxHp}${c.status?' · '+c.status:''}`;
      const track=document.createElement('span');track.className='dsmon-storage-hp';
      const fill=document.createElement('i');const ratio=Math.max(0,Math.min(1,Number(c.hp)/Math.max(1,Number(c.maxHp)||1)));
      fill.style.width=`${ratio*100}%`;if(ratio<=.2)fill.className='low';else if(ratio<=.5)fill.className='mid';
      track.appendChild(fill);
      button.append(img,label,hp,track);
      button.addEventListener('click',()=>{chosenPanel=panel;selected={panel,index};message=summary(c);render();});
      return button;
    }
    function action(text,fn,disabled=false){
      const b=document.createElement('button');b.type='button';b.className='dsmon-storage-action';b.textContent=text;b.disabled=disabled;
      b.addEventListener('click',()=>{try{fn();}catch(e){message='ERRO: '+e.message;render();}});
      return b;
    }
    function render(){
      const p=Game.player;normalize(p);
      const pages=Math.max(1,Math.ceil(p.vault.length/PAGE_SIZE));page=Math.min(page,pages-1);
      if(selected && (selected.panel==='party'?selected.index>=p.party.length:selected.index>=p.vault.length))selected=null;
      root.replaceChildren();
      const heading=document.createElement('header');heading.className='dsmon-storage-heading';
      const h=document.createElement('h2');h.textContent='GERENCIAR DSMON';
      heading.append(h,action('VOLTAR',close));root.appendChild(heading);
      const columns=document.createElement('div');columns.className='dsmon-storage-columns';
      const party=document.createElement('section');party.className='dsmon-storage-section';
      const ph=document.createElement('h3');ph.textContent=`EQUIPE ATIVA · ${p.party.length}/6`;party.appendChild(ph);
      const pc=document.createElement('div');pc.className='dsmon-storage-party';
      for(let i=0;i<LIMIT;i++){
        if(p.party[i])pc.appendChild(card(p.party[i],'party',i,selected?.panel==='party'&&selected.index===i));
        else {const e=document.createElement('div');e.className='dsmon-storage-empty';e.textContent=`${i+1}. VAZIO`;pc.appendChild(e);}
      }
      party.appendChild(pc);
      const vault=document.createElement('section');vault.className='dsmon-storage-section';
      const vh=document.createElement('h3');vh.textContent=`ARMAZENAMENTO · ${p.vault.length}`;vault.appendChild(vh);
      const vc=document.createElement('div');vc.className='dsmon-storage-vault';
      for(let i=page*PAGE_SIZE;i<Math.min(p.vault.length,(page+1)*PAGE_SIZE);i++)vc.appendChild(card(p.vault[i],'vault',i,selected?.panel==='vault'&&selected.index===i));
      if(!p.vault.length){const empty=document.createElement('p');empty.textContent='NENHUM DSMON ARMAZENADO';vc.appendChild(empty);}
      vault.appendChild(vc);
      const pg=document.createElement('div');pg.className='dsmon-storage-pages';
      pg.append(action('◀',()=>{page--;selected=null;render();},page===0));
      const num=document.createElement('span');num.textContent=`CAIXA ${page+1}/${pages}`;pg.append(num);
      pg.append(action('▶',()=>{page++;selected=null;render();},page>=pages-1));vault.appendChild(pg);
      columns.append(party,vault);root.appendChild(columns);
      const footer=document.createElement('footer');footer.className='dsmon-storage-footer';
      const detail=document.createElement('p');detail.className='dsmon-storage-detail';detail.textContent=message;footer.appendChild(detail);
      const actions=document.createElement('div');actions.className='dsmon-storage-actions';
      const c=selected&&(selected.panel==='party'?p.party[selected.index]:p.vault[selected.index]);
      if(c){
        const selectedIndex=selected.index, origin=selected.panel;
        actions.append(action('DETALHES',()=>{message=summary(c);render();}));
        if(origin==='party'){
          actions.append(action('MOVER ↑',()=>{if(move('party',selectedIndex,Math.max(0,selectedIndex-1))){selected.index=Math.max(0,selectedIndex-1);message='ORDEM DA EQUIPE ATUALIZADA.';}render();},selectedIndex===0));
          actions.append(action('MOVER ↓',()=>{if(move('party',selectedIndex,Math.min(p.party.length-1,selectedIndex+1))){selected.index=Math.min(p.party.length-1,selectedIndex+1);message='ORDEM DA EQUIPE ATUALIZADA.';}render();},selectedIndex===p.party.length-1));
          actions.append(action('ARMAZENAR',()=>{message=deposit(selectedIndex)?'DSMON ENVIADO AO ARMAZENAMENTO.':'MANTENHA UM DSMON CAPAZ DE LUTAR NA EQUIPE.';selected=null;render();}));
        }else{
          actions.append(action('RETIRAR',()=>{message=withdraw(selectedIndex)?'DSMON ADICIONADO À EQUIPE.':'EQUIPE CHEIA: USE SUBSTITUIR.';selected=null;render();},p.party.length>=LIMIT));
          actions.append(action('MOVER ◀',()=>{if(move('vault',selectedIndex,Math.max(0,selectedIndex-1)))selected.index=Math.max(0,selectedIndex-1);page=Math.floor(selected.index/PAGE_SIZE);render();},selectedIndex===0));
          actions.append(action('MOVER ▶',()=>{if(move('vault',selectedIndex,Math.min(p.vault.length-1,selectedIndex+1)))selected.index=Math.min(p.vault.length-1,selectedIndex+1);page=Math.floor(selected.index/PAGE_SIZE);render();},selectedIndex===p.vault.length-1));
          actions.append(action('SUBSTITUIR',()=>{
            const q=document.createElement('div');q.className='dsmon-storage-replace';q.textContent='SUBSTITUIR POR QUAL DSMON DA EQUIPE?';
            p.party.forEach((member,i)=>q.append(action(`${i+1}. ${speciesName(member)}`,()=>{
              message=swap(selectedIndex,i)?'TROCA REALIZADA.':'NÃO É POSSÍVEL DEIXAR A EQUIPE SEM DSMON ATIVO.';q.remove();selected=null;render();
            })));
            q.append(action('CANCELAR',()=>q.remove()));root.appendChild(q);
            q.querySelector('button')?.focus();
          },!p.party.length));
        }
      }
      footer.appendChild(actions);root.appendChild(footer);
    }
    function onKey(event){
      if(!opened)return;
      if(!['Escape','Backspace','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(event.key))return;
      event.preventDefault();event.stopImmediatePropagation();
      if(event.key==='Escape'||event.key==='Backspace'){
        const replace=root.querySelector('.dsmon-storage-replace');if(replace)replace.remove();else close();return;
      }
      // Tab preserves native button focus; arrows navigate the actual cards.
      if(event.key.startsWith('Arrow')){
        const cards=Array.from(root.querySelectorAll('.dsmon-storage-card'));
        if(!cards.length)return;
        const focus=cards.indexOf(document.activeElement);
        const step=(event.key==='ArrowUp'||event.key==='ArrowLeft')?-1:1;
        cards[(focus+step+cards.length)%cards.length].focus();return;
      }
      if((event.key==='Enter'||event.key===' ') && document.activeElement?.tagName==='BUTTON')document.activeElement.click();
    }
    document.addEventListener('keydown',onKey,true);
    render();root.focus();
    return result;
  }
  return {open,normalize,move,deposit,withdraw,swap,get opened(){return opened;}};
})();
