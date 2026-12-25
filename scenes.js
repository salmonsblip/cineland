(() => {
  const tau = 2*Math.PI, {sin,cos} = Math;
  const atlas = [0,1].map(i=>{
    const img = new Image();
    img.src='img/polar-'+i+'.webp';
    return img;
  });
  const sprites = {
    can:[0,100,23,439,1214], orange:[0,598,10,610,610],
    moon:[0,597,622,610,610], star:[1,1684,37,488,618]
  };
  const cuts=[10,340,705,973,1338,1683];
  cuts.slice(1).forEach((x,i)=>sprites[i]=[1,cuts[i],165,x-cuts[i],400]);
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
    function flare(x,y,size){
      c.save(); c.translate(x,y);c.scale(size,size);
      c.fillStyle='#fff'; c.shadowColor='#ef9f50';c.shadowBlur=6;
      c.fill(new Path2D('M0 -1 Q.06 -.05 .78 0 Q.06 .05 0 1 Q-.06 .05 -.78 0 Q-.06 -.05 0 -1'));
      c.restore();
    }
    if(canvas.dataset.scene==='0'){
      const phase=a-.2*sin(a*2)+.55;
      const fruit = p=>{
        const z=sin(p);
        item('orange',300+191*cos(p),180+70*z+16*cos(p),148+50*z,p*2,.87+.13*cos(p*2));
      };
      const near=sin(phase)>0?phase:phase+Math.PI;
      fruit(near+Math.PI);
      item('can',300-18*sin(a),180-7*cos(a),290+21*cos(2*a),.08+.31*cos(a));
      fruit(near);
      for(let i=0;i<34;i++){
        const u=(t+i*.618)%1, p=i*2.4+.22*u+.55*sin(i*7);
        const x=300+(101+184*u)*cos(p),y=175+(50+105*u)*sin(p)+25*u*u;
        const r=(2+i%6)*sin(Math.PI*u);
        const g=c.createRadialGradient(x-.32*r,y-.5*r,0,x,y,r);
        g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffb10199');g.addColorStop(1,'#e34e00');
        c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=g;c.fill();
      }
      flare(300+125*cos(phase),127-74*sin(phase),17*Math.pow(cos(a),8));
    }else if(canvas.dataset.scene==='1'){
      const beat=(1-cos(a))/2;
      item('star',300+53*sin(a),84+9*(1-beat),121+16*(1-beat),a-.62*sin(a),1.2);
      for(let i=0;i<5;i++){
        const p=(t+1-i*.038)%1;
        const k=Math.pow(Math.max(0,cos(tau*p)),2);
        const x=300+((cuts[i]+cuts[i+1])/2-846)*.303;
        const y=233-k*(i%2?79:-52);
        item(i,x,y,121-25*k,k*(i-2)*.25,1-.67*k);
      }
      flare(53+494*t,199+10*sin(a*5),23*Math.pow(sin(a/2),8));
    }else{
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
  Promise.all(atlas.map(img=>img.decode())).then(()=>{
    stills();
    document.querySelectorAll('canvas[data-scene]:not([data-frame])').forEach(canvas=>observer.observe(canvas));
    motion.addEventListener('change',()=>motion.matches?stills():resume());
    document.addEventListener('visibilitychange',resume);
  });
})();