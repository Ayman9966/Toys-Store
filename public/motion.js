(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = window.gsap;
  const gift = document.querySelector('.gift-float');
  const spark = document.querySelector('.gift-spark');
  if (g) {
    document.documentElement.classList.add('gsap-motion');
    g.from('.hero > div > *', {y:10, opacity:0, duration:.48, stagger:.075, ease:'power2.out', clearProps:'opacity,transform'});
    g.to(gift,{y:-7, rotation:3, duration:2.2, repeat:-1, yoyo:true, ease:'sine.inOut', transformOrigin:'50% 50%'});
    g.to(spark,{opacity:.35,duration:1.6,repeat:-1,yoyo:true,ease:'sine.inOut'});
    window.addEventListener('cart-change',e=>{
      if(e.detail.delta<=0)return;
      const card=[...document.querySelectorAll('.product')].find(x=>x.dataset.id===e.detail.id);
      if(card)g.fromTo(card.querySelector('.qty'),{scale:.93},{scale:1,duration:.35,ease:'back.out(1.7)',clearProps:'transform'});
    });
    window.addEventListener('cart-appear',()=>g.fromTo('#bag',{scale:.85,opacity:.5},{scale:1,opacity:1,duration:.35,clearProps:'transform,opacity'}));
    const seen=new Set();
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;io.unobserve(entry.target);const id=entry.target.dataset.id;if(seen.has(id))continue;seen.add(id);g.from(entry.target,{y:9,opacity:.7,duration:.4,ease:'power2.out',clearProps:'opacity,transform'});}}, {threshold:.12});
      const grid=document.getElementById('products');
      const observe=()=>{io.disconnect();for(const card of grid.children)if(!seen.has(card.dataset.id))io.observe(card);};
      new MutationObserver(observe).observe(grid,{childList:true});observe();
    }
  }
  // Native touch scrolling on phones. Lenis only enhances mouse/trackpad scrolling.
  if(window.Lenis && matchMedia('(pointer:fine)').matches){
    const lenis=new window.Lenis({autoRaf:true,duration:.85,smoothWheel:true,syncTouch:false,prevent:node=>node.closest?.('dialog, nav')!=null});
    window.shopLenis=lenis;
    const dialog=document.getElementById('cart');
    new MutationObserver(()=>{if(dialog.open)lenis.stop();else lenis.start();}).observe(dialog,{attributes:true,attributeFilter:['open']});
  }
})();
