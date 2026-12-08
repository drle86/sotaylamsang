
const DATA_TINH_LIEU = [

  // ==========================================
  // 1. DIỆN TÍCH DA (BSA)
  // ==========================================
  {
    id: 'bsa',
    title: 'Diện tích da (BSA)',
    subtitle: 'Cân nặng, chiều cao — Mosteller',
    keywords: 'bsa dien tich da m2',
    source: 'Mosteller RD. N Engl J Med. 1987;317:1098.',

    formula: 'BSA = √(cân nặng × chiều cao / 3600)',

    fields: [
      {
        id: 'weight',
        label: 'Cân nặng',
        unit: 'kg'
      },
      {
        id: 'height',
        label: 'Chiều cao',
        unit: 'cm'
      }
    ],

    calculate: function(v) {
      const bsa = Math.sqrt(v.weight * v.height / 3600);

      return [
        {
          label: 'Diện tích da',
          value: bsa,
          unit: 'm²'
        }
      ];
    }
  },

  // ==========================================
  // 2. TÍNH LIỀU THUỐC THEO M2 DA
  // ==========================================
  {
    id: 'dose-bsa',
    title: 'Tính liều thuốc theo m² da',
    subtitle: 'Quy đổi liều đã chỉ định theo diện tích da',
    keywords: 'lieu thuoc bsa m2',

    formula: 'BSA = √(kg × cm / 3600); Liều = BSA × liều đã chỉ định',

    note: 'Nhập liều mg/m²/lần đã được xác định theo phác đồ. Chưa tự hiệu chỉnh liều tối đa.',

    fields: [
      {
        id: 'weight',
        label: 'Cân nặng',
        unit: 'kg'
      },
      {
        id: 'height',
        label: 'Chiều cao',
        unit: 'cm'
      },
      {
        id: 'dose',
        label: 'Liều đã chỉ định',
        unit: 'mg/m²/lần'
      }
    ],

    calculate: function(v) {
      const bsa = Math.sqrt(v.weight * v.height / 3600);
      const dose = bsa * v.dose;

      return [
        {
          label: 'Diện tích da',
          value: bsa,
          unit: 'm²'
        },
        {
          label: 'Liều quy đổi',
          value: dose,
          unit: 'mg/lần'
        }
      ];
    }
  },

  // ==========================================
  // 3. TÍNH LIỀU THUỐC THEO CÂN NẶNG
  // ==========================================
  {
    id: 'dose-weight',
    title: 'Tính liều thuốc theo cân nặng',
    subtitle: 'Quy đổi mg/kg/lần sang mg/lần',
    keywords: 'lieu thuoc can nang mg kg',

    formula: 'Liều = cân nặng × liều đã chỉ định',

    note: 'Không tự chọn liều điều trị, số lần dùng hay hiệu chỉnh chức năng thận.',

    fields: [
      {
        id: 'weight',
        label: 'Cân nặng',
        unit: 'kg'
      },
      {
        id: 'dose',
        label: 'Liều đã chỉ định',
        unit: 'mg/kg/lần'
      }
    ],

    calculate: function(v) {
      return [
        {
          label: 'Liều quy đổi',
          value: v.weight * v.dose,
          unit: 'mg/lần'
        }
      ];
    }
  },

  // ==========================================
  // 4. TỐC ĐỘ DỊCH TRUYỀN
  // ==========================================
  {
    id: 'fluid-rate',
    title: 'Tốc độ dịch truyền',
    subtitle: 'Tính tốc độ truyền mL/giờ',
    keywords: 'dich truyen toc do ml gio',

    formula: 'Tốc độ = thể tích / thời gian',

    note: 'Chỉ quy đổi thể tích và thời gian đã chỉ định, không xác định nhu cầu dịch.',

    fields: [
      {
        id: 'volume',
        label: 'Thể tích dịch',
        unit: 'mL'
      },
      {
        id: 'hours',
        label: 'Thời gian truyền',
        unit: 'giờ'
      }
    ],

    calculate: function(v) {
      return [
        {
          label: 'Tốc độ truyền',
          value: v.volume / v.hours,
          unit: 'mL/giờ'
        }
      ];
    }
  },

  // ==========================================
  // 5. INSULIN - DỰ KIẾN PHÁT TRIỂN
  // ==========================================
  {
    id: 'insulin',
    title: 'Insulin truyền tĩnh mạch',
    subtitle: 'Chưa tích hợp phác đồ',
    keywords: 'insulin glucose duong mau',

    planned: true,

    note: 'Cần xác định chỉ định, đối tượng, phác đồ, nồng độ pha, theo dõi glucose và kali trước khi triển khai.'
  },

  // ==========================================
  // 6. CHỨC NĂNG THẬN - DỰ KIẾN PHÁT TRIỂN
  // ==========================================
  {
    id: 'renal-dose',
    title: 'Chức năng thận và hiệu chỉnh liều',
    subtitle: 'Chưa tích hợp công thức',
    keywords: 'creatinin creatinine egfr than',

    planned: true,

    note: 'Cần chọn công thức phù hợp lứa tuổi, đơn vị creatinin và hướng dẫn hiệu chỉnh riêng của từng thuốc.'
  }

];

// v0.7.5.4 - Trạng thái nội dung
DATA_TINH_LIEU.forEach(item => {
  item.quality = {
    development: item.planned ? 'planned' : 'implemented',
    evidence: 'pending',
    software: item.planned ? 'pending' : 'partial',
    clinical: 'unvalidated',
    testVersion: item.planned ? null : '0.7.5.3'
  };
});

// ==========================================
// v0.8.11c-d - BASIC AND DRUG CALCULATIONS
// ==========================================
const CALC_LAB = [
  ['glucose','Glucose','mg/dL','mmol/L',0.0555],
  ['creatinine','Creatinine','mg/dL','µmol/L',88.4],
  ['bilirubin','Bilirubin','mg/dL','µmol/L',17.1],
  ['bun','Ure nitrogen / Ure','BUN mg/dL','Ure mmol/L',0.357],
  ['albumin','Albumin','g/dL','g/L',10],
  ['hb','Hemoglobin','g/dL','g/L',10]
];

const CALC_LAB_OPTIONS = CALC_LAB.flatMap(([id,name,from,to]) => [
  {value:id+'-forward',label:`${name}: ${from} → ${to}`},
  {value:id+'-reverse',label:`${name}: ${to} → ${from}`}
]);

const calcField = (id,label,unit,extra={}) => ({
  id,label,unit,...extra
});
const calcChoice = (id,label,options) => calcField(id,label,'',{
  type:'select',
  options:options.map(value=>({value,label:value}))
});
const calcOutput = (label,value,unit) => ({label,value,unit});
const calcDrugSource = 'https://openstax.org/books/pharmacology/pages/2-4-dosage-calculations';
const calcDrugNote = 'Chỉ quy đổi chỉ định đã xác định; kiểm tra độc lập đơn vị, nồng độ, giới hạn liều và tốc độ trước khi sử dụng.';
const calcMassUnits = ['mg','µg','unit'];
const calcDoseUnits = [
  'mg/kg/giờ','mg/kg/phút',
  'µg/kg/giờ','µg/kg/phút',
  'unit/kg/giờ','unit/kg/phút'
];

function calcInfusionFactor(doseUnit,concentrationUnit) {
  const [mass,,time] = doseUnit.split('/');
  if ((mass === 'unit') !== (concentrationUnit === 'unit')) {
    throw new Error('Incompatible units');
  }
  const scale = u => u === 'mg' ? 1000 : 1;
  return scale(mass)/scale(concentrationUnit)*
    (time === 'phút' ? 60 : 1);
}

DATA_TINH_LIEU.push(
  {
    id:'bmi',
    title:'Chỉ số khối cơ thể (BMI)',
    subtitle:'Cân nặng và chiều cao',
    keywords:'bmi chi so khoi co the',
    formula:'BMI = kg / (cm / 100)²',
    note:'Không phân loại BMI trẻ em theo ngưỡng người lớn. Cần tuổi, giới và biểu đồ tăng trưởng phù hợp.',
    references:[{
      text:'CDC. Calculating BMI.',
      url:'https://www.cdc.gov/growth-chart-training/hcp/using-bmi/calculating-bmi.html'
    }],
    fields:[
      calcField('weight','Cân nặng','kg'),
      calcField('height','Chiều cao','cm')
    ],
    calculate:v=>[
      calcOutput('BMI',v.weight/(v.height/100)**2,'kg/m²')
    ]
  },
  {
    id:'lab-conversion',
    title:'Quy đổi đơn vị xét nghiệm',
    subtitle:'Glucose, creatinine, bilirubin, ure, albumin, Hb',
    keywords:'quy doi xet nghiem glucose creatinine bilirubin bun ure albumin hemoglobin',
    formula:'Giá trị × hệ số hoặc chia hệ số khi đổi ngược',
    note:'Chọn đúng xét nghiệm và chiều quy đổi. BUN là nitơ ure máu, không phải khối lượng toàn phân tử ure.',
    references:[{
      text:'Labcorp. SI Unit Conversion Table.',
      url:'https://www.labcorp.com/test-menu/resources/si-unit-conversion-table'
    }],
    fields:[
      calcField('conversion','Chiều quy đổi','',{
        type:'select',options:CALC_LAB_OPTIONS
      }),
      calcField('value','Giá trị theo đơn vị đầu vào đã chọn','',{
        allowZero:true
      })
    ],
    allowZeroResult:true,
    calculate:v=>{
      const [id,direction]=v.conversion.split('-');
      const [,name,from,to,factor]=CALC_LAB.find(x=>x[0]===id);
      return [
        calcOutput(
          name,
          direction==='forward'?v.value*factor:v.value/factor,
          direction==='forward'?to:from
        )
      ];
    }
  },
  {
    id:'dose-daily',
    title:'Quy đổi liều ngày và liều lần',
    subtitle:'Chia liều đều theo số lần đã chỉ định',
    keywords:'mg kg ngay lan chia lieu',
    formula:'mg/lần = mg/kg/ngày × kg / số lần; chiều ngược nhân số lần',
    fields:[
      calcField('weight','Cân nặng','kg'),
      calcChoice('direction','Đơn vị liều nhập',[
        'mg/kg/ngày','mg/kg/lần'
      ]),
      calcField('dose','Liều theo đơn vị đã chọn',''),
      calcField('frequency','Số lần dùng mỗi ngày','lần/ngày',{
        integer:true
      })
    ],
    calculate:v=>{
      const daily=v.dose*v.weight*
        (v.direction==='mg/kg/lần'?v.frequency:1);
      return [
        calcOutput('Tổng liều ngày',daily,'mg/ngày'),
        calcOutput('Liều mỗi lần',daily/v.frequency,'mg/lần')
      ];
    }
  },
  {
    id:'drug-concentration',
    title:'Nồng độ thuốc sau pha',
    subtitle:'Lượng thuốc / thể tích cuối',
    keywords:'nong do pha thuoc mg ml',
    formula:'Nồng độ = lượng thuốc / thể tích cuối cùng',
    fields:[
      calcChoice('unit','Đơn vị lượng thuốc',calcMassUnits),
      calcField('amount','Tổng lượng thuốc',''),
      calcField('volume','Thể tích cuối cùng','mL')
    ],
    calculate:v=>[
      calcOutput('Nồng độ',v.amount/v.volume,v.unit+'/mL')
    ]
  },
  {
    id:'drug-volume',
    title:'Thể tích thuốc cần lấy',
    subtitle:'Liều đã chỉ định / nồng độ',
    keywords:'the tich thuoc can lay',
    formula:'mL = liều / nồng độ cùng đơn vị lượng thuốc',
    fields:[
      calcChoice('unit','Đơn vị lượng thuốc chung cho liều và nồng độ',calcMassUnits),
      calcField('dose','Liều đã chỉ định',''),
      calcField('concentration','Nồng độ theo đơn vị đã chọn','/mL')
    ],
    calculate:v=>[
      calcOutput('Thể tích thuốc',v.dose/v.concentration,'mL')
    ]
  },
  ...['infusion-rate','infusion-dose'].map(id=>({
    id,
    title:id==='infusion-rate'
      ?'Tốc độ bơm tiêm điện'
      :'Tính ngược liều thuốc đang truyền',
    subtitle:'Quy đổi truyền liên tục theo cân nặng',
    keywords:'bom tiem dien truyen lien tuc tinh nguoc',
    formula:id==='infusion-rate'
      ?'mL/giờ = liều × kg × hệ số đơn vị / nồng độ'
      :'Liều = mL/giờ × nồng độ / (kg × hệ số đơn vị)',
    fields:[
      calcField('weight','Cân nặng','kg'),
      calcChoice('doseUnit','Đơn vị liều',calcDoseUnits),
      calcChoice('concentrationUnit','Đơn vị lượng thuốc trong nồng độ',calcMassUnits),
      calcField('concentration','Nồng độ thuốc theo đơn vị đã chọn','/mL'),
      id==='infusion-rate'
        ?calcField('dose','Liều truyền đã chỉ định','')
        :calcField('rate','Tốc độ đang truyền','mL/giờ')
    ],
    calculate:v=>{
      const factor=calcInfusionFactor(v.doseUnit,v.concentrationUnit);
      return id==='infusion-rate'
        ?[calcOutput('Tốc độ truyền',
          v.dose*v.weight*factor/v.concentration,'mL/giờ')]
        :[calcOutput('Liều truyền',
          v.rate*v.concentration/(v.weight*factor),v.doseUnit)];
    }
  }))
);

for (const id of [
  'dose-daily','drug-concentration','drug-volume',
  'infusion-rate','infusion-dose'
]) {
  const item=DATA_TINH_LIEU.find(x=>x.id===id);
  item.note=calcDrugNote+(id==='drug-concentration'
    ?' Dùng thể tích cuối, không phải riêng thể tích dung môi.':'');
  item.references=[{
    text:'OpenStax. Dosage Calculations.',
    url:calcDrugSource
  }];
}

for (const item of DATA_TINH_LIEU.slice(6)) {
  item.quality={
    development:'implemented',
    evidence:'preliminary',
    software:'partial',
    clinical:'unvalidated',
    testVersion:null
  };
}

// v0.8.11e - Dịch và điện giải
const calcFluidTools = [
  {
    id:'maintenance-fluid',
    title:'Nhu cầu dịch duy trì',
    subtitle:'Holliday–Segar và 4–2–1',
    keywords:'dich duy tri holliday segar 421',
    formula:'100–50–20 mL/kg/ngày; 4–2–1 mL/kg/giờ',
    note:'Ước tính cho trẻ ngoài giai đoạn sơ sinh. Không phải chỉ định truyền dịch; không áp dụng mặc định trong DKA, sốc hoặc suy cơ quan.',
    references:[
      {text:'NICE NG29. Routine maintenance.',url:'https://www.nice.org.uk/guidance/ng29/chapter/recommendations'},
      {text:'RCH. Intravenous fluids.',url:'https://www.rch.org.au/clinicalguide/guideline_index/Intravenous_fluids/'}
    ],
    fields:[
      calcField('weight','Cân nặng','kg')
    ],
    calculate:v=>{
      const a=Math.min(v.weight,10);
      const b=Math.min(Math.max(v.weight-10,0),10);
      const c=Math.max(v.weight-20,0);
      const daily=100*a+50*b+20*c;
      return [
        calcOutput('Holliday–Segar',daily,'mL/ngày'),
        calcOutput('Holliday–Segar / 24',daily/24,'mL/giờ'),
        calcOutput('Quy tắc 4–2–1',4*a+2*b+c,'mL/giờ')
      ];
    }
  },
  {
    id:'fluid-deficit',
    title:'Ước tính thiếu hụt dịch',
    subtitle:'Cân nặng trước mất nước',
    keywords:'mat nuoc thieu hut dich dehydration',
    formula:'Thiếu hụt (mL) = kg trước mất nước × % mất nước × 10',
    note:'Dùng cân nặng trước mất nước, không phải cân nặng hiện tại. Không bao gồm mất tiếp diễn, dịch duy trì hoặc dịch đã bù.',
    references:[
      {text:'StatPearls. Pediatric Dehydration.',url:'https://www.ncbi.nlm.nih.gov/books/NBK436022/'}
    ],
    fields:[
      calcField('weight','Cân nặng trước mất nước','kg'),
      calcField('dehydration','Mức mất nước ước tính','%',{
        allowZero:true,max:20
      })
    ],
    allowZeroResult:true,
    calculate:v=>[
      calcOutput('Thiếu hụt dịch ước tính',v.weight*v.dehydration*10,'mL')
    ]
  },
  {
    id:'corrected-sodium',
    title:'Natri hiệu chỉnh theo glucose',
    subtitle:'Công thức CPS trong tăng glucose máu',
    keywords:'natri sodium hieu chinh glucose dka',
    formula:'Na hiệu chỉnh = Na đo + 0,3 × (glucose mmol/L − 5)',
    note:'Công thức ước tính trong tăng glucose máu; không dùng Na hiệu chỉnh để thay Na đo trong công thức độ thẩm thấu. Không tự chỉ định bù natri.',
    references:[
      {text:'Canadian Paediatric Society. Current recommendations for management of paediatric DKA.',url:'https://cps.ca/en/documents/position/current-recommendations-for-management-of-paediatric-diabetic-ketoacidosis'}
    ],
    fields:[
      calcField('sodium','Natri đo được','mmol/L'),
      calcField('glucose','Glucose máu','mmol/L',{min:5})
    ],
    calculate:v=>[
      calcOutput('Natri hiệu chỉnh',v.sodium+0.3*(v.glucose-5),'mmol/L')
    ]
  },
  ...['serum-osmolality','osmolal-gap'].map(id=>({
    id,
    title:id==='serum-osmolality'
      ?'Độ thẩm thấu huyết tương ước tính'
      :'Khoảng trống thẩm thấu (Osmolal gap)',
    subtitle:'Natri đo, glucose và ure',
    keywords:'tham thau osmolality osmolar gap',
    formula:id==='serum-osmolality'
      ?'Toàn phần = 2 × Na + glucose + ure; hiệu dụng = 2 × Na + glucose'
      :'Gap = độ thẩm thấu đo − (2 × Na + glucose + ure)',
    note:'Các chất tan nhập mmol/L; nhập ure, không nhập BUN mg/dL. Công thức ước tính có thể khác tại mỗi labo. Không dùng gap đơn độc để loại trừ ngộ độc.',
    references:[
      {text:'Gloucestershire Hospitals NHS. Osmolality.',url:'https://www.gloshospitals.nhs.uk/our-services/services-we-offer/pathology/tests-and-investigations/osmolality/'}
    ],
    fields:[
      calcField('sodium','Natri đo được','mmol/L'),
      calcField('glucose','Glucose','mmol/L'),
      calcField('urea','Ure','mmol/L',{allowZero:true}),
      ...(id==='osmolal-gap'
        ?[calcField('measured','Độ thẩm thấu đo được','mOsm/kg')]
        :[])
    ],
    allowZeroResult:id==='osmolal-gap',
    allowNegativeResult:id==='osmolal-gap',
    calculate:v=>{
      const effective=2*v.sodium+v.glucose;
      const total=effective+v.urea;
      return id==='serum-osmolality'
        ?[
          calcOutput('Toàn phần ước tính',total,'mOsm/kg'),
          calcOutput('Hiệu dụng ước tính',effective,'mOsm/kg')
        ]
        :[
          calcOutput('Khoảng trống thẩm thấu',v.measured-total,'mOsm/kg')
        ];
    }
  })),
  {
    id:'free-water-deficit',
    title:'Thiếu hụt nước tự do',
    subtitle:'Ước tính theo TBW hiện tại',
    keywords:'thieu hut nuoc tu do tang natri hypernatremia',
    formula:'Thiếu hụt (L) = TBW hiện tại × (Na hiện tại / Na đích − 1)',
    note:'Chỉ ước tính tĩnh; hệ số TBW phải do người dùng xác định theo tuổi và tình trạng cơ thể. Không tính tốc độ bù, không thay thế đánh giá tuần hoàn và theo dõi natri.',
    references:[
      {text:'StatPearls. Pediatric Dehydration.',url:'https://www.ncbi.nlm.nih.gov/books/NBK436022/'},
      {text:'StatPearls. Hypernatremia.',url:'https://www.ncbi.nlm.nih.gov/books/NBK441960/'}
    ],
    fields:[
      calcField('weight','Cân nặng hiện tại','kg'),
      calcField('tbw','Hệ số tổng lượng nước cơ thể','L/kg',{max:1}),
      calcField('sodium','Natri hiện tại','mmol/L',{min:145}),
      calcField('target','Natri đích do người dùng xác định','mmol/L',{
        min:135,max:145
      })
    ],
    allowZeroResult:true,
    calculate:v=>{
      if(v.target>v.sodium) throw Error('Invalid sodium target');
      const liters=v.weight*v.tbw*(v.sodium-v.target)/v.target;
      return [
        calcOutput('Thiếu hụt nước tự do ước tính',liters*1000,'mL')
      ];
    }
  }
];
for(const item of calcFluidTools){
  item.quality={
    development:'implemented',
    evidence:'preliminary',
    software:'partial',
    clinical:'unvalidated',
    testVersion:null
  };
  DATA_TINH_LIEU.push(item);
}

// ==========================================
// v0.8.11f - Hồi sức, Hô hấp và Huyết động
// ==========================================
const calcPaliccRef={
  text:'PALICC-2. International Guidelines for Pediatric ARDS. 2023.',
  url:'https://doi.org/10.1097/PCC.0000000000003147'
};
const calcMonitoringRef={
  text:'Monitoring in Pediatric ARDS. PALICC-2. 2023.',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9980912/'
};
const calcMechanicsRef={
  text:'Driving pressure in mechanical ventilation: A review. 2024.',
  url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11019631/'
};
const calcFio2Field=()=>calcField(
  'fio2','FiO₂','%',{min:21,max:100}
);
const calcPao2Field=()=>calcField(
  'pao2','PaO₂ động mạch','mmHg'
);
const calcSpo2Field=()=>calcField(
  'spo2','SpO₂','%',{min:88,max:97}
);
const calcPawField=()=>calcField(
  'paw','Áp lực đường thở trung bình','cmH₂O'
);
const calcPplatField=()=>calcField(
  'pplat','Áp lực bình nguyên (Pplat)','cmH₂O'
);
const calcPeepField=()=>calcField(
  'peep','PEEP toàn phần','cmH₂O',{allowZero:true}
);
const calcCriticalTools=[
  {
    id:'mean-arterial-pressure',
    title:'Huyết áp động mạch trung bình (MAP)',
    subtitle:'Ước tính từ huyết áp tâm thu và tâm trương',
    keywords:'map huyet ap dong mach trung binh sbp dbp',
    formula:'MAP = (SBP + 2 × DBP) / 3',
    note:'Giá trị ước tính, không thay thế MAP đo trực tiếp. Độ chính xác giảm khi nhịp tim hoặc dạng sóng huyết áp bất thường.',
    references:[{
      text:'StatPearls. Physiology, Mean Arterial Pressure.',
      url:'https://www.ncbi.nlm.nih.gov/books/NBK538226/'
    }],
    fields:[
      calcField('sbp','Huyết áp tâm thu','mmHg'),
      calcField('dbp','Huyết áp tâm trương','mmHg')
    ],
    calculate:v=>{
      if(v.sbp<v.dbp) throw Error('Invalid blood pressure');
      return [
        calcOutput('MAP ước tính',(v.sbp+2*v.dbp)/3,'mmHg')
      ];
    }
  },
  {
    id:'cerebral-perfusion-pressure',
    title:'Áp lực tưới máu não (CPP)',
    subtitle:'Chênh lệch MAP và ICP',
    keywords:'cpp ap luc tuoi mau nao icp than kinh',
    formula:'CPP = MAP − ICP',
    note:'MAP và ICP cần được đo với mốc tham chiếu phù hợp. Công thức giản lược giả định ICP là áp lực cản dòng chi phối. Không tự xác định CPP mục tiêu theo tuổi.',
    references:[{
      text:'StatPearls. Cerebral Perfusion Pressure.',
      url:'https://www.ncbi.nlm.nih.gov/books/NBK537271/'
    }],
    fields:[
      calcField('map','Huyết áp động mạch trung bình','mmHg'),
      calcField('icp','Áp lực nội sọ','mmHg',{
        allowZero:true,allowNegative:true
      })
    ],
    allowZeroResult:true,
    allowNegativeResult:true,
    calculate:v=>[
      calcOutput('CPP',v.map-v.icp,'mmHg')
    ]
  },
  {
    id:'pf-ratio',
    title:'Tỷ số PaO₂/FiO₂ (P/F)',
    subtitle:'Đánh giá oxy hóa máu động mạch',
    keywords:'pf ratio pao2 fio2 oxy hoa pards ards',
    formula:'P/F = PaO₂ / (FiO₂% / 100)',
    note:'PaO₂ và FiO₂ phải tương ứng cùng thời điểm. Không dùng P/F đơn độc để chẩn đoán hoặc phân độ PARDS.',
    references:[calcPaliccRef,calcMonitoringRef],
    fields:[
      calcPao2Field(),
      calcFio2Field()
    ],
    calculate:v=>[
      calcOutput('P/F',v.pao2*100/v.fio2,'mmHg')
    ]
  },
  {
    id:'sf-ratio',
    title:'Tỷ số SpO₂/FiO₂ (S/F)',
    subtitle:'Đánh giá oxy hóa không xâm lấn',
    keywords:'sf ratio spo2 fio2 pards',
    formula:'S/F = SpO₂% / (FiO₂% / 100)',
    note:'Giới hạn SpO₂ 88–97% trong công cụ này. Cần tín hiệu SpO₂ tin cậy, FiO₂ xác định được và dữ liệu cùng thời điểm. Không tự điều chỉnh oxy để đáp ứng điều kiện nhập liệu.',
    references:[calcPaliccRef,calcMonitoringRef],
    fields:[
      calcSpo2Field(),
      calcFio2Field()
    ],
    calculate:v=>[
      calcOutput('S/F',v.spo2*100/v.fio2,'')
    ]
  },
  {
    id:'oxygenation-index',
    title:'Oxygenation Index (OI)',
    subtitle:'Chỉ số oxy hóa khi thở máy xâm nhập',
    keywords:'oi oxygenation index chi so oxy hoa pards',
    formula:'OI = FiO₂% × Paw / PaO₂',
    note:'Paw là áp lực đường thở trung bình, không phải huyết áp động mạch trung bình. Thông số cần được ghi nhận đồng thời khi thở máy xâm nhập. Không tự phân độ PARDS.',
    references:[calcPaliccRef,calcMonitoringRef],
    fields:[
      calcFio2Field(),
      calcPawField(),
      calcPao2Field()
    ],
    calculate:v=>[
      calcOutput('OI',v.fio2*v.paw/v.pao2,'')
    ]
  },
  {
    id:'oxygen-saturation-index',
    title:'Oxygen Saturation Index (OSI)',
    subtitle:'Chỉ số oxy hóa dựa trên SpO₂',
    keywords:'osi oxygen saturation index spo2 pards',
    formula:'OSI = FiO₂% × Paw / SpO₂%',
    note:'Dùng trong phạm vi thở máy xâm nhập với SpO₂ tin cậy từ 88–97%. Paw là áp lực đường thở trung bình. Không tự phân độ PARDS.',
    references:[calcPaliccRef,calcMonitoringRef],
    fields:[
      calcFio2Field(),
      calcPawField(),
      calcSpo2Field()
    ],
    calculate:v=>[
      calcOutput('OSI',v.fio2*v.paw/v.spo2,'')
    ]
  },
  {
    id:'driving-pressure',
    title:'Driving pressure (ΔP)',
    subtitle:'Áp lực đẩy của hệ hô hấp',
    keywords:'driving pressure delta pplat peep may tho',
    formula:'ΔP = Pplat − PEEP toàn phần',
    note:'Dùng áp lực đo trong điều kiện tĩnh, không có nỗ lực hô hấp làm sai lệch phép đo. PEEP toàn phần bao gồm auto-PEEP. Không thay Pplat bằng PIP.',
    references:[calcPaliccRef,calcMechanicsRef],
    fields:[
      calcPplatField(),
      calcPeepField()
    ],
    calculate:v=>{
      if(v.pplat<=v.peep) throw Error('Invalid driving pressure');
      return [
        calcOutput('Driving pressure',v.pplat-v.peep,'cmH₂O')
      ];
    }
  },
  {
    id:'respiratory-compliance',
    title:'Compliance tĩnh hệ hô hấp',
    subtitle:'Static respiratory system compliance',
    keywords:'compliance cstat crs do gian no he ho hap',
    formula:'Cstat = Vt / (Pplat − PEEP toàn phần)',
    note:'Đo trong điều kiện tĩnh, không có nỗ lực hô hấp gây nhiễu. Sử dụng Vt đo đáng tin cậy tại bệnh nhân, hạn chế sai số do rò khí và thể tích nén trong dây máy thở.',
    references:[calcPaliccRef,calcMechanicsRef],
    fields:[
      calcField('vt','Thể tích khí lưu thông đo được','mL'),
      calcPplatField(),
      calcPeepField()
    ],
    calculate:v=>{
      const dp=v.pplat-v.peep;
      if(dp<=0) throw Error('Invalid pressure gradient');
      return [
        calcOutput('Driving pressure',dp,'cmH₂O'),
        calcOutput('Compliance tĩnh',v.vt/dp,'mL/cmH₂O')
      ];
    }
  }
];
for(const item of calcCriticalTools){
  item.quality={
    development:'implemented',
    evidence:'preliminary',
    software:'partial',
    clinical:'unvalidated',
    testVersion:null
  };
  DATA_TINH_LIEU.push(item);
}

// v0.8.11g - Thận và Tiết niệu
const calcEgfrRef={
  text:'NIDDK. eGFR Equations for Children, Adolescents & Young Adults.',
  url:'https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/children-adolescents-young-adults'
};
const calcKdigoRef={
  text:'KDIGO. Acute Kidney Injury.',
  url:'https://kdigo.org/guidelines/acute-kidney-injury/'
};
const calcCreatinineUnits=['mg/dL','µmol/L','mmol/L'];
function calcCreatinineMg(value,unit){
  switch(unit){
    case 'mg/dL':return value;
    case 'µmol/L':return value/88.4;
    case 'mmol/L':return value*1000/88.4;
    default:throw Error('Invalid creatinine unit');
  }
}
function calcU25Kappa(age,sex){
  if(age<1||age>25) throw Error('Age outside CKiD U25');
  if(sex!=='Nam'&&sex!=='Nữ') throw Error('Invalid sex');
  const male=sex==='Nam';
  if(age<12) return (male?39:36.1)*1.008**(age-12);
  if(age<18) return (male?39:36.1)*(male?1.045:1.023)**(age-12);
  return male?50.8:41.4;
}
const calcRenalTools=[
  {
    id:'pediatric-egfr',
    title:'eGFR nhi khoa',
    subtitle:'Bedside Schwartz và CKiD U25',
    keywords:'egfr gfr schwartz ckid u25 creatinine muc loc cau than',
    formula:'Schwartz = 0,413 × H(cm)/SCr(mg/dL); U25 = κ × H(m)/SCr(mg/dL)',
    note:'Ước tính GFR từ creatinine ở trạng thái ổn định. Không áp dụng cho trẻ dưới 1 tuổi trong công cụ này. Schwartz giới hạn dưới 18 tuổi; U25 từ 1–25 tuổi. Không tự phân độ CKD hoặc hiệu chỉnh liều thuốc.',
    references:[
      calcEgfrRef,
      {text:'Schwartz et al. 2009.',url:'https://doi.org/10.1681/ASN.2008030287'},
      {text:'Pierce et al. CKiD U25.',url:'https://doi.org/10.1016/j.kint.2020.10.047'}
    ],
    fields:[
      calcField('age','Tuổi chính xác','năm',{min:1,max:25}),
      calcChoice('sex','Giới tính sử dụng trong phương trình',['Nam','Nữ']),
      calcField('height','Chiều cao','cm'),
      calcChoice('creatinineUnit','Đơn vị creatinine máu',['mg/dL','µmol/L']),
      calcField('creatinine','Creatinine máu','')
    ],
    calculate:v=>{
      const cr=calcCreatinineMg(v.creatinine,v.creatinineUnit);
      const results=[];
      if(v.age<18){
        results.push(calcOutput(
          'Bedside Schwartz',0.413*v.height/cr,'mL/phút/1,73 m²'
        ));
      }
      results.push(calcOutput(
        'CKiD U25',calcU25Kappa(v.age,v.sex)*(v.height/100)/cr,
        'mL/phút/1,73 m²'
      ));
      return results;
    }
  },
  {
    id:'urine-output',
    title:'Lượng nước tiểu theo cân nặng',
    subtitle:'Urine output',
    keywords:'nuoc tieu urine output thieu nieu vo nieu',
    formula:'UO = thể tích nước tiểu / (cân nặng × thời gian)',
    note:'Dùng thể tích nước tiểu thực tế trong khoảng thời gian xác định. Không tự chẩn đoán hoặc phân độ AKI chỉ từ một kết quả.',
    references:[calcKdigoRef],
    fields:[
      calcField('weight','Cân nặng','kg'),
      calcField('volume','Tổng lượng nước tiểu','mL',{allowZero:true}),
      calcField('hours','Thời gian thu thập','giờ')
    ],
    allowZeroResult:true,
    calculate:v=>[
      calcOutput('Lượng nước tiểu',v.volume/(v.weight*v.hours),'mL/kg/giờ')
    ]
  },
  ...['fena','feurea'].map(id=>({
    id,
    title:id==='fena'
      ?'Phân suất thải natri (FeNa)'
      :'Phân suất thải ure (FeUrea)',
    subtitle:'Xét nghiệm máu và nước tiểu tương ứng',
    keywords:id==='fena'
      ?'fena fractional excretion sodium natri'
      :'feurea fractional excretion urea ure',
    formula:id==='fena'
      ?'FeNa = UNa × PCr / (PNa × UCr) × 100'
      :'FeUrea = UUrea × PCr / (PUrea × UCr) × 100',
    note:'Các mẫu cần tương ứng về thời điểm. Không diễn giải độc lập để xác định nguyên nhân AKI. Thuốc lợi tiểu, CKD, nhiễm khuẩn huyết và các yếu tố khác có thể ảnh hưởng kết quả.',
    references:[
      calcKdigoRef,
      {text:'Fractional excretion indices in AKI.',url:'https://pubmed.ncbi.nlm.nih.gov/?term=fractional+excretion+sodium+urea+acute+kidney+injury'}
    ],
    fields:[
      calcField('plasma',id==='fena'?'Natri máu':'Ure máu','mmol/L'),
      calcField('urine',id==='fena'?'Natri niệu':'Ure niệu','mmol/L',{
        allowZero:true
      }),
      calcChoice('plasmaCrUnit','Đơn vị creatinine máu',calcCreatinineUnits),
      calcField('plasmaCr','Creatinine máu',''),
      calcChoice('urineCrUnit','Đơn vị creatinine niệu',calcCreatinineUnits),
      calcField('urineCr','Creatinine niệu','')
    ],
    allowZeroResult:true,
    calculate:v=>{
      const pc=calcCreatinineMg(v.plasmaCr,v.plasmaCrUnit);
      const uc=calcCreatinineMg(v.urineCr,v.urineCrUnit);
      return [
        calcOutput(id==='fena'?'FeNa':'FeUrea',
          v.urine*pc/(v.plasma*uc)*100,'%')
      ];
    }
  }))
];
for(const item of calcRenalTools){
  item.quality={
    development:'implemented',
    evidence:'preliminary',
    software:'partial',
    clinical:'unvalidated',
    testVersion:null
  };
  DATA_TINH_LIEU.push(item);
}

// v0.8.11h - Khí máu và Toan kiềm
const calcAnionGapRef={
  text:'StatPearls. Anion Gap and Non-Anion Gap Metabolic Acidosis.',
  url:'https://www.ncbi.nlm.nih.gov/books/NBK448090/'
};
const calcAcidBaseRef={
  text:'Merck Manual. Primary Changes and Compensations in Simple Acid-Base Disorders.',
  url:'https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders'
};
const calcAcidBaseModes=[
  'Toan chuyển hóa',
  'Kiềm chuyển hóa',
  'Toan hô hấp cấp',
  'Toan hô hấp mạn',
  'Kiềm hô hấp cấp',
  'Kiềm hô hấp mạn'
];
function calcAnionGap(na,cl,hco3){
  return na-cl-hco3;
}
function calcCompensation(mode,hco3,paco2){
  let low,high,measured,label,unit;
  switch(mode){
    case 'Toan chuyển hóa':
      if(hco3>=24) throw Error('HCO3 outside selected scope');
      low=1.5*hco3+6;
      high=1.5*hco3+10;
      measured=paco2;
      label='PaCO₂';
      unit='mmHg';
      break;
    case 'Kiềm chuyển hóa':
      if(hco3<=24) throw Error('HCO3 outside selected scope');
      low=40+0.6*(hco3-24);
      high=40+0.75*(hco3-24);
      if(low>55) throw Error('Outside compensation formula scope');
      high=Math.min(high,55);
      measured=paco2;
      label='PaCO₂';
      unit='mmHg';
      break;
    case 'Toan hô hấp cấp':
    case 'Toan hô hấp mạn':{
      if(paco2<=40) throw Error('PaCO2 outside selected scope');
      const delta=(paco2-40)/10;
      const chronic=mode==='Toan hô hấp mạn';
      low=24+(chronic?3:1)*delta;
      high=24+(chronic?4:2)*delta;
      measured=hco3;
      label='HCO₃';
      unit='mmol/L';
      break;
    }
    case 'Kiềm hô hấp cấp':
    case 'Kiềm hô hấp mạn':{
      if(paco2>=40) throw Error('PaCO2 outside selected scope');
      const delta=(40-paco2)/10;
      const chronic=mode==='Kiềm hô hấp mạn';
      low=24-(chronic?5:2)*delta;
      high=24-(chronic?4:1)*delta;
      measured=hco3;
      label='HCO₃';
      unit='mmol/L';
      break;
    }
    default:throw Error('Unknown acid-base disorder');
  }
  if(low<=0||high<low) throw Error('Outside formula scope');
  return [
    calcOutput(label+' dự kiến thấp nhất',low,unit),
    calcOutput(label+' dự kiến cao nhất',high,unit),
    calcOutput(label+' thực tế',measured,unit),
    calcOutput('Chênh lệch so với khoảng dự kiến',
      measured<low?measured-low:measured>high?measured-high:0,
      unit)
  ];
}
const calcAcidBaseTools=[
  ...['anion-gap','corrected-anion-gap'].map(id=>({
    id,
    title:id==='anion-gap'
      ?'Anion gap (AG)'
      :'Anion gap hiệu chỉnh albumin',
    subtitle:'Công thức không bao gồm kali',
    keywords:'anion gap ag khoang trong anion albumin toan chuyen hoa',
    formula:id==='anion-gap'
      ?'AG = Na − Cl − HCO₃'
      :'AG hiệu chỉnh = AG + 2,5 × (4 − albumin g/dL)',
    note:'Sử dụng điện giải và bicarbonate phù hợp về thời điểm lấy mẫu. Đối chiếu khoảng tham chiếu của labo. AG âm cần kiểm tra lại kết quả xét nghiệm và các yếu tố ảnh hưởng.',
    references:[calcAnionGapRef],
    fields:[
      calcField('sodium','Natri','mmol/L'),
      calcField('chloride','Clo','mmol/L'),
      calcField('hco3','Bicarbonate','mmol/L'),
      ...(id==='corrected-anion-gap'?[
        calcChoice('albuminUnit','Đơn vị albumin',['g/L','g/dL']),
        calcField('albumin','Albumin','')
      ]:[])
    ],
    allowZeroResult:true,
    allowNegativeResult:true,
    calculate:v=>{
      const ag=calcAnionGap(v.sodium,v.chloride,v.hco3);
      if(id==='anion-gap'){
        return [calcOutput('Anion gap',ag,'mmol/L')];
      }
      const albumin=v.albuminUnit==='g/L'
        ?v.albumin/10:v.albumin;
      return [
        calcOutput('Anion gap chưa hiệu chỉnh',ag,'mmol/L'),
        calcOutput('Anion gap hiệu chỉnh',
          ag+2.5*(4-albumin),'mmol/L')
      ];
    }
  })),
  {
    id:'acid-base-compensation',
    title:'Bù trừ trong rối loạn toan kiềm',
    subtitle:'Winter và các quy tắc bù trừ dự kiến',
    keywords:'khi mau toan kiem acid base winter compensation paco2 hco3',
    formula:'Tính khoảng bù trừ dự kiến theo rối loạn nguyên phát do người dùng lựa chọn',
    note:'Không tự xác định rối loạn nguyên phát. Cần đánh giá pH, thời gian diễn biến, bệnh nền và thông khí. Sử dụng PaCO₂ động mạch. Chênh lệch bằng 0 nghĩa là nằm trong khoảng ước tính, không loại trừ rối loạn hỗn hợp. Không sử dụng để đặt mục tiêu thông khí hoặc chỉ định điều trị.',
    references:[calcAcidBaseRef],
    fields:[
      calcChoice('mode','Rối loạn nguyên phát',calcAcidBaseModes),
      calcField('hco3','Bicarbonate','mmol/L'),
      calcField('paco2','PaCO₂ động mạch','mmHg')
    ],
    allowZeroResult:true,
    allowNegativeResult:true,
    calculate:v=>calcCompensation(v.mode,v.hco3,v.paco2)
  }
];
for(const item of calcAcidBaseTools){
  item.quality={
    development:'implemented',
    evidence:'preliminary',
    software:'partial',
    clinical:'unvalidated',
    testVersion:null
  };
  DATA_TINH_LIEU.push(item);
}

// v0.8.11i - Sơ sinh, Dinh dưỡng và Chuyển hóa
const calcNeonatalRef={
  text:'ESPGHAN/ESPEN/ESPR/CSPEN. Pediatric parenteral nutrition: Carbohydrates.',
  url:'https://doi.org/10.1016/j.clnu.2018.06.947'
};
const calcNutritionRef={
  text:'NICE NG154. Neonatal parenteral nutrition.',
  url:'https://www.nice.org.uk/guidance/ng154/chapter/Recommendations'
};
const calcNeonatalTools=[
  {
    id:'gir',
    title:'Tốc độ cung cấp glucose (GIR)',
    subtitle:'Tổng glucose từ các đường truyền đồng thời',
    keywords:'gir glucose infusion rate so sinh glucose mg kg phut',
    formula:'GIR = Σ(glucose % × tốc độ mL/giờ × 10) / (kg × 60)',
    note:'Nhập nồng độ glucose cuối cùng của từng dịch truyền. Nhập 0 cho đường truyền không sử dụng. Cộng tất cả nguồn glucose tĩnh mạch, kể cả dịch pha thuốc. Không bao gồm glucose đường tiêu hóa hoặc bolus.',
    references:[calcNeonatalRef,calcNutritionRef],
    fields:[
      calcField('weight','Cân nặng','kg'),
      ...[1,2,3].flatMap(i=>[
        calcField('glucose'+i,'Nồng độ glucose dịch '+i,'%',{
          allowZero:true,max:100
        }),
        calcField('rate'+i,'Tốc độ dịch '+i,'mL/giờ',{
          allowZero:true
        })
      ])
    ],
    allowZeroResult:true,
    calculate:v=>{
      let mgHour=0;
      for(const i of [1,2,3]){
        mgHour+=v['glucose'+i]*v['rate'+i]*10;
      }
      return [
        calcOutput('Tổng GIR',mgHour/(v.weight*60),'mg/kg/phút'),
        calcOutput('Glucose cung cấp',mgHour*24/(1000*v.weight),'g/kg/ngày')
      ];
    }
  },
  {
    id:'insulin',
    title:'Quy đổi insulin truyền liên tục',
    subtitle:'Tính xuôi và tính ngược liều đã xác định',
    keywords:'insulin truyen tinh mach bom tiem dien',
    formula:'mL/giờ = đơn vị/kg/giờ × kg / đơn vị/mL; chiều ngược đảo công thức',
    note:'Insulin là thuốc nguy cơ cao. Chỉ quy đổi thông số đã được xác định trong chỉ định. Không đề xuất liều khởi đầu, liều tối đa, nồng độ pha hoặc cách chỉnh liều. Cần kiểm tra độc lập theo quy trình tại cơ sở.',
    references:[{
      text:'OpenStax. Dosage Calculations.',
      url:calcDrugSource
    }],
    planned:false,
    fields:[
      calcField('weight','Cân nặng','kg'),
      calcChoice('mode','Phương thức tính',[
        'Liều sang tốc độ','Tốc độ sang liều'
      ]),
      calcField('concentration','Nồng độ insulin cuối cùng','đơn vị/mL'),
      calcField('value','Giá trị theo phương thức đã chọn (đơn vị/kg/giờ hoặc mL/giờ)','',{
        allowZero:true
      })
    ],
    allowZeroResult:true,
    calculate:v=>v.mode==='Liều sang tốc độ'
      ?[
        calcOutput('Tốc độ truyền',
          v.value*v.weight/v.concentration,'mL/giờ')
      ]
      :[
        calcOutput('Liều insulin',
          v.value*v.concentration/v.weight,'đơn vị/kg/giờ')
      ]
  },
  {
    id:'total-fluid-intake',
    title:'Tổng lượng dịch theo cân nặng',
    subtitle:'Lượng dịch thực nhận trong 24 giờ',
    keywords:'total fluid intake tfi tong dich so sinh ml kg ngay',
    formula:'TFI = tổng thể tích dịch trong 24 giờ / cân nặng',
    note:'Nhập lượng thực nhận, không nhập thể tích đã chỉ định nhưng chưa dùng. Mỗi nguồn chỉ tính một lần. Phân biệt tổng dịch với cân bằng dịch và nhu cầu dịch duy trì.',
    references:[calcNutritionRef],
    fields:[
      calcField('weight','Cân nặng','kg'),
      calcField('enteral','Sữa và dịch đường tiêu hóa','mL/24 giờ',{allowZero:true}),
      calcField('iv','Dịch truyền và dinh dưỡng tĩnh mạch','mL/24 giờ',{allowZero:true}),
      calcField('medications','Thuốc và dịch pha thuốc chưa tính ở mục trên','mL/24 giờ',{allowZero:true}),
      calcField('other','Máu, chế phẩm máu và dịch khác chưa tính','mL/24 giờ',{allowZero:true})
    ],
    allowZeroResult:true,
    calculate:v=>{
      const total=v.enteral+v.iv+v.medications+v.other;
      return [
        calcOutput('Tổng lượng dịch',total,'mL/ngày'),
        calcOutput('Tổng dịch theo cân nặng',total/v.weight,'mL/kg/ngày')
      ];
    }
  },
  {
    id:'nutrition-intake',
    title:'Năng lượng và protein thực nhận',
    subtitle:'Tổng dinh dưỡng đường tiêu hóa và tĩnh mạch',
    keywords:'nutrition calories protein kcal dinh duong so sinh',
    formula:'Năng lượng = tổng kcal/kg/ngày; protein = tổng g/kg/ngày',
    note:'Nhập năng lượng và protein thực nhận trong cùng 24 giờ, lấy từ thành phần chế phẩm và lượng đã sử dụng. Không tự ước tính thành phần sữa mẹ hoặc nhu cầu dinh dưỡng. Không tính trùng các nguồn.',
    references:[calcNutritionRef,{
      text:'CHOP. Preterm Nutrition Parenteral Nutrition Consensus Statement.',
      url:'https://www.chop.edu/centers-programs/division-neonatology/preterm-nutrition-parenteral-nutrition-consensus-statement'
    }],
    fields:[
      calcField('weight','Cân nặng','kg'),
      calcField('enteralEnergy','Năng lượng đường tiêu hóa','kcal/ngày',{allowZero:true}),
      calcField('parenteralEnergy','Năng lượng đường tĩnh mạch','kcal/ngày',{allowZero:true}),
      calcField('enteralProtein','Protein đường tiêu hóa','g/ngày',{allowZero:true}),
      calcField('parenteralProtein','Protein hoặc acid amin đường tĩnh mạch','g/ngày',{allowZero:true})
    ],
    allowZeroResult:true,
    calculate:v=>{
      const energy=v.enteralEnergy+v.parenteralEnergy;
      const protein=v.enteralProtein+v.parenteralProtein;
      return [
        calcOutput('Tổng năng lượng',energy,'kcal/ngày'),
        calcOutput('Năng lượng theo cân nặng',energy/v.weight,'kcal/kg/ngày'),
        calcOutput('Tổng protein hoặc acid amin',protein,'g/ngày'),
        calcOutput('Protein hoặc acid amin theo cân nặng',protein/v.weight,'g/kg/ngày')
      ];
    }
  }
];
for(const item of calcNeonatalTools){
  item.quality={
    development:'implemented',
    evidence:'preliminary',
    software:'partial',
    clinical:'unvalidated',
    testVersion:null
  };
  const index=DATA_TINH_LIEU.findIndex(x=>x.id===item.id);
  if(index>=0){
    DATA_TINH_LIEU[index]=item;
  }else{
    DATA_TINH_LIEU.push(item);
  }
}

// v0.8.11j - Phân tích khí máu toàn diện
DATA_TINH_LIEU.push({
  id:'blood-gas-interpretation',
  title:'Phân tích khí máu toàn diện (ABG)',
  subtitle:'Toan kiềm, bù trừ, anion gap và oxy hóa',
  keywords:'doc khi mau abg acid base anion gap delta ratio winter pards',
  categories:['picu','emergency','respiratory','nephrology','endocrinology'],
  analysis:'blood-gas',
  fields:BG_FIELDS,
  formula:'Henderson–Hasselbalch; bù trừ; AG; Delta ratio; P/F, S/F, OI, OSI',
  note:'Chỉ tự diễn giải khí máu động mạch ở trẻ 28 ngày đến dưới 18 tuổi; chưa kiểm định lâm sàng. Dùng HCO₃ thực tế, các xét nghiệm tương ứng thời điểm. AG tham chiếu không kali, albumin nhập g/L. Các trường bổ sung có thể bỏ trống.',
  references:[
    {
      text:'Merck Manual. Acid-Base Disorders.',
      url:'https://www.merckmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/acid-base-disorders'
    },
    {
      text:'American Thoracic Society. Interpretation of ABGs.',
      url:'https://site.thoracic.org/assemblies/cc/clinical-education/interpretation-of-abgs'
    },
    {
      text:'PALICC-2. Executive Summary. 2023.',
      url:'https://doi.org/10.1097/PCC.0000000000003147'
    },
    {
      text:'StatPearls. Arterial Blood Gas Analysis.',
      url:'https://www.ncbi.nlm.nih.gov/books/NBK536919/'
    }
  ],
  quality:{
    development:'implemented',
    evidence:'preliminary',
    software:'partial',
    clinical:'unvalidated',
    testVersion:null
  }
});

// v0.8.11l - Phân nhóm thư viện tính toán
const CALC_GROUPS=[
  {
    id:'basic',
    title:'Tính toán cơ bản',
    ids:['bsa','bmi','lab-conversion']
  },
  {
    id:'medication',
    title:'Tính liều và truyền thuốc',
    ids:['dose-weight','dose-bsa','dose-daily','drug-concentration','drug-volume','infusion-rate','infusion-dose']
  },
  {
    id:'fluid',
    title:'Dịch và điện giải',
    ids:['maintenance-fluid','fluid-rate','fluid-deficit','corrected-sodium','serum-osmolality','osmolal-gap','free-water-deficit']
  },
  {
    id:'critical',
    title:'Hồi sức, Hô hấp và Huyết động',
    ids:['mean-arterial-pressure','cerebral-perfusion-pressure','pf-ratio','sf-ratio','oxygenation-index','oxygen-saturation-index','driving-pressure','respiratory-compliance']
  },
  {
    id:'renal',
    title:'Thận và Tiết niệu',
    ids:['pediatric-egfr','urine-output','fena','feurea']
  },
  {
    id:'acid-base',
    title:'Khí máu và Toan kiềm',
    ids:['anion-gap','corrected-anion-gap','acid-base-compensation']
  },
  {
    id:'neonatal',
    title:'Sơ sinh, Dinh dưỡng và Chuyển hóa',
    ids:['gir','insulin','total-fluid-intake','nutrition-intake']
  },
  {
    id:'blood-gas',
    title:'Phân tích khí máu toàn diện',
    ids:['blood-gas-interpretation']
  },
  {
    id:'planned',
    title:'Đang phát triển',
    ids:['renal-dose']
  }
];
const CALC_SPECIALTIES={
  bsa:['general'],
  bmi:['general','nutrition','endocrinology'],
  'lab-conversion':['general','emergency','picu','nephrology','endocrinology'],
  'dose-weight':['general','emergency','picu','neonatal'],
  'dose-bsa':['general'],
  'dose-daily':['general','neonatal'],
  'drug-concentration':['general','emergency','picu','neonatal'],
  'drug-volume':['general','emergency','picu','neonatal'],
  'infusion-rate':['emergency','picu','neonatal'],
  'infusion-dose':['emergency','picu','neonatal'],
  'maintenance-fluid':['general','emergency','picu'],
  'fluid-rate':['general','emergency','picu','neonatal'],
  'fluid-deficit':['general','emergency','gastroenterology'],
  'corrected-sodium':['emergency','picu','endocrinology','nephrology'],
  'serum-osmolality':['picu','emergency','nephrology','endocrinology'],
  'osmolal-gap':['picu','emergency','toxicology','nephrology'],
  'free-water-deficit':['picu','nephrology','endocrinology'],
  'mean-arterial-pressure':['emergency','picu','cardiology','neonatal'],
  'cerebral-perfusion-pressure':['picu','neurology','emergency'],
  'pf-ratio':['picu','respiratory','emergency'],
  'sf-ratio':['picu','respiratory','emergency'],
  'oxygenation-index':['picu','respiratory','neonatal'],
  'oxygen-saturation-index':['picu','respiratory','neonatal'],
  'driving-pressure':['picu','respiratory','neonatal'],
  'respiratory-compliance':['picu','respiratory','neonatal'],
  'pediatric-egfr':['nephrology','general'],
  'urine-output':['nephrology','picu','emergency','neonatal'],
  fena:['nephrology','picu'],
  feurea:['nephrology','picu'],
  'anion-gap':['picu','emergency','nephrology','endocrinology','toxicology'],
  'corrected-anion-gap':['picu','emergency','nephrology','endocrinology'],
  'acid-base-compensation':['picu','emergency','respiratory','nephrology'],
  gir:['neonatal','endocrinology','nutrition','picu'],
  insulin:['endocrinology','picu','neonatal'],
  'total-fluid-intake':['neonatal','nutrition','picu'],
  'nutrition-intake':['neonatal','nutrition'],
  'blood-gas-interpretation':['picu','emergency','respiratory','nephrology','endocrinology'],
  'renal-dose':['nephrology','picu']
};
for(const item of DATA_TINH_LIEU){
  const group=CALC_GROUPS.find(g=>g.ids.includes(item.id));
  item.calcGroup=group?.id||'other';
  item.calcGroupTitle=group?.title||'Khác';
  item.categories=CALC_SPECIALTIES[item.id]||getItemCategories('tinhlieu',item);
}
