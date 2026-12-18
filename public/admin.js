let token = "";
const $ = id => document.getElementById(id);
$("login").addEventListener("click", async () => {
  $("loginMessage").textContent = "Checking…";
  try {
    const r = await fetch("/api/admin/login", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:$("password").value})});
    const d = await r.json(); if(!r.ok) throw new Error(d.error || "Sign in failed.");
    token = d.token; $("loginPanel").hidden = true; $("dataPanel").hidden = false; loadRows();
  } catch(e) { $("loginMessage").textContent = e.message; }
});
$("refresh").addEventListener("click", loadRows);
async function loadRows(){
  $("dataMessage").textContent = "Loading…";
  try{
    const r=await fetch("/api/admin/appointments",{headers:{Authorization:"Bearer "+token}});
    const d=await r.json(); if(!r.ok) throw new Error(d.error || "Could not load requests.");
    $("rows").innerHTML="";
    if(!d.length){$("dataMessage").textContent="No appointment requests yet.";return;}
    $("dataMessage").textContent=`${d.length} latest request(s).`;
    d.forEach(item=>{
      const tr=document.createElement("tr");
      const vals=[new Date(item.created_at).toLocaleString(),item.name,item.phone,item.vehicle,item.service,`${item.preferred_date?new Date(item.preferred_date).toLocaleDateString():"Flexible"} · ${item.preferred_time||""}`];
      vals.forEach(v=>{const td=document.createElement("td");td.textContent=v||"—";tr.appendChild(td)});
      const td=document.createElement("td"),sel=document.createElement("select");
      ["new","contacted","confirmed","completed","cancelled"].forEach(s=>{const o=document.createElement("option");o.value=s;o.textContent=s;o.selected=s===item.status;sel.appendChild(o)});
      sel.addEventListener("change",async()=>{const response=await fetch(`/api/admin/appointments/${item.id}`,{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({status:sel.value})});if(!response.ok){alert("Could not update status.");loadRows();}});
      td.appendChild(sel);tr.appendChild(td);$("rows").appendChild(tr);
    });
  }catch(e){$("dataMessage").textContent=e.message;}
}
