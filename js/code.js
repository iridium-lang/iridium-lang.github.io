/* Adds a Copy button to code blocks that opt in (figure.code[data-copy="true"]). */
(function(){
  document.querySelectorAll('figure.code[data-copy="true"]').forEach(function(f){
    var cap=f.querySelector("figcaption"),pre=f.querySelector("pre");
    if(!cap||!pre||!navigator.clipboard)return;
    var b=document.createElement("button");b.type="button";b.className="copy";b.textContent="Copy";
    b.setAttribute("aria-label","Copy code to clipboard");
    b.addEventListener("click",function(){
      navigator.clipboard.writeText(pre.innerText.replace(/\n$/,"")).then(function(){
        b.textContent="Copied";b.classList.add("done");
        setTimeout(function(){b.textContent="Copy";b.classList.remove("done");},1600);
      },function(){b.textContent="Press and hold to copy";});
    });
    cap.appendChild(b);
  });
})();
