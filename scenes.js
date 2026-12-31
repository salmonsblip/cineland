(() => {
  const tau = 2*Math.PI, {sin,cos} = Math;
  const atlas = [0,1].map(i=>{
    const img = new Image();
    const file='img/polar-'+i+'.webp';
    img.src=window.cehMedia ? cehMedia(file) : file;
    img.dataset.original=file;
    return img;
  });
  const sprites = {
    can:[0,100,23,439,1214], orange:[0,598,10,610,610],
    moon:[0,597,622,610,610], star:[1,1684,37,488,618]
  };
  function render(canvas,t) {
    const c=canvas.getContext('2d'), a=t*tau;
    c.setTransform(canvas.width/600,0,0,canvas.height/360,0,0);
    c.clearRect(0,0,600,360);
    function item(id,x,y,h,r=0,w=1){
      const [sheet,l,b,sw,sh]=sprites[id], width=h*sw/sh*w;
      c.save(); c.translate(x,y); c.rotate(r);
      c.drawImage(atlas[sheet],l,b,sw,sh,-width/2,-h/2,width,h);
      c.restore();
    }
    {
      const angle=-.32+.25*sin(a), p=a+.65;
      item('moon',300-68*cos(a),180+13*sin(a),249+49*cos(a),.33*sin(a));
      const ring=front=>{
        c.save();c.translate(300,180);c.rotate(angle);
        const g=c.createLinearGradient(-245,0,245,0);
        ['#442792','#ff8045','#fff5a8','#7954fb','#151352'].forEach((v,i)=>g.addColorStop(i/4,v));
        c.strokeStyle=g;c.lineWidth=front?4:2;
        c.beginPath();c.ellipse(0,0,246,64,0,front?0:Math.PI,front?Math.PI:tau);c.stroke();
        if((sin(p)>0)===front) item('orange',246*cos(p),64*sin(p),40+19*sin(p),a);
        c.restore();
      };
      ring(false);
      item('can',300+70*cos(a),180-16*sin(a),240+51*sin(a),.28+.57*cos(a));
      ring(true);
      for(let i=0;i<8;i++)item('star',300+(i%2?1:-1)*(151+i*12),71+((i*73)%238)+22*cos(a+i),22+15*sin(a+i),a+i);
    }
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Set();
  let raf, last=-100;
  function tick(now){
    raf=0;
    if(document.hidden||motion.matches||!active.size)return;
    if(now-last>32){
      for(const canvas of active)render(canvas,(now%4800)/4800);
      last=now;
    }
    raf=requestAnimationFrame(tick);
  }
  function resume(){
    if(!raf)raf=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries) e.isIntersecting?active.add(e.target):active.delete(e.target);
    resume();
  });
  const stills=()=>document.querySelectorAll('canvas[data-scene]').forEach(canvas=>{
    render(canvas,Number(canvas.dataset.frame??.45));
  });
  Promise.all(atlas.map(img=>img.decode().catch(()=>{img.src=img.dataset.original;return img.decode()}))).then(()=>{
    stills();
    document.querySelectorAll('canvas[data-scene]:not([data-frame])').forEach(canvas=>observer.observe(canvas));
    motion.addEventListener('change',()=>motion.matches?stills():resume());
    document.addEventListener('visibilitychange',resume);
  });
})();