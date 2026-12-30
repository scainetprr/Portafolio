/* polish.js — barra de progreso de lectura + revelado de bloques al hacer scroll.
   Sin dependencias externas. El revelado usa comprobacion manual de rectangulos
   (no depende de IntersectionObserver ni requestAnimationFrame) y si algo falla
   el contenido se muestra igual (fail-open). */
(function(){
  try{
    /* ---- Barra de progreso de lectura ---- */
    var bar=document.createElement('div');
    bar.id='pk-progress';
    bar.setAttribute('aria-hidden','true');
    document.body.appendChild(bar);
    var last=0;
    function upd(){
      var now=Date.now();
      if(now-last<60)return; /* throttle ~16fps: suficiente y barato */
      last=now;
      try{
        var d=document.documentElement;
        var max=(d.scrollHeight-d.clientHeight)||1;
        var p=Math.min(1,Math.max(0,d.scrollTop/max));
        bar.style.width=(p*100)+'%';
      }catch(e){}
    }
    window.addEventListener('scroll',upd,{passive:true});
    window.addEventListener('resize',upd,{passive:true});
    upd();

    /* ---- Revelado al hacer scroll (solo donde no exista .rv) ---- */
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce)return;

    var sel='.card,.panel,article,.guide,.grid > *, section';
    var els=document.querySelectorAll(sel);
    var pending=[];
    for(var i=0;i<els.length;i++){
      var el=els[i];
      /* saltar elementos que ya anima la propia pagina (el suyo, un ancestro,
         o si contiene hijos .rv que se animan por separado) */
      if(el.classList.contains('rv')||el.classList.contains('pk-reveal'))continue;
      if(el.closest&&el.closest('.rv'))continue;
      if(el.querySelector&&el.querySelector('.rv'))continue;
      if(el.id==='pk-progress')continue;
      /* no animar contenedores que ocupan casi toda la pantalla */
      if(el.tagName==='SECTION'&&el.offsetHeight>window.innerHeight*0.95)continue;
      el.classList.add('pk-reveal');
      pending.push(el);
    }
    if(!pending.length)return;

    function reveal(el){
      el.classList.add('pk-on');
      var idx=pending.indexOf(el);
      if(idx>=0)pending.splice(idx,1);
    }
    function check(){
      try{
        var vh=window.innerHeight||document.documentElement.clientHeight;
        /* copia: reveal() muta pending */
        var list=pending.slice();
        for(var i=0;i<list.length;i++){
          var el=list[i];
          var r=el.getBoundingClientRect();
          if(r.top<vh*0.92&&r.bottom>0)reveal(el);
        }
        if(!pending.length&&timer){clearInterval(timer);timer=null}
      }catch(e){
        /* si algo falla, mostrar todo el contenido pendiente */
        var all=pending.slice();
        for(var j=0;j<all.length;j++)all[j].classList.add('pk-on');
        pending=[];
        if(timer){clearInterval(timer);timer=null}
      }
    }
    window.addEventListener('scroll',check,{passive:true});
    window.addEventListener('resize',check,{passive:true});
    var timer=setInterval(check,600);
    check();
    /* red de seguridad: a los 3s, cualquier elemento ya visible debe mostrarse */
    setTimeout(check,3000);
  }catch(e){}
})();
