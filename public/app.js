(() => {
const $ = (id) => document.getElementById(id);
const STORAGE = "maydan.maps.v1";
const defaults = [
 {id:"starter-desert",name:"ميدان الصحراء",theme:"desert",description:"أطلال رملية ومسارات استكشاف",starter:true},
 {id:"starter-neon",name:"مدينة النيون",theme:"neon",description:"أبراج مضيئة وممرات مستقبلية",starter:true},
 {id:"starter-forest",name:"الغابة المضيئة",theme:"forest",description:"أشجار متوهجة وبلورات",starter:true}
];
const themes = {desert:{label:"الصحراء الذهبية",icon:"⌁"},neon:{label:"مدينة النيون",icon:"✧"},forest:{label:"الغابة المضيئة",icon:"♠"},ice:{label:"وادي الجليد",icon:"❄"}};
let maps = loadMaps();
let selectedMap = maps[0] || defaults[0];
let score = 0, timeLeft = 30, timer = null, running = false;
function loadMaps(){try{const x=JSON.parse(localStorage.getItem(STORAGE));return Array.isArray(x)?x:[]}catch{return []}}
function persist(){localStorage.setItem(STORAGE,JSON.stringify(maps));updateCounts()}
function updateCounts(){$("maps-count").textContent=maps.length;$("best-score").textContent=localStorage.getItem("maydan.best")||"0"}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function show(view){document.querySelectorAll("[id^='view-']").forEach(x=>x.classList.add("hidden"));$("game").classList.add("hidden");const el=$("view-"+view);if(el)el.classList.remove("hidden");document.querySelectorAll(".feature").forEach(b=>b.classList.toggle("active",b.dataset.view===view));if(view==="saved")renderSaved();if(view==="discover")renderDiscover();if(view==="play")renderSelected();updateCounts();el?.scrollIntoView({behavior:"smooth",block:"nearest"})}
function mapCard(m,actionLabel,action){const card=document.createElement("article");card.className="map-card";const art=document.createElement("div");art.className="map-art";art.textContent=themes[m.theme]?.icon||"✦";const h=document.createElement("h3");h.textContent=m.name;const p=document.createElement("p");p.textContent=themes[m.theme]?.label||"ميدان مخصص";const btn=document.createElement("button");btn.className="ghost";btn.textContent=actionLabel;btn.addEventListener("click",()=>action(m));card.append(art,h,p,btn);return card}
function renderSaved(){const list=$("saved-list");list.replaceChildren();if(!maps.length){list.textContent="ما حفظت أي ميدان حتى الآن. أنشئ ميدانك الأول من القائمة.";return}maps.forEach(m=>list.append(mapCard(m,"اختيار الميدان",x=>{selectedMap=x;show("play")})))}
function renderDiscover(){const list=$("discover-list");list.replaceChildren();defaults.forEach(m=>list.append(mapCard(m,"جرّب هذا الميدان",x=>{selectedMap=x;show("play")})))}
function renderSelected(){$("selected-map").textContent="الميدان المختار: "+(selectedMap?.name||"ميدان الصحراء")+" — "+(themes[selectedMap?.theme]?.label||"استكشاف");}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
$("map-form").addEventListener("submit",e=>{e.preventDefault();const name=$("map-name").value.trim();if(!name)return;const theme=$("map-theme").value;const prompt=$("map-prompt").value.trim();const m={id:"map-"+Date.now(),name,theme,description:prompt||themes[theme].label,createdAt:new Date().toISOString()};maps.unshift(m);persist();selectedMap=m;$("map-form").reset();toast("تم حفظ ميدانك على هذا الجهاز");show("saved")});
$("suggest").addEventListener("click",()=>{const ideas=["جزيرة عائمة فيها ثلاث منصات وبلورات زرقاء","مدينة مستقبلية فيها أبراج ومسارات مضيئة","وادي صحراوي فيه أطلال ونقاط استكشاف","غابة ليلية فيها شلال مضيء وممرات سرية"];$("map-prompt").value=ideas[Math.floor(Math.random()*ideas.length)];toast("هذه فكرة تصميم مقترحة")});
$("settings").addEventListener("click",()=>toast("الإعدادات ستضاف في تحديث لاحق"));
$("launch").addEventListener("click",()=>{if(!selectedMap)selectedMap=defaults[0];$("game-map-name").textContent=selectedMap.name;$("view-play").classList.add("hidden");$("game").classList.remove("hidden");resetGame();$("game").scrollIntoView({behavior:"smooth"})});
function renderStats(){$("score").textContent=score;$("time").textContent=timeLeft}
function clearTargets(){$("arena").querySelectorAll(".target").forEach(t=>t.remove())}
function spawn(){if(!running)return;clearTargets();const t=document.createElement("button");t.className="target";t.type="button";t.setAttribute("aria-label","اجمع البلورة");const x=Math.max(0,$("arena").clientWidth-58),y=Math.max(0,$("arena").clientHeight-58);t.style.left=Math.floor(Math.random()*(x+1))+"px";t.style.top=Math.floor(Math.random()*(y+1))+"px";t.addEventListener("click",()=>{if(!running)return;score+=10;renderStats();spawn()},{once:true});$("arena").append(t)}
function finish(){running=false;clearInterval(timer);timer=null;clearTargets();$("hint").hidden=false;$("hint").textContent="انتهت الجولة! نتيجتك "+score+" نقطة.";$("start").disabled=false;const best=Number(localStorage.getItem("maydan.best")||0);if(score>best)localStorage.setItem("maydan.best",String(score));updateCounts()}
function start(){if(running)return;score=0;timeLeft=Number($("game-time")?.value||30);running=true;$("hint").hidden=true;$("start").disabled=true;renderStats();spawn();timer=setInterval(()=>{timeLeft--;renderStats();if(timeLeft<=0)finish()},1000)}
function resetGame(){running=false;clearInterval(timer);timer=null;score=0;timeLeft=Number($("game-time")?.value||30);clearTargets();$("hint").hidden=false;$("hint").textContent="اضغط ابدأ الجولة عندما تكون جاهزًا";$("start").disabled=false;renderStats()}
$("start").addEventListener("click",start);$("reset").addEventListener("click",resetGame);$("leave").addEventListener("click",()=>{resetGame();$("game").classList.add("hidden");show("play")});
renderDiscover();updateCounts();show("create");
})();