import fs from 'node:fs';
import assert from 'node:assert/strict';
import '../assets/hr-reports-r15140.js';
const {pdf,xlsx,typed}=globalThis.HRReports140;
const m=JSON.parse(fs.readFileSync('assets/hr-report-font-metrics.json','utf8'));
const fonts=Object.fromEntries(['arabic','number'].map(k=>[k,new Uint8Array(fs.readFileSync('assets/fonts/'+m[k].file))]));
const columns=[{k:'num',l:'الإضبارة'},{k:'employeeNo',l:'الرقم الوظيفي'},{k:'name',l:'الاسم الكامل'},{k:'division',l:'الشعبة'},{k:'jobTitle',l:'العنوان الوظيفي'},{k:'salary',l:'الراتب'},{k:'hireDate',l:'تاريخ التعيين'},{k:'notes',l:'الملاحظات'}];
const row=i=>['000'+i,'0000'+i,'أحمد عبد الرحمن المثال '+i,'شعبة التخطيط والمتابعة','رئيس مهندسين زراعيين أقدم - اختصاص وقاية النبات','1,250,000','2024/02/29',i===1?'ملاحظة طويلة لا يجوز حذف أي جزء منها وتستمر على عدة أسطر داخل الجدول حتى يظهر كامل النص في التقرير.':'سجل تجريبي'];
assert.deepEqual(typed('employeeNo','0000123'),{t:'s',v:'0000123'});assert.equal(typed('salary','١٬٢٥٠٬٠٠٠').v,1250000);assert.equal(typed('hireDate','2024/02/29').style,4);assert.equal(typed('hireDate','2025/02/29').t,'s');assert.equal(typed('appointmentOrderNo','25162').t,'s');assert.equal(typed('notes','=1+1').t,'s');
for(let n of [10,100,1000]){let model={columns,rows:Array.from({length:n},(_,i)=>row(i+1)),title:'كشف تجريبي للموظفين',scope:'الدائميون والعقود',version:'DATA-TEST-140'};const p=pdf(model,m,fonts),x=xlsx(model);assert.equal(Buffer.from(p.slice(0,8)).toString(),'%PDF-1.7');assert.equal(x[0],80);assert.equal(x[1],75);if(process.env.HR_TEST_OUTPUT){fs.mkdirSync(process.env.HR_TEST_OUTPUT,{recursive:true});fs.writeFileSync(process.env.HR_TEST_OUTPUT+'/report-'+n+'.pdf',p);fs.writeFileSync(process.env.HR_TEST_OUTPUT+'/report-'+n+'.xlsx',x);}console.log('REPORT_TEST_OK',n,p.length,x.length);}
