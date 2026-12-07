/* The pointing hand on the line-scale menu. On the homepage it follows the scroll;
   elsewhere it rests on the section marked aria-current. */
(function(){
  'use strict';
  var mark=document.querySelector('.line .mark');
  if(!mark) return;
  /* the pointing hand */
  var FONT='"Noto Sans Symbols 2","Apple Symbols","Segoe UI Symbol",sans-serif', HAND='\u261D\uFE0E';
  function draw(){
    var st=getComputedStyle(mark), px=parseFloat(st.fontSize), r=Math.max(2,window.devicePixelRatio||1);
    var o=document.createElement('canvas'), W=o.width=o.height=Math.ceil(px*3*r), g=o.getContext('2d',{willReadFrequently:true});
    g.font=(px*r)+'px '+FONT; g.fillStyle=st.color; g.fillText(HAND,px*r*.7,px*r*2);
    var d=g.getImageData(0,0,W,W).data, t=W,b=0,l=W,rt=0,x,y;
    for(y=0;y<W;y++) for(x=0;x<W;x++) if(d[(y*W+x)*4+3]>100){ if(y<t)t=y; if(y>b)b=y; if(x<l)l=x; if(x>rt)rt=x; }
    if(b<=t) return;
    var sum=0,n=0; for(y=t;y<t+3*r;y++) for(x=0;x<W;x++) if(d[(y*W+x)*4+3]>100){sum+=x;n++}
    var w=rt-l+1, h=b-t+1;
    mark.width=w; mark.height=h; mark.getContext('2d').drawImage(o,l,t,w,h,0,0,w,h);
    mark.style.width=(w/r)+'px'; mark.style.height=(h/r)+'px'; mark.style.marginLeft=(-(sum/n-l)/r)+'px';
  }
  draw();
  if(document.fonts) document.fonts.load('40px "Noto Sans Symbols 2"','\u261D').then(draw,draw);
  addEventListener('resize',draw); matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);

  var scale=document.querySelector('.scale'), links=[].slice.call(scale.querySelectorAll('a'));
  var home=document.body.classList.contains('home');

  function centre(a){ return a.getBoundingClientRect().left-scale.getBoundingClientRect().left+a.getBoundingClientRect().width/2; }
  function place(){
    if(!home){
      var cur=scale.querySelector('a[aria-current]');
      if(cur) mark.style.left=centre(cur)+'px'; else mark.style.display='none';
      return;
    }
    var max=document.documentElement.scrollHeight-innerHeight, bar=document.querySelector('.bar').offsetHeight;
    var stops=links.map(function(a){
      var s=document.getElementById(a.hash.slice(1));
      return Math.min(max,Math.max(0,s.getBoundingClientRect().top+scrollY-bar));
    });
    stops[0]=0;
    var y=scrollY+1, i=0; while(i<stops.length-1 && y>=stops[i+1]) i++;
    var t=i<stops.length-1 ? (y-stops[i])/Math.max(1,stops[i+1]-stops[i]) : 0;
    var x0=centre(links[i]), x1=links[i+1]?centre(links[i+1]):x0;
    mark.style.left=(x0+(x1-x0)*Math.min(1,Math.max(0,t)))+'px';
    links.forEach(function(a,k){ k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'); });
  }
  if(home) addEventListener('scroll',place,{passive:true});
  addEventListener('resize',place); addEventListener('load',place); place();
  if(document.fonts) document.fonts.ready.then(place);
})();
