// Run from an isolated scratch directory containing node_modules and GraphWaGu-main.
const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
const source=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
fs.mkdirSync("public",{recursive:true});
for(const f of ["live.js","host.js","index.html","trial.html","trial.js"])fs.copyFileSync(path.join(__dirname,f),"public/"+f);
fs.copyFileSync(path.join(__dirname,'../../assets/offline-viewer.js'),'public/lg.js');
fs.copyFileSync(path.join(__dirname,'../../assets/force-viewer.js'),'public/force.js');
const base=source('../cross/adapters.js').split("window.measure=")[0];
const graphwagu='GraphWaGu-main/src/webgpu/render.ts';
const adapt=fs.readFileSync(graphwagu,'utf8')
 .replace('width = 800 * devicePixelRatio','width = 1200 * devicePixelRatio')
 .replace('    this.frame();','    // Initial draw deferred until buffers exist')
 .replace('    requestAnimationFrame(this.frame!);\n  }','    // Caller explicitly draws\n  }');
const opt={minify:true,bundle:true,format:'iife',define:{'process.env.NODE_ENV':'"production"'},loader:{'.wgsl':'text'}};
esbuild.build({...opt,stdin:{contents:base+source('extra.js'),resolveDir:process.cwd()},outfile:'public/adapters.js',
  plugins:[{name:'viewport',setup(build){
    build.onLoad({filter:/webgpu\/render\.ts$/},()=>({contents:adapt,loader:'ts'}));
    build.onLoad({filter:/node_frag\.wgsl$/},args=>({contents:fs.readFileSync(args.path,'utf8')
      .replace('distance(position, center) > 0.002','length((position-center)*vec2<f32>(600.0,400.0)) > 2.4'),loader:'text'}));
  }}]}).catch(()=>process.exitCode=1);
