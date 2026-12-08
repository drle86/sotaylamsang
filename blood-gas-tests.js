
// v0.8.11j - Blood gas tests
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const ctx=vm.createContext({});
for(const f of ['calculation-engine.js','blood-gas-engine.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
}
const analyze=vm.runInContext('bgAnalyze',ctx);
const reportText=vm.runInContext('bgReportText',ctx);
const base={
  sample:'Động mạch',
  age:'28 ngày đến dưới 18 tuổi'
};
const ph=(h,p)=>6.1+Math.log10(h/(0.03*p));
const input=(hco3,pco2,extra={})=>({
  ...base,hco3,pco2,ph:ph(hco3,pco2),...extra
});
let pass=0,fail=0;
function test(name,fn){
  try{
    fn();
    pass++;
    console.log('PASS:',name);
  }catch(e){
    fail++;
    console.error('FAIL:',name,e.message);
  }
}
function ok(h,p,extra={}){
  const r=analyze(input(h,p,extra));
  assert.equal(r.status,'ok');
  return r;
}
function match(h,p,extra,pattern){
  assert.match(reportText(ok(h,p,extra)),pattern);
}
// Toan kiềm và bù trừ
test('Normal example',()=>match(
  24,40,{},/Chưa thấy kiểu rối loạn rõ/
));
test('Metabolic acidosis Winter',()=>match(
  12,26,{},/Trong khoảng dự kiến: Winter/
));
test('Metabolic acidosis respiratory acidosis',()=>match(
  12,40,{},/gợi ý kèm toan hô hấp/
));
test('Metabolic acidosis respiratory alkalosis',()=>match(
  12,20,{},/gợi ý kèm kiềm hô hấp/
));
test('Same direction mixed acidosis',()=>match(
  12,60,{},/Gợi ý phối hợp toan chuyển hóa và toan hô hấp/
));
test('Same direction mixed alkalosis',()=>match(
  30,30,{},/Gợi ý phối hợp kiềm chuyển hóa và kiềm hô hấp/
));
test('Metabolic alkalosis',()=>match(
  36,48,{},/Trong khoảng dự kiến: Kiềm chuyển hóa/
));
test('Acute respiratory acidosis',()=>match(
  27,60,{course:'Cấp'},/Trong khoảng dự kiến: Cấp/
));
test('Chronic respiratory acidosis',()=>match(
  32,60,{course:'Mạn'},/Trong khoảng dự kiến: Mạn/
));
test('Acute respiratory alkalosis',()=>match(
  21,20,{course:'Cấp'},/Trong khoảng dự kiến: Cấp/
));
test('Chronic respiratory alkalosis range',()=>match(
  15,20,{course:'Mạn'},/Mạn: 14–16/
));
test('Unknown course',()=>match(
  27,60,{},/Cấp: 26–28 mmol\/L; Mạn: 30–32/
));
test('Normal pH with abnormal values',()=>match(
  15,25,{},/chưa xác định duy nhất rối loạn nguyên phát/
));
// Anion gap
test('AG and corrected AG',()=>match(
  12,26,{na:140,cl:104,albumin:30},/AG hiệu chỉnh 26.5/
));
test('Delta ratio',()=>match(
  12,26,{
    na:140,cl:104,albumin:30,agRef:12,agUpper:12
  },/Delta ratio 1.208/
));
test('Albumin absent',()=>match(
  12,26,{na:140,cl:104},/Thiếu albumin/
));
test('AG lab reference absent',()=>match(
  12,26,{na:140,cl:104,albumin:30},/chưa phân loại AG tăng/
));
test('AG reference order invalid',()=>assert.equal(
  analyze(input(12,26,{
    na:140,cl:104,agRef:15,agUpper:12
  })).status,'inconsistent'
));
// Oxy hóa
test('Oxygenation',()=>match(
  24,40,{
    pao2:80,fio2:50,spo2:95,paw:10,imv:'Có'
  },/P\/F 160 mmHg; S\/F 190; OI 6.25; OSI 5.263/
));
test('OI only with invasive ventilation',()=>assert.doesNotMatch(
  reportText(ok(24,40,{pao2:80,fio2:50,paw:10})),/OI /
));
test('High SpO2 not used for S/F',()=>assert.doesNotMatch(
  reportText(ok(24,40,{fio2:50,spo2:100})),/S\/F \d/
));
// Giới hạn và an toàn
test('Venous sample not interpreted',()=>assert.equal(
  analyze(input(24,40,{sample:'Tĩnh mạch'})).status,'unsupported'
));
test('Capillary sample not interpreted',()=>assert.equal(
  analyze(input(24,40,{sample:'Mao mạch'})).status,'unsupported'
));
test('Neonate not interpreted',()=>assert.equal(
  analyze(input(24,40,{age:'Sơ sinh dưới 28 ngày'})).status,'unsupported'
));
test('Inconsistent pH',()=>assert.equal(
  analyze(input(12,26,{ph:7.6})).status,'inconsistent'
));
test('Missing required field',()=>assert.equal(
  analyze({...base,ph:7.4,pco2:40}).status,'missing'
));
test('Optional fields blank',()=>assert.equal(
  ok(24,40,{na:'',albumin:'',course:''}).status,'ok'
));
test('Invalid FiO2',()=>assert.equal(
  analyze(input(24,40,{fio2:0.5})).status,'invalid'
));
test('Negative base excess',()=>match(
  12,26,{be:-10,lactate:0},/Lactate: 0 mmol\/L; BE: -10 mmol\/L/
));
test('Zero denominator rejected',()=>assert.equal(
  analyze(input(24,40,{pco2:0})).status,'invalid'
));
test('Unrecognized option',()=>assert.equal(
  analyze(input(24,40,{sample:'Unknown'})).status,'invalid'
));
// TỔNG KẾT
console.log('BLOOD GAS TEST SUMMARY\nPASS:',pass,'\nFAIL:',fail);
process.exitCode=fail?1:0;
