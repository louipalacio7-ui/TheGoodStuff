(function(){
var C=window.SHOP_CONFIG||{},S={},PRODUCTS=[],VIDEOS=[],shown=[],shownV=[],brand="All";
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function toast(m){var t=$("toast");t.textContent=m;t.className="toast on";setTimeout(function(){t.className="toast"},2200)}
var intro=document.getElementById("intro");
if(intro&&getComputedStyle(intro).display==="none"){intro.remove();intro=null}
var ready=!intro,pend=[];
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}})},{threshold:.1,rootMargin:"0px 0px -5% 0px"}):null;
function reveal(list){if(!ready){[].forEach.call(list,function(el){pend.push(el)});return}var k=0;[].forEach.call(list,function(el){
  if(!io){el.classList.add("in");return}
  var vis=el.getBoundingClientRect().top<window.innerHeight;
  el.style.setProperty("--d",vis?(Math.min(k++,7)*80)+"ms":"0ms");io.observe(el)})}
var hd=document.querySelector("header"),tick=false,root=document.documentElement;
function onScroll(){if(tick)return;tick=true;requestAnimationFrame(function(){
  var y=window.scrollY||0,max=root.scrollHeight-window.innerHeight;
  root.style.setProperty("--p",max>0?Math.min(1,y/max).toFixed(4):0);root.style.setProperty("--sy",Math.round(y));
  if(hd)hd.classList.toggle("scrolled",y>24);tick=false})}
window.addEventListener("scroll",onScroll,{passive:true});onScroll();
var gate=$("gate");
try{if(sessionStorage.getItem("age18")==="1")gate.hidden=true}catch(e){}
$("yes").onclick=function(){gate.classList.add("out");setTimeout(function(){gate.hidden=true},360);try{sessionStorage.setItem("age18","1")}catch(e){}};

var DEMO_P=[{name:"Sample pod kit",brand:"Brand A",description:"Demo item. Connect Supabase to show your real products.",price:null,in_stock:true},
{name:"Sample disposable",brand:"Brand B",description:"Demo item.",price:null,in_stock:true},
{name:"Sample juice 30ml",brand:"Brand C",description:"Demo item.",price:null,in_stock:false}];
var DEMO_V=["Inside the room","New arrivals","Flavor picks","Devices","Customer favorites"].map(function(t){return{title:t,video_url:"demo"}});

async function load(){
  var ok=C.SUPABASE_URL&&C.SUPABASE_URL.indexOf("http")===0&&window.supabase;
  if(!ok){PRODUCTS=DEMO_P;VIDEOS=DEMO_V;return}
  try{
    var db=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
    var r=await Promise.all([
      db.from("products").select("*").eq("visible",true).order("created_at",{ascending:false}),
      db.from("videos").select("*").order("slot"),
      db.from("settings").select("*").eq("id",1).maybeSingle()]);
    PRODUCTS=r[0].data||[];VIDEOS=r[1].data||[];S=r[2].data||{};
  }catch(e){PRODUCTS=[];VIDEOS=[]}
}

function renderVideos(){
  var box=$("vg");shownV=VIDEOS.filter(function(x){return x.video_url}).slice(0,5);
  if(!shownV.length){box.style.display="none";return}
  box.style.display="";
  box.innerHTML=shownV.map(function(x,i){
    return '<button class="vt" data-i="'+i+'" aria-label="Play video: '+esc(x.title||"video")+'">'+
    (x.video_url!=="demo"?'<video src="'+esc(x.video_url)+'#t=0.1" muted playsinline preload="metadata"></video>':"")+
    '<div class="p"><i></i></div><span>'+esc(x.title||"")+'</span></button>'}).join("");
}
$("vg").onclick=function(e){
  var b=e.target.closest(".vt");if(!b)return;
  var el=b.querySelector("video");
  if(el){el.muted=false;el.controls=true;el.play();var p=b.querySelector(".p");if(p)p.remove()}
  else toast("Demo tile: the owner adds real videos in the admin page")};

function renderChips(){
  var bs=["All"].concat(PRODUCTS.map(function(p){return p.brand}).filter(function(x,i,a){return x&&a.indexOf(x)===i}));
  $("chips").innerHTML=bs.map(function(b){return '<button class="chip" aria-pressed="'+(b===brand)+'" data-b="'+esc(b)+'">'+esc(b)+'</button>'}).join("");
}
$("chips").onclick=function(e){var c=e.target.closest(".chip");if(!c)return;brand=c.dataset.b;renderChips();render()};
$("q").oninput=render;

function card(p,i){
  var fb=S.fb_page||C.FB_PAGE,ref=String(p.name).replace(/[^A-Za-z0-9_-]+/g,"_").slice(0,60);
  var img=p.image_url?'<img src="'+esc(p.image_url)+'" alt="'+esc(p.name)+'" loading="lazy">':'<span class="blk">'+esc((p.brand||p.name).charAt(0).toUpperCase())+'</span>';
  var price=(p.price!=null&&p.price!=="")?'<b class="pr">₱'+Number(p.price).toLocaleString("en-PH")+'</b>':"";
  var tag=p.in_stock===false?'<span class="tag">Out of stock</span>':"";
  var a=(fb?'<a class="btn fb" target="_blank" rel="noopener" href="https://m.me/'+encodeURIComponent(fb)+'?ref='+ref+'">Messenger</a>':"")+'<button class="btn ig" data-i="'+i+'">Instagram</button>';
  return '<article class="card"><div class="ph">'+img+tag+'</div><div class="cb"><small>'+esc(p.brand)+'</small><h3>'+esc(p.name)+'</h3>'+
    (p.description?'<p>'+esc(p.description)+'</p>':"")+price+'<div class="acts"'+(fb?"":' style="grid-template-columns:1fr"')+'>'+a+'</div></div></article>';
}
function render(){
  var q=$("q").value.trim().toLowerCase();
  shown=PRODUCTS.filter(function(p){return (brand==="All"||p.brand===brand)&&((p.name||"")+" "+(p.brand||"")+" "+(p.description||"")).toLowerCase().indexOf(q)>-1});
  $("grid").innerHTML=shown.length?shown.map(card).join(""):'<div class="empty">No products to show yet. Check back soon.</div>';
  reveal($("grid").querySelectorAll(".card"));
}
$("grid").onclick=function(e){
  var b=e.target.closest(".ig");if(!b)return;
  var p=shown[b.dataset.i],ig=S.ig_user||C.IG_USER,txt="Hi! I’m interested in: "+p.name+(p.brand?" ("+p.brand+")":"");
  try{navigator.clipboard.writeText(txt).then(function(){toast("Copied. Paste it in the chat")},function(){})}catch(x){}
  window.open("https://ig.me/m/"+encodeURIComponent(ig),"_blank","noopener")};

function renderFooter(){
  var ig=S.ig_user||C.IG_USER;
  $("ft").innerHTML='<strong>Showcase room</strong><br>'+(S.address?esc(S.address)+'<br>':"")+(S.hours?esc(S.hours)+'<br>':"")+
  'For adults 18+ only.'+(ig?'<br><a href="https://www.instagram.com/'+encodeURIComponent(ig)+'/" target="_blank" rel="noopener">Follow @'+esc(ig)+' on Instagram</a>':"");
}
reveal(document.querySelectorAll(".rv"));
if(intro){setTimeout(function(){ready=true;var p=pend;pend=[];reveal(p)},1700);setTimeout(function(){intro.remove()},3100)}
load().then(function(){renderVideos();renderChips();render();renderFooter()});
})();
