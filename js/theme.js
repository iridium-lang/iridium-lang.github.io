/* Theme toggle (every .theme-toggle button on the page). */
(function(){
  var root=document.documentElement,btns=document.querySelectorAll(".theme-toggle");
  function dark(){var a=root.getAttribute("data-theme");return a?a==="dark":matchMedia("(prefers-color-scheme: dark)").matches;}
  function paint(){var d=dark();btns.forEach(function(b){b.textContent=d?"Light theme":"Dark theme";b.setAttribute("aria-pressed",d?"true":"false");});}
  btns.forEach(function(b){b.addEventListener("click",function(){
    var n=dark()?"light":"dark";root.setAttribute("data-theme",n);
    try{localStorage.setItem("theme",n);}catch(e){}
    paint();
  });});
  paint();
})();
