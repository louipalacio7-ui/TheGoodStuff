(function(){
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function toast(m){var t=$("toast");t.textContent=m;t.className="toast on";setTimeout(function(){t.className="toast"},2600)}
var FB=window.FB_PAGE||"",IG=window.IG_USER||"",brand="All";

/* ---- opening + scroll reveal ---- */
var intro=document.getElementById("intro");
if(intro&&getComputedStyle(intro).display==="none"){intro.remove();intro=null}
var ready=!intro,pend=[];
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}})},{threshold:.1,rootMargin:"0px 0px -5% 0px"}):null;
function reveal(list){if(!ready){[].forEach.call(list,function(el){pend.push(el)});return}var k=0;
  [].forEach.call(list,function(el){
    if(!io){el.classList.add("in");return}
    var vis=el.getBoundingClientRect().top<window.innerHeight;
    el.style.setProperty("--d",vis?(Math.min(k++,7)*80)+"ms":"0ms");io.observe(el)})}
var hd=document.querySelector("header"),tick=false,root=document.documentElement;
function onScroll(){if(tick)return;tick=true;requestAnimationFrame(function(){
  var y=window.scrollY||0,max=root.scrollHeight-window.innerHeight;
  root.style.setProperty("--p",max>0?Math.min(1,y/max).toFixed(4):0);root.style.setProperty("--sy",Math.round(y));
  if(hd)hd.classList.toggle("scrolled",y>24);tick=false})}
window.addEventListener("scroll",onScroll,{passive:true});onScroll();

/* ---- age check ---- */
var gate=$("gate");
try{if(sessionStorage.getItem("age18")==="1")gate.hidden=true}catch(e){}
$("yes").onclick=function(){gate.classList.add("out");setTimeout(function(){gate.hidden=true},360);try{sessionStorage.setItem("age18","1")}catch(e){}};

/* ---- videos ---- */
$("vg").onclick=function(e){
  var b=e.target.closest(".vt");if(!b)return;
  var v=b.querySelector("video");
  if(!v){toast("Add a video to this tile in index.html");return}
  v.muted=false;v.controls=true;
  var pr=v.play(),p=b.querySelector(".p");
  if(pr&&pr.then)pr.then(function(){if(p)p.remove()}).catch(function(){v.controls=false;toast("Video file not found: "+(v.getAttribute("src")||"").split("#")[0])});
  else if(p)p.remove()};

/* ---- products: read the cards written in index.html ---- */
var cards=[].slice.call(document.querySelectorAll("#grid .card"));
cards.forEach(function(c){
  var name=(c.querySelector("h3")||{}).textContent||"",sm=c.querySelector("small");
  c._b=c.getAttribute("data-brand")||(sm?sm.textContent:"")||"";
  c._n=name;
  c._t=(name+" "+c._b+" "+((c.querySelector("p")||{}).textContent||"")).toLowerCase();
  var cb=c.querySelector(".cb"),ph=c.querySelector(".ph");
  if(cb){var a=document.createElement("div"),ref=name.replace(/[^A-Za-z0-9_-]+/g,"_").slice(0,60);
    a.className="acts";if(!FB)a.style.gridTemplateColumns="1fr";
    a.innerHTML=(FB?'<a class="btn fb" target="_blank" rel="noopener" href="https://m.me/'+encodeURIComponent(FB)+'?ref='+ref+'">Messenger</a>':"")+'<button class="btn ig" type="button">Instagram</button>';
    cb.appendChild(a)}
  if(ph){
    var im=ph.querySelector("img");
    var fallback=function(){if(im&&im.parentNode)im.remove();if(!ph.querySelector(".blk")){var s=document.createElement("span");s.className="blk";s.textContent=(c._b||name).charAt(0).toUpperCase();ph.insertBefore(s,ph.firstChild)}};
    if(!im)fallback();else{im.addEventListener("error",fallback);if(im.complete&&im.naturalWidth===0)fallback()}
    if(c.classList.contains("out")){var t=document.createElement("span");t.className="tag";t.textContent="Out of stock";ph.appendChild(t)}}
});
function buildChips(){
  var bs=["All"].concat(cards.map(function(c){return c._b}).filter(function(x,i,a){return x&&a.indexOf(x)===i}));
  $("chips").innerHTML=bs.map(function(b){return '<button class="chip" aria-pressed="'+(b===brand)+'" data-b="'+esc(b)+'">'+esc(b)+'</button>'}).join("")}
function filter(){
  var q=$("q").value.trim().toLowerCase(),vis=[];
  cards.forEach(function(c){var ok=(brand==="All"||c._b===brand)&&c._t.indexOf(q)>-1;c.hidden=!ok;if(ok){c.classList.remove("in");vis.push(c)}});
  $("none").hidden=vis.length>0;void $("grid").offsetWidth;reveal(vis)}
$("chips").onclick=function(e){var c=e.target.closest(".chip");if(!c)return;brand=c.dataset.b;buildChips();filter()};
$("q").oninput=filter;
$("grid").onclick=function(e){
  var b=e.target.closest(".ig");if(!b)return;
  var c=b.closest(".card"),txt="Hi! I’m interested in: "+c._n+(c._b?" ("+c._b+")":"");
  try{navigator.clipboard.writeText(txt).then(function(){toast("Copied. Paste it in the chat")},function(){})}catch(x){}
  if(IG)window.open("https://ig.me/m/"+encodeURIComponent(IG),"_blank","noopener");else toast("Add your Instagram in index.html")};

buildChips();
reveal(document.querySelectorAll(".rv"));reveal(cards);
if(intro){setTimeout(function(){ready=true;var p=pend;pend=[];reveal(p)},1700);setTimeout(function(){intro.remove()},3100)}
})();
