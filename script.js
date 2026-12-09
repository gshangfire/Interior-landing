{
  const esc=v=>String(v).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const $=id=>document.getElementById(id);
  const won=m=>`${Math.round(m).toLocaleString("ko-KR")}만`;

  /* 공사 항목: unit = "평"(전용 평수 곱), "개"(욕실 수 곱), "식"(한 번) — 단가는 만 원, 스탠다드 기준 예시 */
  const PARTS=[
    {k:"철거",c:"부분 공사",unit:"평",p:3,d:"기존 마감재와 붙박이를 걷어내고 폐기물을 정리합니다."},
    {k:"도배",c:"부분 공사",unit:"평",p:7,d:"벽·천장 실크 벽지. 초배 작업과 걸레받이 주변 마감 포함."},
    {k:"바닥",c:"부분 공사",unit:"평",p:12,d:"강마루 기준. 기존 바닥 철거 후 평탄 작업을 함께 합니다."},
    {k:"필름",c:"부분 공사",unit:"평",p:5,d:"방문·문틀·몰딩을 인테리어 필름으로 새것처럼 덮습니다."},
    {k:"조명·전기",c:"부분 공사",unit:"평",p:4.5,d:"LED 매입등·간접등, 스위치·콘센트 교체."},
    {k:"주방",c:"주방·욕실",unit:"식",p:650,d:"상하부장, 상판, 싱크볼·수전, 후드 교체. ㄱ자 3m 기준."},
    {k:"욕실",c:"주방·욕실",unit:"개",p:450,d:"방수부터 타일·도기·수전·천장재까지 욕실 하나 전체."},
    {k:"샷시",c:"전체 리모델링",unit:"평",p:45,d:"발코니·거실·방 창을 이중창으로 교체. 평수 기준 개략 금액."},
    {k:"중문",c:"전체 리모델링",unit:"식",p:180,d:"현관 3연동 슬라이딩 중문, 투명·간살 유리 선택."}
  ];
  const KINDS=[{k:"아파트",m:1},{k:"빌라",m:1.05},{k:"단독주택",m:1.15},{k:"상가·사무실",m:.95}];
  const GRADES=[{k:"기본",m:.85,d:"실용 자재"},{k:"스탠다드",m:1,d:"가장 많이 선택"},{k:"프리미엄",m:1.4,d:"수입 타일·원목 등"}];
  const unitText=p=>p.unit==="평"?`평당 ${p.p}만`:p.unit==="개"?`1개 ${won(p.p)}`:`${won(p.p)}부터`;

  /* 공사 항목 탭 */
  const CATS=["전체",...new Set(PARTS.map(p=>p.c))];
  let cat="전체";
  const tabs=$("tabs"),items=$("items");
  function renderScope(){
    tabs.innerHTML=CATS.map(c=>`<button class="tab" type="button" data-c="${esc(c)}" aria-pressed="${c===cat}">${esc(c)}</button>`).join("");
    items.innerHTML=PARTS.filter(p=>cat==="전체"||p.c===cat).map(p=>`<article class="item"><h3>${esc(p.k)}</h3><p>${esc(p.d)}</p><div class="price"><span>${esc(p.c)}</span><b>${esc(unitText(p))} 원</b></div></article>`).join("");
  }
  tabs.addEventListener("click",e=>{const b=e.target.closest(".tab");if(!b)return;cat=b.dataset.c;renderScope();const f=[...tabs.children].find(x=>x.dataset.c===cat);if(f)f.focus()});
  renderScope();

  /* 상담 가능 상태 */
  function tick(){
    const d=new Date(),h=d.getHours(),day=d.getDay();
    const on=day>=1&&day<=6&&h>=9&&h<18;
    $("live").textContent=on?"지금 상담 가능 · 18시까지":day===0||(day===6&&h>=18)?"오늘은 휴무 · 월요일 9시부터 상담":"상담 시간 외 · 문자 남겨 주세요";
    $("dot").style.background=on?"#2fae5b":"#a39588";
  }
  tick();const timer=setInterval(tick,30000);
  $("yr").textContent=new Date().getFullYear();

  /* 일러스트 반복 요소: 마루 줄눈, 줄자 눈금 */
  const ns="http://www.w3.org/2000/svg";
  const planks=$("planks");
  for(let r=0;r<6;r++){const off=(r*53)%150;for(let x=-off;x<1240;x+=150){const u=document.createElementNS(ns,"use");u.setAttribute("href","#plank");u.setAttribute("x",x+1);u.setAttribute("y",398+r*22);u.setAttribute("opacity",((r*7+x)%3)?".5":"1");planks.appendChild(u)}}
  const lines=document.createElementNS(ns,"g");
  for(let r=1;r<6;r++){const l=document.createElementNS(ns,"line");l.setAttribute("x1",0);l.setAttribute("x2",1240);l.setAttribute("y1",398+r*22);l.setAttribute("y2",398+r*22);l.setAttribute("stroke","#8a5a2e");l.setAttribute("stroke-opacity",".35");lines.appendChild(l)}
  planks.after(lines);
  const ticks=$("ticks");
  for(let x=200;x<=432;x+=8){const l=document.createElementNS(ns,"line");l.setAttribute("x1",x);l.setAttribute("x2",x);l.setAttribute("y1",476);l.setAttribute("y2",x%40===0?486:481);ticks.appendChild(l)}

  /* 견적 계산기 */
  const DEF={kind:"아파트",size:32,baths:2,parts:["철거","도배","바닥","조명·전기","욕실"],grade:"스탠다드",when:"평일 오후",memo:""};
  const KEY="gyeolhouse-quote";
  const clone=o=>JSON.parse(JSON.stringify(o));
  let st=clone(DEF);
  try{const v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&typeof v==="object"){st=Object.assign(st,v);if(!Array.isArray(st.parts))st.parts=clone(DEF.parts)}}catch(e){}

  const chip=(name,type,v,on,sub)=>`<label><input type="${type}" name="${name}" value="${esc(v)}"${on?" checked":""}><span>${esc(v)}${sub?`&nbsp;<small>· ${esc(sub)}</small>`:""}</span></label>`;
  function buildForm(){
    $("kind").innerHTML=KINDS.map(k=>chip("kind","radio",k.k,st.kind===k.k)).join("");
    $("parts").innerHTML=PARTS.map(p=>chip("parts","checkbox",p.k,st.parts.includes(p.k))).join("");
    $("grade").innerHTML=GRADES.map(g=>chip("grade","radio",g.k,st.grade===g.k,g.d)).join("");
    $("size").value=st.size;$("baths").value=st.baths;$("when").value=st.when;$("memo").value=st.memo;
  }
  const num=(v,lo,hi,d)=>{const n=Math.round(Number(v));return Number.isFinite(n)&&v!==""?Math.min(hi,Math.max(lo,n)):d};
  function read(){
    const f=$("form");
    st.kind=(f.querySelector("input[name=kind]:checked")||{}).value||"아파트";
    st.grade=(f.querySelector("input[name=grade]:checked")||{}).value||"스탠다드";
    st.parts=[...f.querySelectorAll("input[name=parts]:checked")].map(i=>i.value);
    st.size=$("size").value;st.baths=$("baths").value;
    st.when=$("when").value;st.memo=$("memo").value;
  }
  function calc(){
    const size=num(st.size,5,120,0),baths=num(st.baths,0,4,0);
    const km=(KINDS.find(k=>k.k===st.kind)||KINDS[0]).m,gm=(GRADES.find(g=>g.k===st.grade)||GRADES[1]).m;
    const rows=PARTS.filter(p=>st.parts.includes(p.k)).map(p=>{
      const q=p.unit==="평"?size:p.unit==="개"?baths:1;
      const basis=p.unit==="평"?`${size}평 × ${p.p}만`:p.unit==="개"?`${baths}개 × ${won(p.p)}`:"1식";
      return {k:p.k,basis,v:p.p*q*km*gm};
    });
    const sum=rows.reduce((a,r)=>a+r.v,0);
    return {size,baths,rows,sum};
  }
  function render(){
    const r=calc();
    $("sheetsub").textContent=`${st.kind} ${r.size||"-"}평 · ${st.grade}`;
    const lo=Math.round(r.sum*.9/10)*10,hi=Math.round(r.sum*1.15/10)*10;
    if(!r.rows.length||r.sum<=0){
      $("total").textContent="항목을 골라 주세요";
      $("per").textContent=r.size?"":"전용 평수를 입력하면 평당 금액도 보여 드려요.";
      $("lines").innerHTML=`<tr class="empty"><td colspan="3">선택한 공사 항목이 없습니다</td></tr>`;
    }else{
      $("total").textContent=`${won(lo)} ~ ${won(hi)} 원`;
      $("per").textContent=r.size?`평당 약 ${won(r.sum/r.size)} 원 · 중간값 ${won(Math.round(r.sum/10)*10)} 원`:`중간값 ${won(Math.round(r.sum/10)*10)} 원`;
      $("lines").innerHTML=r.rows.map(x=>`<tr><td>${esc(x.k)}</td><td>${esc(x.basis)}</td><td>${esc(won(Math.round(x.v)))} 원</td></tr>`).join("");
    }
    const msg=["[결하우스 인테리어 실측 상담 요청]",
      `주거 형태: ${st.kind} ${r.size?r.size+"평":"평수 미정"}${st.parts.includes("욕실")?`, 욕실 ${r.baths}개`:""}`,
      `공사 항목: ${st.parts.length?st.parts.join(", "):"상담 후 결정"}`,
      `자재 등급: ${st.grade}`,
      r.sum>0?`계산기 예상 금액: ${won(lo)} ~ ${won(hi)} 원`:null,
      `희망 연락 시간: ${st.when}`,
      st.memo.trim()?`요청 사항: ${st.memo.trim()}`:null,
      "방문 실측 가능한 날짜를 알려 주세요."].filter(Boolean);
    $("out").textContent=msg.join("\n");
    try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
  }
  const update=()=>{read();render()};
  $("form").addEventListener("input",update);
  $("form").addEventListener("change",update);
  $("form").addEventListener("submit",e=>e.preventDefault());
  $("when").addEventListener("change",update);
  $("memo").addEventListener("input",update);
  $("reset").addEventListener("click",()=>{st=clone(DEF);buildForm();render();$("copied").textContent=""});
  $("copy").addEventListener("click",async()=>{
    const t=$("out").textContent;
    try{await navigator.clipboard.writeText(t);$("copied").textContent="복사했어요. 문자나 메신저에 붙여 넣어 보내 주세요."}
    catch(e){const rg=document.createRange();rg.selectNodeContents($("out"));const s=getSelection();s.removeAllRanges();s.addRange(rg);$("copied").textContent="자동 복사가 막혀 있어요. 선택된 글을 직접 복사해 주세요."}
  });
  buildForm();render();
}
