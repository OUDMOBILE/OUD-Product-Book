const KEYS={products:"oud_products_v1",pin:"oud_pin_v1"};
const $=id=>document.getElementById(id);
let products=JSON.parse(localStorage.getItem(KEYS.products)||"null")||[
 {id:crypto.randomUUID(),name:"FLASH-X 120W Charger",model:"OD-CH-5001",category:"Charger",purchase:0,selling:0,notes:"Sample product",image:""},
 {id:crypto.randomUUID(),name:"PRIME-4 Power Bank",model:"OD-PB-980",category:"Power Bank",purchase:0,selling:0,notes:"Sample product",image:""}
];
let currentImage="";
const save=()=>{localStorage.setItem(KEYS.products,JSON.stringify(products));render()};
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
function unlock(){
 const pin=localStorage.getItem(KEYS.pin)||"1234";
 if($("pinInput").value===pin){$("lockScreen").classList.add("hidden");$("app").classList.remove("hidden");$("pinInput").value="";render()}
 else alert("Wrong PIN");
}
$("unlockBtn").onclick=unlock;$("pinInput").addEventListener("keydown",e=>{if(e.key==="Enter")unlock()});
$("lockBtn").onclick=()=>{$("app").classList.add("hidden");$("lockScreen").classList.remove("hidden")};
function render(){
 const q=$("searchInput").value.trim().toLowerCase(),cat=$("categoryFilter").value;
 const cats=[...new Set(products.map(p=>p.category).filter(Boolean))].sort();
 const old=cat;$("categoryFilter").innerHTML='<option value="">All Categories</option>'+cats.map(c=>`<option>${escapeHtml(c)}</option>`).join("");$("categoryFilter").value=old;
 const filtered=products.filter(p=>(!cat||p.category===cat)&&(`${p.name} ${p.model} ${p.category}`.toLowerCase().includes(q)));
 $("productGrid").innerHTML="";
 filtered.forEach(p=>{
  const node=$("productTemplate").content.cloneNode(true),card=node.querySelector(".card"),img=node.querySelector(".product-image");
  img.src=p.image||placeholder(p.name);img.alt=p.name;
  node.querySelector(".category-pill").textContent=p.category;
  node.querySelector(".product-name").textContent=p.name;
  node.querySelector(".model").textContent=p.model||"No model number";
  node.querySelector(".selling-price").textContent=money(p.selling);
  node.querySelector(".purchase-price").textContent=p.purchase?`Purchase: ${money(p.purchase)}`:"";
  card.onclick=()=>openForm(p.id);$("productGrid").appendChild(node);
 });
 $("productCount").textContent=products.length;$("categoryCount").textContent=cats.length;
 $("emptyState").classList.toggle("hidden",filtered.length!==0);
}
function placeholder(name){
 const s=(name||"OUD").slice(0,12).replace(/[<>&"]/g,"");
 return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="100%" height="100%" fill="#e9e9e9"/><text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="70" font-weight="900">OUD</text><text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="26">${s}</text></svg>`)}`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
$("searchInput").oninput=render;$("categoryFilter").onchange=render;
$("addBtn").onclick=()=>openForm();
function openForm(id){
 const p=products.find(x=>x.id===id);
 $("productForm").reset();$("productId").value=p?.id||"";$("formTitle").textContent=p?"Edit Product":"Add Product";
 $("nameInput").value=p?.name||"";$("modelInput").value=p?.model||"";$("categoryInput").value=p?.category||"";
 $("purchaseInput").value=p?.purchase||"";$("sellingInput").value=p?.selling||"";$("notesInput").value=p?.notes||"";
 currentImage=p?.image||"";$("imagePreview").src=currentImage;$("imagePreview").classList.toggle("hidden",!currentImage);
 $("deleteBtn").classList.toggle("hidden",!p);$("productDialog").showModal();
}
$("imageInput").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{currentImage=r.result;$("imagePreview").src=currentImage;$("imagePreview").classList.remove("hidden")};r.readAsDataURL(f)};
$("productForm").onsubmit=e=>{
 e.preventDefault();const id=$("productId").value;
 const item={id:id||crypto.randomUUID(),name:$("nameInput").value.trim(),model:$("modelInput").value.trim(),category:$("categoryInput").value.trim(),purchase:Number($("purchaseInput").value||0),selling:Number($("sellingInput").value||0),notes:$("notesInput").value.trim(),image:currentImage};
 if(id)products=products.map(p=>p.id===id?item:p);else products.unshift(item);
 save();$("productDialog").close();
};
$("deleteBtn").onclick=()=>{const id=$("productId").value;if(confirm("Delete this product?")){products=products.filter(p=>p.id!==id);save();$("productDialog").close()}};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("settingsBtn").onclick=()=>$("settingsDialog").showModal();
$("changePinBtn").onclick=()=>{const p=$("newPinInput").value;if(!/^\d{4,6}$/.test(p))return alert("Enter a 4–6 digit PIN");localStorage.setItem(KEYS.pin,p);$("newPinInput").value="";alert("PIN changed")};
$("exportBtn").onclick=()=>{
 const blob=new Blob([JSON.stringify({app:"OUD Product Book",version:1,exportedAt:new Date().toISOString(),products},null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`OUD-Product-Backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);
};
$("importInput").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.products))throw 0;if(confirm("Current products will be replaced. Continue?")){products=d.products;save();alert("Backup imported")}}catch{alert("Invalid backup file")}};r.readAsText(f)};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
render();