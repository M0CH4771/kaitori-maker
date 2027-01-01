/* UI-only workspace arrangement; existing CSV, pricing, sync, render and export code is unchanged. */
(() => {
  const root = document.getElementById("buylistMakerView");
  const control = document.getElementById("buylistControl");
  const preview = document.getElementById("pagesContainer");
  const bar = root?.querySelector(".studio-workbar");
  if (!root || !control || !preview || !bar || root.dataset.refreshReady) return;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {const node=document.createElement(tag); if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;};
  function makeButton(label, cls, action) {const b=el("button",cls,label);b.type="button";b.addEventListener("click",action);return b;}
  const original = {
    grid:$("studioInput"), design:$("studioDesign"), editor:$("cardEditorPanel"),
    settingsLabel:control.querySelector(".settings-section-label"),
    panelHead:control.querySelector(".panel-heading"),
    metrics:control.querySelector(".workflow-summary"),
    advanced:$("pageSplitSelect")?.closest("details"),
    template:control.querySelector(".template-manager"),
    images:$("imageStatusPanel"), csvReport:$("csvImportReport"),
    anomaly:$("buylistAnomalyReport"), saveActions:bar.querySelector(".studio-save-actions")
  };
  if(Object.values(original).some(x=>!x)) return;
  let stage = 1, confirmed = false, resizeScheduled = false;
  function scheduleResize(){if(resizeScheduled)return;resizeScheduled=true;requestAnimationFrame(()=>{resizeScheduled=false;window.dispatchEvent(new Event("resize"));});}
  const steps=el("nav","refresh-step-nav");
  steps.setAttribute("aria-label","買取表の作成手順");
  const names=[["CSV・基本設定","読み込みと店舗情報"],["デザイン設定","用紙と見本"],["商品・書き出し","掲載確認と保存"]];
  const stepButtons=names.map((name,i)=>{
    const b=makeButton("", "refresh-step",()=>setStage(i+1,true));
    b.dataset.refreshStep=String(i+1);
    b.append(el("span","refresh-step-no",String(i+1)),el("span","refresh-step-label",name[0]),el("small","refresh-step-sub",name[1]));
    steps.append(b);return b;
  });
  const barTop=el("div","refresh-bar-top");
  barTop.append(steps);
  const stateBox=el("div","refresh-state-box");
  stateBox.innerHTML='<span class="refresh-kicker">作業状態</span><span class="refresh-state" role="status">CSVを読み込んで開始</span>';
  barTop.append(stateBox);
  bar.prepend(barTop);
  // Presentation only: the existing save-state node (same id, same setSaveState writer) joins the step bar
  // so the panel heading row above the form can be removed.
  const saveState=$("saveStateIndicator");
  if(saveState){saveState.classList.add("refresh-save-state");barTop.append(saveState);}
  original.panelHead.querySelector("p")?.replaceChildren("CSVと見た目を整え、掲載商品を確認してから書き出します。");
  original.panelHead.classList.add("refresh-workspace-title");
  bar.append(original.metrics);
  original.metrics.classList.add("refresh-metrics");

  const stageSections=names.map((n,i)=>{
    const s=el("section","refresh-stage");
    s.dataset.refreshStagePanel=String(i+1);
    s.setAttribute("aria-label",n[0]);
    const hd=el("div","refresh-stage-heading");
    hd.append(el("p","refresh-kicker","STEP 0"+(i+1)),el("h2","",n[0]));
    s.append(hd);control.append(s);return s;
  });
  function intro(sec,text){sec.querySelector(".refresh-stage-heading").append(el("p","refresh-stage-intro",text));}
  intro(stageSections[0],"CSVを読み込んで、タイトル・日付・ロゴを決めます。時間のあるときに手動で調整できます。");
  intro(stageSections[1],"用紙・配色・文字・価格の配置を決めます。右の見本は架空商品だけで表示します。");
  intro(stageSections[2],"表で商品・単価・募集枚数・掲載状態を確認。読み込み済みの画像や価格の異常もここから確認できます。");

  const layoutGroup=$("layoutSelect")?.closest(".control-group");
  if(layoutGroup) {
    const layoutPanel=el("div","refresh-layout-panel");
    const layoutsHeader=el("div","refresh-section-heading");
    layoutsHeader.append(el("h3","","用紙・レイアウト"),el("p","","既存の5形式から選択"));
    layoutPanel.append(layoutsHeader,layoutGroup);
    stageSections[1].append(layoutPanel);
  }
  original.settingsLabel.remove();
  original.grid.querySelectorAll("label .step").forEach(x=>x.remove());
  original.grid.classList.add("refresh-input-grid");
  stageSections[0].append(original.grid,original.csvReport);

  original.design.open=true;
  const designGrid=original.design.querySelector(".design-settings-grid");
  if(designGrid){
    const blocks=Array.from(designGrid.children);
    if(blocks.length>1){
      const adjustment=el("details","refresh-design-adjustments");
      adjustment.append(el("summary","","詳細調整｜文字・色・透かし・価格ラベル"));
      const adjGrid=el("div","refresh-adjustment-grid");
      blocks.slice(1).forEach(x=>adjGrid.append(x));
      adjustment.append(adjGrid);
      designGrid.append(adjustment);
    }
  }
  original.advanced.querySelector("summary")?.replaceChildren("ページ分割・商品順");
  stageSections[1].append(original.design,original.advanced,original.template);

  original.editor.open=true;
  original.editor.querySelector(".card-editor-help")?.replaceChildren("価格・募集枚数・掲載状態は表から直接編集。↑↓で掲載グループ内の順を変更できます。");
  const tableList=$("cardEditorList");
  if(tableList){
    const frame=el("div","refresh-table-scroll");
    frame.tabIndex=0;
    frame.setAttribute("aria-label","商品編集表。横にスクロールできます");
    const th=el("div","refresh-table-head");
    ["画像","カード名","掲載グループ","種別","状態A","状態A-","募集枚数","強化","掲載","並び順"].forEach(x=>th.append(el("span","",x)));
    tableList.before(frame);
    frame.append(th,tableList);
    frame.before(el("p","refresh-scroll-hint","横にスワイプして価格・枚数を編集できます。スマホでは画像・カード名を固定表示します。"));
  }
  stageSections[2].append(original.images,original.anomaly,original.editor);
  const confirmation=el("div","refresh-confirm");
  const confirmCopy=el("div","refresh-confirm-copy");
  confirmCopy.append(el("strong","","掲載内容を確認したら出力へ"),el("p","","この操作は出力確認です。正式価格の確定・共有同期・外部送信は行いません。"));
  const confirm=makeButton("掲載内容を確認してプレビュー", "refresh-primary",()=>{if(readCount("buylistVisibleCount")<1)return;confirmed=true;setStage(3,true);});
  confirm.id="refreshConfirmPreview";
  confirmation.append(confirmCopy,confirm);
  stageSections[2].append(confirmation);

  function addActions(sec,prev,next){const g=el("div","refresh-stage-actions");if(prev)g.append(makeButton("戻る","refresh-secondary",()=>setStage(prev,true)));if(next)g.append(makeButton("次へ："+names[next-1][0],"refresh-primary",()=>setStage(next,true)));sec.append(g);}
  addActions(stageSections[0],0,2);addActions(stageSections[1],1,3);

  const side=el("aside","refresh-side");
  side.id="refreshSide";
  side.setAttribute("aria-label","作業の概要とデザイン見本");
  // The former "今の作業" card repeated the four counters already shown in the step bar; the design sample
  // (which reflects title/date/theme/layout live) is shown beside both STEP1 and STEP2 instead.
  const proofSide=el("section","refresh-side-card refresh-proof-panel");
  proofSide.dataset.refreshStagePanel="1 2";
  proofSide.innerHTML='<div class="refresh-proof-head"><div><p class="refresh-kicker">DESIGN SAMPLE</p><h2>デザイン見本</h2></div><span class="refresh-proof-tag">架空商品</span></div><p class="refresh-muted">配色・文字・用紙の見え方を確認できます。正式な商品画像と掲載ページは確認後に表示します。</p><div class="refresh-proof-stage"><div class="refresh-proof"><div class="refresh-proof-title"><span>TCK</span><strong>高価買取表</strong><i>01</i></div><div class="refresh-proof-grid"></div><div class="refresh-proof-footer"><span>デザイン見本</span><b>更新日未設定</b></div></div></div><div class="refresh-proof-meta"><span id="refreshProofTheme">—</span><strong id="refreshProofLayout">—</strong></div>';
  side.append(proofSide);root.insertBefore(side,preview);
  // On narrow screens the gallery is long; provide a direct sample shortcut.
  // Sticky (CSS, <=959px) toggle between the form and the design sample. Navigation only; the sample is a
  // separate synthetic DOM, never the mounted export artwork.
  [stageSections[0],stageSections[1]].forEach(sec=>{
    const jump=makeButton("デザイン見本を見る","refresh-secondary refresh-proof-jump",()=>proofSide.scrollIntoView({block:"start",behavior:"instant"}));
    jump.setAttribute("aria-controls","refreshSide");
    sec.append(jump);
  });
  proofSide.append(makeButton("設定に戻る","refresh-secondary refresh-proof-jump",()=>stageSections[Math.min(stage,2)-1].scrollIntoView({block:"start",behavior:"instant"})));
  const proof=proofSide.querySelector(".refresh-proof"), proofGrid=proofSide.querySelector(".refresh-proof-grid");
  const out=el("section","refresh-output-top");
  out.id="refreshOutputTop";
  out.setAttribute("aria-label","確認済みプレビューと書き出し");
  const outputTitle=el("div","refresh-output-title");
  outputTitle.append(el("p","refresh-kicker","STEP 03 / OUTPUT"),el("h2","","掲載内容のプレビュー"),el("p","refresh-muted","公開・共有は行いません。実際のページを確認し、既存のPNG・ZIP・PDF書き出しをお使いください。"));
  const outBack=makeButton("商品表に戻る","refresh-secondary",()=>{confirmed=false;setStage(3,true)});
  const outTools=el("div","refresh-output-tools");
  outTools.append(outBack,original.saveActions);
  // Busy state is owned by setExportControlsBusy() in kaitori-app.js (disables [data-export-action], sets
  // body[data-export-busy]); this only mirrors it as text for assistive tech.
  const busyNote=el("span","refresh-busy-note","");
  busyNote.setAttribute("role","status");busyNote.setAttribute("aria-live","polite");
  outTools.prepend(busyNote);
  out.append(outputTitle,outTools);root.insertBefore(out,preview);
  function syncBusy(){const busy=document.body.dataset.exportBusy==="true";out.setAttribute("aria-busy",String(busy));busyNote.textContent=busy?"書き出し中です。完了するまで他の書き出しはできません。":"";}
  new MutationObserver(syncBusy).observe(document.body,{attributes:true,attributeFilter:["data-export-busy"]});
  syncBusy();

  function readCount(id){const match=String($(id)?.textContent||"").match(/\d+/);return match?Number(match[0]):0;}
  function readText(id){return $(id)?.textContent?.trim()||"—";}
  function syncSummary(){
    root.querySelectorAll("[data-refresh-value]").forEach(n=>n.textContent=readText(n.dataset.refreshValue));
    const visible=readCount("buylistVisibleCount");
    confirm.disabled=visible<1;
    stateBox.querySelector(".refresh-state").textContent=confirmed&&stage===3?readText("buylistPageCount")+"をプレビュー中":visible>0?visible+"件を掲載予定":"CSVを読み込んで開始";
  }
  const layoutMap={
    portrait_3x2:[3,2,false],
    portrait_6x5:[6,5,false],
    portrait_10x6:[10,6,false],
    landscape_10x3:[10,3,true],
    landscape_15x4:[15,4,true]
  };
  let lastProofKey = "";
  function refreshProof(){
    const layout=$("layoutSelect"),theme=$("themeSelect");
    if(!layout||!theme)return;
    const spec=layoutMap[layout.value]||layoutMap.portrait_6x5;
    const option=theme.selectedOptions[0]?.textContent?.trim()||"既存デザイン";
    const chosen=Array.from($("themePickerGallery")?.querySelectorAll(".theme-picker-option")||[]).find(n=>n.dataset.theme===theme.value)?.querySelector(".theme-picker-preview-sheet");
    const computed=(selector,prop,fallback)=>{
      const node=chosen?.querySelector(selector);
      if(!node)return fallback;
      const value=getComputedStyle(node)[prop];return value&&value!=="rgba(0, 0, 0, 0)"?value:fallback;
    };
    const values={
      header:computed(".header-area","backgroundColor","#282421"),
      headerInk:computed(".theme-picker-preview-title","color","#fffaf0"),
      price:computed(".card-price-container","backgroundColor","#9c2838"),
      priceInk:computed(".card-price-text","color","#fff"),
      background:chosen?getComputedStyle(chosen).backgroundColor:"#f5f0e5",
      frame:computed(".card-item","backgroundColor","#fffdf9"),
      title:$("titleInput")?.value||"高価買取表",
      date:$("dateInput")?.value||"更新日未設定",
      names:$("cardNameDisplaySelect")?.value!=="hide",
      priceMode:$("priceColorModeSelect")?.value,
      priceColor:$("priceColorInput")?.value
    };
    const key=JSON.stringify([layout.value,theme.value,values]);
    if(key===lastProofKey)return;lastProofKey=key;
    proof.classList.toggle("is-landscape",spec[2]);
    Object.entries({"header":values.header,"header-ink":values.headerInk,"price":values.price,"price-ink":values.priceInk,"paper":values.background,"card":values.frame}).forEach(([k,v])=>proof.style.setProperty("--proof-"+k,v));
    const count=spec[0]*spec[1],cols=spec[0];
    proof.classList.toggle("is-dense",count>=30);
    proof.style.setProperty("--proof-rows",String(spec[1]));
    proof.style.setProperty("--proof-columns",String(cols));
    proof.querySelector(".refresh-proof-title strong").textContent=values.title;
    proof.querySelector(".refresh-proof-footer b").textContent=values.date;
    proofGrid.replaceChildren(...Array.from({length:count},(_,i)=>{
      const c=el("div","refresh-proof-product"),art=el("div","refresh-proof-art",count>=30?"":("SAMPLE "+String(i+1).padStart(2,"0")));
      art.style.setProperty("--sample-accent",["#ded4c2","#bcc8ce","#d6bdc0","#c0cbb9"][i%4]);
      c.append(art);
      if(values.names)c.append(el("small","refresh-proof-name",count>=30?("商品"+String(i+1).padStart(2,"0")):("架空カード "+String(i+1).padStart(2,"0"))));
      c.append(el("strong","refresh-proof-price","¥"+(12000+i*250).toLocaleString("ja-JP")));
      if(values.priceMode==="custom"&&values.priceColor)c.lastChild.style.color=values.priceColor;
      return c;
    }));
    $("refreshProofTheme").textContent=option;
    $("refreshProofLayout").textContent=layout.selectedOptions[0]?.textContent?.trim()||"—";
  }
  function setStage(next,scroll){
    if(!Number.isInteger(next)||next<1||next>3)return;
    if(next!==3)confirmed=false;
    stage=next;root.dataset.refreshStage=String(stage);root.dataset.refreshPhase=confirmed&&stage===3?"output":"edit";
    stepButtons.forEach((b,i)=>{const on=i+1===stage;b.setAttribute("aria-pressed",String(on));if(on)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");});
    root.querySelectorAll("[data-refresh-stage-panel]").forEach(s=>{s.hidden=!String(s.dataset.refreshStagePanel).split(/\s+/).map(Number).includes(stage);});
    preview.toggleAttribute("inert",!confirmed);
    if(confirmed)preview.removeAttribute("aria-hidden");else preview.setAttribute("aria-hidden","true");
    syncSummary();refreshProof();scheduleResize();
    if(scroll){const target=confirmed&&stage===3?out:bar;requestAnimationFrame(()=>window.scrollTo({top:Math.max(0,target.getBoundingClientRect().top+window.scrollY-(confirmed&&stage===3?150:12)),behavior:"instant"}));}
  }
  function invalidate(){if(confirmed){confirmed=false;setStage(3,false);}}
  // Any explicit editing input invalidates the presentation confirmation;
  // the original application continues to render and save its own draft.
  ["change","input"].forEach(type=>{
    control.addEventListener(type,e=>{if(!e.target.closest("#cardEditorSearchInput"))invalidate();refreshProof();});
    document.querySelector(".store-profile-bar")?.addEventListener(type,invalidate);
    $("officialBaselinePanel")?.addEventListener(type,invalidate);
  });
  let snapshot="";
  const observer=new MutationObserver(()=>{
    const next=["buylistLoadedCount","buylistVisibleCount","buylistPageCount"].map(readText).join("|");
    if(snapshot&&next!==snapshot)invalidate();
    snapshot=next;syncSummary();
  });
  ["buylistLoadedCount","buylistVisibleCount","buylistPageCount","buylistImageIssueCount"].forEach(id=>{const n=$(id);if(n)observer.observe(n,{childList:true,characterData:true,subtree:true});});
  let proofTick=0;
  if($("themePickerGallery")){
    new MutationObserver(()=>{cancelAnimationFrame(proofTick);proofTick=requestAnimationFrame(()=>{lastProofKey="";refreshProof();});}).observe($("themePickerGallery"),{childList:true,subtree:true});
  }
  root.dataset.refreshReady="true";
  setStage(1,false);
})();
