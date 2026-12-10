import{u as oe,r,h as ie,j as e,T as le,a as ce,p as de,g as he,d as me,c as ue}from"./useToast-BSF4Q9CA.js";import{i as pe,a as ge,b as P,D as be,B as _,c as xe,d as _e,s as U,e as ve}from"./mockApi-D1G3bMlZ.js";function z(t){const i=t==null?"":String(t);return/[",\r\n]/.test(i)?`"${i.replace(/"/g,'""')}"`:i}function je(t,i){return`\uFEFF${[t.map(z).join(","),...i.map(g=>g.map(z).join(","))].join(`\r
`)}`}function fe(t,i,d){const g=je(i,d),n=new Blob([g],{type:"text/csv;charset=utf-8;"}),b=URL.createObjectURL(n),x=document.createElement("a");x.href=b,x.download=t,document.body.appendChild(x),x.click(),document.body.removeChild(x),setTimeout(()=>URL.revokeObjectURL(b),1e3)}function l(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ne(t){const i=new Date().toLocaleString("ko-KR"),d=t.guestbookRows.map(n=>{const b=l(n[1]),x=l(n[2]),k=l(n[3]),N=String(n[n.length>=7?6:4]??"visible");return`<article class="gb-card ${N==="hidden"?"is-hidden":""}">
        <div class="gb-head"><strong>${x}</strong> ${N==="hidden"?'<span class="badge">숨김</span>':""}<time>${b}</time></div>
        <p>${k}</p>
      </article>`}).join(`
`),g=t.rsvpRows.map(n=>`<tr>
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
      ${d||'<p class="sub">등록된 방명록이 없습니다.</p>'}
    </section>

    <section>
      <h2>📋 RSVP 참석 명단 (${t.rsvpRows.length})</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>이름</th><th>구분</th><th>참석</th><th>인원</th><th>식사</th><th>연락처</th><th>메모</th></tr>
          </thead>
          <tbody>
            ${g||'<tr><td colspan="7">등록된 응답이 없습니다.</td></tr>'}
          </tbody>
        </table>
      </div>
    </section>

    <footer>저장 시각: ${l(i)} · Google Drive "${l(t.driveFolderName)}" 폴더 보관용</footer>
  </div>
</body>
</html>`}function ye(t,i){const d=new Blob([t],{type:"text/html;charset=utf-8;"}),g=URL.createObjectURL(d),n=document.createElement("a");n.href=g,n.download=i,document.body.appendChild(n),n.click(),document.body.removeChild(n),setTimeout(()=>URL.revokeObjectURL(g),1e3)}const ke="_page_193s4_1",Ce="_loginCard_193s4_7",Se="_kicker_193s4_16",Le="_title_193s4_24",Ae="_desc_193s4_31",we="_mockBanner_193s4_37",$e="_mockToggle_193s4_45",Re="_mockHint_193s4_53",Be="_loginForm_193s4_58",Ee="_label_193s4_64",Fe="_input_193s4_69",Te="_searchInput_193s4_70",Ie="_select_193s4_71",De="_error_193s4_80",Me="_sessionNote_193s4_86",Ge="_container_193s4_93",He="_header_193s4_98",Ve="_headerTitle_193s4_108",We="_refreshed_193s4_114",Oe="_headerActions_193s4_120",Pe="_driveBanner_193s4_126",Ue="_summaryGrid_193s4_136",ze="_statCard_193s4_149",Ke="_statLabel_193s4_160",qe="_statValue_193s4_165",Ye="_ratioCard_193s4_171",Qe="_ratioLabels_193s4_179",Je="_ratioBar_193s4_186",Xe="_ratioGroom_193s4_194",Ze="_ratioBride_193s4_198",es="_tabs_193s4_202",ss="_tab_193s4_202",ts="_tabActive_193s4_219",as="_panel_193s4_225",ns="_toolbar_193s4_233",rs="_tableWrap_193s4_244",os="_table_193s4_244",is="_emptyCell_193s4_268",ls="_gbList_193s4_274",cs="_gbRow_193s4_280",ds="_gbHidden_193s4_293",hs="_gbMain_193s4_297",ms="_gbMeta_193s4_301",us="_hiddenBadge_193s4_316",ps="_gbMsg_193s4_324",s={page:ke,loginCard:Ce,kicker:Se,title:Le,desc:Ae,mockBanner:we,mockToggle:$e,mockHint:Re,loginForm:Be,label:Ee,input:Fe,searchInput:Te,select:Ie,error:De,sessionNote:Me,container:Ge,header:He,headerTitle:Ve,refreshed:We,headerActions:Oe,driveBanner:Pe,summaryGrid:Ue,statCard:ze,statLabel:Ke,statValue:qe,ratioCard:Ye,ratioLabels:Qe,ratioBar:Je,ratioGroom:Xe,ratioBride:Ze,tabs:es,tab:ss,tabActive:ts,panel:as,toolbar:ns,tableWrap:rs,table:os,emptyCell:is,gbList:ls,gbRow:cs,gbHidden:ds,gbMain:hs,gbMeta:ms,hiddenBadge:us,gbMsg:ps},A="wedding_dashboard_session_key";function gs(){return typeof window>"u"?!1:new URLSearchParams(window.location.search).get("qa")==="1"}function bs({ceremonyIso:t="2027-03-13T15:00:00+09:00",durationMinutes:i=120,allowMock:d=!1,defaultUseMock:g=!1}){const{showToast:n}=ce(),[b,x]=r.useState(d&&g),[k,N]=r.useState(""),[u,w]=r.useState(()=>{try{return sessionStorage.getItem(A)}catch{return null}}),[D,$]=r.useState(null),[M,G]=r.useState(!1),[h,R]=r.useState(null),[m,B]=r.useState(null),[p,E]=r.useState(null),[H,K]=r.useState(null),[y,V]=r.useState("rsvp"),[F,q]=r.useState(""),[C,Y]=r.useState("ALL"),[S,Q]=r.useState("ALL");r.useEffect(()=>{d&&b?U(ve()):d&&U(null)},[d,b]);const v=r.useCallback(async(a,o=!1)=>{o||G(!0),$(null);const[c,j,f]=await Promise.all([ge(a),P(a,"rsvp"),P(a,"guestbook")]);if(o||G(!1),!c.ok){R(null),B(null),E(null),w(null);try{sessionStorage.removeItem(A)}catch{}return $(c.message==="FORBIDDEN"?"관리자 토큰이 올바르지 않습니다. (403)":c.message==="API 미설정"?"Apps Script 웹앱 URL이 아직 wedding.json의 api.endpoint에 설정되지 않았습니다.":c.message),!1}return R(c.data),j.ok&&B(j.data),f.ok&&E(f.data),K(new Date().toLocaleTimeString("ko-KR",{hour12:!1})),!0},[]);r.useEffect(()=>{if(!u)return;v(u);const a=window.setInterval(()=>{v(u,!0)},6e4);return()=>window.clearInterval(a)},[u,v]);const J=async a=>{a.preventDefault();const o=k.trim();if(!o){$("관리자 토큰을 입력해 주세요.");return}if(await v(o)){w(o);try{sessionStorage.setItem(A,o)}catch{}N("")}},X=()=>{w(null),R(null),B(null),E(null);try{sessionStorage.removeItem(A)}catch{}},Z=async(a,o)=>{if(!u)return;const c=await _e(u,a,!o);if(!c.ok){n(c.message,"error");return}n(o?"방명록 글을 다시 공개했습니다.":"방명록 글을 숨김 처리했습니다."),v(u,!0)},T=r.useMemo(()=>{const a=(m==null?void 0:m.rows)??[],o=F.trim().toLowerCase();return a.filter(c=>{const j=String(c[2]??""),f=String(c[3]??""),O=String(c[4]??"");return!(o&&!f.toLowerCase().includes(o)||C!=="ALL"&&O!==C||S!=="ALL"&&j!==S)})},[C,m==null?void 0:m.rows,F,S]),ee=()=>{m&&(fe("wedding-rsvp.csv",m.header,T),n("CSV 파일을 다운로드했습니다."))},se=()=>{if(!h)return;const a=Ne({coupleTitle:"이태욱 ♥ 차승준 결혼합니다",ceremonyLabel:I.fullKo,venueName:"남산한남웨딩가든",driveFolderName:"Wedding Invitation",summary:h,rsvpRows:(m==null?void 0:m.rows)??[],guestbookRows:(p==null?void 0:p.rows)??[]}),o=new Date().toISOString().slice(0,10);ye(a,`wedding-guestbook-dashboard-${o}.html`),n('단일 HTML 아카이브를 저장했습니다. Google Drive "Wedding Invitation" 폴더에 보관해 보세요.')},te=async()=>{if(!u)return;const a=await xe(u);if(!a.ok){n(a.message,"error");return}n(`Google Drive "Wedding Invitation" 폴더에 ${a.data.fileName} 파일을 저장했습니다.`)},I=de(t,i),ae=he(I.start);if(!u||!h)return e.jsx("div",{className:s.page,children:e.jsxs("div",{className:s.loginCard,children:[e.jsx("p",{className:s.kicker,children:"WEDDING DASHBOARD"}),e.jsx("h1",{className:s.title,children:"운영 대시보드 로그인"}),e.jsx("p",{className:s.desc,children:"신랑·신부 전용 페이지입니다. Apps Script에 설정한 관리자 토큰을 입력해 주세요."}),d&&e.jsxs("div",{className:s.mockBanner,children:[e.jsxs("label",{className:s.mockToggle,children:[e.jsx("input",{type:"checkbox",checked:b,onChange:a=>x(a.target.checked)}),e.jsx("span",{children:"로컬 QA Mock API 사용"})]}),b&&e.jsxs("p",{className:s.mockHint,children:["검증용 임시 토큰: ",e.jsx("code",{children:be})]})]}),e.jsxs("form",{onSubmit:J,className:s.loginForm,children:[e.jsx("label",{htmlFor:"dashboard-token",className:s.label,children:"관리자 토큰"}),e.jsx("input",{id:"dashboard-token",type:"password",autoComplete:"off",placeholder:"관리자 토큰을 입력해 주세요",value:k,onChange:a=>N(a.target.value),className:s.input}),D&&e.jsx("p",{className:s.error,role:"alert",children:D}),e.jsx(_,{type:"submit",variant:"primary",fullWidth:!0,disabled:M,children:M?"확인 중…":"대시보드 입장"})]}),e.jsx("p",{className:s.sessionNote,children:"토큰은 브라우저 세션(sessionStorage)에만 저장되며 창을 닫으면 즉시 소멸합니다."})]})});const ne=Math.max(1,h.headGroom+h.headBride),W=Math.round(h.headGroom/ne*100),re=100-W;return e.jsx("div",{className:s.page,children:e.jsxs("div",{className:s.container,children:[e.jsxs("header",{className:s.header,children:[e.jsxs("div",{children:[e.jsx("p",{className:s.kicker,children:"WEDDING DASHBOARD"}),e.jsxs("h1",{className:s.headerTitle,children:[I.compactEn," · ",me(ae)]}),H&&e.jsxs("p",{className:s.refreshed,children:["마지막 갱신: ",H," (60초 자동 갱신)"]})]}),e.jsxs("div",{className:s.headerActions,children:[e.jsx(_,{variant:"secondary",onClick:se,children:"HTML 아카이브 저장"}),e.jsx(_,{variant:"secondary",onClick:()=>void te(),children:"Drive 폴더 백업"}),e.jsx(_,{variant:"secondary",onClick:()=>void v(u),children:"새로고침"}),e.jsx(_,{variant:"outline",onClick:X,children:"로그아웃"})]})]}),e.jsx("section",{className:s.driveBanner,"aria-label":"Google Drive 연동 정보",children:e.jsxs("span",{children:["📁 Google Drive 연동 폴더: ",e.jsx("strong",{children:"Wedding Invitation"})," (공유: ",e.jsx("code",{children:"liah.cha@gmail.com"}),")"]})}),e.jsxs("section",{className:s.summaryGrid,"aria-label":"핵심 집계",children:[e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"총 응답"}),e.jsx("strong",{className:s.statValue,children:h.rsvpTotal})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"참석"}),e.jsx("strong",{className:s.statValue,children:h.attendCount})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"불참"}),e.jsx("strong",{className:s.statValue,children:h.absentCount})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"총 인원"}),e.jsx("strong",{className:s.statValue,children:h.headTotal})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"식사 인원"}),e.jsx("strong",{className:s.statValue,children:h.mealCount})]}),e.jsxs("div",{className:s.statCard,children:[e.jsx("span",{className:s.statLabel,children:"방명록"}),e.jsx("strong",{className:s.statValue,children:h.guestbookCount})]})]}),e.jsxs("section",{className:s.ratioCard,"aria-label":"신랑측 신부측 인원 비율",children:[e.jsxs("div",{className:s.ratioLabels,children:[e.jsxs("span",{children:["신랑측 ",h.headGroom,"명"]}),e.jsxs("span",{children:["신부측 ",h.headBride,"명"]})]}),e.jsxs("div",{className:s.ratioBar,children:[e.jsx("div",{className:s.ratioGroom,style:{width:`${W}%`}}),e.jsx("div",{className:s.ratioBride,style:{width:`${re}%`}})]})]}),e.jsxs("div",{className:s.tabs,role:"tablist",children:[e.jsxs("button",{type:"button",role:"tab","aria-selected":y==="rsvp",className:`${s.tab} ${y==="rsvp"?s.tabActive:""}`,onClick:()=>V("rsvp"),children:["RSVP 명단 (",(m==null?void 0:m.rows.length)??0,")"]}),e.jsxs("button",{type:"button",role:"tab","aria-selected":y==="guestbook",className:`${s.tab} ${y==="guestbook"?s.tabActive:""}`,onClick:()=>V("guestbook"),children:["방명록 관리 (",(p==null?void 0:p.rows.length)??0,")"]})]}),y==="rsvp"?e.jsxs("section",{className:s.panel,"aria-label":"RSVP 명단",children:[e.jsxs("div",{className:s.toolbar,children:[e.jsx("label",{htmlFor:"rsvp-search",className:"sr-only",children:"이름 검색"}),e.jsx("input",{id:"rsvp-search",type:"search",placeholder:"이름 검색",value:F,onChange:a=>q(a.target.value),className:s.searchInput}),e.jsxs("select",{"aria-label":"참석 여부 필터",value:C,onChange:a=>Y(a.target.value),className:s.select,children:[e.jsx("option",{value:"ALL",children:"참석 전체"}),e.jsx("option",{value:"Y",children:"참석 (Y)"}),e.jsx("option",{value:"N",children:"불참 (N)"})]}),e.jsxs("select",{"aria-label":"측 구분 필터",value:S,onChange:a=>Q(a.target.value),className:s.select,children:[e.jsx("option",{value:"ALL",children:"양가 전체"}),e.jsx("option",{value:"groom",children:"신랑측"}),e.jsx("option",{value:"bride",children:"신부측"})]}),e.jsx(_,{variant:"secondary",onClick:ee,children:"CSV 다운로드"})]}),e.jsx("div",{className:s.tableWrap,children:e.jsxs("table",{className:s.table,children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"이름"}),e.jsx("th",{children:"구분"}),e.jsx("th",{children:"참석"}),e.jsx("th",{children:"인원"}),e.jsx("th",{children:"식사"}),e.jsx("th",{children:"연락처"}),e.jsx("th",{children:"메모"})]})}),e.jsx("tbody",{children:T.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:7,className:s.emptyCell,children:"표시할 응답이 없습니다."})}):T.map(a=>e.jsxs("tr",{children:[e.jsx("td",{children:String(a[3]??"")}),e.jsx("td",{children:a[2]==="groom"?"신랑":"신부"}),e.jsx("td",{children:String(a[4]??"")}),e.jsx("td",{children:String(a[5]??"")}),e.jsx("td",{children:String(a[6]??"-")}),e.jsx("td",{children:String(a[7]??"-")}),e.jsx("td",{children:String(a[8]??"")})]},String(a[0])))})]})})]}):e.jsx("section",{className:s.panel,"aria-label":"방명록 관리",children:e.jsx("ul",{className:s.gbList,children:((p==null?void 0:p.rows)??[]).length===0?e.jsx("li",{className:s.emptyCell,children:"등록된 방명록이 없습니다."}):((p==null?void 0:p.rows)??[]).map(a=>{const o=String(a[0]),c=String(a[1]??""),j=String(a[2]??""),f=String(a[3]??""),L=String(a[a.length>=7?6:4]??"visible")==="hidden";return e.jsxs("li",{className:`${s.gbRow} ${L?s.gbHidden:""}`,children:[e.jsxs("div",{className:s.gbMain,children:[e.jsxs("div",{className:s.gbMeta,children:[e.jsx("strong",{children:j}),e.jsx("span",{children:c}),L&&e.jsx("span",{className:s.hiddenBadge,children:"숨김됨"})]}),e.jsx("p",{className:s.gbMsg,children:f})]}),e.jsx(_,{variant:"outline",onClick:()=>void Z(o,L),children:L?"공개":"숨김"})]},o)})})})]})})}function xs(){const t=oe(),i=gs();r.useEffect(()=>{t.status==="ready"&&pe(t.data.api.endpoint,t.data.api.publicToken)},[t]);const d=t.status==="ready"&&ie(t.data.api.endpoint);return e.jsx(le,{children:e.jsx(bs,{ceremonyIso:t.status==="ready"?t.data.ceremony.datetime:void 0,durationMinutes:t.status==="ready"?t.data.ceremony.durationMinutes:void 0,allowMock:i,defaultUseMock:i&&!d})})}ue(document.getElementById("root")).render(e.jsx(r.StrictMode,{children:e.jsx(xs,{})}));
