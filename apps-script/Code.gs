function setupSheriffSync(){
 const p=PropertiesService.getScriptProperties();
 ["SPREADSHEET_ID","SHEET_NAME","WORKER_URL","SYNC_TOKEN"].forEach(k=>{if(!p.getProperty(k))throw Error("Falta propiedad: "+k)});
 const sh=SpreadsheetApp.openById(p.getProperty("SPREADSHEET_ID")).getSheetByName(p.getProperty("SHEET_NAME"));
 if(!sh)throw Error("No existe la pestaña configurada");
 ensureIdColumn_(sh);
 ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==="syncSheriffLeads").forEach(t=>ScriptApp.deleteTrigger(t));
 ScriptApp.newTrigger("syncSheriffLeads").timeBased().everyMinutes(1).create();
 syncSheriffLeads();
}
function syncSheriffLeads(){
 const sh=SpreadsheetApp.openById(req_("SPREADSHEET_ID")).getSheetByName(req_("SHEET_NAME"));
 if(!sh)throw Error("No existe la pestaña configurada");
 const data=sh.getDataRange().getDisplayValues();if(data.length<2)return;
 const heads=data[0].map(norm_),ix={};heads.forEach((h,i)=>ix[h]=i);
 ["LEAD","NUMERO","PROYECTO","CRM_ID"].forEach(h=>{if(ix[h]===undefined)throw Error("Falta columna "+h)});
 const rows=[],pending=[];
 for(let i=1;i<data.length;i++){
  const a=data[i],get=k=>ix[k]===undefined?"":String(a[ix[k]]||"").trim();
  const name=get("LEAD"),phone=get("NUMERO").replace(/\D/g,""),project=project_(get("PROYECTO"));
  if(!name||phone.length<10||phone.length>15||!project)continue;
  let id=get("CRM_ID");if(!id){id=Utilities.getUuid();pending.push({row:i+1,col:ix.CRM_ID+1,id});}
  rows.push({crm_id:id,name,email:get("CORREO"),phone,project,sheet_status:get("ESTATUS"),source_date:get("FECHA"),follow_up:get("SEGUIMIENTO")});
 }
 pending.forEach(x=>sh.getRange(x.row,x.col).setValue(x.id));
 if(!rows.length)return;
 const res=UrlFetchApp.fetch(req_("WORKER_URL").replace(/\/$/,"")+"/internal/sheets-sync",{method:"post",contentType:"application/json",headers:{Authorization:"Bearer "+req_("SYNC_TOKEN")},payload:JSON.stringify({rows}),muteHttpExceptions:true});
 if(res.getResponseCode()<200||res.getResponseCode()>=300)throw Error("Worker HTTP "+res.getResponseCode()+": "+res.getContentText().slice(0,250));
}
function ensureIdColumn_(sh){const n=Math.max(1,sh.getLastColumn()),h=sh.getRange(1,1,1,n).getDisplayValues()[0].map(norm_);if(!h.includes("CRM_ID"))sh.getRange(1,n+1).setValue("CRM_ID");}
function req_(k){const v=PropertiesService.getScriptProperties().getProperty(k);if(!v)throw Error("Configura "+k);return v;}
function norm_(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().trim();}
function project_(s){const x=norm_(s);return x.includes("KUNKU")?"Kunkú":x.includes("KIRAN")?"Kiran":"";}
