const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
let toastTimer;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2800)}
function openModal(id){const el=$("#"+id);el.classList.add("visible");el.setAttribute("aria-hidden","false")}
function closeModal(id){const el=$("#"+id);el.classList.remove("visible");el.setAttribute("aria-hidden","true")}
$("#manualBtn").addEventListener("click",()=>openModal("readingModal"));
$("#alertsBtn").addEventListener("click",()=>toast("No new critical alerts. Demo sensors are online."));
$$("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
$$(".backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id)}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")$$(".backdrop.visible").forEach(m=>closeModal(m.id))});

let limits={phMin:6.5,phMax:8.5,tdsMax:500,turbMax:5};
let readings=[];
function classify(r){let bad=0,warn=0;
 if(r.ph<limits.phMin||r.ph>limits.phMax)bad++;
 if(r.tds>limits.tdsMax)bad++;
 if(r.turbidity>limits.turbMax)bad++;
 // Warning band is 90% of the configured upper limit for TDS/turbidity.
 if(r.tds>limits.tdsMax*.9&&r.tds<=limits.tdsMax)warn++;
 if(r.turbidity>limits.turbMax*.9&&r.turbidity<=limits.turbMax)warn++;
 if(bad) return "Critical"; if(warn) return "Warning"; return "Normal";
}
function refreshStatus(r){
 const vals=[r.ph>=limits.phMin&&r.ph<=limits.phMax,r.tds<=limits.tdsMax,r.turbidity<=limits.turbMax,true];
 const n=vals.filter(Boolean).length, status=classify(r);
 $("#statusCount").textContent=n+"/4";
 $("#normalCount").textContent=status==="Normal"?4:Math.max(0,n-1);
 $("#warningCount").textContent=status==="Warning"?1:0;
 $("#criticalCount").textContent=status==="Critical"?1:0;
 $("#overallValue").textContent=status;
 const ring=status==="Critical"?"conic-gradient(#d87570 0 100%,#e9efea 100%)":status==="Warning"?"conic-gradient(#e1ad63 0 100%,#e9efea 100%)":"conic-gradient(#58a66d 0 100%,#e9efea 100%)";
 $(".status-ring").style.background=ring;
 const note=$("#statusNote");
 note.className="status-note "+(status==="Critical"?"critical-note":status==="Warning"?"warning-note":"");
 note.innerHTML=status==="Normal"?'<span>✓</span><div><b>Water quality is normal</b><small>All displayed parameters are within demo limits.</small></div>':`<span>!</span><div><b>Water quality: ${status}</b><small>Review the readings and treatment status.</small></div>`;
}
function addRow(r,status){
 const tr=document.createElement("tr"), date=new Date().toLocaleString("en-US",{month:"short",day:"2-digit",hour:"2-digit",minute:"2-digit"});
 [date,r.ph.toFixed(1),String(r.tds),r.turbidity.toFixed(1),r.temperature.toFixed(1),r.flow.toFixed(1)].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.appendChild(td)});
 const td=document.createElement("td"),badge=document.createElement("span");badge.className="state "+status.toLowerCase();badge.textContent=status;td.appendChild(badge);tr.appendChild(td);$("#recordRows").prepend(tr);
}
$("#readingForm").addEventListener("submit",e=>{
 e.preventDefault();const f=e.currentTarget;
 const r={ph:+f.ph.value,tds:+f.tds.value,turbidity:+f.turbidity.value,temperature:+f.temperature.value,flow:+f.flow.value};
 const status=classify(r);readings.push({...r,status});addRow(r,status);
 $("#phValue").textContent=r.ph.toFixed(1);$("#tdsValue").innerHTML=`${r.tds} <small>ppm</small>`;$("#tdsMetric").innerHTML=`${r.tds} <small>ppm</small>`;$("#turbValue").innerHTML=`${r.turbidity.toFixed(1)} <small>NTU</small>`;$("#tempValue").innerHTML=`${r.temperature.toFixed(1)} <small>°C</small>`;$("#tempMetric").innerHTML=`${r.temperature.toFixed(1)} <small>°C</small>`;
 $("#lastUpdated").textContent=new Date().toLocaleTimeString();refreshStatus(r);closeModal("readingModal");f.reset();toast(`Reading saved locally. Classification: ${status}.`);
});
$("#settingsForm").addEventListener("submit",e=>{
 e.preventDefault();const f=e.currentTarget;limits={phMin:+f.phMin.value,phMax:+f.phMax.value,tdsMax:+f.tdsMax.value,turbMax:+f.turbMax.value};
 const r={ph:+$("#phValue").textContent,tds:parseFloat($("#tdsValue").textContent),turbidity:parseFloat($("#turbValue").textContent),temperature:parseFloat($("#tempValue").textContent),flow:3.8};refreshStatus(r);closeModal("settingsModal");toast("Demo thresholds updated. Current readings reclassified.");
});
function exportCSV(){const rows=[["Date & time","pH","TDS ppm","Turbidity NTU","Temperature C","Flow L/min","Status"]];$$('#recordRows tr').forEach(tr=>rows.push([...tr.children].map(td=>td.innerText.trim())));const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");const blob=new Blob([csv],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="poultry-water-quality-records.csv";a.click();URL.revokeObjectURL(url);toast("Water quality records exported as CSV.");}
$("#exportBtn").addEventListener("click",exportCSV);$("#historyExport").addEventListener("click",exportCSV);
$("#searchRecords").addEventListener("input",e=>{$$("#recordRows tr").forEach(tr=>tr.style.display=tr.innerText.toLowerCase().includes(e.target.value.toLowerCase())?"":"none")});
$("#period").addEventListener("change",e=>toast(`Showing ${e.target.value.toLowerCase()} trend view. Chart uses illustrative sample data.`));
$("#pumpToggle").addEventListener("click",togglePump);$("#pumpToggle").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();togglePump()}});
function togglePump(){const t=$("#pumpToggle"),on=!t.classList.contains("on");t.classList.toggle("on",on);t.setAttribute("aria-checked",String(on));$("#pumpState").textContent=on?"Active · Demo control":"Inactive · Standby";$("#treatmentPill").textContent=on?"● Pump active":"● Standby";toast(on?"Demo pump switched ON. No physical device is controlled.":"Demo pump switched OFF.");}
$("#treatmentBtn").addEventListener("click",()=>toast("Treatment log preview: no automatic treatment events in this sample."));
$$(".feedback").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();toast(a.dataset.message||"Preview option selected.")}));
$$(".nav").forEach(a=>a.addEventListener("click",()=>{$$(".nav").forEach(n=>n.classList.remove("active"));a.classList.add("active")}));
$("#settingsForm").addEventListener("reset",()=>{});
const settingsLink=[...$$(".nav")].find(a=>a.textContent.includes("Threshold Settings"));
if(settingsLink)settingsLink.addEventListener("click",e=>{e.preventDefault();openModal("settingsModal")});
const reportsLink=[...$$(".nav")].find(a=>a.textContent.includes("Reports"));
if(reportsLink)reportsLink.addEventListener("click",e=>{e.preventDefault();exportCSV()});
