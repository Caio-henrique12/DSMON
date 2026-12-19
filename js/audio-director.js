/* DSMON AudioDirector: sounds only; does not modify battle mechanics or visual rendering.
 * Sound files are CC0 recordings. Local files take precedence; optional remote OGA fallback.
 * Audio is only started following a user gesture (autoplay restrictions).
 */
(() => {
  const catalog = window.DSMON_AUDIO_CATALOG?.assets || {};
  const keys = window.DSMON_AUDIO_CATALOG?.moves || [];
  const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));
  const val = (name, fallback) => {try {const n=localStorage.getItem(name);return n===null ? fallback : clamp(Number(n)/100);}catch(_){return fallback;}};
  const muted = () => {try{return localStorage.getItem('dsmon_muted')==='true';}catch(_){return false;}};
  let settings = { master:val('dsmon_volume',0.70), music:val('dsmon_audio_music',0.35),
    sfx:val('dsmon_audio_sfx',0.65), ambient:val('dsmon_audio_ambient',0.40), mute:muted() };
  let unlocked=false, currentScene='menu', mapId='hometown', currentTrack='', music=null, atmosphere=null,
    currentAmbient='', fadeId=0, lastAmbientTime=0;
  const active = new Set();
  const lastPlayed = new Map();
  let originalFallback = null, fadeOld = null, fadeProgress=1, blurred=false;
  let synthContext=null, synthBus=null, synthLimiter=null;
  // Per-resource caps: even at 100%, the original soundtrack never becomes full-scale.
  const SAFE = Object.freeze({music:.33, fallback:.22, ambient:.10, effects:.27});
  const gainFor=(channel,base)=>volume(channel,base)*(blurred?.35:1);
  function ensureSynthBus(){
    if(!synthContext){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return false;
      synthContext=new AC();synthBus=synthContext.createGain();
      synthLimiter=synthContext.createDynamicsCompressor();
      synthLimiter.threshold.value=-18;synthLimiter.knee.value=8;
      synthLimiter.ratio.value=12;synthLimiter.attack.value=.004;synthLimiter.release.value=.15;
      synthBus.connect(synthLimiter).connect(synthContext.destination);
    }
    if(synthContext.state==='suspended')synthContext.resume().catch(()=>{});
    synthBus.gain.setTargetAtTime(gainFor('sfx',SAFE.effects),synthContext.currentTime,.012);
    return true;
  }
  function synth(key,scale=1) {
    if(!unlocked || settings.mute || !settings.master || !settings.sfx)return false;
    try{
      if(!ensureSynthBus())return false;
      const hash=[...String(key)].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5381);
      const at=synthContext.currentTime;
      const osc=synthContext.createOscillator(),g=synthContext.createGain();
      osc.type=/move|confirm|click|ui_/.test(key)?'triangle':'square';
      const base=190+(hash%480);
      osc.frequency.setValueAtTime(base,at);
      osc.frequency.exponentialRampToValueAtTime(Math.max(70,base*.70),at+.10);
      g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.16*Math.min(1,scale),at+.009);
      g.gain.exponentialRampToValueAtTime(.0001,at+.13);
      osc.connect(g).connect(synthBus);osc.start(at);osc.stop(at+.15);
      return true;
    }catch(_){return false;}
  }
  // Capture notes also share the live SFX gain bus (mute/volume affect active notes).
  function playNotes(notes,kind='sine'){
    if(!unlocked || settings.mute || !settings.master || !settings.sfx)return false;
    try{
      if(!ensureSynthBus())return false;
      const at=synthContext.currentTime;
      for(const [freq,offset,seconds,level=.06] of notes){
        const osc=synthContext.createOscillator(),g=synthContext.createGain();
        osc.type=kind;osc.frequency.setValueAtTime(freq,at+offset);
        g.gain.setValueAtTime(.0001,at+offset);
        g.gain.exponentialRampToValueAtTime(Math.max(.0002,level*.70),at+offset+.012);
        g.gain.exponentialRampToValueAtTime(.0001,at+offset+seconds);
        osc.connect(g).connect(synthBus);osc.start(at+offset);osc.stop(at+offset+seconds+.02);
      }
      return true;
    }catch(_){return false;}
  }
  function stopMedia(a){if(!a)return;try{a.pause();a.removeAttribute('src');a.load();}catch(_){}}

  const urlFor = k => catalog[k] || null;
  function volume(channel, multiplier=1) {
    return clamp(settings.mute ? 0 : settings.master * settings[channel] * multiplier);
  }
  function makeMedia(key,loop,channel,multiplier=1,onFailure=()=>{}) {
    const cfg=urlFor(key); if(!cfg)return null;
    const a=new Audio();a.preload=loop?'none':'auto'; a.loop=loop;
    a.dataset.audioKey=key; a.volume=0;
    // Keep a URL fallback for a missing local copy (client must be online).
    let retry=0;
    a.onerror=()=>{
      if(retry===0 && cfg.url){ retry++; a.src=cfg.url; if(unlocked)a.play().catch(()=>{}); }
      else onFailure(a);
    };
    a.src=cfg.path;
    a.dataset.channel=channel;a.dataset.multiplier=String(multiplier);
    return a;
  }
  function updateLevels() {
    if(music) music.volume=gainFor('music',SAFE.music)*fadeProgress;
    if(fadeOld) fadeOld.volume=gainFor('music',SAFE.music)*(1-fadeProgress);
    if(atmosphere) atmosphere.volume=gainFor('ambient',SAFE.ambient);
    for(const sound of active) sound.volume=gainFor('sfx',SAFE.effects*Number(sound.dataset.multiplier||1));
    if(originalFallback) originalFallback.volume=gainFor('music',SAFE.fallback);
    if(synthBus&&synthContext)synthBus.gain.setTargetAtTime(gainFor('sfx',SAFE.effects),synthContext.currentTime,.012);
  }
  // One active soundtrack, plus at most one old track during a guarded crossfade.
  function fadeSwap(nextKey) {
    if(!unlocked)return;
    if(currentTrack===nextKey && (music || originalFallback))return;
    const previous=++fadeId;
    const old=music;
    if(fadeOld && fadeOld!==old){stopMedia(fadeOld);fadeOld=null;}
    const next=makeMedia(nextKey,true,'music',SAFE.music,()=>{
      if(previous!==fadeId)return;
      // Licensed tracks may be unavailable: a single quiet fallback is used.
      stopMedia(next);if(music===next)music=null;
      if(!originalFallback){originalFallback=new Audio('assets/sons/Background.mp3');originalFallback.loop=true;}
      currentTrack=nextKey;
      if(old){stopMedia(old);if(fadeOld===old)fadeOld=null;}
      fadeProgress=1;updateLevels();
      originalFallback.play().catch(()=>{});
    });
    currentTrack=nextKey;
    if(!next){
      if(old)stopMedia(old);
      music=null;fadeOld=null;fadeProgress=1;
      if(!originalFallback){originalFallback=new Audio('assets/sons/Background.mp3');originalFallback.loop=true;}
      updateLevels();originalFallback.play().catch(()=>{});return;
    }
    music=next;fadeOld=old;fadeProgress=0;
    next.volume=0;
    next.addEventListener('playing',()=>{
      if(previous===fadeId && originalFallback){stopMedia(originalFallback);originalFallback=null;}
    },{once:true});
    next.play().catch(()=>{});
    const started=performance.now(),duration=550;
    const tick=now=>{
      if(previous!==fadeId)return;
      fadeProgress=Math.max(0,Math.min(1,(now-started)/duration));
      updateLevels();
      if(fadeProgress<1)requestAnimationFrame(tick);
      else {if(old)stopMedia(old);if(fadeOld===old)fadeOld=null;}
    };
    requestAnimationFrame(tick);
  }
  function ambience(nextKey) {
    if(currentAmbient===nextKey)return;
    if(atmosphere){atmosphere.pause();atmosphere.src='';atmosphere=null;}
    currentAmbient=nextKey;
    if(!nextKey||!unlocked)return;
    atmosphere=makeMedia(nextKey,true,'ambient',.42,()=>{});
    if(!atmosphere)return;
    atmosphere.volume=gainFor('ambient',SAFE.ambient);
    atmosphere.play().catch(()=>{});
  }
  function category(id) {
    const m=String(id||'').toLowerCase();
    if(/^(house|bedroom|rexhouse|motherhouse|home)$/.test(m) || /house$|center|clinic|hospital/.test(m)) return 'house';
    if(/lab|mart|shop|store/.test(m))return 'laboratory';
    if(/hollow|clearing|clareira/.test(m))return 'clearing';
    if(/floresta|forest|algoritm|woods/.test(m))return 'forest';
    if(/tunnel|cave|cavern|crypt|victoryroad|nullbase|corepath/.test(m))return 'cave';
    if(/gym|gin[aá]sio|league|tower/.test(m))return 'gym';
    if(/hometown|stonegate|databurgh|cifraria|protocolia|portos|terminalcity|kernelcity/.test(m))return 'town';
    return 'route';
  }
  function selectMap(id) {
    const c=category(id);
    if(c==='forest')return ['forest','ambient_forest'];
    if(c==='clearing')return ['clearing','ambient_forest'];
    if(c==='cave')return ['cave','ambient_cave'];
    if(c==='laboratory')return ['laboratory',null];
    if(c==='house')return ['house',null];
    if(c==='gym')return ['gym',null];
    if(c==='town')return ['town',null];
    return ['route',null];
  }
  function scene(kind, info='') {
    if(kind==='menu')currentScene='menu';
    else if(kind==='map'){currentScene='map';if(info)mapId=info;}
    else if(kind==='battle')currentScene='battle';
    else if(kind==='victory')currentScene='victory';
    else if(kind==='defeat')currentScene='defeat';
    if(!unlocked)return;
    const chosen = currentScene==='menu'?'menu':currentScene==='map'?selectMap(mapId)[0]
      :currentScene==='battle'?(info==='rex'?'battle_rex':info==='gym'?'battle_boss':info==='trainer'?'battle_trainer':'battle_wild')
      :currentScene==='defeat'?'cave':'victory';
    if(currentScene==='victory'||currentScene==='defeat') {
      ++fadeId;
      stopMedia(originalFallback);originalFallback=null;
      stopMedia(music);music=null;stopMedia(fadeOld);fadeOld=null;currentTrack='';fadeProgress=1;
    } else fadeSwap(chosen);
    ambience(currentScene==='map'?selectMap(mapId)[1]:null);
  }
  function effect(key,opts={}) {
    if(!unlocked)return false;
    if(settings.mute || settings.master===0 || settings.sfx===0) return true;
    const cfg=urlFor(key);if(!cfg)return synth(key,opts.gain??1);
    const delay=opts.cooldown ?? (key.startsWith('foot_')?100:key==='ui_move'?100:70);
    const now=performance.now(), prev=lastPlayed.get(key)||0;
    if(now-prev<delay)return false;
    lastPlayed.set(key,now);
    // Avoid simultaneous peaks when many events fire in one frame.
    if(active.size>=2)return true;
    const s=makeMedia(key,false,'sfx',opts.gain??1,()=>{active.delete(s);synth(key,opts.gain??1);});
    if(!s)return false;
    s.playbackRate=opts.rate||1;
    s.volume=gainFor('sfx',SAFE.effects*Number(s.dataset.multiplier));
    active.add(s);s.onended=()=>{active.delete(s);s.removeAttribute('src');};
    s.play().catch(()=>{active.delete(s);synth(key,opts.gain??1);});
    return true;
  }
  function attack(id){return effect('attack_'+String(id||'').toLowerCase().replace(/[^a-z]/g,''),{cooldown:170,gain:.73});}
  function foot(tile,map) {
    const c=category(map||mapId);
    const ch=tile||'.';
    const key=ch==='W'?'foot_water':ch==='t'||ch==='.'?'foot_grass':ch===':'?'foot_dirt'
      :c==='house'?'foot_wood':c==='laboratory'?'foot_floor':'foot_stone';
    return effect(key,{gain:.20,cooldown:125});
  }
  function ui(name,scale=1) {
    if(!unlocked || settings.mute || settings.master===0 || settings.sfx===0)return false;
    const key=name==='hover'?'ui_move':'ui_confirm';
    const now=performance.now(),delay=key==='ui_move'?105:55;
    if(now-(lastPlayed.get(key)||-9999)<delay)return false;
    lastPlayed.set(key,now);
    const s=new Audio(key==='ui_move'?'assets/sons/Houver.wav':'assets/sons/click.wav');
    s.volume=gainFor('sfx',SAFE.effects*(key==='ui_move'?.27:.48)*scale);
    s.dataset.multiplier=String((key==='ui_move'?.27:.48)*scale);
    active.add(s);s.onended=()=>active.delete(s);
    s.play().catch(()=>{active.delete(s);synth(key,scale*.4);});
    return true;
  }
  function sfx(name) {
    const alias={blip:'ui_move',cursor:'ui_move',select:'ui_confirm',cancel:'ui_back',bump:'bump',door:'door',
      hit:'damage',weakHit:'damage',superHit:'critical',statusFx:'heal',statUp:'level_up',statDown:'miss',
      faint:'defeat',heal:'heal',levelUp:'level_up',evolve:'evolve',expTick:'ui_move',thrown:'orb_throw',
      shake:'orb_shake',catchClick:'orb_shake',breakout:'orb_fail',caught:'orb_success',run:'ui_back',
      encounter:'encounter',roar:'trainer',discover:'region',badge:'mission',buy:'item'};
    return effect(alias[name]||name,{gain: name==='blip'? .17:.6});
  }
  function unlock(){
    if(unlocked)return;
    unlocked=true;
    // This is only entered by click/touch/key events; does not auto-play on load.
    scene(currentScene,currentScene==='map'?mapId:'');
  }
  function configure(values={}) {
    for(const c of ['master','music','sfx','ambient'])if(values[c]!=null)settings[c]=clamp(values[c]);
    if(values.mute!=null)settings.mute=Boolean(values.mute);
    updateLevels();
  }
  function save(categoryName,n){
    if(categoryName==='master')localStorage.setItem('dsmon_volume',String(Math.round(n*100)));
    else if(categoryName==='mute')localStorage.setItem('dsmon_muted',String(Boolean(n)));
    else localStorage.setItem('dsmon_audio_'+categoryName,String(Math.round(n*100)));
    configure({[categoryName]:n});
    window.dispatchEvent(new CustomEvent('dsmon-audio-settings-changed'));
  }
  window.addEventListener('blur',()=>{blurred=true;updateLevels();});
  window.addEventListener('focus',()=>{blurred=false;updateLevels();});
  window.addEventListener('pagehide',()=>{
    ++fadeId;stopMedia(music);stopMedia(fadeOld);stopMedia(originalFallback);stopMedia(atmosphere);
    active.forEach(a=>a.pause());active.clear();
  });
  // Never start sounds from ambient if there is no current map or browser activation.
  return (window.AudioDirector={unlock,scene,effect,attack,foot,sfx,ui,synth,playNotes,configure,save,
    getSettings:()=>({...settings}),getScene:()=>currentScene,availableMoves:()=>keys.slice(),
    getLoaded:()=>({music:currentTrack,ambient:currentAmbient,activeSfx:active.size})});
})();
