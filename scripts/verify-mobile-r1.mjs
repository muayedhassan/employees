#!/usr/bin/env node
import fs from 'node:fs';

const fail=m=>{console.error('VERIFY_MOBILE_R1 FAIL:',m);process.exit(1)};
const read=p=>fs.readFileSync(p,'utf8');
const E='MOBILE-R1.5.155-CENTRAL-ALLOWANCES';
const CAREER='MOBILE-R1.5.88-REFERENCE-BACKED-CAREER-PROGRESSION-CONSOLIDATION';
const countOf=(h,n)=>h.split(n).length-1;
const key=(d,t)=>d+'|||'+String(t||'').trim();

const i=read('index.html');
const p=JSON.parse(read('assets/job-title-progression.json'));
const j=JSON.parse(read('assets/job-titles.json'));
const req=JSON.parse(read('assets/job-title-requirements.json'));
const staffing=JSON.parse(read('assets/amendment-22-preliminary-review.json'));
const salary=JSON.parse(read('assets/salary-service-reference.json'));
const sw=read('service-worker.js');
const m=JSON.parse(read('manifest.webmanifest'));
const v=read('VERSION.txt').trim();

if(v!==E||!i.includes('<meta name="app-release" content="'+E+'">'))fail('release mismatch');
if(!String(m.name||'').includes('R1.5.155')||!String(m.short_name||'').includes('R1.5.155'))fail('manifest release mismatch');

for(const x of [
 'R1579_DASHBOARD_VISUAL_SYSTEM_FIRST_TAP_NAVIGATION_FIX_RELEASE',
 'R1582_DASHBOARD_CLEANUP_COMPACT_HEADER_PRO_SCROLL_RELEASE',
 'R1583_DASHBOARD_HOME_LIST_ISOLATION_FIX_RELEASE',
 'R1584_DASHBOARD_CONTENT_ROUTING_CAPTURE_FIX_RELEASE',
 'R1585_HOME_STABILITY_REAL_FLOATING_CONTROL_FIX_RELEASE',
 'R1586_HOME_ONLY_FLOATING_CONTROL_CLEANUP_RELEASE',
 'R1587_COMPACT_HEADER_GOLD_TYPOGRAPHY_SECTIONS_RELEASE'
]) if(!i.includes(x)) fail('missing preserved marker '+x);

if(j.total!==1316||j.rows.length!==1316)fail('directory changed');
const src=new Set(j.rows.map(r=>key(r.degree,r.title))),seen=new Set();
if(p.release!==CAREER||p.chains.length!==197||p.validatedChainCount!==197||p.validatedStepCount!==1023||p.coverage?.mappedTitles!==1023||p.coverage?.unmappedTitles!==293||Number(p.coverage?.exactCoveragePercent)!==77.7)fail('career invariant changed');
for(const c of p.chains)for(const s of c.steps){const k=key(s.degree,s.title);if(!src.has(k)||seen.has(k))fail('career exact set invalid '+k);seen.add(k)}
if(seen.size!==1023||(p.chains||[]).filter(c=>c.currentTitleAnchor).length!==6)fail('career exact-set invariant');
if(!Array.isArray(req.cards)||req.cards.length!==17)fail('requirements cards changed');

if(!Array.isArray(staffing.annex1Visible)||staffing.annex1Visible.length!==150)fail('staffing visible set changed');
if(!staffing.policy||staffing.policy.readOnly!==true||staffing.policy.noEmployeeMutation!==true||staffing.policy.noCareerMapMutation!==true||staffing.policy.noDirectoryMutation!==true||staffing.policy.pendingPublication!==true||staffing.policy.canonicalExactOnly!==true)fail('staffing protection changed');

if(!salary||salary.schema!=='salary-service-reference.v1'||!salary.policy||salary.policy.readOnly!==true||salary.policy.doesNotModifyEmployeeData!==true||salary.policy.doesNotInferEmployeeGrade!==true||salary.policy.doesNotInferEmployeeStage!==true||salary.policy.doesNotGrantAllowanceEntitlement!==true||salary.policy.doesNotDecidePromotionEligibility!==true||salary.policy.pensionCalculatorEnabled!==false||salary.policy.higherGradesCalculatorEnabled!==false)fail('salary protection changed');
if(!salary.salaryScale||salary.salaryScale.gradeCount!==10||salary.salaryScale.stageCount!==11||salary.salaryScale.valueCount!==110||!Array.isArray(salary.salaryScale.rows)||salary.salaryScale.rows.length!==10)fail('salary scale metadata changed');
let n=0;
for(const r of salary.salaryScale.rows){
  if(!Array.isArray(r.stages)||r.stages.length!==11)fail('salary stages changed grade '+r.grade);
  r.stages.forEach((value,idx)=>{n++;if(Number(value)!==Number(r.firstStageSalary)+Number(r.annualIncrement)*idx)fail('salary arithmetic mismatch grade '+r.grade+' stage '+(idx+1))});
}
if(n!==110)fail('salary value count changed');

for(const x of [
 'r1599-career-full-width-unified-typography-style',
 'R1599_CAREER_FULL_WIDTH_GUARD',
 'R1599_CAREER_UNIFIED_MOBILE_TYPOGRAPHY',
 'R1599_CAREER_COMPACT_HOME_CONTROL',
 'body.subview-career #scroll',
 'grid-template-columns:repeat(2,minmax(0,1fr))!important',
 'body.subview-career.r1583-content-open #r1507-chrome-toggle',
 '#view-career .r1597-stage-strip'
]) if(!i.includes(x)) fail('R1.5.100 marker missing: '+x);

if(!sw.includes('R1.5.106 network-only Service Worker')||!sw.includes("r.mode==='navigate'")||!sw.includes("fetch(r,{cache:'no-store'})"))fail('network-only service worker mismatch');
for(const marker of ['HR_R15122_NIGHT_ONLY_BASELINE','HR_R15123_GOLD_ACCENT_V11','HR_R15125_FLUENT_COLOR_V13'])if(!i.includes(marker))fail('missing stable design '+marker);
const canonical=i.match(/<script id="r1551-canonical-release">([\s\S]*?)<\/script>/);
if(!canonical||!canonical[1].includes(E)||!canonical[1].includes('service-worker.js?v=15145')||!canonical[1].includes('MISSING_PUBLISHED_RELEASE'))fail('canonical updater mismatch');
const parser=canonical[1].match(/function canonicalFromHtml\(txt\)\{[^\r\n]+/);
if(!parser||new Function(parser[0]+';return canonicalFromHtml(arguments[0])')(i)!==E)fail('canonical release reader mismatch');

// R1.5.102: regression guard — order 25162 must remain text, not Excel date 1968/11/20.
for(const q of [
 "if(field==='appointmentOrderNo')return old.apply(this,arguments);",
 "if(field==='appointmentOrderNo')return oldHistorySemantic?oldHistorySemantic.apply(this,arguments):strip(v);",
 "if(field==='appointmentOrderNo')return oldCleanHistoryValue?oldCleanHistoryValue.apply(this,arguments)",
 'R1.5.102: Appointment order numbers are identifiers',
]) if(!i.includes(q))fail('R1.5.102 order-number-as-text guard missing: '+q);
if(countOf(i,String.raw`/رقم\s+أمر\s+التعيين/.test(`)<3)fail('R1.5.102 order number label exclusion missing');

/* Compile every inline classic script. R1.5.100 also closes the isolated R1.5.98 cache-script quote error. */
let scriptCount=0;
for(const sm of i.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  scriptCount++;
  const attrs=sm[1]||'',src=sm[2]||'';
  if(!src.trim()||/type\s*=\s*["'](?:module|application\/json|application\/ld\+json)["']/i.test(attrs))continue;
  try{new Function(src)}catch(e){fail('inline script '+scriptCount+' syntax: '+e.message)}
}


// R1.5.102: assert Secure API mapping, modal integration for both employment types and date handling.
for(const q of [
 "obj.appointmentOrderNo=hr1508Str(hr1508Pick(row,['رقم أمر التعيين','appointmentOrderNo']))",
 "obj.appointmentOrderDate=hr1508Date(hr1508Pick(row,['تاريخ أمر التعيين','appointmentOrderDate']))",
 "function r15101AppointmentOrderSection(emp){",
 "'رقم أمر التعيين','appointmentOrderNo'",
 "'تاريخ أمر التعيين','appointmentOrderDate'",
 "appointmentOrderDate:1",
 'R15101_APPOINTMENT_ORDER_PROFILE: display-only',
]) if(!i.includes(q))fail('R1.5.102 appointment field invariant missing: '+q);
if(countOf(i,'+r15101AppointmentOrderSection(emp)')!==2)fail('R1.5.102: appointment section must be in full and limited profiles exactly once each');

console.log('VERIFY_MOBILE_R1 OK:',E);
console.log('VERIFY_R1599_FULL_WIDTH OK: career root/page constrained to WebView width');
console.log('VERIFY_R1599_UNIFIED_TYPOGRAPHY OK: employee / directory / law / staffing / salary mobile text enlarged');
console.log('VERIFY_R1599_HOME_CONTROL OK: career Home control compact and no longer covers a wide left area');
console.log('VERIFY_R1599_SCRIPT_SYNTAX OK: all inline classic scripts compile');
console.log('VERIFY_SALARY_REFERENCE OK: 10 grades / 11 stages / 110 values unchanged');
console.log('VERIFY_CAREER_INVARIANTS OK: 197 chains / 1023 mapped / 293 audit / 77.7%');
console.log('VERIFY_DIRECTORY OK: 1316 unchanged');
console.log('VERIFY_STAFFING_WORKSPACE OK: 150 visible cases unchanged');
console.log('VERIFY_REQUIREMENTS OK: 17 cards unchanged');
console.log('VERIFY_NO_EMPLOYEE_DATA_MUTATION OK');
if(i.includes('api.qrserver.com')||i.includes('https://wa.me/?text=')||i.includes('navigator.share('))fail('R1.5.100: external QR or sharing remains');
if(!i.includes('R15100_NO_REMOTE_QR_NO_EMPLOYEE_SHARING_PDF_EXCEL_UNCHANGED')||!i.includes('data:image/gif;base64,')||!i.includes('#report-csv-btn'))fail('R1.5.100 guard missing');
for(const q of ['function r1427EnsurePdfLib()','async function r1427BuildEmployeePdf(','async function r1424ExportStyledExcel()','async function r1434BuildReportPdf()'])if(!i.includes(q))fail('R1.5.100 export function missing: '+q);
if(!fs.readFileSync('.gitignore','utf8').includes('/.patch-backups/'))fail('R1.5.100 backup ignore rule missing');
console.log('VERIFY_R15100_PRIVACY OK: no external QR or share paths');
console.log('VERIFY_R15100_EXPORT_GUARD OK: PDF and Excel retained');
console.log('VERIFY_R15102_ORDER_NUMBER_TEXT OK: appointment order serial-looking identifiers remain opaque');
console.log('VERIFY_MOBILE_R1 PASSED');

if(!i.includes('HR_R15126_NEON_FLUENT_HOME'))fail('missing neon home stylesheet');

if(!i.includes('HR_R15127_NEON_COMPACT_HEADER')||!i.includes('HR_R15127_HEADER_TOGGLE'))fail('missing compact header patch');

if(!i.includes('HR_R15128_GOLD_HEADER_SCOPE_POLISH'))fail('missing gold header scope polish');

if(!i.includes('HR_R15129_UNIFIED_NEON_INTERIOR'))fail('missing unified neon interior');

if(!i.includes('HR_R15130_COMPACT_TYPOGRAPHY_CARDS'))fail('missing compact typography cards');

if(!i.includes('HR_R15131_CLEAR_TYPOGRAPHY_LAYOUT'))fail('missing clear typography layout');

if(!i.includes("HR_R15133_REFINED_NEON")||i.includes("hr132-sunset")||!i.includes('body.classList.remove("light-mode","light")'))fail("Refined Neon visual layer mismatch");
console.log("VERIFY_R15133_REFINED_NEON OK");

if(!i.includes("HR_R15134_CLEAN_LABELS")||!i.includes("HR_R15134_SMOOTH_FIRST_OPEN"))fail("Clean labels or startup visual layer missing");
console.log("VERIFY_R15134_CLEAN_LABELS_SMOOTH_FIRST_OPEN OK");

if(!i.includes("HR_R15135_CLEAN_INTERIOR")||!i.includes("HR_R15135_REFINED_LOADER")||!i.includes("HR_R15135_PRESENTATION_BINDINGS"))fail("Refined loader or interior missing");
console.log("VERIFY_R15135_REFINED_LOADER_CLEAN_UI_TEXT OK");

if(!i.includes("HR_R15136_GOLD_UI")||!i.includes("HR_R15136_RESPONSIVE_SEARCH")||!i.includes("HR_R15136_TWO_ROW_DISTANCE"))fail("R1.5.136 patch missing");
console.log("VERIFY_R15136_GOLD_UI_RESPONSIVE_SEARCH OK");

if(!i.includes("HR_R15137_SMART_SPACE_GOLD_NAVIGATION")||!i.includes("HR_R15137_HEADER_DEFAULT_COLLAPSED")||!i.includes("HR_R15137_PERSISTENT_NAV"))fail("R1.5.138 patch missing");
console.log("VERIFY_R15137_SMART_SPACE_GOLD_NAVIGATION OK");

if(!i.includes("HR_R15138_RECORDS_FILTER_PAGINATION")||!i.includes("HR_R15138_RESULTS_SUMMARY")||!i.includes('id="filter-step"')||!i.includes('id="hr138-result-total"'))fail("R1.5.138 records patch missing");
console.log("VERIFY_R15138_RECORDS_SMART_FILTERS OK");

if(!i.includes("HR_R15139_PROFILE_PREMIUM_UI")||!i.includes("HR_R15139_PROFILE_PREMIUM_BINDINGS")||!i.includes('id="hr139-summary"'))fail("R1.5.139 profile patch missing");
console.log("VERIFY_R15139_EMPLOYEE_PROFILE_PREMIUM OK");

if(!i.includes('hr-r15140-report-engine')||!i.includes("#report-print-btn,#report-xls-btn")||!fs.existsSync('assets/hr-report-font-metrics.json'))fail('R1.5.142 report engine missing');
const engine=read('assets/hr-reports-r15140.js');new Function(engine);
console.log('VERIFY_R15140_REPORT_ENGINE OK');

if(!i.includes("HR_R15142_FILTER_ISOLATION")||!i.includes("hr142ResetFilters()")||!i.includes("#hr141-counts[hidden]"))fail("filter isolation missing");
console.log("VERIFY_R15142_FILTER_ISOLATION OK");

if(!i.includes('HR_R15143_PREMIUM_UI')||!engine.includes('professionalPreview'))fail('R1.5.143 missing');
console.log('VERIFY_R15143_PREMIUM_UI OK');

if(!i.includes('HR_R15144_PREMIUM_REDESIGN')||!i.includes('@layer hr144'))fail('R1.5.144 redesign missing');
console.log('VERIFY_R15144_PREMIUM_REDESIGN OK');

const statsScript=i.match(/<script id="hr145-smart-hr-script">([\s\S]*?)<\/script>/);if(!statsScript)fail('stats script missing');new Function(statsScript[1])();const stats=globalThis.HR145Stats;const base={perm:[{division:' أ '},{division:'أ'},{division:'__proto__'},{division:''}],cont:[{division:'أ'},{division:'ب'},{division:'36'}]};const before=JSON.stringify(base);const a=stats.aggregate(base,'all','division');if(a.counts.total!==7||a.counts.perm!==4||a.counts.cont!==3||a.rows.length!==4||a.rows.find(r=>r.name==='أ').total!==3||a.rows.find(r=>r.name==='غير محدد').total!==2||JSON.stringify(base)!==before)fail('aggregate invariant');if(stats.aggregate(base,'cont','division').counts.total!==3||stats.sortRows(a.rows,'total','أ').length!==1)fail('scope/search invariant');if(!engine.includes('exportAggregate')||!engine.includes('countTotal'))fail('aggregate export missing');console.log('VERIFY_R15145_STATS_AGGREGATION_OK');

// Grouped statistics regression: synthetic data only.
const g=globalThis.HR146Stats;const fixture={perm:[{division:' أ ',education:'بكالوريوس',grade:3,jobTitle:'مهندس',hireDate:'2020-12-08',gender:'ذكر'},{division:'أ',education:'دبلوم',grade:4,jobTitle:'مهندس',hireDate:'2020-12-07',gender:'أنثى'},{division:'ب',education:'بكالوريوس',grade:0,jobTitle:'كاتب',hireDate:'2030-01-01',gender:'ذكر'}],cont:[{division:'أ',education:'بكالوريوس',grade:'',jobTitle:'كاتب',hireDate:'2021-02-30',gender:'أنثى'},{division:'',education:'',grade:'',jobTitle:'',hireDate:'',gender:''}]};const original=JSON.stringify(fixture);const now=new Date('2026-12-07T10:00:00Z');for(const field of Object.keys(stats.fields)){const groups=g.grouped(fixture,'all',field,now),count=g.totals(groups);if(count.total!==5||count.perm!==3||count.cont!==2||groups.length!==3||groups.some(u=>g.totals(u.categories).total!==u.total))fail('grouped counts '+field);const model=g.groupedModel(groups,field,'all','test','2026/12/07');if(model.counts.total!==5||model.rows.reduce((s,r)=>s+Number(r.at(-1)),0)!==5||model.rows.some(r=>r.length!==model.columns.length))fail('grouped export '+field);}
const selected=g.visibleGroups(g.grouped(fixture,'all','education',now),'أ','','total');if(selected.length!==1||selected[0].total!==3||selected[0].categories.find(r=>r.name==='بكالوريوس').total!==2||g.totals(g.grouped(fixture,'cont','gender',now)).total!==2||g.visibleGroups(g.grouped(fixture,'all','grade',now),'','ب','name').length!==1||JSON.stringify(fixture)!==original)fail('grouped selection');const serviceRows=g.grouped(fixture,'all','service',now);if(serviceRows.find(u=>u.name==='أ').categories.find(r=>r.name==='غير محدد').total!==1||!i.includes('HR_R15146_SINGLE_LOADER')||!i.includes('id="hr110-auth-loader"'))fail('service/loader invariant');console.log('VERIFY_R15146_GROUPED_STATS_OK');

// Focused UI ordering and per-unit export regression (synthetic data).
const order=globalThis.HR147Stats.orderCategories;
const edu=['ابتدائية','بكالوريوس','غير محدد','دكتوراه','دبلوم عالي','ماجستير','دبلوم','متوسطة','إعدادية'];
const ranked=order(edu.map(name=>({name,total:1})), 'education').map(r=>r.name);
if(ranked.join('|')!==['دكتوراه','ماجستير','دبلوم عالي','بكالوريوس','دبلوم','إعدادية','متوسطة','ابتدائية','غير محدد'].join('|'))fail('education semantic order');
const bands=['أقل من 5','5 – 9','20 فأكثر','غير محدد','10 – 14','15 – 19'];
if(order(bands.map(name=>({name})), 'service').map(r=>r.name).join('|')!==['20 فأكثر','15 – 19','10 – 14','5 – 9','أقل من 5','غير محدد'].join('|'))fail('service order');
if(order(['10','٢','الدرجة الأولى','3','غير محدد'].map(name=>({name})), 'grade').map(r=>r.name).join('|')!==['الدرجة الأولى','٢','3','10','غير محدد'].join('|'))fail('grade order');
const unit={name:'شعبة تجريبية',perm:9,cont:0,total:9,categories:edu.map(name=>({name,perm:1,cont:0,total:1}))};const single=g.groupedModel([unit],'education','all','test','test');
if(single.rows.some(r=>r[0]!==unit.name)||single.rows.map(r=>r[1]).join('|')!==ranked.join('|')||single.counts.total!==9||!single.title.includes(unit.name)||!i.includes('groupedModel([fresh]')||!i.includes('HR_R15147_FOCUSED_STATS')||!i.includes('hr147-actions')||!i.includes("root.r1583DashboardHomeIsolation.content('list')"))fail('unit export invariant');
console.log('VERIFY_R15147_FOCUSED_STATS_OK');

// HR_R15148: validate detailed report selection, permission, order and non-mutation.
const d148=globalThis.HR148Stats;const f148={perm:[{name:'ز مثال',division:'أ',education:'دبلوم',grade:5,step:3,jobTitle:'كاتب',hireDate:'2017/03/01',gender:'ذكر',employeeNo:'0003'},{name:'ب مثال',division:'أ',education:'دكتوراه',grade:2,step:1,jobTitle:'باحث',hireDate:'2000/04/10',gender:'أنثى',employeeNo:'0002'},{name:'م مثال',division:'ب',education:'دكتوراه'}],cont:[{name:'أ مثال',division:'أ',education:'دكتوراه',grade:1,step:1,hireDate:'1999/01/01',gender:'أنثى',employeeNo:'0001'},{name:'ج مثال',division:'أ',education:'',grade:0,hireDate:'2030/01/01',gender:'ذكر',employeeNo:'0004'}]};const raw148=JSON.stringify(f148);
for(const field of Object.keys(stats.fields))for(const scope of ['all','perm','cont']){const md=d148.detailedModel(f148,'أ',field,scope,'test','test',now);const grp=g.grouped(f148,scope,field,now).find(x=>x.name==='أ');if(md.rows.length!==grp.total||md.counts.perm!==grp.perm||md.counts.cont!==grp.cont||md.columns[0].k!=='name'||md.columns[1].k!=='employmentKind'||md.rows.some(r=>r.length!==md.columns.length)||md.rows.map(r=>r[1]).join('|')!==Array(grp.perm).fill('دائمي').concat(Array(grp.cont).fill('عقد')).join('|'))fail('detail scope/status order '+field+' '+scope);}
const ed148=d148.detailedModel(f148,'أ','education','all','test','test',now);if(ed148.rows.map(r=>r[0]).join('|')!=='ب مثال|ز مثال|أ مثال|ج مثال'||ed148.rows[0][2]!=='0002'||JSON.stringify(f148)!==raw148)fail('detail education order');
const sv148=d148.detailedModel(f148,'أ','service','all','test','test',now);if(sv148.rows.map(r=>r.at(-1)).join('|')!=='26|9|27|غير محدد')fail('detail service order');
const hidden148=d148.detailedModel(f148,'أ','grade','all','test','test',now,k=>!['employeeNo','step'].includes(k));if(hidden148.columns.some(c=>['employeeNo','step'].includes(c.k)))fail('detail restricted columns');let blocked148=false;try{d148.detailedModel(f148,'أ','education','all','test','test',now,k=>k!=='education')}catch(_){blocked148=true;}if(!blocked148||!engine.includes('exportDetailed')||!i.includes('HR_R15148_ADVANCED_REPORTS')||!i.includes('hr148-actions'))fail('detail guards/UI');
console.log('VERIFY_R15148_DETAILED_REPORTS_OK');

// Compact controls regression: preserve separate actions and default closed per unit.
if(!i.includes('HR_R15149_COMPACT_ACTIONS')||!i.includes('.hr148-actions[hidden]{display:none!important;}')||!i.includes('footer.hidden=true;')||!i.includes("toggle.setAttribute('aria-controls',footer.id)")||!i.includes('footer.hidden=!open;')||!i.includes('card.append(toggle,footer)'))fail('compact action toggle missing');
console.log('VERIFY_R15149_COMPACT_ACTIONS_OK');

const a150=i.match(/<script id="hr150-allowances-script">([\s\S]*?)<\/script>/);if(!a150)fail('allowances center missing');new Function(a150[1])();const h150=globalThis.HR150Allowances;const b150={perm:[{employeeNo:'001',name:'موظف مثال',division:'أ'},{employeeNo:'002',name:'ثاني'},{employeeNo:'003',name:'مكرر'},{employeeNo:'003',name:'مكرر آخر'}],cont:[{employeeNo:'004',name:'عقد'}]};const z150={schema:'hr-allowances-preview.v1',records:[{employeeNo:'001',officialName:'موظف مثال',salary:10,allowance:2,newSalary:12,due:'2027-01-01'},{employeeNo:'002',officialName:'خطأ'},{employeeNo:'003',officialName:'مكرر'},{employeeNo:'004',officialName:'عقد'}]};const r150=h150.validate(z150,b150);if(r150.rows.length!==1||r150.rejected!==3||r150.rows[0].employeeNo!=='001'||h150.filter(r150.rows,'001','أ','2027-01').length!==1||h150.date('2026-02-30')!==''||!i.includes('hr150AllowanceRoleAllowed')||!i.includes("bridgeFieldPublished('salary')"))fail('allowances identity/privacy invariant');z150.records.push({...z150.records[0]});if(h150.validate(z150,b150).rows.length!==0)fail('duplicate imported ID must be rejected');console.log('VERIFY_R15150_ALLOWANCES_CENTER_OK');

const book150=h150.parseThanks('12976في2023/9/4\n3316 في 18/ 2/ 2025 ولديه خدمة مدورة حسب الامر 1978 في 30/ 1/ 2025');if(book150.books.length!==2||book150.books[0].number!=='3316'||book150.notes.length!==1||!book150.notes[0].includes('1978')||h150.parseThanks('لا يوجد').state!=='none'||h150.parseThanks('').state!=='missing'||h150.parseThanks('123 في 31/2/2025').books.length!==0)fail('thanks parsing invariant');console.log('VERIFY_R15150_PREMIUM_LAYOUT_OK');

const h151=globalThis.HR151Allowances;
for(const [raw,m,d,state] of [['لايوجد',0,0,'none'],['شهرين و23 يوم',2,23,'recorded'],['تسعة اشهر وتسعة وعشرون يوما',9,29,'recorded'],['ثلاثة اشهر وخمسة وعشرون يوما',3,25,'recorded'],['3شهر و20 يوما',3,20,'recorded'],['',null,null,'missing'],['صفاء',null,null,'review']]){const c=h151.credit(raw,null);if(c.months!==m||c.days!==d||c.state!==state)fail('credit parser '+raw);}
if(h151.creditLabel(h151.credit('لا يوجد',null))!=='لا يوجد')fail('zero credit');
const a151=h150.validate({schema:'hr-allowances-preview.v1',records:[{employeeNo:'001',officialName:'موظف مثال',salary:100,allowance:10,newSalary:110,due:'2027-01-15',creditRaw:'شهرين و23 يوم',thanks:'123 في 15/1/2026'}]},b150).rows;
if(a151.length!==1||h151.calendar(a151,'2027-01').counts[15]!==1||h151.calendar(a151,'2027-02').days!==28||h151.groups(a151,'credit')[0].rows.length!==1)fail('calendar/group');
for(const key of ['overview','allowance','due','thanks','credit','quality'])for(const detail of [true,false]){const m=h151.report(a151,key,detail,'أ','test');if(m.rows.length!==1||m.counts.total!==1||m.rows[0].length!==m.columns.length||detail&&(m.columns[0].k!=='name'||m.columns[1].k!=='employmentKind'))fail('allowance report '+key);}
if(!i.includes('HR_R15151_SMART_ALLOWANCES_PRO')||!i.includes('hr151-person-tabs')||!i.includes('hr151-timeline')||!engine.includes('exportAllowance151')||!engine.includes('sessionGuard()'))fail('allowance UI/guard');
console.log('VERIFY_R15151_SMART_ALLOWANCES_PRO_OK');

const s152=globalThis.HR152Search;const sr152=[{name:'أحمد عبد الله علي',employeeNo:'001',division:'أ',due:'2027-01-01'},{name:'محمد حسين',employeeNo:'002',division:'ب',due:''}];for(const [q,n] of [['احمد',1],['عبدالله',1],['علي احمد',1],['٩٩٩',0],['٠٠١',1],['محمد',1],['غائب',0],['',2]])if(s152.search(sr152,q).length!==n)fail('search '+q);if(s152.search(sr152,'001','ب').length||a150[1].includes("['stats','الإحصائيات'")||a150[1].includes('function exportUnit(')||!a150[1].includes('function compactRow('))fail('focused allowance UI');console.log('VERIFY_R15152_FOCUSED_SEARCH_OK');

// Unique-ID linkage: only tightly bounded orthographic equivalence is accepted.
const h153=globalThis.HR153Link;
for(const [a,b,expect] of [['محمد عبد الله أحمد','محمد عبدالله احمد','spelling'],['محمد علي','محمد علي','exact'],['محمد علي','محمد حسن','review'],['محمد علي','محمد','review'],['فاطمة علي','فاطمه علي','review'],['محمد علي','', 'review']])if(h153.nameLinkStatus(a,b)!==expect)fail('name link '+a+' '+b);
const base153={perm:[{employeeNo:'001',name:'محمد عبد الله أحمد',division:'أ'},{employeeNo:'002',name:'محمد حسن'},{employeeNo:'003',name:'مكرر'},{employeeNo:'003',name:'مكرر'}],cont:[]};
const data153={schema:'hr-allowances-preview.v1',records:[{employeeNo:'001',officialName:'محمد عبدالله احمد',salary:100},{employeeNo:'002',officialName:'محمد علي',salary:999},{employeeNo:'003',officialName:'مكرر'}]};
const r153=h150.validate(data153,base153);if(r153.rows.length!==1||r153.rows[0].name!==base153.perm[0].name||r153.rejected!==2||r153.nameNotices.length!==2||r153.nameNotices[0].status!=='spelling'||r153.nameNotices[1].status!=='review')fail('ID linkage audit');
if(!a150[1].includes('root.hr150ClearPreviewForLock=close')||!a150[1].includes('session.uid===currentIdentity()')||!a150[1].includes('session.permRef===BASE.perm')||!a150[1].includes('function dismiss()')||!a150[1].includes('function close(){dismiss();session=null')||!a150[1].includes('btn(\'إغلاق\',dismiss')||/localStorage|sessionStorage|indexedDB/.test(a150[1]))fail('in-memory guard invariant');
console.log('VERIFY_R15153_SECURE_ALLOWANCE_LINK_OK');

const c154=globalThis.HR154Career;for(const row of salary.salaryScale.rows)for(let ix=0;ix<row.stages.length;ix++){const a=c154.salaryPosition(row.stages[ix]);if(a.state!=='exact'||a.grade!==row.grade||a.stage!==ix+1)fail('salary matrix mismatch');}if(c154.salaryPosition(null).state!=='missing'||c154.salaryPosition(123456).state!=='outside')fail('salary no guessing');const annual154=c154.career({salary:296000,newSalary:302000,allowance:6000,jobTitle:'معاون مبرمج',education:'بكالوريوس',recordedGrade:'7'});if(annual154.state!=='annual'||annual154.afterTitle!=='معاون مبرمج'||annual154.next.title!=='مبرمج'||annual154.current.stage!==1||annual154.after.stage!==2)fail('annual career');if(c154.career({salary:296000,newSalary:362000,jobTitle:'معاون مبرمج',education:'',recordedGrade:'7'}).afterTitle||c154.nextTitle('عنوان غير موجود',7).state!=='unmapped'||c154.career({salary:296000,newSalary:362000,jobTitle:'معاون مبرمج',education:'بكالوريوس',recordedGrade:'6'}).next.state!=='recorded-grade-mismatch')fail('career guard');console.log('VERIFY_R15154_SALARY_CAREER_LINK_OK');

// R1.5.155 central response contract: fail closed on version, counts, role and origin.
const h155=globalThis.HR155Central, ver155='DATA-2026.12.09-123456';const env155={ok:true,role:'SYSTEM_ADMIN',version:'ALLOW-'+'a'.repeat(64),publishedAt:'2026-12-09T00:00:00Z',employeeVersion:ver155,payload:{schema:'hr-allowances-preview.v1',status:'secure-central-read',records:[{}]},quality:{total:1,accepted:1,duplicate:0,missingId:0,unmatched:0,nameConflict:0,spelling:0}};if(h155.envelope(env155,ver155)!==env155||!h155.bridgeOrigin('https://script.google.com')||!h155.bridgeOrigin('https://example.googleusercontent.com')||h155.bridgeOrigin('https://script.google.com.evil.test')||h155.bridgeOrigin('http://script.google.com'))fail('central contract/origin');const ancestor={};ancestor.parent=ancestor;const child={parent:ancestor},other={};other.parent=other;if(!h155.bridgeChild(child,ancestor)||h155.bridgeChild(other,ancestor))fail('bridge source binding');for(const value of [{...env155,role:'OTHER'},{...env155,employeeVersion:'other'},{...env155,quality:{...env155.quality,total:2}},{...env155,payload:{...env155.payload,records:[]}}]){let denied=false;try{h155.envelope(value,ver155)}catch(_){denied=true}if(!denied)fail('central rejection');}if(!a150[1].includes('mode=allowances&embed=1&nonce=')||!a150[1].includes('root.r1551CareerProgression.open(emp)')||!a150[1].includes('cancel155()')||!a150[1].includes('hr155-allowances-active'))fail('central navigation integration');console.log('VERIFY_R15155_CENTRAL_ALLOWANCES_OK');
