const FOOD_DB = [
  {id:"roti",name:"Whole wheat roti",emoji:"🫓",serving:"1 medium roti",cal:110,p:3.5,c:22,f:1.5},
  {id:"rice",name:"Cooked white rice",emoji:"🍚",serving:"1 cup (158 g)",cal:205,p:4.3,c:45,f:.4},
  {id:"dal",name:"Cooked dal",emoji:"🍲",serving:"1 bowl (180 g)",cal:190,p:11,c:28,f:4},
  {id:"banana",name:"Banana",emoji:"🍌",serving:"1 medium banana",cal:105,p:1.3,c:27,f:.4},
  {id:"apple",name:"Apple",emoji:"🍎",serving:"1 medium apple",cal:95,p:.5,c:25,f:.3},
  {id:"oats",name:"Oats, cooked",emoji:"🥣",serving:"1 bowl (234 g)",cal:166,p:6,c:28,f:3.5},
  {id:"milk",name:"Milk (2%)",emoji:"🥛",serving:"1 cup (240 ml)",cal:122,p:8,c:12,f:5},
  {id:"paneer",name:"Paneer",emoji:"🧀",serving:"100 g",cal:265,p:18,c:4,f:20},
  {id:"egg",name:"Boiled egg",emoji:"🥚",serving:"1 large egg",cal:78,p:6.3,c:.6,f:5.3},
  {id:"chicken",name:"Chicken breast, cooked",emoji:"🍗",serving:"100 g",cal:165,p:31,c:0,f:3.6},
  {id:"curd",name:"Plain curd",emoji:"🥛",serving:"1 bowl (150 g)",cal:92,p:5,c:7,f:4},
  {id:"poha",name:"Poha",emoji:"🍛",serving:"1 plate (200 g)",cal:250,p:5,c:45,f:6},
  {id:"idli",name:"Idli",emoji:"🍘",serving:"2 medium idlis",cal:130,p:4,c:28,f:.6},
  {id:"dosa",name:"Plain dosa",emoji:"🥞",serving:"1 medium dosa",cal:168,p:4,c:28,f:4},
  {id:"samosa",name:"Samosa",emoji:"🥟",serving:"1 medium piece",cal:260,p:5,c:32,f:13},
  {id:"salad",name:"Mixed vegetable salad",emoji:"🥗",serving:"1 bowl (150 g)",cal:70,p:3,c:13,f:1},
  {id:"almonds",name:"Almonds",emoji:"🥜",serving:"10 almonds",cal:70,p:2.5,c:2.5,f:6},
  {id:"peanut",name:"Roasted peanuts",emoji:"🥜",serving:"30 g",cal:170,p:7,c:5,f:14},
  {id:"tofu",name:"Tofu",emoji:"◻️",serving:"100 g",cal:145,p:16,c:3,f:9},
  {id:"rajma",name:"Rajma, cooked",emoji:"🫘",serving:"1 bowl (170 g)",cal:225,p:15,c:40,f:1},
  {id:"paratha",name:"Aloo paratha",emoji:"🫓",serving:"1 medium paratha",cal:290,p:6,c:42,f:11},
  {id:"orange",name:"Orange",emoji:"🍊",serving:"1 medium orange",cal:62,p:1.2,c:15,f:.2}
];
const $ = id => document.getElementById(id);
const todayKey = new Date().toISOString().slice(0,10);
const defaultState = {date:todayKey, meals:[], goals:{cal:2000,p:100,c:250,f:65}, profile:{name:""}};
let state = loadState(), selectedFood = null, toastTimer;
function loadState(){try{const s=JSON.parse(localStorage.getItem("nutriai-state"));return s&&s.date===todayKey?s:{...defaultState,goals:s?.goals||defaultState.goals};}catch{return structuredClone(defaultState)}}
function save(){localStorage.setItem("nutriai-state",JSON.stringify(state))}
function totals(){return state.meals.reduce((t,m)=>{t.cal+=m.cal;t.p+=m.p;t.c+=m.c;t.f+=m.f;return t},{cal:0,p:0,c:0,f:0})}
function num(n){return Math.round(n*10)/10}
function pct(n,g){return Math.min(100,Math.round(n/Math.max(1,g)*100))}
function showToast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300)}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
  const t=totals(),g=state.goals;
  $("calories-total").textContent=Math.round(t.cal);$("protein-total").textContent=num(t.p);$("carbs-total").textContent=num(t.c);$("fat-total").textContent=num(t.f);
  $("calories-remaining").textContent=`${Math.max(0,Math.round(g.cal-t.cal)).toLocaleString()} kcal remaining`;
  $("calorie-percent").textContent=`${Math.round(t.cal/g.cal*100)}%`;
  $("calorie-progress").style.width=pct(t.cal,g.cal)+"%";
  [["protein",t.p,g.p],["carbs",t.c,g.c],["fat",t.f,g.f]].forEach(([id,n,target])=>{$(`${id}-progress`).style.width=pct(n,target)+"%";$(`${id}-target`).textContent=`${target} g`});
  $("recent-meals").innerHTML=state.meals.length?state.meals.slice(-4).reverse().map(mealRow).join(""):'<div class="empty-state">No meals logged yet. Add your first meal to get started.</div>';
  $("all-meals").innerHTML=state.meals.length?state.meals.slice().reverse().map(mealRow).join(""):'<div class="empty-state">Your diary is empty.</div>';
  $("entry-count").textContent=`${state.meals.length} ${state.meals.length===1?"entry":"entries"}`;
  $("coach-preview-text").textContent=coachData().preview;
  $("coach-title").textContent=coachData().title;$("coach-summary").textContent=coachData().summary;
  $("coach-tips").innerHTML=coachData().tips.map(x=>`<div class="tip"><b>✦</b><span>${escapeHtml(x)}</span></div>`).join("");
}
function mealRow(m){return `<div class="meal-row"><span class="meal-emoji">${m.emoji||"🍽️"}</span><div class="meal-info"><strong>${escapeHtml(m.name)}</strong><small>${escapeHtml(m.type)} · ${escapeHtml(m.portionLabel||"1 serving")}</small></div><div class="meal-calories">${Math.round(m.cal)} <small>kcal</small></div><button class="remove-meal" data-remove="${m.id}" aria-label="Remove ${escapeHtml(m.name)}">×</button></div>`}
function coachData(){
 const t=totals(),g=state.goals,remaining=g.cal-t.cal,tips=[];
 let title="Let's build a balanced day.",summary="Log meals to get a nutrition check-in.",preview="Log a meal and your coach will share a helpful, personalized tip.";
 if(state.meals.length){
  title=remaining<0?"You've passed your calorie target.":remaining<g.cal*.2?"You're getting close to your target.":"You're making progress today.";
  summary=`You've logged ${Math.round(t.cal)} kcal out of ${g.cal} kcal. ${Math.max(0,Math.round(remaining))} kcal remain based on your current target.`;
  preview=remaining<0?"You're over your target today—one day doesn't define your progress.":`You've logged ${Math.round(t.cal)} kcal. ${Math.max(0,Math.round(remaining))} kcal remain in today's target.`;
  if(t.p<g.p*.5)tips.push("Protein is still below half your target. Consider adding dal, curd, eggs, tofu, or paneer to a meal.");
  else tips.push("Nice work logging your food. Include a variety of protein, vegetables, and whole grains across the day.");
  if(t.cal>g.cal)tips.push("Your logged calories are above today's target. You can simply return to your usual routine at the next meal.");
  else if(remaining>g.cal*.35)tips.push("There is room left in your target. Choose a satisfying meal or snack rather than skipping food.");
  if(t.c===0)tips.push("No carbohydrates logged yet. Fruit, oats, rice, or roti can help round out meals.");
  else tips.push("Remember to drink water regularly; hydration is not measured by this food diary.");
 } else {tips.push("Start by adding a meal in Food diary. Your check-in will update from your entries.");tips.push("Nutrition values are estimates and can vary with recipe, brand, and serving size.");}
 return {title,summary,preview,tips};
}
function renderFoodResults(query=""){
 const q=query.trim().toLowerCase(),results=FOOD_DB.filter(f=>!q||f.name.toLowerCase().includes(q)||f.id.includes(q)).slice(0,40);
 $("food-results").innerHTML=results.length?results.map(f=>`<button class="food-result ${selectedFood?.id===f.id?"selected":""}" data-food="${f.id}"><span class="meal-emoji">${f.emoji}</span><span class="meal-info"><strong>${escapeHtml(f.name)}</strong><small>${escapeHtml(f.serving)} · P ${f.p}g · C ${f.c}g · F ${f.f}g</small></span><span class="food-kcal">${f.cal}<small> kcal</small></span></button>`).join(""):'<div class="empty-state">No matching food. Try another name or add a custom food.</div>';
}
function chooseFood(f){selectedFood=f;$("selected-food").classList.remove("empty-selected");$("selected-food").innerHTML=`<span class="selected-emoji">${f.emoji||"🍽️"}</span><div><strong>${escapeHtml(f.name)}</strong><p>${escapeHtml(f.serving||"1 serving")}</p></div>`;$("portion").value=1;$("add-meal").disabled=false;updatePreview();renderFoodResults($("food-search").value)}
function updatePreview(){if(!selectedFood)return;const n=Math.max(.25,Number($("portion").value)||1);[["cal", "calories"],["p","protein"],["c","carbs"],["f","fat"]].forEach(([key,id])=>$( `preview-${id}`).innerHTML=`${num(selectedFood[key]*n)} <small>${key==="cal"?"kcal":"g"}</small>`)}
function addMeal(){if(!selectedFood)return;const n=Math.max(.25,Number($("portion").value)||1);state.meals.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name:selectedFood.name,emoji:selectedFood.emoji||"🍽️",type:$("meal-type").value,portionLabel:`${n} serving${n===1?"":"s"}`,cal:selectedFood.cal*n,p:selectedFood.p*n,c:selectedFood.c*n,f:selectedFood.f*n});save();render();showToast(`${selectedFood.name} added to your diary.`);selectedFood=null;$("selected-food").classList.add("empty-selected");$("selected-food").innerHTML='<span class="selected-emoji">🥣</span><div><strong>Select a food</strong><p>Choose an item from the list.</p></div>';$("add-meal").disabled=true;["calories","protein","carbs","fat"].forEach(id=>$(`preview-${id}`).innerHTML=`— <small>${id==="calories"?"kcal":"g"}</small>`);$("portion").value=1}
function go(view){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));window.scrollTo({top:0,behavior:"smooth"});if(view==="food")renderFoodResults($("food-search").value)}
document.addEventListener("click",e=>{
 const nav=e.target.closest("[data-view]");if(nav)go(nav.dataset.view);
 const goBtn=e.target.closest("[data-go]");if(goBtn)go(goBtn.dataset.go);
 const food=e.target.closest("[data-food]");if(food){const f=FOOD_DB.find(x=>x.id===food.dataset.food);if(f)chooseFood(f)}
 const rm=e.target.closest("[data-remove]");if(rm){state.meals=state.meals.filter(m=>m.id!==rm.dataset.remove);save();render();showToast("Food entry removed.")}
 const chip=e.target.closest("[data-search]");if(chip){$("food-search").value=chip.dataset.search;renderFoodResults(chip.dataset.search)}
});
$("food-search").addEventListener("input",e=>renderFoodResults(e.target.value));
$("portion").addEventListener("input",updatePreview);
$("portion-minus").addEventListener("click",()=>{$("portion").value=Math.max(.25,(Number($("portion").value)||1)-.25);updatePreview()});
$("portion-plus").addEventListener("click",()=>{$("portion").value=Math.min(20,(Number($("portion").value)||1)+.25);updatePreview()});
$("add-meal").addEventListener("click",addMeal);
$("toggle-custom").addEventListener("click",()=>$("custom-form").classList.toggle("hidden"));
$("custom-form").addEventListener("submit",e=>{e.preventDefault();const f={id:"custom-"+Date.now(),name:$("custom-name").value.trim(),emoji:"🍽️",serving:"1 custom serving",cal:Number($("custom-calories").value)||0,p:Number($("custom-protein").value)||0,c:Number($("custom-carbs").value)||0,f:Number($("custom-fat").value)||0};if(!f.name)return;FOOD_DB.unshift(f);$("food-search").value=f.name;renderFoodResults(f.name);chooseFood(f);$("custom-form").reset();$("custom-form").classList.add("hidden");showToast("Custom food added. Choose servings and log it.")});
$("goal-form").addEventListener("submit",e=>{e.preventDefault();state.goals={cal:Number($("goal-calories").value),p:Number($("goal-protein").value),c:Number($("goal-carbs").value),f:Number($("goal-fat").value)};save();render();showToast("Daily targets saved.")});
$("bmi-form").addEventListener("submit",e=>{e.preventDefault();const h=Number($("bmi-height").value)/100,w=Number($("bmi-weight").value),bmi=w/(h*h);let range=bmi<18.5?"below the standard adult range":bmi<25?"within the standard adult range":bmi<30?"above the standard adult range":"in the high adult range";$("bmi-result").classList.remove("hidden");$("bmi-result").innerHTML=`<strong>Your BMI: ${bmi.toFixed(1)}</strong><br>This is ${range}. BMI is only a rough screening measure and doesn't account for every factor.`});
$("reset-data").addEventListener("click",()=>{if(confirm("Clear all food entries for today? Your saved goals will stay.")){state.meals=[];save();render();showToast("Today's diary cleared.")}});
$("date-pill").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
$("greeting").textContent=`Good ${new Date().getHours()<12?"morning":new Date().getHours()<18?"afternoon":"evening"} 👋`;
$("goal-calories").value=state.goals.cal;$("goal-protein").value=state.goals.p;$("goal-carbs").value=state.goals.c;$("goal-fat").value=state.goals.f;
render();renderFoodResults();
