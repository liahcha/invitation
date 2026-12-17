import{u as de,i as z,r,h as K,j as e,T as he,a as me,b as ue,c as q,p as pe,g as ge,d as be,e as xe,f as _e,s as Y,k as ve}from"./useToast-41xdXyaE.js";import{D as je,B as x,c as fe}from"./mockApi-9zmwqVev.js";function Q(t){const i=t==null?"":String(t);return/[",\r\n]/.test(i)?`"${i.replace(/"/g,'""')}"`:i}function ye(t,i){return`\uFEFF${[t.map(Q).join(","),...i.map(b=>b.map(Q).join(","))].join(`\r
`)}`}function ke(t,i,g){const b=ye(i,g),n=new Blob([b],{type:"text/csv;charset=utf-8;"}),_=URL.createObjectURL(n),d=document.createElement("a");d.href=_,d.download=t,document.body.appendChild(d),d.click(),document.body.removeChild(d),setTimeout(()=>URL.revokeObjectURL(_),1e3)}function l(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ne(t){const i=new Date().toLocaleString("ko-KR"),g=t.guestbookRows.map(n=>{const _=l(n[1]),d=l(n[2]),v=l(n[3]),N=String(n[n.length>=7?6:4]??"visible");return`<article class="gb-card ${N==="hidden"?"is-hidden":""}">
        <div class="gb-head"><strong>${d}</strong> ${N==="hidden"?'<span class="badge">숨김</span>':""}<time>${_}</time></div>
        <p>${v}</p>
      </article>`}).join(`
`),b=t.rsvpRows.map(n=>`<tr>
        <td>${l(n[3])}</td>
        <td>${n[2]==="groom"?"신랑측":"신부측"}</td>
        <td>${l(n[4])}</td>
        <td>${l(n[5])}</td>
        <td>${l(n[6]??"-")}</td>
        <td>${l(n[7]??"-")}</td>
        <td>${l(n[8]??"")}</td>
      </tr>`).join(`
`);return`<!doctype html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${l(t.coupleTitle)} · 방명록 &amp; RSVP 아카이브</title>
<style>
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Pretendard", sans-serif; background: #FAF8F5; color: #262320; line-height: 1.65; }
  .wrap { max-width: 860px; margin: 0 auto; padding: 32px 20px 64px; }
  header { text-align: center; padding-bottom: 24px; border-bottom: 1px solid #E8E2DA; }
  .kicker { font-size: 12px; letter-spacing: 0.2em; color: #8A7B6C; margin: 0 0 8px; }
  h1 { margin: 0 0 6px; font-size: 24px; }
  .sub { margin: 0; font-size: 14px; color: #686058; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; margin: 24px 0; }
  .stat { background: #FFF; border: 1px solid #E8E2DA; border-radius: 12px; padding: 14px; text-align: center; }
  .stat span { display: block; font-size: 12px; color: #686058; }
  .stat strong { font-size: 22px; }
  h2 { margin: 36px 0 14px; font-size: 18px; }
  .gb-card { background: #FFF; border: 1px solid #E8E2DA; border-radius: 12px; padding: 16px; margin-bottom: 10px; }
  .gb-card.is-hidden { opacity: 0.55; }
  .gb-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 14px; }
  .gb-head time { margin-left: auto; font-size: 12px; color: #8A7B6C; }
  .gb-card p { margin: 0; white-space: pre-wrap; font-size: 15px; }
  .badge { font-size: 11px; padding: 2px 6px; border-radius: 999px; background: #F4E4E2; color: #B44A3C; }
  .table-wrap { overflow-x: auto; background: #FFF; border: 1px solid #E8E2DA; border-radius: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #ECE7E0; text-align: left; white-space: nowrap; }
  th { background: #FAF8F5; color: #686058; font-weight: 600; }
  footer { margin-top: 40px; text-align: center; font-size: 12px; color: #8A7B6C; }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <p class="kicker">WEDDING ARCHIVE · GOOGLE DRIVE (${l(t.driveFolderName)})</p>
      <h1>${l(t.coupleTitle)}</h1>
      <p class="sub">${l(t.ceremonyLabel)} · ${l(t.venueName)}</p>
    </header>

    <section class="stats">
      <div class="stat"><span>총 응답</span><strong>${t.summary.rsvpTotal}</strong></div>
      <div class="stat"><span>참석</span><strong>${t.summary.attendCount}</strong></div>
      <div class="stat"><span>불참</span><strong>${t.summary.absentCount}</strong></div>
      <div class="stat"><span>총 참석 인원</span><strong>${t.summary.headTotal}</strong></div>
      <div class="stat"><span>신랑측 / 신부측</span><strong>${t.summary.headGroom} / ${t.summary.headBride}</strong></div>
      <div class="stat"><span>식사 인원</span><strong>${t.summary.mealCount}</strong></div>
      <div class="stat"><span>방명록</span><strong>${t.summary.guestbookCount}</strong></div>
    </section>

    <section>
      <h2>💌 방명록 축하 메시지 (${t.guestbookRows.length})</h2>
      ${g||'<p class="sub">등록된 방명록이 없습니다.</p>'}
    </section>

    <section>
      <h2>📋 RSVP 참석 명단 (${t.rsvpRows.length})</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>이름</th><th>구분</th><th>참석</th><th>인원</th><th>식사</th><th>연락처</th><th>메모</th></tr>
          </thead>
          <tbody>
            ${b||'<tr><td colspan="7">등록된 응답이 없습니다.</td></tr>'}
          </tbody>
        </table>
      </div>
    </section>

    <footer>저장 시각: ${l(i)} · Google Drive "${l(t.driveFolderName)}" 폴더 보관용</footer>
  </div>
</body>
</html>`}function Ce(t,i){const g=new Blob([t],{type:"text/html;charset=utf-8;"}),b=URL.createObjectURL(g),n=document.createElement("a");n.href=b,n.download=i,document.body.appendChild(n),n.click(),document.body.removeChild(n),setTimeout(()=>URL.revokeObjectURL(b),1e3)}const Se="_page_193s4_1",Le="_loginCard_193s4_7",Ae="_kicker_193s4_16",we="_title_193s4_24",$e="_desc_193s4_31",Re="_mockBanner_193s4_37",Be="_mockToggle_193s4_45",Ee="_mockHint_193s4_53",Te="_loginForm_193s4_58",Fe="_label_193s4_64",Ie="_input_193s4_69",De="_searchInput_193s4_70",Me="_select_193s4_71",Ge="_error_193s4_80",He="_sessionNote_193s4_86",Ve="_container_193s4_93",We="_header_193s4_98",Oe="_headerTitle_193s4_108",Pe="_refreshed_193s4_114",Ue="_headerActions_193s4_120",ze="_driveBanner_193s4_126",Ke="_summaryGrid_193s4_136",qe="_statCard_193s4_149",Ye="_statLabel_193s4_160",Qe="_statValue_193s4_165",Je="_ratioCard_193s4_171",Xe="_ratioLabels_193s4_179",Ze="_ratioBar_193s4_186",es="_ratioGroom_193s4_194",ss="_ratioBride_193s4_198",ts="_tabs_193s4_202",as="_tab_193s4_202",ns="_tabActive_193s4_219",rs="_panel_193s4_225",os="_toolbar_193s4_233",is="_tableWrap_193s4_244",ls="_table_193s4_244",cs="_emptyCell_193s4_268",ds="_gbList_193s4_274",hs="_gbRow_193s4_280",ms="_gbHidden_193s4_293",us="_gbMain_193s4_297",ps="_gbMeta_193s4_301",gs="_hiddenBadge_193s4_316",bs="_gbMsg_193s4_324",s={page:Se,loginCard:Le,kicker:Ae,title:we,desc:$e,mockBanner:Re,mockToggle:Be,mockHint:Ee,loginForm:Te,label:Fe,input:Ie,searchInput:De,select:Me,error:Ge,sessionNote:He,container:Ve,header:We,headerTitle:Oe,refreshed:Pe,headerActions:Ue,driveBanner:ze,summaryGrid:Ke,statCard:qe,statLabel:Ye,statValue:Qe,ratioCard:Je,ratioLabels:Xe,ratioBar:Ze,ratioGroom:es,ratioBride:ss,tabs:ts,tab:as,tabActive:ns,panel:rs,toolbar:os,tableWrap:is,table:ls,emptyCell:cs,gbList:ds,gbRow:hs,gbHidden:ms,gbMain:us,gbMeta:ps,hiddenBadge:gs,gbMsg:bs},A="wedding_dashboard_session_key";function xs(){return typeof window>"u"?!1:new URLSearchParams(window.location.search).get("qa")==="1"}function _s({ceremonyIso:t="2027-04-25T11:30:00+09:00",durationMinutes:i=60,coupleTitle:g="이태욱 ♥ 차승준 결혼합니다",venueName:b="서울시립대 자작마루",allowMock:n=!1,defaultUseMock:_=!1}){const{showToast:d}=me(),[v,N]=r.useState(n&&_),[w,M]=r.useState(""),[p,$]=r.useState(()=>{try{return sessionStorage.getItem(A)}catch{return null}}),[G,R]=r.useState(null),[H,V]=r.useState(!1),[h,B]=r.useState(null),[m,E]=r.useState(null),[u,T]=r.useState(null),[W,J]=r.useState(null),[k,O]=r.useState("rsvp"),[F,X]=r.useState(""),[C,Z]=r.useState("ALL"),[S,ee]=r.useState("ALL");r.useEffect(()=>{n&&v?Y(fe()):n&&Y(null)},[n,v]);const j=r.useCallback(async(a,o=!1)=>{o||V(!0),R(null);const[c,f,y]=await Promise.all([ue(a),q(a,"rsvp"),q(a,"guestbook")]);if(o||V(!1),!c.ok){B(null),E(null),T(null),$(null);try{sessionStorage.removeItem(A)}catch{}return R(c.message==="FORBIDDEN"?"관리자 토큰이 올바르지 않습니다. (403)":c.message==="API 미설정"?"Apps Script 웹앱 URL이 아직 wedding.json의 api.endpoint에 설정되지 않았습니다.":c.message),!1}return B(c.data),f.ok&&E(f.data),y.ok&&T(y.data),J(new Date().toLocaleTimeString("ko-KR",{hour12:!1})),!0},[]);r.useEffect(()=>{if(!p)return;j(p);const a=window.setInterval(()=>{j(p,!0)},6e4);return()=>window.clearInterval(a)},[p,j]);const se=async a=>{a.preventDefault();const o=w.trim();if(!o){R("관리자 토큰을 입력해 주세요.");return}if(await j(o)){$(o);try{sessionStorage.setItem(A,o)}catch{}M("")}},te=()=>{$(null),B(null),E(null),T(null);try{sessionStorage.removeItem(A)}catch{}},ae=async(a,o)=>{if(!p)return;const c=await _e(p,a,!o);if(!c.ok){d(c.message,"error");return}d(o?"방명록 글을 다시 공개했습니다.":"방명록 글을 숨김 처리했습니다."),j(p,!0)},I=r.useMemo(()=>{const a=(m==null?void 0:m.rows)??[],o=F.trim().toLowerCase();return a.filter(c=>{const f=String(c[2]??""),y=String(c[3]??""),U=String(c[4]??"");return!(o&&!y.toLowerCase().includes(o)||C!=="ALL"&&U!==C||S!=="ALL"&&f!==S)})},[C,m==null?void 0:m.rows,F,S]),ne=()=>{m&&(ke("wedding-rsvp.csv",m.header,I),d("CSV 파일을 다운로드했습니다."))},re=()=>{if(!h)return;const a=Ne({coupleTitle:g,ceremonyLabel:D.fullKo,venueName:b,driveFolderName:"Wedding Invitation",summary:h,rsvpRows:(m==null?void 0:m.rows)??[],guestbookRows:(u==null?void 0:u.rows)??[]}),o=new Date().toISOString().slice(0,10);Ce(a,`wedding-guestbook-dashboard-${o}.html`),d('단일 HTML 아카이브를 저장했습니다. Google Drive "Wedding Invitation" 폴더에 보관해 보세요.')},oe=async()=>{if(!p)return;const a=await xe(p);if(!a.ok){d(a.message,"error");return}d(`Google Drive "Wedding Invitation" 폴더에 ${a.data.fileName} 파일을 저장했습니다.`)},D=pe(t,i),ie=ge(D.start);if(!p||!h)return e.jsx("div",{className:s.page,children:e.jsxs("div",{className:s.loginCard,children:[e.jsx("p",{className:s.kicker,children:"WEDDING DASHBOARD"}),e.jsx("h1",{className:s.title,children:"운영 대시보드 로그인"}),e.jsx("p",{className:s.desc,children:"신랑·신부 전용 페이지입니다. Apps Script에 설정한 관리자 토큰을 입력해 주세요."}),n&&e.jsxs("div",{className:s.mockBanner,children:[e.jsxs("label",{className:s.mockToggle,children:[e.jsx("input",{type:"checkbox",checked:v,onChange:a=>N(a.target.checked)}),e.jsx("span",{children:"로컬 QA Mock API 사용"})]}),v&&e.jsxs("p",{className:s.mockHint,children:["검증용 임시 토큰: ",e.jsx("code",{children:je})]})]}),e.jsxs("form",{onSubmit:se,className:s.loginForm,children:[e.jsx("label",{htmlFor:"dashboard-token",className:s.label,children:"관리자 토큰"}),e.jsx("input",{id:"dashboard-token",type:"password",autoComplete:"off",placeholder:"관리자 토큰을 입력해 주세요",value:w,onChange:a=>M(a.target.value),className:s.input}),G&&e.jsx("p",{className:s.error,role:"alert",children:G}),e.jsx(x,{type:"submit",variant:"primary",fullWidth:!0,disabled:H,children:H?"확인 중…":"대시보드 입장"})]}),e.jsx("p",{className:s.sessionNote,children:"토큰은 브라우저 세션(sessionStorage)에만 저장되며 창을 닫으면 즉시 소멸합니다."})]})});const le=Math.max(1,h.headGroom+h.headBride),P=Math.round(h.headGroom/le*100),ce=100-P;return e.jsx("div",{className:s.page,children:e.jsxs("div",{className:s.container,children:[e.jsxs("header",{className:s.header,children:[e.jsxs("div",{children:[e.jsx("p",{className:s.kicker,children:"WEDDING DASHBOARD"}),e.jsxs("h1",{className:s.headerTitle,children:[D.compactEn," · ",be(ie)]}),W&&e.jsxs("p",{className:s.refreshed,children:["마지막 갱신: ",W," (60초 자동 갱신)"]})]}),e.jsxs("div",{className:s.headerActions,children:[e.jsx(x,{variant:"secondary",onClick:re,children:"HTML 아카이브 저장"}),e.jsx(x,{variant:"secondary",onClick:()=>void oe(),children:"Drive 폴더 백업"}),e.jsx(x,{variant:"secondary",onClick:()=>void j(p),children:"새로고침"}),e.jsx(x,{variant:"outline",onClick:te,children:"로그아웃"})]})]}),e.jsx("section",{className:s.driveBanner,"aria-label":"Google Drive 연동 정보",children:e.jsxs("span",{children:["📁 Google Drive 연동 폴더: ",e.jsx("strong",{children:"Wedding Invitation"})," (공유: ",e.jsx("code",{children:"liah.cha@gmail.com"}),")"]})}),e.jsxs("section",{className:s.summaryGrid,"aria-label":"핵심 집계",children:[e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"총 응답"}),e.jsx("strong",{className:s.statValue,children:h.rsvpTotal})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"참석"}),e.jsx("strong",{className:s.statValue,children:h.attendCount})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"불참"}),e.jsx("strong",{className:s.statValue,children:h.absentCount})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"총 인원"}),e.jsx("strong",{className:s.statValue,children:h.headTotal})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"식사 인원"}),e.jsx("strong",{className:s.statValue,children:h.mealCount})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"방명록"}),e.jsx("strong",{className:s.statValue,children:h.guestbookCount})]})]}),e.jsxs("section",{className:s.ratioCard,"aria-label":"신랑측 신부측 인원 비율",children:[e.jsxs("div",{className:s.ratioLabels,children:[e.jsxs("span",{children:["신랑측 ",h.headGroom,"명"]}),e.jsxs("span",{children:["신부측 ",h.headBride,"명"]})]}),e.jsxs("div",{className:s.ratioBar,children:[e.jsx("div",{className:s.ratioGroom,style:{width:`${P}%`}}),e.jsx("div",{className:s.ratioBride,style:{width:`${ce}%`}})]})]}),e.jsxs("div",{className:s.tabs,role:"tablist",children:[e.jsxs("button",{type:"button",role:"tab","aria-selected":k==="rsvp",className:`${s.tab} ${k==="rsvp"?s.tabActive:""}`,onClick:()=>O("rsvp"),children:["RSVP 명단 (",(m==null?void 0:m.rows.length)??0,")"]}),e.jsxs("button",{type:"button",role:"tab","aria-selected":k==="guestbook",className:`${s.tab} ${k==="guestbook"?s.tabActive:""}`,onClick:()=>O("guestbook"),children:["방명록 관리 (",(u==null?void 0:u.rows.length)??0,")"]})]}),k==="rsvp"?e.jsxs("section",{className:s.panel,"aria-label":"RSVP 명단",children:[e.jsxs("div",{className:s.toolbar,children:[e.jsx("label",{htmlFor:"rsvp-search",className:"sr-only",children:"이름 검색"}),e.jsx("input",{id:"rsvp-search",type:"search",placeholder:"이름 검색",value:F,onChange:a=>X(a.target.value),className:s.searchInput}),e.jsxs("select",{"aria-label":"참석 여부 필터",value:C,onChange:a=>Z(a.target.value),className:s.select,children:[e.jsx("option",{value:"ALL",children:"참석 전체"}),e.jsx("option",{value:"Y",children:"참석 (Y)"}),e.jsx("option",{value:"N",children:"불참 (N)"})]}),e.jsxs("select",{"aria-label":"측 구분 필터",value:S,onChange:a=>ee(a.target.value),className:s.select,children:[e.jsx("option",{value:"ALL",children:"양가 전체"}),e.jsx("option",{value:"groom",children:"신랑측"}),e.jsx("option",{value:"bride",children:"신부측"})]}),e.jsx(x,{variant:"secondary",onClick:ne,children:"CSV 다운로드"})]}),e.jsx("div",{className:s.tableWrap,children:e.jsxs("table",{className:s.table,children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"이름"}),e.jsx("th",{children:"구분"}),e.jsx("th",{children:"참석"}),e.jsx("th",{children:"인원"}),e.jsx("th",{children:"식사"}),e.jsx("th",{children:"연락처"}),e.jsx("th",{children:"메모"})]})}),e.jsx("tbody",{children:I.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:7,className:s.emptyCell,children:"표시할 응답이 없습니다."})}):I.map(a=>e.jsxs("tr",{children:[e.jsx("td",{children:String(a[3]??"")}),e.jsx("td",{children:a[2]==="groom"?"신랑":"신부"}),e.jsx("td",{children:String(a[4]??"")}),e.jsx("td",{children:String(a[5]??"")}),e.jsx("td",{children:String(a[6]??"-")}),e.jsx("td",{children:String(a[7]??"-")}),e.jsx("td",{children:String(a[8]??"")})]},String(a[0])))})]})})]}):e.jsx("section",{className:s.panel,"aria-label":"방명록 관리",children:e.jsx("ul",{className:s.gbList,children:((u==null?void 0:u.rows)??[]).length===0?e.jsx("li",{className:s.emptyCell,children:"등록된 방명록이 없습니다."}):((u==null?void 0:u.rows)??[]).map(a=>{const o=String(a[0]),c=String(a[1]??""),f=String(a[2]??""),y=String(a[3]??""),L=String(a[a.length>=7?6:4]??"visible")==="hidden";return e.jsxs("li",{className:`${s.gbRow} ${L?s.gbHidden:""}`,children:[e.jsxs("div",{className:s.gbMain,children:[e.jsxs("div",{className:s.gbMeta,children:[e.jsx("strong",{children:f}),e.jsx("span",{children:c}),L&&e.jsx("span",{className:s.hiddenBadge,children:"숨김됨"})]}),e.jsx("p",{className:s.gbMsg,children:y})]}),e.jsx(x,{variant:"outline",onClick:()=>void ae(o,L),children:L?"공개":"숨김"})]},o)})})})]})})}function vs(){const t=de(),i=xs();t.status==="ready"&&z(t.data.api.endpoint,t.data.api.publicToken),r.useEffect(()=>{t.status==="ready"&&z(t.data.api.endpoint,t.data.api.publicToken)},[t]);const g=t.status==="ready"&&K(t.data.api.endpoint);return e.jsx(he,{children:e.jsx(_s,{ceremonyIso:t.status==="ready"?t.data.ceremony.datetime:void 0,durationMinutes:t.status==="ready"?t.data.ceremony.durationMinutes:void 0,coupleTitle:t.status==="ready"?t.data.content.title:void 0,venueName:t.status==="ready"&&K(t.data.ceremony.venue.name)?t.data.ceremony.venue.name:void 0,allowMock:i,defaultUseMock:i&&!g})})}ve(document.getElementById("root")).render(e.jsx(r.StrictMode,{children:e.jsx(vs,{})}));
