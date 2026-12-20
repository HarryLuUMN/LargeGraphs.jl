// Run after the timing batches. This script uses the same frames and fixtures.
async function verifyViewer(n){
  const root=document.getElementById('plot');
  const xy=new Float32Array(await (await fetch('/inputs/'+n+'.xy')).arrayBuffer());
  const ij=new Uint32Array(await (await fetch('/inputs/'+n+'.ij')).arrayBuffer());
  const read=readback(root);
  const render=(style={})=>LargeGraphsOffline.renderBuffers('plot',xy,ij,style);
  const moves=[[1,0,0],[1,9,11],[1,58,-32],[1,-13,-19],[1.14,20.4,-10.25],
               [1.14,22.4,-40.25],[2.25,-440,130],[2.25,-10,60],[1,0,0]];
  function compare(actual,ref){
    let total=0,different=0;
    for(let i=0;i<actual.length;i+=4){
      let error=0;
      for(let c=0;c<3;c++)error+=Math.abs(actual[i+c]-ref[i+c]);
      total+=error;
      if(error>0)different++;
    }
    return {mae:total/(3*actual.length/4),different};
  }
  const active=render(),first=read(),canvas=root.querySelector('canvas');
  const kind=canvas.getContext('webgl2')?'WebGL2':'2D';
  const snapshots=[];
  for(const move of moves){active.setCamera(...move);snapshots.push(read())}
  const ref=render({software:true}),metrics=[];
  for(let i=0;i<moves.length;i++){
    ref.setCamera(...moves[i]);
    const comparison=compare(snapshots[i],read());
    if(comparison.mae>3.0)throw Error('high pixel error at '+moves[i]+' MAE '+comparison.mae);
    metrics.push(comparison);
  }
  if(compare(first,snapshots.at(-1)).different)throw Error("failed camera roundtrip");
  const live=render({simulation:{autostart:false}});
  const motion=live.motion;
  const before=read();
  live.setCamera(.8,12,16);motion.tick();
  const after=read(),s=stats(after,before);
  if(s.blue<100||s.gray<100||s.changed<100)throw Error('motion pixels');
  motion.stop();
  return {m:ij.length/2,kind,metrics,motion:s};
}
