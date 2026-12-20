// Run with Node 20 or later. No third-party packages are required.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

function chart(title,subtitle,panels,foot) {
  const colors={LargeGraphs:'#005bd2',D3:'#be5009',Sigma3:'#8a51be',Sigma4:'#b73780',
    VisNetwork:'#5a6372',Cosmos:'#00846a',Cytoscape:'#a87808',datashader:'#be5009',
    agg:'#8a51be',igraph:'#00846a',Moonforce:'#00846a',Lightgraph:'#be5009',
    Previous:'#576477',JSON:'#00846a',Packed:'#a95107'};
  const names={LargeGraphs:'LargeGraphs.jl',D3:'D3',Sigma3:'Sigma 3',Sigma4:'Sigma 4',
    VisNetwork:'vis-network',Cosmos:'Cosmos.gl',Cytoscape:'Cytoscape.js',datashader:'Datashader',
    agg:'Matplotlib Agg',igraph:'R igraph',Moonforce:'Moonforce',Lightgraph:'lightgraph',
    Previous:'Previous',JSON:'New JSON',Packed:'Packed'};
  const h=panels.length>2?1180:680;
  const out=[`<svg xmlns="http://www.w3.org/2000/svg" width="1340" height="${h}" viewBox="0 0 1340 ${h}" role="img">`,
    `<title>${title}</title>`,`<desc>${subtitle}</desc>`,
    '<rect width="1340" height="100%" fill="white"/><g font-family="Inter, Arial, sans-serif">'];
  function text(x,y,s,size=15,color='#455770',bold=400,anchor='start') {
    out.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${bold}" text-anchor="${anchor}">${s}</text>`);
  }
  function line(x,y,a,b,color,width=1,dash='') {
    out.push(`<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${color}" stroke-width="${width}" ${dash}/>`);
  }
  text(42,52,title,32,'#142940',700);
  text(42,86,subtitle,18);
  for (let col=0;col<panels.length;col++) {
    const {heading,ns,series}=panels[col];
    out.push(`<g transform="translate(0 ${Math.floor(col/2)*500})">`);
    const left=105+(col%2)*655, top=164, width=530, height=280;
    const values=series.flatMap(s=>s.values);
    const peak=Math.max(...values);
    const step=[...Array(12)].flatMap((_,i)=>[1,1.2,1.5,2,2.5,3,4,5,6,8].map(f=>f*10**(i-4)))
      .find(v=>v*5>=peak);
    if(!step)throw Error("Missing tick step");
    const x=n=>+(left+width*n/ns.at(-1)).toFixed(2);
    const y=v=>+(top+height*(1-v/(5*step))).toFixed(2);
    const short=v=>v>=1000?+(v/1000).toFixed(2)+'k':String(+v.toPrecision(4));
    text(left-55,137,heading,21,'#142940',700);
    for(let j=0;j<=5;j++){
      const v=j*step;
      line(left,y(v),left+width,y(v),j?'#dce5ef':'#8597ac');
      text(left-12,y(v)+5,short(v),14,'#42546a',400,'end');
    }
    for(let j=0;j<=5;j++){
      const n=ns.at(-1)*j/5;
      text(x(n),top+height+26,short(n),15,'#42546a',400,'middle');
    }
    text(left+width/2,top+height+54,'Vertices',15,'#42546a',500,'middle');
    for(let i=series.length-1;i>=0;i--){
      const {method,values}=series[i], color=colors[method],main=method==='LargeGraphs';
      const dash=i===3?'stroke-dasharray="7 4"':i===5?'stroke-dasharray="3 4"':'';
      out.push(`<polyline points="${values.map((v,j)=>x(ns[j])+','+y(v)).join(' ')}" fill="none" stroke="${color}" stroke-width="${main?4:2.5}" ${dash}/>`);
      for(const [j,v] of values.entries())out.push(`<circle cx="${x(ns[j])}" cy="${y(v)}" r="${main?5.1:4}" fill="${color}" stroke="white" stroke-width="1.25"/>`);
      const u=left-36+(i%3)*190,b=534+Math.floor(i/3)*28;
      line(u,b,u+24,b,color,main?4:2.5,dash);
      text(u+32,b+5,names[method],15,main?color:'#354b63',main?700:400);
    }
    out.push('</g>');
  }
  line(42,h-57,1298,h-57,'#dde4ed');
  text(42,h-27,foot,15);
  out.push('</g></svg>');
  return out.join('\n')+'\n';
}

function build(read,chart) {
  const LG='LargeGraphs',pa=[1000,2500,5000,10000,25000,50000,100000],fixed=[...pa,2708,4039],
    live=[100,500,1000,2000,5000,10000,20000], viewers=[LG,'D3','Sigma3','Sigma4','Cosmos','Cytoscape','VisNetwork'],
    cpu=[LG,'datashader','agg','igraph'],force=[LG,'Moonforce','D3'],frame=[LG,'Lightgraph'];
  const all=new Map(),files={},sizes=new Map(),tables=[],summary=[];
  const check=(ok,info)=>{if(!ok)throw Error(JSON.stringify(info))};
  function put(task,r,value) {
    if(!r.i)return;
    const {method,n,i}=r;
    check(value>0&&Number.isFinite(value)&&!r.invalid&&!r.error,r);
    const id=[task,n,method].join(',');
    if(!all.has(id))all.set(id,new Map());
    check(!all.get(id).has(i),[id,i]);
    all.get(id).set(i,value);
    if(r.m&&task==='first')sizes.set(n,r.m);
  }
  const collect=(task,rows,key='ms')=>rows.forEach(r=>{if(key in r)put(task,r,r[key])});
  const csv=rows=>rows.map(r=>r.join(',')).join('\n')+'\n';
  const sort=arr=>arr.slice().sort((a,b)=>a-b);
  const median=arr=>sort(arr)[Math.floor(arr.length/2)];
  function vals(task,n,method=LG) {
    const id=[task,n,method].join(','),s=all.get(id);
    check(s?.size===5&&[1,2,3,4,5].every(i=>s.has(i)),id);
    return [1,2,3,4,5].map(i=>s.get(i));
  }
  const t=(...args)=>median(vals(...args));
  const fmt=x=>x.toFixed(x<1?3:2);
  const mul=x=>x.toFixed(2)+'×';
  const graph=n=>({2708:'Cora',4039:'Facebook'}[n]||n.toLocaleString('en-US'));
  function table(title,headers,rows) {
    tables.push('## '+title+'\n\n'+[headers,headers.map((_,i)=>i?'---:':'---'),...rows].map(
      a=>'| '+a.join(' | ')+' |').join('\n')+'\n');
  }
  const browser=read('browser'),skia=read('skia'),exports=read('exports'),nav=read('navigation');
  for(const r of browser)check(!r.invalid&&!r.error&&r.first[0]>=100&&r.first[1]>r.first[0]&&
    r.second[2]>100&&r.third[2]>100,r);
  for(const r of skia)if(!r.i)check(r.mae<1&&r.blue>=100,r);
  collect('first',browser);
  collect('pan',browser,'pan');
  collect('zoom',browser,'zoom');
  collect('pixels',skia.concat(read('cpu')));
  collect('export',exports,'export_ms');
  collect('html_bytes',exports,'bytes');
  collect('open',nav);
  for(const r of exports){
    const row=nav.find(a=>a.n===r.n&&a.method===r.method&&a.i===r.i);
    check(row&&row.blue>100&&row.width===1200&&row.height===800,r);
    put('combined',r,row.ms+r.export_ms);
  }
  const motion=read('motion');
  for(const row of motion)check(!row.error&&row.displacement>0&&row.edge>0,row);
  for(const n of live)check(motion.some(r=>!r.i&&r.method===LG&&r.n===n&&r.drag),['drag',n]);
  collect('force',motion,'force');
  collect('live',motion.filter(r=>frame.includes(r.method)),'frame');
  collect('svg',motion.filter(r=>r.method==='networkD3'),'frame');
  collect('submit',motion,'submit');
  collect('fa2',read('atlas'),'force');
  const times=[['endpoint','vertices','edges','method','unit','min','q1','median','q3','max']];
  for(const id of [...all.keys()].sort()){
    let [task,n,method]=id.split(',');n=Number(n);
    const m=['force','live','svg','submit','fa2'].includes(task)?2*n:sizes.get(n);
    times.push([task,n,m,method,task==='html_bytes'?'bytes':'ms',...sort(vals(task,n,method)).map(x=>+x.toFixed(6))]);
  }
  files['times.csv']=csv(times);
  const comparisons=[['endpoint','vertices','best_external','LG_ms','external_ms','ratio','rounds_faster','bootstrap_lo','bootstrap_hi']];
  function compare(task,ns,methods) {
    let wins=0,pairs=0,ratios=[];
    for(const n of ns){
      const best=methods.slice(1).sort((a,b)=>t(task,n,a)-t(task,n,b))[0];
      const a=vals(task,n),b=vals(task,n,best);
      const ratio=median(b)/median(a),paired=b.filter((x,i)=>a[i]<x).length;
      ratios.push(ratio);
      if(ratio>1)wins++;
      pairs+=paired;
      let interval=['',''];
      if(task!=='pixels'){
        const samples=[];
        for(let k=0;k<3125;k++){
          let j=k;const A=[],B=[];
          for(let i=0;i<5;i++,j=Math.floor(j/5)){A.push(a[j%5]);B.push(b[j%5])}
          samples.push(median(B)/median(A));
        }
        samples.sort((a,b)=>a-b);
        interval=[samples[78].toFixed(4),samples[3046].toFixed(4)];
      }
      comparisons.push([task,n,best,median(a).toFixed(4),median(b).toFixed(4),ratio.toFixed(4),task==='pixels'?'':paired,...interval]);
    }
    summary.push([task,`${wins}/${ns.length}`,mul(Math.min(...ratios)),mul(Math.max(...ratios)),
      task==='pixels'?'—':`${pairs}/${5*ns.length}`]);
  }
  for(const key of ['first','pan','zoom'])compare(key,fixed,viewers);
  compare('pixels',fixed,cpu);
  compare('force',live,force);
  compare('live',live,frame);
  compare('submit',live,[...frame,'networkD3']);
  files['comparisons.csv']=csv(comparisons);
  table('Results against the fastest external method',['Endpoint','Median wins','Min ratio','Max ratio','Paired wins'],summary);
  for(const [key,title] of [['first','Browser first frame'],['pan','Pan by 24 pixels'],['zoom','Zoom to 1.08×']]){
    table(title,['Graph','Edges','LargeGraphs','D3','Sigma 3','Sigma 4','Cosmos.gl','Cytoscape.js','vis-network','Previous','Best / LG'],
      fixed.map(n=>[graph(n),sizes.get(n),...[...viewers,'Previous'].map(m=>fmt(t(key,n,m))),
                    mul(Math.min(...viewers.slice(1).map(m=>t(key,n,m)))/t(key,n))]));
  }
  table('Offscreen RGBA image',['Graph','LargeGraphs','Datashader','Matplotlib Agg','R igraph','Best / LG'],
    fixed.map(n=>[graph(n),...cpu.map(m=>fmt(t('pixels',n,m))),mul(Math.min(...cpu.slice(1).map(m=>t('pixels',n,m)))/t('pixels',n))]));
  table('Successive changes to the Skia viewer and input format',
    ['Graph','Previous JSON','New JSON','Packed payload','Typed buffers','Previous / buffers'],
    fixed.map(n=>[graph(n),...['Previous','JSON','Packed',LG].map(m=>fmt(t('pixels',n,m))),mul(t('pixels',n,'Previous')/t('pixels',n))]));
  table('Julia export and opening an HTML file',['Graph','Old export','New export','Old open','New open','Old sum','New sum','Speedup','Old MB','New MB'],
    fixed.map(n=>[graph(n),...['export','open','combined'].flatMap(task=>['Previous','Packed'].map(m=>fmt(t(task,n,m)))),
      mul(t('combined',n,'Previous')/t('combined',n,'Packed')),...['Previous','Packed'].map(m=>(t('html_bytes',n,m)/1e6).toFixed(3))]));
  const caps=read('capacity');
  table('One million vertices and three million links',['Viewer','Single trial (ms)','Outcome'],viewers.map(m=>{
    const r=caps.find(row=>row.method===m);
    return [m,r&&!r.invalid&&!r.error?fmt(r.ms):'—',!r?'No completed trial':r.invalid?'Invalid frame':r.error?(r.error.includes('Target crashed')?'Page crashed':'Error or timeout'):'Frame read back'];
  }));
  table('Computation per force step',['Vertices','LargeGraphs','Moonforce','D3 force','Best matched / LG','ForceAtlas2¹'],
    live.map(n=>[graph(n),...force.map(m=>fmt(t('force',n,m))),mul(Math.min(...force.slice(1).map(m=>t('force',n,m)))/t('force',n)),
      fmt(t('fa2',n,'ForceAtlas2'))]));
  table('Live update per frame',['Vertices','LG + pixels','lightgraph + pixels','Speedup','LG submit','lightgraph submit','networkD3 submit','networkD3 + SVG layout²'],
    live.map(n=>[graph(n),...frame.map(m=>fmt(t('live',n,m))),mul(t('live',n,'Lightgraph')/t('live',n)),
      ...[...frame,'networkD3'].map(m=>fmt(t('submit',n,m))),fmt(t('svg',n,'networkD3'))]));
  const metric=(n,m,k)=>fmt(median(motion.filter(r=>r.n===n&&r.method===m&&r.i).map(r=>r[k])));
  table('Motion checks in pixels',['Vertices','Step 15 LG edge','Moonforce','D3','Step 13 LG edge','lightgraph','LG displacement','lightgraph displacement'],
    live.map(n=>[graph(n),...force.map(m=>metric(n,m,'engineEdge')),...frame.map(m=>metric(n,m,'edge')),...frame.map(m=>metric(n,m,'displacement'))]));
  files['tables.md']='# Benchmark tables\n\nMedians in milliseconds except where indicated. Ratios above 1 favor LargeGraphs. See the [protocol](README.md) for timer boundaries.\n\n'+tables.join('\n')+
    '\n¹ ForceAtlas2 uses different forces. Its native object creation and result conversion are amortized across 12 iterations.\n\n² SVG geometry measurement ends before pixel readback. Compare the submit columns for synchronous command cost only.\n';
  const panel=(heading,task,ns,methods)=>({heading,ns,series:methods.map(method=>({method,values:ns.map(n=>t(task,n,method))}))});
  files['rendering.svg']=chart('Time to render a graph with fixed positions','Median of five trials   /   1,200 × 800 pixels   /   Lower is faster',
    [panel('First frame in Chromium  (ms)','first',pa,viewers),panel('Offscreen RGBA image  (ms)','pixels',pa,cpu),
     panel('First frame vs. D3 Canvas  (ms)','first',pa,[LG,'D3']),panel('Offscreen vs. Datashader  (ms)','pixels',pa,[LG,'datashader'])],
    'Preferential attachment graphs · 3n − 6 edges · linear axes · software WebGL via SwiftShader. See tables for Cora and Facebook.');
  files['motion.svg']=chart('Time to advance a live force layout','Same starting positions and edges   /   12 updates per trial   /   Lower is faster',
    [panel('Force calculation  (ms)','force',live,force),panel('Calculation, drawing and pixel readback  (ms)','live',live,frame)],
    'Random graphs · 2n edges · linear axes · median of five trials. The right panel includes one simulation step per frame.');
  files['changes.svg']=chart('Where rendering time changed','Same layout, viewport and output size   /   Lower is faster',
    [panel('Skia rendering by input format  (ms)','pixels',pa,[LG,'Previous','JSON','Packed']),
     panel('Julia export plus opening the file  (ms)','combined',pa,['Packed','Previous'])],
    'Previous uses the original JSON viewer. The right panel sums two separately timed stages in each trial. Both panels use linear axes.');
  return files;
}

const folder=process.argv[2]||'benchmarks/results/cross';
const outputs=build(name=>readFileSync(join(folder,name+'.jsonl'),'utf8').trim().split('\n').map(line=>JSON.parse(line)),chart);
for(const [file,text] of Object.entries(outputs))writeFileSync(join(folder,file),text);
