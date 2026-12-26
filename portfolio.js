// Only manually selected titles and public copy cross this boundary.
function recruiterChoices(rows,learning,certifications,passed){
  const choices=[];
  const add=(category,r)=>choices.push({category,title:r.title});
  for(const r of rows)if(r.status==="Completed")add("Milestone",r);
  const skills=new Set();
  for(const r of learning){
    if(r.status!=="Completed")continue;
    if(r.kind==="lab")add("Lab",r);
    if(r.kind==="skill" && r.level>=1 && r.evidence?.trim() && !skills.has(r.title)){
      add("Skill",r);
      skills.add(r.title);
    }
  }
  for(const r of certifications){
    if(r.kind==="cert"&&r.activation!=="Archived"&&passed(r))add("Certification",r);
    if(r.kind==="activity"&&r.type==="Project milestone"&&r.outcome==="Completed")add("Project",r);
  }
  return choices;
}
function recruiterDocument(items){
  if(items.length>24)throw Error("Choose up to 24 highlights.");
  return {schema:"engineering-1",items:items.map(({category,title,summary})=>{
    const text=title.trim();
    if(!text||text.length>160||summary.length>500)throw Error("Check each public title and summary.");
    if(/https?:|www\.|project[\s_-]*arjuna/i.test(text+" "+summary))throw Error("Remove links and internal app references from public copy.");
    return {category,title:text,summary:summary.trim()};
  })};
}

function preparePortfolio(){
 if(configured&&!state.account)return showAccount();
 const generation=state.generation;
 const certs=state.center?.records||[];
 const choices=recruiterChoices(state.rows,learningRecords(),certs,c=>readiness(c).status==="Passed");
 modal("Recruiter portfolio",`
  <p>Choose finished work to share. Only checked titles and the summaries you write here are included. The résumé is a separate file in the portfolio.</p>
  <p>Leave out employer details, internal URLs and private notes.</p>
  <form id="publicWork">
  ${choices.map((choice,i)=>`<fieldset>
  <label class="check"><input type="checkbox" value="${i}">${escapeText(choice.category+" · "+choice.title)}</label>
  <div hidden><label>Public title<input maxlength="160" value="${escapeText(choice.title)}"></label>
  <label>Recruiter summary<textarea maxlength="500" placeholder="What did you build, and what changed?"></textarea></label></div>
  </fieldset>`).join("")||"<p>Complete a milestone, lab or project, record an assessed skill or pass an exam to add your first highlight.</p>"}
  <div class="actions"><button type="button" id="downloadSelection">Export selected.json</button>
  ${state.account?'<button type="button" id="publishSelection" class="primary">Publish selection</button><button type="button" id="revokeSelection">Unpublish</button>':""}</div>
  <p id="shareResult" role="status"></p></form>`);
 const form=dialog.querySelector("#publicWork");
 const result=form.querySelector("#shareResult");
 const error=dialog.querySelector("#error");
 const boxes=[...form.querySelectorAll("input[type=checkbox]")];
 boxes.forEach(box=>box.onchange=()=>{box.closest("fieldset").querySelector("div").hidden=!box.checked;});
 function collect(){
   if(generation!==state.generation)throw Error("Account changed.");
   return recruiterDocument(boxes.filter(box=>box.checked).map(box=>{
     const group=box.closest("fieldset");
     return {category:choices[box.value].category,title:group.querySelector("div input").value,summary:group.querySelector("textarea").value};
   }));
 }
 form.onsubmit=e=>e.preventDefault();
 form.querySelector("#downloadSelection").onclick=()=>{
   try{
     const doc=collect();
     const a=document.createElement("a");
     a.href=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:"application/json"}));
     a.download="selected.json";
     a.click();
     setTimeout(()=>URL.revokeObjectURL(a.href),5000);
     result.textContent="Save this as site/selected.json in the separate portfolio, then republish that site.";
     error.textContent="";
   }catch(e){error.textContent=e.message;}
 };
 if(!state.account)return;
 const owner=state.account.id;
 const publish=form.querySelector("#publishSelection");
 const revoke=form.querySelector("#revokeSelection");
 publish.disabled=revoke.disabled=true;
 let handle;
 const table=()=>client.from("recruiter_snapshots");
 table().select("handle,document").eq("owner",owner).maybeSingle().then(({data,error:err})=>{
   if(err){error.textContent="Cloud sharing unavailable. Check portfolio.sql. File export still works.";return;}
   handle=data?.handle;
   if(handle)result.textContent="Published "+data.document.items.length+" highlights. Public handle: "+handle+". A new publication replaces the full selection.";
   publish.disabled=false;
   revoke.disabled=!handle;
 });
 async function change(remove){
  try{
   error.textContent="";
   const doc=remove?null:collect();
   if(state.generation!==generation)return;
   if(!remove&&!doc.items.length)throw Error("Choose at least one item.");
   if(!confirm(remove?"Remove the public highlights? The separate résumé stays available.":"Publish these "+doc.items.length+" items for anyone with the portfolio URL? This replaces any previous selection."))return;
   publish.disabled=revoke.disabled=true;
   const query=remove?table().delete().eq("owner",owner).eq("handle",handle):
     handle?table().update({document:doc}).eq("owner",owner).eq("handle",handle):table().insert({owner,document:doc});
   const {data,error:err}=await query.select("handle").single();
   if(err)throw err;
   handle=remove?null:data.handle;
   result.textContent=remove?"Public highlights removed.":"Published. Use this public handle in the portfolio configuration: "+handle;
  }catch(e){error.textContent=e.message;}
  finally{publish.disabled=false;revoke.disabled=!handle;}
 }
 publish.onclick=()=>change(false);
 revoke.onclick=()=>change(true);
}
if(typeof module!=="undefined")module.exports={recruiterChoices,recruiterDocument};
