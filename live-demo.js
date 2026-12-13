'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const tv = new URLSearchParams(location.search).get('screen') === 'tv';
  const phases = {READY:'Ready', LIVE:'LIVE · DEMO', FT:'Full time · DEMO'};
  const initial = () => ({home:0,away:0,minute:0,phase:'READY'});
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const codePattern = /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/;
  const encode = new TextEncoder();
  const random = n => crypto.getRandomValues(new Uint8Array(n));
  const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2,'0')).join('');
  const bytes = str => Uint8Array.from(str.match(/../g) ?? [],x => parseInt(x,16));
  const peerId = async code => 'sabah-demo-' + hex(await crypto.subtle.digest('SHA-256',encode.encode('sabah-demo-room-v1|'+code))).slice(0,32);
  const keyFor = code => crypto.subtle.importKey('raw',encode.encode('sabah-demo-key-v1|'+code),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
  const signed = async (key,s) => hex(await crypto.subtle.sign('HMAC',key,encode.encode(s)));
  const verify = (key,s,mac) => typeof mac==='string' && /^[a-f0-9]{64}$/.test(mac) && crypto.subtle.verify('HMAC',key,bytes(mac),encode.encode(s));
  const valid = s => s && ['home','away'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0&&s[k]<=99)
    && Number.isSafeInteger(s.minute)&&s.minute>=0&&s.minute<=130&&Object.prototype.hasOwnProperty.call(phases,s.phase);
  const canonical = s => JSON.stringify([s.home,s.away,s.minute,s.phase]);
  const message = t => $('connection').textContent=t;
  let peer, link, timer, key, challenge='', active=false, seq=0, state=initial(), tx=Promise.resolve();
  const view = () => {
    $('score').textContent=state.home+' – '+state.away;
    $('phase').textContent=phases[state.phase];
    $('minute').textContent=state.phase==='READY'?'—':String(state.minute)+'′';
    if(document.activeElement!==$('time')) $('time').value=state.minute;
  };
  function teardown(){
    clearTimeout(timer);active=false;
    const p=peer,c=link; peer=link=null; key=null; challenge=''; seq=0; tx=Promise.resolve();
    c?.close();p?.destroy();$('controls').disabled=true;
  }
  function fault(text){teardown();message(text);if(tv)$('pair-code').textContent='—';}
  function observe(p,c,k,isViewer){
    const still=()=>peer===p&&link===c;
    let rx=Promise.resolve();
    c.on('data',m=>{
      rx=rx.then(async()=>{
        if(!still()||!m||typeof m!=='object')return;
        if(isViewer){
          if(!active&&m.type==='join'&&await verify(k,'join|'+challenge,m.mac)&&still()){
            active=true;clearTimeout(timer);
            const mac=await signed(k,'ack|'+challenge);
            if(still()){c.send({type:'ack',mac});message('iPhone connected. Ready for test scores.');}
            return;
          }
          if(!active||m.type!=='state'||!valid(m.state)||!Number.isSafeInteger(m.seq)||m.seq<=seq)return;
          if(await verify(k,'state|'+challenge+'|'+m.seq+'|'+canonical(m.state),m.mac)&&still()){
            seq=m.seq;state=m.state;view();message('Demo synchronized with iPhone.');
          }
        } else if(!active&&m.type==='challenge'&&typeof m.nonce==='string'&&/^[a-f0-9]{32}$/.test(m.nonce)){
          challenge=m.nonce;
          const mac=await signed(k,'join|'+challenge);
          if(still())c.send({type:'join',mac});
        } else if(!active&&challenge&&m.type==='ack'&&await verify(k,'ack|'+challenge,m.mac)&&still()){
          active=true;clearTimeout(timer);$('controls').disabled=false;message('TV connected. Changes appear on the paired screen.');send();
        }
      }).catch(()=>{if(still())fault('Connection interrupted. Pair again.');});
    });
    c.on('close',()=>{
      if(!still())return;
      link=null;active=false;seq=0;clearTimeout(timer);$('controls').disabled=true;
      if(!tv){teardown();message('TV disconnected. Enter its code to connect again.');}
      else {state=initial();view();message('Controller disconnected. Pair again or start a new session.');}
    });
    c.on('error',()=>{if(still())fault('Connection failed. Put both devices on the same Wi-Fi and try again.');});
  }
  function send(){
    if(!active||!link?.open)return;
    const c=link,k=key,nonce=challenge,n=++seq,s={...state};
    tx=tx.then(async()=>{
      const mac=await signed(k,'state|'+nonce+'|'+n+'|'+canonical(s));
      if(link===c&&active&&c.open)c.send({type:'state',state:s,seq:n,mac});
    }).catch(()=>{if(link===c)fault('Connection interrupted. Pair again.');});
  }
  async function setup(code){
    teardown();state=initial();view();const generation=Symbol();
    setup.generation=generation;
    if(!window.Peer||!window.RTCPeerConnection||!crypto.subtle){fault('This browser cannot establish the demo connection.');return;}
    if(tv)$('pair-code').textContent='…';
    message(tv?'Generating TV code…':'Connecting to TV…');
    const [id,k]=await Promise.all([peerId(code),keyFor(code)]);
    if(setup.generation!==generation)return;key=k;
    // Explicitly override transport only in loopback development. Production uses PeerJS Cloud signaling; scores use the encrypted data channel.
    const local=location.hostname==='127.0.0.1'||location.hostname==='localhost';
    const opts=local?{host:location.hostname,port:Number(location.port),path:'/signal',secure:false,config:{iceServers:[]}}:{};
    const p=tv?new Peer(id,opts):new Peer(opts);peer=p;
    timer=setTimeout(()=>{if(peer===p&&!active)fault(tv?'Unable to create the TV code. Start a new session.':'Could not pair. Check the TV code and Wi-Fi.');},14000);
    p.on('open',()=>{
      if(peer!==p)return;
      if(tv){clearTimeout(timer);$('pair-code').textContent=code;message('Waiting for the iPhone controller.');return;}
      link=p.connect(id,{serialization:'json',reliable:true});
      observe(p,link,k,false);
    });
    p.on('connection',c=>{
      if(peer!==p||!tv||link){c.close();return;}
      link=c;challenge=hex(random(16));seq=0;
      observe(p,c,k,true);
      c.on('open',()=>{
        if(peer!==p||link!==c)return;
        c.send({type:'challenge',nonce:challenge});
        timer=setTimeout(()=>{if(link===c&&!active)c.close();},6500);
      });
    });
    p.on('error',err=>{
      if(peer!==p)return;
      if(err.type==='peer-unavailable')fault('TV not found. Check the code and leave the TV demo open.');
      else if(!active)fault('The pairing service could not connect. Please try again.');
    });
    p.on('disconnected',()=>{if(peer===p&&!active)fault('Disconnected from the pairing service. Try again.');});
  }
  const newCode=()=>Array.from(random(8),n=>alphabet[n%alphabet.length]).join('');
  const run=code=>setup(code).catch(()=>fault('Could not start pairing. Please try again.'));
  document.documentElement.classList.toggle('tv',tv);
  $('viewer').hidden=!tv;$('controller').hidden=tv;
  if(tv){
    $('back').href='tv.html';$('restart').addEventListener('click',()=>run(newCode()));$('back').focus();run(newCode());
  }else{
    message('Open About → Live Score Demo on the TV first.');
    $('pair-form').addEventListener('submit',e=>{
      e.preventDefault();const code=$('code').value.trim().toUpperCase();
      if(!codePattern.test(code)){message('Enter the 8-character code shown on the TV.');return;}
      run(code);
    });
    $('controls').addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b||!active)return;
      if(b.dataset.move){
        const [side,delta]=b.dataset.move.split(',');
        state[side]=Math.min(99,Math.max(0,state[side]+Number(delta)));
        if(state.phase==='READY')state.phase='LIVE';
      }else if(b.id==='set-time'){
        if(!$('time').reportValidity())return;
        state.minute=Math.min(130,Math.max(0,Number($('time').value||0)));
      }else if(b.dataset.phase==='READY'){state=initial();}
      else if(Object.prototype.hasOwnProperty.call(phases,b.dataset.phase)){state.phase=b.dataset.phase;}
      view();send();
    });
  }
  window.addEventListener('pagehide',teardown);
})();
