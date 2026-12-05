/* Mobile menu: toggle, close on link tap, Escape, or when the window grows to desktop width. */
(function(){
  var m=document.getElementById("menu"),p=document.getElementById("panel");
  if(!m||!p)return;
  function set(o){p.classList.toggle("open",o);m.setAttribute("aria-expanded",o?"true":"false");m.textContent=o?"Close":"Menu";}
  m.addEventListener("click",function(){set(!p.classList.contains("open"));});
  p.addEventListener("click",function(e){if(e.target.closest("a"))set(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&p.classList.contains("open")){set(false);m.focus();}});
  matchMedia("(min-width: 961px)").addEventListener("change",function(q){if(q.matches)set(false);});
})();
