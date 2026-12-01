(function(){
var C=window.SHOP_CONFIG||{},$=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function toast(m){var t=$("toast");t.textContent=m;t.className="toast on";setTimeout(function(){t.className="toast"},2800)}
function show(id,on){$(id).classList.toggle("hide",!on)}
if(!C.SUPABASE_URL||C.SUPABASE_URL.indexOf("http")!==0||!window.supabase){$("msg").textContent="Not connected yet. Add the Supabase URL and key in config.js.";show("msg",true);return}
var db=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
var editing=null,oldImg=null,cache=[],vids={};

db.auth.onAuthStateChange(function(ev,s){var on=!!s;show("login",!on);show("app",on);show("out",on);if(on)setTimeout(loadAll,0)});
$("lf").onsubmit=async function(e){e.preventDefault();
  var r=await db.auth.signInWithPassword({email:$("em").value.trim(),password:$("pw").value});
  $("le").textContent=r.error?"Wrong email or password.":""};
$("out").onclick=function(e){e.preventDefault();db.auth.signOut()};
$("tabs").onclick=function(e){var b=e.target.closest(".chip");if(!b)return;
  [].forEach.call($("tabs").children,function(x){x.setAttribute("aria-pressed",x===b)});
  show("tp",b.dataset.t==="p");show("tv",b.dataset.t==="v");show("ts",b.dataset.t==="s")};
function loadAll(){loadProducts();loadVideos();loadSettings()}

function resize(file){return new Promise(function(res,rej){var im=new Image(),u=URL.createObjectURL(file);
  im.onload=function(){var k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement("canvas");
    c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej(new Error("image"))},"image/jpeg",.82)};
  im.onerror=function(){rej(new Error("Could not read that photo"))};im.src=u})}
async function upload(body,path,type){
  var r=await db.storage.from("media").upload(path,body,{contentType:type,upsert:true});
  if(r.error)throw r.error;return db.storage.from("media").getPublicUrl(path).data.publicUrl}

function resetForm(){editing=null;oldImg=null;$("pf").reset();$("st").checked=true;$("pv").className="th";$("pv").innerHTML="";$("sv").textContent="Add product";show("cx",false);$("pf-t").textContent="Add a product"}
$("ph").onchange=function(){var f=this.files[0];if(f){$("pv").innerHTML='<img src="'+URL.createObjectURL(f)+'" alt="">'}};
$("cx").onclick=resetForm;
$("pf").onsubmit=async function(e){e.preventDefault();var b=$("sv");b.disabled=true;
  try{var url=oldImg,f=$("ph").files[0];
    if(f)url=await upload(await resize(f),"products/"+Date.now()+".jpg","image/jpeg");
    var row={name:$("nm").value.trim(),brand:$("br").value.trim(),description:$("ds").value.trim(),
      price:$("pr").value===""?null:Number($("pr").value),image_url:url||null,in_stock:$("st").checked};
    var r=editing?await db.from("products").update(row).eq("id",editing):await db.from("products").insert(row);
    if(r.error)throw r.error;toast("Saved");resetForm();loadProducts()}
  catch(x){toast("Could not save: "+(x.message||"error"))}
  b.disabled=false};
async function loadProducts(){
  var r=await db.from("products").select("*").order("created_at",{ascending:false});cache=r.data||[];
  $("bd").innerHTML=cache.map(function(p){return p.brand}).filter(function(x,i,a){return x&&a.indexOf(x)===i}).map(function(b){return '<option value="'+esc(b)+'">'}).join("");
  $("pl").innerHTML=cache.length?cache.map(function(p){
    return '<div class="li"><div class="th">'+(p.image_url?'<img src="'+esc(p.image_url)+'" alt="">':"")+'</div><div class="mt"><b>'+esc(p.name)+'</b><br><small>'+
    esc(p.brand)+(p.price!=null?' · ₱'+Number(p.price).toLocaleString("en-PH"):"")+' · '+(p.in_stock?"In stock":"Out of stock")+' · '+(p.visible?"Showing":"Hidden")+'</small></div>'+
    '<div class="ac"><button class="btn ig sm" data-a="e" data-id="'+p.id+'">Edit</button>'+
    '<button class="btn ig sm" data-a="s" data-id="'+p.id+'">'+(p.in_stock?"Mark out of stock":"Mark in stock")+'</button>'+
    '<button class="btn ig sm" data-a="h" data-id="'+p.id+'">'+(p.visible?"Hide":"Show")+'</button>'+
    '<button class="btn ig sm danger" data-a="d" data-id="'+p.id+'">Delete</button></div></div>'}).join(""):'<p class="empty">No products yet. Add your first one above.</p>'}
$("pl").onclick=async function(e){var b=e.target.closest("button");if(!b)return;
  var p=cache.filter(function(x){return x.id===b.dataset.id})[0];if(!p)return;var a=b.dataset.a,r;
  if(a==="e"){editing=p.id;oldImg=p.image_url;$("nm").value=p.name;$("br").value=p.brand;$("ds").value=p.description||"";$("pr").value=p.price==null?"":p.price;$("st").checked=p.in_stock;
    $("pv").innerHTML=p.image_url?'<img src="'+esc(p.image_url)+'" alt="">':"";$("sv").textContent="Save changes";$("pf-t").textContent="Edit product";show("cx",true);window.scrollTo({top:0,behavior:"smooth"});return}
  if(a==="s")r=await db.from("products").update({in_stock:!p.in_stock}).eq("id",p.id);
  if(a==="h")r=await db.from("products").update({visible:!p.visible}).eq("id",p.id);
  if(a==="d"){if(!confirm("Delete "+p.name+"? This cannot be undone."))return;r=await db.from("products").delete().eq("id",p.id)}
  if(r&&r.error)toast("Could not update: "+r.error.message);loadProducts()};

async function loadVideos(){
  var r=await db.from("videos").select("*");vids={};(r.data||[]).forEach(function(v){vids[v.slot]=v});
  var h="";for(var n=1;n<=5;n++){var v=vids[n]||{};
    h+='<div class="vrow panel" data-s="'+n+'"><b>Video '+n+(n===1?" (big tile)":"")+'</b>'+
    '<input class="t" placeholder="Title (e.g. Inside the room)" value="'+esc(v.title)+'">'+
    '<input class="fi" type="file" accept="video/*">'+
    '<input class="u" placeholder="or paste a direct video link (.mp4)" value="'+esc(v.video_url)+'">'+
    '<div class="ac"><button class="btn fb sm" data-a="vs">Save video '+n+'</button><button class="btn ig sm danger" data-a="vd">Remove</button></div></div>'}
  $("vl").innerHTML=h}
$("vl").onclick=async function(e){var b=e.target.closest("button");if(!b)return;
  var row=b.closest(".vrow"),n=Number(row.dataset.s);
  if(b.dataset.a==="vd"){var r=await db.from("videos").delete().eq("slot",n);toast(r.error?r.error.message:"Removed");loadVideos();return}
  b.disabled=true;
  try{var url=row.querySelector(".u").value.trim(),f=row.querySelector(".fi").files[0];
    if(f){if(f.size>52428800)throw new Error("Video is over 50 MB. Compress it first.");
      toast("Uploading video…");url=await upload(f,"videos/slot"+n+"-"+Date.now(),f.type||"video/mp4")}
    if(!url)throw new Error("Choose a video file or paste a link");
    var r2=await db.from("videos").upsert({slot:n,title:row.querySelector(".t").value.trim(),video_url:url,updated_at:new Date().toISOString()},{onConflict:"slot"});
    if(r2.error)throw r2.error;toast("Saved");loadVideos()}
  catch(x){toast(x.message||"Could not save")}
  b.disabled=false};

async function loadSettings(){
  var r=await db.from("settings").select("*").eq("id",1).maybeSingle(),s=r.data||{};
  $("sf").value=s.fb_page||"";$("si").value=s.ig_user||"";$("sa").value=s.address||"";$("sh").value=s.hours||""}
$("ss").onclick=async function(){
  var r=await db.from("settings").upsert({id:1,fb_page:$("sf").value.trim(),ig_user:$("si").value.trim().replace(/^@/,""),address:$("sa").value.trim(),hours:$("sh").value.trim()});
  toast(r.error?r.error.message:"Saved")};
})();
