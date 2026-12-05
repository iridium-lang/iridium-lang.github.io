/* Highlights the current section in the "On this page" list while scrolling. */
(function(){
  var links=[].slice.call(document.querySelectorAll(".toc a"));
  if(!links.length||!("IntersectionObserver" in window))return;
  var map={};links.forEach(function(a){map[a.getAttribute("href").slice(1)]=a;});
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){links.forEach(function(a){a.classList.remove("on");});var a=map[e.target.id];if(a)a.classList.add("on");}
    });
  },{rootMargin:"-15% 0px -70% 0px"});
  Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s);});
})();
