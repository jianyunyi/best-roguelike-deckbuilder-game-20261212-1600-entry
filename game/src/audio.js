/* Original WebAudio-only sea ambience and small synthesized game cues. */

export class AudioSea {
  constructor(){this.context=null;this.master=null;this.muted=false;this.padNodes=[];}

  /** Start audio only after a user gesture, with graceful unsupported fallback. */
  unlock(){
    if(this.context){if(this.context.state==='suspended')this.context.resume().catch(()=>{});return;}
    const AudioContextClass=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AudioContextClass)return;
    try{this.context=new AudioContextClass();this.master=this.context.createGain();this.master.gain.value=this.muted?0:.2;this.master.connect(this.context.destination);this.startPad();}catch{this.context=null;this.master=null;}
  }

  startPad(){
    if(!this.context||this.padNodes.length)return;const c=this.context;
    for(const [freq,detune,volume] of [[110,-4,.12],[164.81,4,.055]]){const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type='sine';o.frequency.value=freq;o.detune.value=detune;filter.type='lowpass';filter.frequency.value=390;g.gain.value=volume;o.connect(filter);filter.connect(g);g.connect(this.master);o.start();this.padNodes.push(o,g,filter);}
    const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=.11;depth.gain.value=35;lfo.connect(depth);depth.connect(this.padNodes[2].frequency);lfo.start();this.padNodes.push(lfo,depth);
  }

  /** Play one of the named synthesized cues: card, hit, lightning, block, pearl, win. */
  play(name='card'){
    const c=this.context;if(!c||!this.master||this.muted)return;const now=c.currentTime;
    const sets={card:[[480,.035,'triangle'],[670,.025,'sine']],hit:[[125,.13,'sawtooth'],[76,.18,'triangle']],lightning:[[920,.045,'square'],[280,.22,'sawtooth']],block:[[210,.08,'triangle'],[310,.09,'sine']],pearl:[[820,.09,'sine'],[1160,.14,'sine']],win:[[523,.18,'sine'],[659,.2,'sine'],[784,.28,'sine']],draw:[[530,.05,'triangle']]};
    const tones=sets[name]||sets.card;for(let i=0;i<tones.length;i++){const [freq,dur,type]=tones[i];const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,now+i*.045);if(name==='hit'||name==='lightning')o.frequency.exponentialRampToValueAtTime(Math.max(45,freq*.52),now+dur);g.gain.setValueAtTime(.0001,now+i*.045);g.gain.exponentialRampToValueAtTime(name==='hit'?.24:.12,now+i*.045+.012);g.gain.exponentialRampToValueAtTime(.0001,now+i*.045+dur);o.connect(g);g.connect(this.master);o.start(now+i*.045);o.stop(now+i*.045+dur+.02);}
  }

  toggleMute(){this.muted=!this.muted;if(this.master)this.master.gain.setTargetAtTime(this.muted?0:.2,this.context.currentTime,.03);return this.muted;}
}

