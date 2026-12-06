import fs from 'node:fs';
import assert from 'node:assert/strict';
import '../assets/hr-reports-r15140.js';
const {pdf,xlsx,typed}=globalThis.HRReports140;
const m=JSON.parse(fs.readFileSync('assets/hr-report-font-metrics.json','utf8'));
const fonts=Object.fromEntries(['arabic','number'].map(k=>[k,new Uint8Array(fs.readFileSync('assets/fonts/'+m[k].file))]));
const columns=[{k:'num',l:'الإضبارة'},{k:'employeeNo',l:'الرقم الوظيفي'},{k:'name',l:'الاسم الكامل'},{k:'employmentKind',l:'نوع التوظيف'},{k:'division',l:'الشعبة'},{k:'jobTitle',l:'العنوان الوظيفي'},{k:'salary',l:'الراتب'},{k:'hireDate',l:'تاريخ التعيين'},{k:'notes',l:'الملاحظات'}];
const row=i=>['000'+i,'0000'+i,'أحمد عبد الرحمن المثال '+i,i%2?'دائمي':'عقد','شعبة التخطيط والمتابعة','رئيس مهندسين زراعيين أقدم - اختصاص وقاية النبات','1,250,000','2024/02/29',i===1?'ملاحظة طويلة لا يجوز حذف أي جزء منها وتستمر على عدة أسطر داخل الجدول حتى يظهر كامل النص في التقرير.':'سجل تجريبي'];
assert.deepEqual(typed('employeeNo','0000123'),{t:'s',v:'0000123'});assert.equal(typed('salary','١٬٢٥٠٬٠٠٠').v,1250000);assert.equal(typed('hireDate','2024/02/29').style,4);assert.equal(typed('hireDate','2025/02/29').t,'s');assert.equal(typed('appointmentOrderNo','25162').t,'s');assert.equal(typed('notes','=1+1').t,'s');
for(let n of [10,100,1000]){let model={columns,rows:Array.from({length:n},(_,i)=>row(i+1)),title:'كشف تجريبي للموظفين',scope:'الدائميون والعقود',version:'DATA-TEST-141',created:'2026/12/05 21:29',author:'مستخدم تجريبي',counts:{perm:Math.ceil(n/2),cont:Math.floor(n/2)}};const p=await pdf(model,m,fonts),x=xlsx(model);assert.equal(Buffer.from(p.slice(0,8)).toString(),'%PDF-1.7');assert.equal(x[0],80);assert.equal(x[1],75);if(process.env.HR_TEST_OUTPUT){fs.mkdirSync(process.env.HR_TEST_OUTPUT,{recursive:true});fs.writeFileSync(process.env.HR_TEST_OUTPUT+'/report-'+n+'.pdf',p);fs.writeFileSync(process.env.HR_TEST_OUTPUT+'/report-'+n+'.xlsx',x);}console.log('REPORT_TEST_OK',n,p.length,x.length);}

const compactCols=[{k:'employeeNo',l:'الرقم الوظيفي'},{k:'name',l:'الاسم الكامل'},{k:'appointmentOrderNo',l:'رقم أمر التعيين'},{k:'appointmentOrderDate',l:'تاريخ أمر التعيين'},{k:'motherName',l:'اسم الأم'},{k:'education',l:'التحصيل الدراسي'}];
const compact={columns:compactCols,rows:Array.from({length:1153},(_,i)=>['0000'+(i+1),'موظف افتراضي '+(i+1),'5084','2023/03/22','اسم افتراضي','بكالوريوس']),title:'كشف مخصص للموظفين',scope:'الدائميون والعقود',version:'DATA-TEST-141',created:'2026/12/05 21:29',author:'مستخدم تجريبي',counts:{perm:857,cont:296}};
const compactPdf=await pdf(compact,m,fonts),compactXlsx=xlsx(compact);assert.ok(Buffer.from(compactPdf).includes(Buffer.from('/MediaBox [0 0 841.89 595.28]')));if(process.env.HR_TEST_OUTPUT){fs.writeFileSync(process.env.HR_TEST_OUTPUT+'/compact.pdf',compactPdf);fs.writeFileSync(process.env.HR_TEST_OUTPUT+'/compact.xlsx',compactXlsx);}console.log('REPORT_COMPACT_1153_OK',compactPdf.length,compactXlsx.length);

import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8');
const helperSource=html.slice(html.indexOf('function hr141Scope(){'),html.indexOf('function buildLetters(){'));
const filterSource=html.slice(html.indexOf('function doFilter(){'),html.indexOf('// ── RENDER ─',html.indexOf('function doFilter(){')));
const wrapSource=html.match(/<script id="hr141-records-reports">([\s\S]*?)<\/script>/)[1];
const perm=[{id:'same',type:'perm',name:'أحمد',division:'أ'},{id:'p2',type:'perm',name:'سالم',division:'ب'}],cont=[{id:'same',type:'cont',name:'أحمد',division:'أ'},{id:'c2',type:'cont',name:'علي',division:'ب'}];
const nodes={'filter-employment-kind':{value:''},q:{value:''},'s-wrap':{classList:{toggle(){}}},'smart-badge':{style:{}}};
let active={};const sandbox={BASE:{perm,cont},mode:'perm',subView:'list',pg:1,activeLetter:'',filt:[],document:{getElementById:id=>nodes[id]||null},normalizeAr:s=>s,smartSearch:(q,ds)=>ds.filter(e=>e.name.includes(q)),getActiveFilters:()=>active,buildLetters(){},buildAdvancedFilters(){},countUp(){},updateFilterBadge(){},render(){},REPORT_STATE:{type:'current'},reportDataset:()=>[],reportColumns:()=>[{k:'name',l:'الاسم الكامل'},{k:'salary',l:'الراتب'}],reportValue:(e,k)=>e[k],reportScopeText:()=>'',bridgeIsWindowsMaster:()=>true};sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(helperSource+'\n'+filterSource+'\n'+wrapSource,sandbox);
for(const [scope,total,p,c] of [['all',4,2,2],['perm',2,2,0],['cont',2,0,2]]){nodes['filter-employment-kind'].value=scope;sandbox.doFilter();assert.equal(sandbox.filt.length,total);let counts=sandbox.hr141Counts(sandbox.filt);assert.equal(counts.perm,p);assert.equal(counts.cont,c);assert.equal(sandbox.reportDataset().length,total);}
nodes['filter-employment-kind'].value='all';active={division:'أ'};nodes.q.value='أحمد';sandbox.doFilter();assert.equal(sandbox.filt.length,2);assert.equal(sandbox.reportDataset().length,2);assert.equal(sandbox.reportColumns().find(c=>c.k==='employmentKind').l,'نوع التوظيف');assert.equal(sandbox.reportValue(cont[0],'employmentKind'),'عقد');assert.equal(sandbox.reportValue(perm[0],'employmentKind'),'دائمي');sandbox.bridgeIsWindowsMaster=()=>false;assert.ok(!sandbox.reportColumns().some(c=>c.k==='salary'));sandbox.REPORT_STATE.type='all';assert.equal(sandbox.reportDataset().length,2);assert.equal(perm.length,2);assert.equal(cont.length,2);assert.ok(html.includes('openModal(slice[i])'));console.log('RECORDS_SCOPE_FILTER_TEST_OK');

// Exercise actual reset function and UI visibility, for both original lists.
const selectMap={division:'filter-division',education:'filter-education',grade:'filter-grade',step:'filter-step'};
for(const id of Object.values(selectMap))nodes[id]={value:'',toggleAttribute(){}};
nodes['aqs-input']={value:''};nodes['hr141-counts']={hidden:true};nodes['hr141-perm-count']={};nodes['hr141-cont-count']={};
sandbox.getActiveFilters=()=>Object.fromEntries(Object.entries(selectMap).filter(([k,id])=>nodes[id].value).map(([k,id])=>[k,nodes[id].value]));
const summarySource=html.slice(html.indexOf('function hr138UpdateSummary(){'),html.indexOf('function buildPg(pages){',html.indexOf('function hr138UpdateSummary(){')));
vm.runInContext(summarySource,sandbox);
for(const original of ['perm','cont']){
 sandbox.mode=original; sandbox.REPORT_STATE.type='current';
 sandbox.hr142ResetFilters();sandbox.hr138UpdateSummary();assert.equal(sandbox.filt.length,2);assert.ok(sandbox.filt.every(e=>e.type===original));assert.equal(sandbox.hr142Filtering(),false);assert.equal(nodes['hr141-counts'].hidden,true);
 nodes['filter-employment-kind'].value='all';nodes['filter-division'].value='أ';sandbox.doFilter();sandbox.hr138UpdateSummary();assert.equal(sandbox.mode,original);assert.equal(sandbox.filt.length,2);assert.equal(nodes['hr141-perm-count'].textContent,1);assert.equal(nodes['hr141-cont-count'].textContent,1);assert.equal(nodes['hr141-counts'].hidden,false);assert.equal(sandbox.reportDataset().length,2);
 nodes.q.value='أحمد';nodes['aqs-input'].value='أحمد';sandbox.activeLetter='أ';sandbox.hr142ResetFilters();sandbox.hr138UpdateSummary();assert.equal(nodes.q.value,'');assert.equal(nodes['aqs-input'].value,'');assert.equal(nodes['filter-employment-kind'].value,'');assert.equal(nodes['filter-division'].value,'');assert.equal(sandbox.activeLetter,'');assert.equal(nodes['hr141-counts'].hidden,true);assert.equal(sandbox.reportDataset().length,2);assert.ok(sandbox.filt.every(e=>e.type===original));
 for(const selected of ['perm','cont']){nodes['filter-employment-kind'].value=selected;sandbox.doFilter();assert.equal(sandbox.hr142Filtering(),true);assert.ok(sandbox.filt.every(e=>e.type===selected));assert.equal(sandbox.mode,original);}
 sandbox.hr142ResetFilters();
}
assert.ok(html.includes("dispName+(hr142Filtering()?"));console.log('RECORDS_FILTER_RESET_TEST_OK');

const previewModel={...compact,rows:compact.rows.slice(0,10),counts:{perm:6,cont:4}};for(const paper of ['A4','A3'])for(const orientation of ['landscape','portrait']){let r=await pdf(previewModel,m,fonts,{paper,orientation,preview:true});assert.ok(r.pages.length);assert.ok(r.pages[0].some(o=>o.kind==='text'&&o.s.includes('مديرية')));assert.equal(orientation==='portrait',r.height>r.width);assert.ok(Buffer.from(r.bytes).includes(Buffer.from(`/MediaBox [0 0 ${r.width} ${r.height}]`)));}console.log('REPORT_PREVIEW_GEOMETRY_OK');
