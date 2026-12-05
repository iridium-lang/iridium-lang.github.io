(function(){
var r=document.documentElement,t=document.getElementById("theme"),m=document.getElementById("menu"),n=document.getElementById("nav");
try{var s=localStorage.getItem("theme");if(s)r.setAttribute("data-theme",s);}catch(e){}
t.addEventListener("click",function(){
  var d=r.getAttribute("data-theme")==="dark"||(!r.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme: dark)").matches);
  var x=d?"light":"dark";r.setAttribute("data-theme",x);
  try{localStorage.setItem("theme",x);}catch(e){}
});
m.addEventListener("click",function(){
  var o=n.classList.toggle("open");m.setAttribute("aria-expanded",o?"true":"false");m.textContent=o?"Close":"Menu";
});
n.addEventListener("click",function(e){if(e.target.tagName==="A"&&n.classList.contains("open")){n.classList.remove("open");m.textContent="Menu";m.setAttribute("aria-expanded","false");}});
})();
