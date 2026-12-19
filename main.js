(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* mobile menu — instant toggle */
var toggle=document.querySelector("[data-menu-toggle]");
var menu=document.querySelector("[data-mobile-menu]");
if(toggle&&menu){
  toggle.addEventListener("click",function(){
    var open=menu.hasAttribute("hidden");
    if(open){menu.removeAttribute("hidden");}else{menu.setAttribute("hidden","");}
    toggle.setAttribute("aria-expanded",String(open));
    toggle.setAttribute("aria-label",open?"Close menu":"Open menu");
  });
  menu.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click",function(){
      menu.setAttribute("hidden","");
      toggle.setAttribute("aria-expanded","false");
      toggle.setAttribute("aria-label","Open menu");
    });
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&!menu.hasAttribute("hidden")){
      menu.setAttribute("hidden","");
      toggle.setAttribute("aria-expanded","false");
      toggle.focus();
    }
  });
}
/* active nav highlight */
var links=Array.prototype.slice.call(document.querySelectorAll(".main-nav a[href^='#']"));
var map={};
links.forEach(function(a){map[a.getAttribute("href").slice(1)]=a;});
var sections=Object.keys(map).map(function(id){return document.getElementById(id);}).filter(Boolean);
if("IntersectionObserver" in window&&sections.length){
  var navObs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        links.forEach(function(a){a.classList.remove("active");});
        var a=map[en.target.id]; if(a)a.classList.add("active");
      }
    });
  },{rootMargin:"-40% 0px -55% 0px"});
  sections.forEach(function(s){navObs.observe(s);});
}
/* reveal */
var revealEls=document.querySelectorAll(".reveal");
if(reduced||!("IntersectionObserver" in window)){
  revealEls.forEach(function(el){el.classList.add("in");});
}else{
  var revObs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add("in");revObs.unobserve(en.target);}
    });
  },{threshold:.12});
  revealEls.forEach(function(el){revObs.observe(el);});
}
/* counters — real numbers only */
function animateCount(el){
  var target=parseFloat(el.getAttribute("data-count"));
  var dec=parseInt(el.getAttribute("data-decimal")||"0",10);
  if(reduced){el.textContent=target.toFixed(dec);return;}
  var start=null,dur=1300;
  function step(ts){
    if(!start)start=ts;
    var p=Math.min((ts-start)/dur,1);
    var eased=1-Math.pow(1-p,3);
    el.textContent=(target*eased).toFixed(dec);
    if(p<1)requestAnimationFrame(step);else el.textContent=target.toFixed(dec);
  }
  requestAnimationFrame(step);
}
var counters=document.querySelectorAll("[data-count]");
if("IntersectionObserver" in window){
  var cObs=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){animateCount(en.target);cObs.unobserve(en.target);}
    });
  },{threshold:.5});
  counters.forEach(function(el){cObs.observe(el);});
}else{counters.forEach(animateCount);}
/* FAQ accordion */
document.querySelectorAll(".faq-item > button").forEach(function(btn){
  btn.addEventListener("click",function(){
    var panel=btn.nextElementSibling;
    var open=btn.getAttribute("aria-expanded")==="true";
    document.querySelectorAll(".faq-item > button").forEach(function(b){
      b.setAttribute("aria-expanded","false");
      b.querySelector("span").textContent="+";
      b.nextElementSibling.setAttribute("hidden","");
    });
    if(!open){
      btn.setAttribute("aria-expanded","true");
      btn.querySelector("span").textContent="−";
      panel.removeAttribute("hidden");
    }
  });
});
/* lightbox */
var items=Array.prototype.slice.call(document.querySelectorAll(".g-item"));
var lb=document.getElementById("lightbox");
if(lb&&items.length){
  var img=lb.querySelector("img"),cap=lb.querySelector("figcaption");
  var idx=0,lastFocus=null;
  function show(i){
    idx=(i+items.length)%items.length;
    img.src=items[idx].getAttribute("data-full");
    img.alt=items[idx].querySelector("img").alt;
    cap.textContent=items[idx].getAttribute("data-caption")||"";
  }
  function open(i){
    lastFocus=document.activeElement;
    show(i);
    lb.removeAttribute("hidden");
    document.body.style.overflow="hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close(){
    lb.setAttribute("hidden","");
    document.body.style.overflow="";
    if(lastFocus)lastFocus.focus();
  }
  items.forEach(function(item,i){item.addEventListener("click",function(){open(i);});});
  lb.querySelector(".lb-close").addEventListener("click",close);
  lb.querySelector(".lb-prev").addEventListener("click",function(){show(idx-1);});
  lb.querySelector(".lb-next").addEventListener("click",function(){show(idx+1);});
  lb.addEventListener("click",function(e){if(e.target===lb)close();});
  document.addEventListener("keydown",function(e){
    if(lb.hasAttribute("hidden"))return;
    if(e.key==="Escape")close();
    if(e.key==="ArrowLeft")show(idx-1);
    if(e.key==="ArrowRight")show(idx+1);
  });
}
})();
