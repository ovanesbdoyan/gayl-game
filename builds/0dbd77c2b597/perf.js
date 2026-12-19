// Opt-in browser pacing. Nothing is transmitted or stored.
if(new URLSearchParams(location.search).has('perf')){
    const meter = document.createElement('output');
    meter.style.cssText = 'position:fixed;bottom:6px;left:50%;transform:translateX(-50%);padding:4px 9px;background:#141d1cdc;color:#fff6cb;font:12px monospace;border-radius:6px;white-space:nowrap;pointer-events:none;z-index:2147483647';
    document.body.appendChild(meter);
    let prev=0, start=0, frames=[];
    document.addEventListener('visibilitychange',()=>{prev=0;frames=[]});
    function measure(t){
        requestAnimationFrame(measure);
        if(!window.gaylWolf || !document.querySelector('#game-screen') || document.hidden)return;
        if(!prev){prev=start=t;return}
        frames.push(t-prev);
        prev=t;
        if(t-start<3000)return;
        frames.sort((a,b)=>a-b);
        const p95=frames[Math.ceil(.95*frames.length)-1];
        meter.textContent='Браузер · '+(frames.length*1000/(t-start)).toFixed(1)+' FPS · P95 '+Math.round(p95)+' мс';
        frames=[];
        start=t;
    }
    requestAnimationFrame(measure);
}
