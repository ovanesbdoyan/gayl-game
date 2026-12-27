// Wolf Mouth Lab · window.startMouth(fraction => ...). The existing engine
// owns WebGL, while only the laboratory PCK is mounted, in a private MEMFS.
(() => {
  'use strict';
  let start;
  async function gunzip(bytes) {
    if (bytes[0] !== 31 || bytes[1] !== 139) return bytes; // HTTP already decoded
    if (!globalThis.DecompressionStream) return window.fflate.gunzipSync(bytes);
    const stream = new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function checked(source, size, sha) {
    const bytes=await gunzip(source);
    if (size && bytes.length !== size) throw Error('Incomplete download');
    if (sha && globalThis.crypto?.subtle) {
      const actual = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      if (btoa(String.fromCharCode(...actual)) !== sha) throw Error('Invalid block');
    }
    return bytes;
  }

  async function packet(name,size,sha,cache) {
    if (cache) {
      const hit=await cache.match(name).catch(()=>null);
      if (hit && hit.headers.get('X-GAYL-SHA256') === sha) {
        try {return await checked(new Uint8Array(await hit.arrayBuffer()),size,sha);}
        catch (_) {await cache.delete(name).catch(()=>{});}
      }
    }
    for (let n=0;n<3;n++) {
      if (n) await new Promise(done=>setTimeout(done,450*n));
      const request = new URL(name);
      if (sha) request.searchParams.set('v',sha);
      const controller = new AbortController();
      const stop=setTimeout(()=>controller.abort(), n ? 60000 : 35000);
      try {
        const response=await fetch(request,{credentials:'omit',cache:n?'reload':'default',signal:controller.signal});
        if (!response.ok) throw Error('HTTP '+response.status);
        const payload = new Uint8Array(await response.arrayBuffer());
        const bytes=await checked(payload,size,sha);
        if (cache) cache.put(name,new Response(payload,{headers:{'X-GAYL-SHA256':sha}})).catch(()=>{});
        return bytes;
      } catch (e) {
        if (n===2) throw Error(request.pathname.split('/').pop()+' · '+e.message);
      } finally {clearTimeout(stop);}
    }
  }

  // Preserve the public 143 build's signed-off WebAssembly blocks and
  // cache keys. Feed the compiler in order with a bounded lookahead.
  async function compile({blocks},credit,ios) {
    let cache;
    try {if (globalThis.crypto?.subtle && globalThis.caches) cache=await caches.open('gayl-blocks-v1');}
    catch (_) {}
    let next=0;
    const queue=[];
    const body=new ReadableStream({
      async pull(out) {
        while (queue.length<(ios?2:4) && next<blocks.length) {
          const b=blocks[next++];
          queue.push(packet(b.name,b.size,b.sha,cache).then(bytes=>({bytes}),error=>({error})));
        }
        const {bytes,error}=await queue.shift();
        if (error) throw error;
        out.enqueue(bytes);
        credit(bytes.length);
        if (!queue.length && next===blocks.length) out.close();
      }
    });
    const response=new Response(body,{headers:{'Content-Type':'application/wasm'}});
    return WebAssembly.compileStreaming ? WebAssembly.compileStreaming(response) : WebAssembly.compile(await response.arrayBuffer());
  }

  async function launch(progress) {
    const canvas=document.getElementById('game');
    if (!(canvas instanceof HTMLCanvasElement)) throw Error('Missing canvas #game');
    const runtime=window.MouthRuntime;
    if (!runtime) throw Error('Load runtime.js before engine.js');
    const {spec,Godot,gaylIOS}=runtime;
    let total=0;
    progress(0);
    const add=n=>progress(total+=n);
    const packURL=new URL('mouth.pck.gz',location.href).href;
    const [compiled,pack]=await Promise.all([
      compile(spec.wasm,n=>add(.78*n/spec.wasm.size),gaylIOS),
      packet(packURL,spec.packSize,spec.packSHA).then(bytes=>{add(.17);return bytes;})
    ]);
    const fit=()=>{
      const rect=canvas.getBoundingClientRect();
      if (rect.width<1 || rect.height<1) return;
      const ratio=Math.min(devicePixelRatio || 1, gaylIOS ? 2 : Infinity);
      const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);
      if (canvas.width!==w) canvas.width=w;
      if (canvas.height!==h) canvas.height=h;
    };
    fit();
    const resize=globalThis.ResizeObserver ? new ResizeObserver(fit) : null;
    resize?.observe(canvas);
    window.addEventListener('resize',fit);
    const module = await new Promise((done,fail)=>Godot({
      thisProgram:'index',noExitRuntime:false,
      locateFile: filename=>new URL(filename.replace(/^godot\.audio\./,'index.audio.'),spec.root).href,
      instantiateWasm(imports,ready) {
        WebAssembly.instantiate(compiled,imports).then(instance=>ready(instance,compiled)).catch(fail);
        return {};
      }
    }).then(done,fail));
    await module.initFS([]);
    module.initConfig({
      canvas,focusCanvas:false,canvasResizePolicy:0,
      locale:(navigator.language || 'en').replace('-','_'),
      virtualKeyboard:false,persistentDrops:false,godotPoolSize:4,
      onExit:()=>{resize?.disconnect();window.removeEventListener('resize',fit);}
    });
    module.copyToFS('index.pck',pack.buffer);
    progress(.98);
    module.callMain(['--main-pack','index.pck','--rendering-method','gl_compatibility','--audio-driver','Dummy']);
    progress(1);
  }
  window.startMouth=(progress=()=>{})=>start??=launch(progress);
})();
