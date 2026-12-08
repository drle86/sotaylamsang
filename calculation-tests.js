
// ==========================================
// CALCULATION TESTS - v0.8.11b
// ==========================================

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');

const ctx = vm.createContext({});

for (const file of [
  'calculation-engine.js',
  'blood-gas-engine.js',
  'data-tinhlieu.js'
]) {
  vm.runInContext(
    fs.readFileSync(
      path.join(__dirname, file),
      'utf8'
    ),
    ctx
  );
}

const run = code => vm.runInContext(code, ctx);

const items = run('DATA_TINH_LIEU');
const calculate = run('calcRun');
const parse = run('calcParse');

const get = id =>
  items.find(x => x.id === id);

let pass = 0;
let fail = 0;

function test(name, fn) {

  try {

    fn();
    pass++;
    console.log('PASS:', name);

  } catch (e) {

    fail++;
    console.error('FAIL:', name, e.message);

  }

}


// ==========================================
// 1. KIỂM THỬ CÔNG THỨC HIỆN CÓ
// ==========================================

for (const [id, values, expected] of [

  [
    'bsa',
    {weight:36, height:100},
    [1]
  ],

  [
    'dose-bsa',
    {weight:36, height:100, dose:12.5},
    [1, 12.5]
  ],

  [
    'dose-weight',
    {weight:10, dose:'2,5'},
    [25]
  ],

  [
    'fluid-rate',
    {volume:120, hours:4},
    [30]
  ]

]) {

  test(id, () => {

    const r = calculate(get(id), values);

    assert.equal(r.status, 'ok');

    assert.deepEqual(
      Array.from(r.results, x => x.value),
      expected
    );

  });

}


// ==========================================
// 2. KIỂM THỬ NHẬP LIỆU
// ==========================================

for (const value of [
  '', ' ', null, undefined
]) {

  test('Missing: ' + String(value), () => {

    assert.equal(
      parse(value, {}).status,
      'missing'
    );

  });

}

for (const value of [
  0, -1, NaN, Infinity,
  '1e3', '1,2,3', '0x10', true
]) {

  test('Invalid: ' + String(value), () => {

    assert.equal(
      parse(value, {}).status,
      'invalid'
    );

  });

}

test('Explicit zero', () => {

  assert.equal(
    parse('0', {allowZero:true}).value,
    0
  );

});

test('Explicit negative', () => {

  assert.equal(
    parse('-2,5', {allowNegative:true}).value,
    -2.5
  );

});

test('Range limits', () => {

  assert.equal(
    parse(2, {min:3}).status,
    'invalid'
  );

  assert.equal(
    parse(4, {max:3}).status,
    'invalid'
  );

  assert.equal(
    parse(3, {min:3, max:3}).status,
    'ok'
  );

});


// ==========================================
// 3. KIỂM THỬ AN TOÀN
// ==========================================

test('Zero divisor', () => {

  assert.equal(

    calculate(
      get('fluid-rate'),
      {volume:120, hours:0}
    ).status,

    'invalid'

  );

});

test('Locked calculators', () => {

  for (const id of ['renal-dose']) {

    assert.equal(
      calculate(get(id), {}).status,
      'unavailable'
    );

  }

});

test('Bad results', () => {

  for (const v of [NaN, Infinity, 0, -1]) {

    assert.equal(

      calculate({

        fields: [],

        calculate: () => [
          {label:'x', unit:'u', value:v}
        ]

      }, {}).status,

      'error'

    );

  }

});

test('Explicit signed results', () => {

  for (const v of [0, -1]) {

    assert.equal(

      calculate({

        fields: [],
        allowZeroResult: true,
        allowNegativeResult: true,

        calculate: () => [
          {label:'x', unit:'u', value:v}
        ]

      }, {}).status,

      'ok'

    );

  }

});

test('Formula exception', () => {

  assert.equal(

    calculate({

      fields: [],

      calculate: () => {
        throw Error('x');
      }

    }, {}).status,

    'error'

  );

});


// ==========================================
// 4. KIỂM THỬ CẤU TRÚC THƯ VIỆN
// ==========================================

test('Catalog integrity', () => {
  assert.equal(items.length,38);
  assert.equal(new Set(items.map(x=>x.id)).size,38);
  assert.equal(items.filter(x=>!x.planned).length,37);
  for(const item of items.filter(x=>!x.planned)){
    if(item.analysis==='blood-gas'){
      assert.equal(typeof run('bgAnalyze'),'function');
    }else{
      assert.equal(typeof item.calculate,'function');
    }
    assert.equal(
      new Set(item.fields.map(x=>x.id)).size,
      item.fields.length
    );
    for(const f of item.fields){
      assert.ok(f.id&&f.label&&typeof f.unit==='string');
    }
  }
});

// v0.8.11c-d
function expectCalc(id,values,expected) {
  const r=calculate(get(id),values);
  assert.equal(r.status,'ok',id);
  assert.equal(r.results.length,expected.length);
  expected.forEach((v,i)=>assert.ok(
    Math.abs(r.results[i].value-v)<=1e-9*Math.max(1,Math.abs(v)),id
  ));
}

test('BMI',()=>expectCalc('bmi',{
  weight:30,height:125
},[19.2]));

for (const [id,factor] of [
  ['glucose',0.0555],['creatinine',88.4],
  ['bilirubin',17.1],['bun',0.357],
  ['albumin',10],['hb',10]
]) {
  test('Lab forward '+id,()=>expectCalc('lab-conversion',{
    conversion:id+'-forward',value:10
  },[10*factor]));
  test('Lab reverse '+id,()=>expectCalc('lab-conversion',{
    conversion:id+'-reverse',value:10*factor
  },[10]));
}

test('Lab zero',()=>expectCalc('lab-conversion',{
  conversion:'hb-forward',value:0
},[0]));

test('Lab invalid choice',()=>assert.equal(
  calculate(get('lab-conversion'),{
    conversion:'unknown',value:1
  }).status,'invalid'
));

test('Lab missing choice',()=>assert.equal(
  calculate(get('lab-conversion'),{
    conversion:'',value:1
  }).status,'missing'
));

test('Daily dose',()=>expectCalc('dose-daily',{
  weight:10,direction:'mg/kg/ngày',dose:12,frequency:3
},[120,40]));

test('Per dose',()=>expectCalc('dose-daily',{
  weight:10,direction:'mg/kg/lần',dose:4,frequency:3
},[120,40]));

test('Fractional frequency blocked',()=>assert.equal(
  calculate(get('dose-daily'),{
    weight:10,direction:'mg/kg/lần',dose:4,frequency:1.5
  }).status,'invalid'
));

test('Concentration',()=>expectCalc('drug-concentration',{
  unit:'mg',amount:100,volume:20
},[5]));

test('Drug volume',()=>expectCalc('drug-volume',{
  unit:'mg',dose:10,concentration:5
},[2]));

for (const [doseUnit,concentrationUnit,dose,concentration,rate] of [
  ['µg/kg/phút','mg',2,0.6,2],
  ['mg/kg/giờ','µg',0.12,600,2],
  ['unit/kg/giờ','unit',0.1,0.5,2],
  ['mg/kg/phút','mg',0.002,0.6,2],
  ['µg/kg/giờ','µg',120,600,2],
  ['unit/kg/phút','unit',0.01,3,2]
]) {
  const common={
    weight:10,doseUnit,concentrationUnit,concentration
  };
  test('Infusion rate '+doseUnit,()=>expectCalc(
    'infusion-rate',{...common,dose},[rate]
  ));
  test('Infusion reverse '+doseUnit,()=>expectCalc(
    'infusion-dose',{...common,rate},[dose]
  ));
}

test('Incompatible mass and activity units',()=>assert.equal(
  calculate(get('infusion-rate'),{
    weight:10,doseUnit:'unit/kg/giờ',
    concentrationUnit:'mg',concentration:1,dose:1
  }).status,'error'
));

test('Invalid concentration zero',()=>assert.equal(
  calculate(get('drug-volume'),{
    unit:'mg',dose:10,concentration:0
  }).status,'invalid'
));

// v0.8.11e - Fluid and electrolyte tests
for(const [weight,expected] of [
  [5,[500,500/24,20]],
  [10,[1000,1000/24,40]],
  [15,[1250,1250/24,50]],
  [20,[1500,62.5,60]],
  [25,[1600,1600/24,65]]
]){
  test('Maintenance '+weight,()=>expectCalc(
    'maintenance-fluid',{weight},expected
  ));
}
test('Fluid deficit',()=>expectCalc('fluid-deficit',{
  weight:10,dehydration:5
},[500]));
test('Fluid deficit zero',()=>expectCalc('fluid-deficit',{
  weight:10,dehydration:0
},[0]));
test('Fluid deficit limit',()=>assert.equal(
  calculate(get('fluid-deficit'),{
    weight:10,dehydration:21
  }).status,'invalid'
));
test('Corrected sodium',()=>expectCalc('corrected-sodium',{
  sodium:130,glucose:25
},[136]));
test('Corrected sodium baseline',()=>expectCalc('corrected-sodium',{
  sodium:140,glucose:5
},[140]));
test('Corrected sodium below scope',()=>assert.equal(
  calculate(get('corrected-sodium'),{
    sodium:140,glucose:4
  }).status,'invalid'
));
const osmInput={sodium:140,glucose:5,urea:5};
test('Osmolality',()=>expectCalc(
  'serum-osmolality',osmInput,[290,285]
));
for(const [measured,expected] of [
  [300,10],[290,0],[285,-5]
]){
  test('Osmolal gap '+measured,()=>expectCalc(
    'osmolal-gap',{...osmInput,measured},[expected]
  ));
}
test('Free water deficit',()=>expectCalc('free-water-deficit',{
  weight:10,tbw:0.6,sodium:154,target:140
},[600]));
test('Free water deficit zero',()=>expectCalc('free-water-deficit',{
  weight:10,tbw:0.6,sodium:145,target:145
},[0]));
test('Invalid TBW factor',()=>assert.equal(
  calculate(get('free-water-deficit'),{
    weight:10,tbw:1.1,sodium:154,target:140
  }).status,'invalid'
));
test('Free water below scope',()=>assert.equal(
  calculate(get('free-water-deficit'),{
    weight:10,tbw:0.6,sodium:140,target:140
  }).status,'invalid'
));

// v0.8.11f - Critical care calculation tests
test('MAP standard',()=>expectCalc(
  'mean-arterial-pressure',{sbp:120,dbp:60},[80]
));
test('MAP pediatric example',()=>expectCalc(
  'mean-arterial-pressure',{sbp:90,dbp:45},[60]
));
test('MAP invalid pressure order',()=>assert.equal(
  calculate(get('mean-arterial-pressure'),{
    sbp:60,dbp:90
  }).status,'error'
));
test('MAP missing DBP',()=>assert.equal(
  calculate(get('mean-arterial-pressure'),{
    sbp:90
  }).status,'missing'
));
for(const [map,icp,expected] of [
  [80,20,60],
  [60,0,60],
  [60,60,0],
  [50,60,-10],
  [60,-5,65]
]){
  test('CPP '+map+'/'+icp,()=>expectCalc(
    'cerebral-perfusion-pressure',{map,icp},[expected]
  ));
}
for(const [pao2,fio2,expected] of [
  [100,50,200],
  [80,100,80],
  [84,21,400]
]){
  test('PF '+pao2+'/'+fio2,()=>expectCalc(
    'pf-ratio',{pao2,fio2},[expected]
  ));
}
for(const fio2 of [0,0.21,20,101]){
  test('Invalid FiO2 '+fio2,()=>assert.equal(
    calculate(get('pf-ratio'),{
      pao2:100,fio2
    }).status,'invalid'
  ));
}
for(const [spo2,fio2,expected] of [
  [95,50,190],
  [88,100,88],
  [97,50,194]
]){
  test('SF '+spo2+'/'+fio2,()=>expectCalc(
    'sf-ratio',{spo2,fio2},[expected]
  ));
}
for(const spo2 of [0,87,98,101]){
  test('SF invalid SpO2 '+spo2,()=>assert.equal(
    calculate(get('sf-ratio'),{
      spo2,fio2:50
    }).status,'invalid'
  ));
}
for(const [fio2,paw,pao2,expected] of [
  [80,20,100,16],
  [50,10,100,5],
  [100,20,50,40]
]){
  test('OI '+fio2+'/'+paw+'/'+pao2,()=>expectCalc(
    'oxygenation-index',{fio2,paw,pao2},[expected]
  ));
}
test('OI zero PaO2',()=>assert.equal(
  calculate(get('oxygenation-index'),{
    fio2:50,paw:10,pao2:0
  }).status,'invalid'
));
test('OI zero Paw',()=>assert.equal(
  calculate(get('oxygenation-index'),{
    fio2:50,paw:0,pao2:100
  }).status,'invalid'
));
for(const [fio2,paw,spo2,expected] of [
  [60,18,90,12],
  [50,10,97,500/97],
  [100,20,88,2000/88]
]){
  test('OSI '+fio2+'/'+paw+'/'+spo2,()=>expectCalc(
    'oxygen-saturation-index',{fio2,paw,spo2},[expected]
  ));
}
for(const spo2 of [87,98]){
  test('OSI invalid SpO2 '+spo2,()=>assert.equal(
    calculate(get('oxygen-saturation-index'),{
      fio2:60,paw:18,spo2
    }).status,'invalid'
  ));
}
test('Driving pressure',()=>expectCalc(
  'driving-pressure',{pplat:25,peep:10},[15]
));
test('Driving pressure zero PEEP',()=>expectCalc(
  'driving-pressure',{pplat:15,peep:0},[15]
));
for(const [pplat,peep] of [[10,10],[8,10]]){
  test('Driving pressure invalid '+pplat+'/'+peep,()=>assert.equal(
    calculate(get('driving-pressure'),{
      pplat,peep
    }).status,'error'
  ));
}
test('Static compliance',()=>expectCalc(
  'respiratory-compliance',{
    vt:150,pplat:25,peep:10
  },[15,10]
));
test('Static compliance decimal',()=>expectCalc(
  'respiratory-compliance',{
    vt:80,pplat:22,peep:10
  },[12,80/12]
));
test('Static compliance zero gradient',()=>assert.equal(
  calculate(get('respiratory-compliance'),{
    vt:100,pplat:10,peep:10
  }).status,'error'
));
test('Static compliance negative gradient',()=>assert.equal(
  calculate(get('respiratory-compliance'),{
    vt:100,pplat:8,peep:10
  }).status,'error'
));
test('Static compliance zero Vt',()=>assert.equal(
  calculate(get('respiratory-compliance'),{
    vt:0,pplat:20,peep:10
  }).status,'invalid'
));

// v0.8.11g - Renal calculation tests
const egfrInput={
  age:12,sex:'Nam',height:140,
  creatinine:0.7,creatinineUnit:'mg/dL'
};
test('eGFR male age 12',()=>expectCalc(
  'pediatric-egfr',egfrInput,[82.6,78]
));
test('eGFR creatinine SI',()=>expectCalc(
  'pediatric-egfr',{
    ...egfrInput,creatinine:61.88,creatinineUnit:'µmol/L'
  },[82.6,78]
));
test('eGFR female age 12',()=>expectCalc(
  'pediatric-egfr',{...egfrInput,sex:'Nữ'},[82.6,72.2]
));
test('eGFR age 6',()=>expectCalc(
  'pediatric-egfr',{...egfrInput,age:6},
  [82.6,78*1.008**(-6)]
));
test('eGFR male age 15',()=>expectCalc(
  'pediatric-egfr',{...egfrInput,age:15},
  [82.6,78*1.045**3]
));
test('eGFR female age 15',()=>expectCalc(
  'pediatric-egfr',{...egfrInput,age:15,sex:'Nữ'},
  [82.6,72.2*1.023**3]
));
test('eGFR male age 18',()=>expectCalc(
  'pediatric-egfr',{...egfrInput,age:18},[101.6]
));
test('eGFR female age 25',()=>expectCalc(
  'pediatric-egfr',{...egfrInput,age:25,sex:'Nữ'},[82.8]
));
for(const age of [0.5,26]){
  test('eGFR invalid age '+age,()=>assert.equal(
    calculate(get('pediatric-egfr'),{
      ...egfrInput,age
    }).status,'invalid'
  ));
}
test('eGFR zero creatinine',()=>assert.equal(
  calculate(get('pediatric-egfr'),{
    ...egfrInput,creatinine:0
  }).status,'invalid'
));
test('eGFR invalid sex',()=>assert.equal(
  calculate(get('pediatric-egfr'),{
    ...egfrInput,sex:'unknown'
  }).status,'invalid'
));
test('Urine output standard',()=>expectCalc(
  'urine-output',{weight:10,volume:60,hours:6},[1]
));
test('Urine output zero',()=>expectCalc(
  'urine-output',{weight:10,volume:0,hours:6},[0]
));
test('Urine output fractional hours',()=>expectCalc(
  'urine-output',{weight:10,volume:15,hours:0.5},[3]
));
test('Urine output zero time',()=>assert.equal(
  calculate(get('urine-output'),{
    weight:10,volume:60,hours:0
  }).status,'invalid'
));
const renalFractionInput={
  plasmaCr:1,plasmaCrUnit:'mg/dL',
  urineCr:100,urineCrUnit:'mg/dL'
};
test('FeNa standard',()=>expectCalc(
  'fena',{...renalFractionInput,plasma:140,urine:70},[0.5]
));
test('FeNa mixed creatinine units',()=>expectCalc(
  'fena',{
    ...renalFractionInput,plasma:140,urine:70,
    plasmaCr:88.4,plasmaCrUnit:'µmol/L',
    urineCr:8.84,urineCrUnit:'mmol/L'
  },[0.5]
));
test('FeUrea standard',()=>expectCalc(
  'feurea',{...renalFractionInput,plasma:10,urine:300},[30]
));
test('FeUrea mixed creatinine units',()=>expectCalc(
  'feurea',{
    ...renalFractionInput,plasma:10,urine:300,
    plasmaCr:88.4,plasmaCrUnit:'µmol/L',
    urineCr:8.84,urineCrUnit:'mmol/L'
  },[30]
));
for(const id of ['fena','feurea']){
  test(id+' zero urinary solute',()=>expectCalc(
    id,{...renalFractionInput,plasma:10,urine:0},[0]
  ));
  test(id+' zero plasma solute',()=>assert.equal(
    calculate(get(id),{
      ...renalFractionInput,plasma:0,urine:10
    }).status,'invalid'
  ));
  test(id+' zero urine creatinine',()=>assert.equal(
    calculate(get(id),{
      ...renalFractionInput,plasma:10,urine:10,urineCr:0
    }).status,'invalid'
  ));
}

// v0.8.11h - Acid-base calculation tests
for(const [sodium,chloride,hco3,expected] of [
  [140,104,24,12],
  [140,100,10,30],
  [140,116,24,0],
  [140,120,24,-4]
]){
  test('Anion gap '+expected,()=>expectCalc(
    'anion-gap',{sodium,chloride,hco3},[expected]
  ));
}
const agInput={sodium:140,chloride:104,hco3:24};
test('AG corrected albumin g/L',()=>expectCalc(
  'corrected-anion-gap',{
    ...agInput,albumin:20,albuminUnit:'g/L'
  },[12,17]
));
test('AG corrected albumin g/dL',()=>expectCalc(
  'corrected-anion-gap',{
    ...agInput,albumin:2,albuminUnit:'g/dL'
  },[12,17]
));
test('AG normal albumin',()=>expectCalc(
  'corrected-anion-gap',{
    ...agInput,albumin:40,albuminUnit:'g/L'
  },[12,12]
));
test('AG high albumin',()=>expectCalc(
  'corrected-anion-gap',{
    ...agInput,albumin:5,albuminUnit:'g/dL'
  },[12,9.5]
));
test('AG corrected negative',()=>expectCalc(
  'corrected-anion-gap',{
    sodium:140,chloride:120,hco3:24,
    albumin:4,albuminUnit:'g/dL'
  },[-4,-4]
));
test('AG missing bicarbonate',()=>assert.equal(
  calculate(get('anion-gap'),{
    sodium:140,chloride:104
  }).status,'missing'
));
test('Winter within range',()=>expectCalc(
  'acid-base-compensation',{
    mode:'Toan chuyển hóa',hco3:12,paco2:26
  },[24,28,26,0]
));
test('Winter above range',()=>expectCalc(
  'acid-base-compensation',{
    mode:'Toan chuyển hóa',hco3:12,paco2:35
  },[24,28,35,7]
));
test('Winter below range',()=>expectCalc(
  'acid-base-compensation',{
    mode:'Toan chuyển hóa',hco3:12,paco2:20
  },[24,28,20,-4]
));
test('Winter lower boundary',()=>expectCalc(
  'acid-base-compensation',{
    mode:'Toan chuyển hóa',hco3:12,paco2:24
  },[24,28,24,0]
));
test('Winter upper boundary',()=>expectCalc(
  'acid-base-compensation',{
    mode:'Toan chuyển hóa',hco3:12,paco2:28
  },[24,28,28,0]
));
test('Metabolic alkalosis',()=>expectCalc(
  'acid-base-compensation',{
    mode:'Kiềm chuyển hóa',hco3:36,paco2:48
  },[47.2,49,48,0]
));
test('Metabolic alkalosis compensation cap',()=>expectCalc(
  'acid-base-compensation',{
    mode:'Kiềm chuyển hóa',hco3:44,paco2:55
  },[52,55,55,0]
));
for(const [mode,hco3,paco2,expected] of [
  ['Toan hô hấp cấp',27,60,[26,28,27,0]],
  ['Toan hô hấp mạn',31,60,[30,32,31,0]],
  ['Kiềm hô hấp cấp',21,20,[20,22,21,0]],
  ['Kiềm hô hấp mạn',15,20,[14,16,15,0]]
]){
  test(mode,()=>expectCalc(
    'acid-base-compensation',{mode,hco3,paco2},expected
  ));
}
for(const [mode,hco3,paco2] of [
  ['Toan chuyển hóa',24,40],
  ['Kiềm chuyển hóa',24,40],
  ['Toan hô hấp cấp',24,30],
  ['Kiềm hô hấp mạn',24,50],
  ['Kiềm chuyển hóa',60,60]
]){
  test('Invalid compensation scope '+mode+' '+hco3,()=>assert.equal(
    calculate(get('acid-base-compensation'),{
      mode,hco3,paco2
    }).status,'error'
  ));
}

// v0.8.11i - Neonatal and nutrition tests
const girInput={
  weight:3,
  glucose1:10,rate1:9,
  glucose2:0,rate2:0,
  glucose3:0,rate3:0
};
test('GIR single infusion',()=>expectCalc(
  'gir',girInput,[5,7.2]
));
test('GIR multiple infusions',()=>expectCalc(
  'gir',{
    ...girInput,glucose2:5,rate2:3.6
  },[6,8.64]
));
test('GIR three infusions',()=>expectCalc(
  'gir',{
    ...girInput,glucose2:5,rate2:3.6,
    glucose3:10,rate3:1.8
  },[7,10.08]
));
test('GIR zero',()=>expectCalc(
  'gir',{...girInput,rate1:0},[0,0]
));
test('GIR zero weight',()=>assert.equal(
  calculate(get('gir'),{
    ...girInput,weight:0
  }).status,'invalid'
));
test('GIR invalid glucose concentration',()=>assert.equal(
  calculate(get('gir'),{
    ...girInput,glucose1:101
  }).status,'invalid'
));
test('GIR missing infusion field',()=>assert.equal(
  calculate(get('gir'),{
    ...girInput,rate3:''
  }).status,'missing'
));
const insulinInput={
  weight:10,concentration:1,
  mode:'Liều sang tốc độ',value:0.1
};
test('Insulin unlocked',()=>assert.equal(
  get('insulin').planned,false
));
test('Insulin forward',()=>expectCalc(
  'insulin',insulinInput,[1]
));
test('Insulin reverse',()=>expectCalc(
  'insulin',{
    ...insulinInput,
    mode:'Tốc độ sang liều',value:1
  },[0.1]
));
test('Insulin decimal concentration',()=>expectCalc(
  'insulin',{...insulinInput,concentration:0.5},[2]
));
test('Insulin zero rate',()=>expectCalc(
  'insulin',{...insulinInput,value:0},[0]
));
test('Insulin zero concentration blocked',()=>assert.equal(
  calculate(get('insulin'),{
    ...insulinInput,concentration:0
  }).status,'invalid'
));
const tfiInput={
  weight:3,enteral:150,iv:100,
  medications:30,other:20
};
test('Total fluid intake',()=>expectCalc(
  'total-fluid-intake',tfiInput,[300,100]
));
test('Total fluid zero intake',()=>expectCalc(
  'total-fluid-intake',{
    weight:3,enteral:0,iv:0,
    medications:0,other:0
  },[0,0]
));
test('Total fluid invalid negative',()=>assert.equal(
  calculate(get('total-fluid-intake'),{
    ...tfiInput,other:-1
  }).status,'invalid'
));
const nutritionInput={
  weight:3,enteralEnergy:180,parenteralEnergy:120,
  enteralProtein:6,parenteralProtein:3
};
test('Nutrition combined intake',()=>expectCalc(
  'nutrition-intake',nutritionInput,[300,100,9,3]
));
test('Nutrition enteral only',()=>expectCalc(
  'nutrition-intake',{
    ...nutritionInput,parenteralEnergy:0,
    parenteralProtein:0
  },[180,60,6,2]
));
test('Nutrition parenteral only',()=>expectCalc(
  'nutrition-intake',{
    ...nutritionInput,enteralEnergy:0,
    enteralProtein:0
  },[120,40,3,1]
));
test('Nutrition zero intake',()=>expectCalc(
  'nutrition-intake',{
    weight:3,enteralEnergy:0,parenteralEnergy:0,
    enteralProtein:0,parenteralProtein:0
  },[0,0,0,0]
));
test('Nutrition zero weight',()=>assert.equal(
  calculate(get('nutrition-intake'),{
    ...nutritionInput,weight:0
  }).status,'invalid'
));
test('Nutrition negative protein',()=>assert.equal(
  calculate(get('nutrition-intake'),{
    ...nutritionInput,enteralProtein:-1
  }).status,'invalid'
));

// v0.8.11l - Group and specialty integrity
const calcGroups=run('CALC_GROUPS');
test('Calculation group count',()=>{
  assert.equal(calcGroups.length,9);
  assert.equal(calcGroups.filter(g=>g.id!=='planned').length,8);
});
test('Calculation group IDs unique',()=>{
  const ids=Array.from(calcGroups,g=>g.id);
  assert.equal(new Set(ids).size,ids.length);
});
test('Calculation group membership',()=>{
  const grouped=Array.from(calcGroups).flatMap(g=>Array.from(g.ids));
  assert.equal(grouped.length,38);
  assert.equal(new Set(grouped).size,38);
  assert.deepEqual(grouped.sort(),Array.from(items,x=>x.id).sort());
});
test('Calculator group assignment',()=>{
  for(const item of items){
    const group=calcGroups.find(g=>g.ids.includes(item.id));
    assert.ok(group,item.id);
    assert.equal(item.calcGroup,group.id,item.id);
    assert.equal(item.calcGroupTitle,group.title,item.id);
  }
});
test('Active calculator group sizes',()=>{
  const expected=[3,7,7,8,4,3,4,1];
  const actual=Array.from(
    calcGroups.filter(g=>g.id!=='planned'),
    g=>items.filter(x=>x.calcGroup===g.id&&!x.planned).length
  );
  assert.deepEqual(actual,expected);
});
test('Calculator specialties assigned',()=>{
  const allowed=[
    'general','emergency','picu','neonatal',
    'infectious','respiratory','cardiology','nephrology',
    'neurology','gastroenterology','hematology','endocrinology',
    'immunology','nutrition','toxicology','other'
  ];
  for(const item of items){
    assert.ok(Array.isArray(item.categories)&&item.categories.length,item.id);
    assert.ok(item.categories.every(c=>allowed.includes(c)),item.id);
    assert.equal(new Set(item.categories).size,item.categories.length,item.id);
  }
});
test('Only renal-dose remains planned',()=>{
  assert.deepEqual(
    Array.from(items.filter(x=>x.planned),x=>x.id),
    ['renal-dose']
  );
});
test('Blood gas has separate group',()=>{
  assert.equal(get('blood-gas-interpretation').calcGroup,'blood-gas');
  assert.equal(get('blood-gas-interpretation').analysis,'blood-gas');
});
test('Calculation group mapping completeness',()=>{
  const groups=run('CALC_GROUPS');
  const actual=Array.from(items,x=>x.id);
  const mapped=Array.from(groups).flatMap(g=>Array.from(g.ids));
  const missing=actual.filter(id=>!mapped.includes(id));
  const unknown=mapped.filter(id=>!actual.includes(id));
  const duplicates=mapped.filter((id,i)=>mapped.indexOf(id)!==i);
  assert.equal(
    missing.length+unknown.length+duplicates.length,
    0,
    JSON.stringify({missing,unknown,duplicates})
  );
});
// ==========================================
// TỔNG KẾT
// ==========================================

console.log('\n==========================');
console.log('CALCULATION TEST SUMMARY');
console.log('PASS:', pass);
console.log('FAIL:', fail);
console.log('==========================');

process.exitCode = fail ? 1 : 0;
