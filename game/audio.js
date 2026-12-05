// Short interface cues only. Unlock is explicit; lifecycle transitions never unlock audio.
var FarmAudio = (() => {
 function create(makeContext){
  let context, output, enabled=false, held=false, generation=0, voice;
  function sync(){
   generation++;
   if(output)output.gain.value=0;
   if(voice){try{voice.stop();}catch{} voice=null;}
  }
  async function cue(trusted){
   if(!trusted||!enabled||held)return;
   const ticket=++generation;
   try{
    if(!context){
     const next=makeContext(), bus=next.createGain();
     bus.gain.value=0;
     bus.connect(next.destination);
     context=next;output=bus;
    }
    if(context.state!=='running')await context.resume();
    if(ticket!==generation||!enabled||held||context.state!=='running')return;
    if(voice)voice.stop();
    const tone=context.createOscillator(), envelope=context.createGain(), now=context.currentTime;
    output.gain.value=0.12;
    tone.frequency.setValueAtTime(494,now);
    tone.frequency.setValueAtTime(659,now+0.07);
    envelope.gain.setValueAtTime(0.001,now);
    envelope.gain.exponentialRampToValueAtTime(0.6,now+0.018);
    envelope.gain.exponentialRampToValueAtTime(0.001,now+0.16);
    tone.connect(envelope);envelope.connect(output);
    voice=tone;
    tone.onended=()=>{tone.disconnect();envelope.disconnect();if(voice===tone)voice=null;};
    tone.start(now);tone.stop(now+0.17);
   }catch{/* Missing, blocked or interrupted audio must not affect gameplay. */}
  }
  return {get enabled(){return enabled;},setEnabled(value){enabled=value;sync();},
   setHeld(value){if(value!==held){held=value;sync();}},cue};
 }
 return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FarmAudio;
