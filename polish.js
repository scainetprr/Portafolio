/* polish.js — barra de progreso de lectura + revelado de bloques al hacer scroll.
   Solo actúa en páginas que NO tienen su propio sistema .rv/.vis (se salta esos
   elementos). Sin dependencias. Si algo falla, el contenido queda visible. */
(function(){
  try{
    /* ---- Barra de progreso de lectura ---- */
    var bar=document.createElement('div');
    bar.id='pk-progress';
    bar.setAttribute('aria-hidden','true');
    document.body.appendChild(bar);
    var tick=false;
    function upd(){
      if(tick)return;tick=true;
      requestAnimationFrame(function(){
        try{
          var d=document.documentElement;
          var max=(d.scrollHeight-d.clientHeight)||1;
          var p=Math.min(1,Math.max(0,d.scrollTop/max));
          bar.style.width=(p*100)+'%';
        }catch(e){}
        tick=false;
      });
    }
    window.addEventListener('scroll',upd,{passive:true});
    window.addEventListener('resize',upd,{passive:true});
    upd();

    /* ---- Revelado al hacer scroll (solo donde no exista .rv) ---- */
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!('IntersectionObserver' in window)||reduce)return;

    var sel='.card,.panel,article,.guide,.grid > *, section';
    var els=document.querySelectorAll(sel);
    var list=[];
    for(var i=0;i<els.length;i++){
      var el=els[i];
      /* saltar elementos que ya anima la propia página (el suyo, un ancestro,
         o si contiene hijos .rv que se animan por separado) */
      if(el.classList.contains('rv')||el.classList.contains('pk-reveal'))continue;
      if(el.closest&&el.closest('.rv'))continue;
      if(el.querySelector&&el.querySelector('.rv'))continue;
      if(el.id==='pk-progress')continue;
      /* no animar contenedores que ocupan casi toda la pantalla */
      if(el.tagName==='SECTION'&&el.offsetHeight>window.innerHeight*0.95)continue;
      list.push(el);
      el.classList.add('pk-reveal');
    }
    if(!list.length)return;
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add('pk-on');
          io.unobserve(e.target);
        }
      });
    },{threshold:.08,rootMargin:'0px 0px -30px 0px'});
    list.forEach(function(el){io.observe(el)});
  }catch(e){}
})();
