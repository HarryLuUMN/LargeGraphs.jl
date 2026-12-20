require.config({baseUrl:new URL("/",document.baseURI).href});
document.addEventListener('DOMContentLoaded',()=>{
  const local=JSON.stringify(JSON.stringify(new URL('/duckdb/',document.baseURI).href)).slice(1,-1);
  for(const el of document.querySelectorAll('script[type="application/vnd.jupyter.widget-state+json"]')){
    if(!el.textContent.includes('@duckdb/duckdb-wasm'))continue;
    const remote=String.raw`\"https://cdn.jsdelivr.net/npm/\".concat(k$,\"@\").concat(E$,\"/dist/\")`;
    const state=JSON.parse(el.textContent);
    for(const {state:model} of Object.values(state.state)){
      if(model._esm&&'background_color' in model)model.background_color='#ffffff';
    }
    el.textContent=JSON.stringify(state).replaceAll(remote,local).replaceAll(remote.replace('k$','dq').replace('E$','hq'),local);
  }
});
