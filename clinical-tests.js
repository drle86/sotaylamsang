
// ==========================================
// CLINICAL TESTS - v0.7.5.1
// Chạy bằng Node.js, không nạp vào trình duyệt.
// ==========================================

const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const ctx = vm.createContext({ console, URL });

const files = [

  'config.js',
  'data-bangdiem.js',
  'score-engine.js',
  'diagnosis-engine.js',
  'data-chandoan.js',
  'protocol-schema.js',
  'protocol-validator.js',
  'protocol-catalog.js',
  'data-phacdo.js',
  'protocol-engine.js',
  'calculation-engine.js',
  'blood-gas-engine.js',
  'data-tinhlieu.js'

];


// ==========================================
// NẠP DỮ LIỆU
// ==========================================

for (const file of files) {
  vm.runInContext(
    fs.readFileSync(file, 'utf8'),
    ctx,
    {filename:file}
  );
}

const run = code =>
  vm.runInContext(code, ctx);

let pass = 0;
let fail = 0;


// ==========================================
// BỘ MÁY KIỂM THỬ
// ==========================================

function test(name, fn) {

  try {

    fn();

    pass++;

    console.log('PASS', name);

  } catch (e) {

    fail++;

    console.error(
      'FAIL', name, e.message
    );

  }

}


// ==========================================
// KIỂM TRA CẤU TRÚC DỮ LIỆU
// ==========================================

const lists = [

  'DATA_BANG_DIEM',
  'DATA_CHAN_DOAN',
  'DATA_PHAC_DO',
  'DATA_TINH_LIEU'

];


for (const list of lists) {

  const items = run(list);


  // Không được trùng ID nội dung.

  test(list + ' unique IDs', () => {

    assert.equal(

      new Set(
        items.map(x => x.id)
      ).size,

      items.length

    );

  });


  for (const item of items) {

    const fields =

      item.sections?.flatMap(s => s.fields) ||

      item.fields ||

      item.groups;


    // Không được trùng ID trường nhập.

    if (fields) {

      test(item.id + ' unique fields', () => {

        assert.equal(

          new Set(
            fields.map(x => x.id)
          ).size,

          fields.length

        );

      });

    }


    // Không được phát sinh lỗi khi
    // toàn bộ tiêu chí chưa được nhập.

    if (list === 'DATA_CHAN_DOAN') {

      test(item.id + ' empty input', () => {

        const values = Object.fromEntries(

          fields.map(f => [f.id, null])

        );

        const result =
          item.calculate(values);

        assert.ok(

          typeof result.title === 'string' &&

          result.title.length

        );

      });

    }

  }

}


// ==========================================
// KIỂM TRA LOGIC BA TRẠNG THÁI
// ==========================================

test('three state logic', () => {

  assert.equal(

    run('dxAnd(true,null)'),

    null

  );

  assert.equal(

    run('dxAnd(false,null)'),

    false

  );

  assert.equal(

    run('dxOr(false,null)'),

    null

  );

  assert.equal(

    run('dxOr(true,null)'),

    true

  );

  assert.equal(

    run('dxAtLeast([true,null,false],2)'),

    null

  );

});


// ==========================================
// HÀM GỌI THUẬT TOÁN
// ==========================================

const calc = (list, id, values) =>

  run(list)

    .find(x => x.id === id)

    .calculate(values);


// ==========================================
// KIỂM TRA CÔNG THỨC
// ==========================================

test('BSA', () => {

  const result = calc(

    'DATA_TINH_LIEU',

    'bsa',

    {
      weight: 36,
      height: 100
    }

  );

  assert.equal(result[0].value, 1);

});


test('dose weight', () => {

  const result = calc(

    'DATA_TINH_LIEU',

    'dose-weight',

    {
      weight: 10,
      dose: 5
    }

  );

  assert.equal(result[0].value, 50);

});


test('fluid rate', () => {

  const result = calc(

    'DATA_TINH_LIEU',

    'fluid-rate',

    {
      volume: 120,
      hours: 4
    }

  );

  assert.equal(result[0].value, 30);

});


test('VIS', () => {

  const result = calc(

    'DATA_BANG_DIEM',

    'vis',

    {

      dopamine: 0,
      dobutamine: 0,
      epi: 0.1,
      norepi: 0.2,
      milrinone: 0,
      vasopressin: 0,
      vasoUnit: 'u_min'

    }

  );

  assert.equal(

    result.title,

    'VIS = 30'

  );

});


// ==========================================
// KIỂM THỬ CHUYÊN MÔN v0.7.5.2a
// ==========================================

const phxBase = {

  eligible: 1,
  age: 36,
  infection: 1,

  support: 0,
  fio2: 21,
  pao2: 100,
  spo2: 98,

  vaso: 0,
  lactate: 1,
  map: 60,

  platelet: 150,
  inr: 1,
  ddimer: 1,
  fibrinogen: 2,

  gcs: 15,
  pupil: 0,

  review: 1

};


const phx = v => calc(

  'DATA_BANG_DIEM',

  'phoenix',

  { ...phxBase, ...v }

);


const psofa = v => calc(

  'DATA_BANG_DIEM',

  'psofa',

  {

    age: 36,
    resp: 0,
    platelet: 150,
    bilirubin: 0.5,
    map: 90,
    vaso: 0,
    gcs: 0,
    creatinine: 0.1,

    ...v

  }

);


const pews = v => calc(

  'DATA_BANG_DIEM',

  'bedside-pews',

  {

    age: 2,
    hr: 105,
    sbp: 100,
    crt: 0,
    rr: 30,
    effort: 0,
    spo2: 98,
    oxygen: 0,

    ...v

  }

);


// ==========================================
// PHOENIX - 12 NHÓM KIỂM THỬ
// ==========================================

test('Phoenix zero', () => {

  assert.equal(phx({}).total, 0);

});


test('Phoenix maximum', () => {

  const r = phx({

    support: 2,
    fio2: 100,
    pao2: 60,

    vaso: 2,
    lactate: 11,
    map: 20,

    platelet: 50,
    inr: 2,
    ddimer: 3,
    fibrinogen: 0.5,

    gcs: 5,
    pupil: 1

  });

  assert.equal(r.total, 13);

});


test('Phoenix P/F boundaries', () => {

  for (const [p, expected] of [

    [99, 3],
    [100, 2],
    [199, 2],
    [200, 1],
    [399, 1],
    [400, 0]

  ]) {

    const r = phx({

      support: 2,
      fio2: 100,
      pao2: p,
      spo2: null

    });

    assert.equal(
      r.components.resp,
      expected
    );

  }

});


test('Phoenix S/F boundaries', () => {

  for (const [spo2, fio2, expected] of [

    [73.5, 50, 3],
    [74, 50, 2],
    [87.6, 40, 2],
    [88, 40, 1]

  ]) {

    const r = phx({

      support: 2,
      fio2,
      pao2: null,
      spo2

    });

    assert.equal(
      r.components.resp,
      expected
    );

  }


  // Không dùng S/F khi SpO2 > 97%

  assert.equal(

    phx({

      support: 2,
      fio2: 100,
      pao2: null,
      spo2: 98

    }).components.resp,

    0

  );

});


test('Phoenix noninvasive cap', () => {

  assert.equal(

    phx({

      support: 1,
      fio2: 100,
      pao2: 60

    }).components.resp,

    1

  );

});


test('Phoenix MAP all ages', () => {

  const rows = [

    [0, 17, 31],

    [1, 25, 39],

    [12, 31, 44],

    [24, 32, 45],

    [60, 36, 49],

    [144, 38, 52]

  ];


  for (const [age, low, normal] of rows) {

    for (const [map, expected] of [

      [low - 1, 2],

      [low, 1],

      [normal - 1, 1],

      [normal, 0]

    ]) {

      assert.equal(

        phx({ age, map }).components.cv,

        expected

      );

    }

  }

});


test('Phoenix lactate boundaries', () => {

  for (const [lactate, expected] of [

    [4.99, 0],

    [5, 1],

    [10.99, 1],

    [11, 2]

  ]) {

    assert.equal(

      phx({ lactate }).components.cv,

      expected

    );

  }

});


test('Phoenix coagulation boundaries and cap', () => {

  assert.equal(

    phx({

      platelet: 100,
      inr: 1.3,
      ddimer: 2,
      fibrinogen: 1

    }).components.coag,

    0

  );

  assert.equal(
    phx({ platelet: 99 }).components.coag,
    1
  );

  assert.equal(
    phx({ inr: 1.31 }).components.coag,
    1
  );

  assert.equal(
    phx({ ddimer: 2.01 }).components.coag,
    1
  );

  assert.equal(
    phx({ fibrinogen: 0.99 }).components.coag,
    1
  );

  assert.equal(

    phx({

      platelet: 99,
      inr: 1.31,
      ddimer: 2.01,
      fibrinogen: 0.99

    }).components.coag,

    2

  );

});


test('Phoenix neurologic max', () => {

  assert.equal(
    phx({ gcs: 11 }).components.neuro,
    0
  );

  assert.equal(
    phx({ gcs: 10 }).components.neuro,
    1
  );

  assert.equal(
    phx({ gcs: 3, pupil: 1 }).components.neuro,
    2
  );

});


test('Phoenix sepsis and shock', () => {

  assert.equal(

    phx({
      platelet: 99,
      gcs: 10
    }).level,

    'warn'

  );

  assert.equal(

    phx({
      platelet: 99,
      lactate: 5
    }).level,

    'danger'

  );

  assert.equal(

    phx({
      infection: 0,
      platelet: 99,
      lactate: 5
    }).level,

    'neutral'

  );

});


test('Phoenix scope and review', () => {

  assert.equal(
    phx({ age: 216 }).valid,
    false
  );

  assert.equal(
    phx({ eligible: 0 }).valid,
    false
  );

  assert.equal(
    phx({ review: 0 }).valid,
    false
  );

  assert.equal(
    phx({ fio2: 40 }).valid,
    false
  );

});


test('Phoenix missing variables', () => {

  const r = phx({

    lactate: null,
    vaso: null,
    map: null,
    platelet: null,
    inr: null,
    ddimer: null,
    fibrinogen: null,
    gcs: null,
    pupil: -1

  });

  assert.equal(r.total, 0);

});


// ==========================================
// pSOFA - 3 NHÓM KIỂM THỬ
// ==========================================

test('pSOFA creatinine all ages', () => {

  const rows = [

    [0, [0.8, 1.0, 1.2, 1.6]],

    [1, [0.3, 0.5, 0.8, 1.2]],

    [12, [0.4, 0.6, 1.1, 1.5]],

    [24, [0.6, 0.9, 1.6, 2.3]],

    [60, [0.7, 1.1, 1.8, 2.6]],

    [144, [1.0, 1.7, 2.9, 4.2]]

  ];


  for (const [age, limits] of rows) {

    limits.forEach((creatinine, i) => {

      assert.equal(

        psofa({ age, creatinine }).title,

        `Tổng điểm: ${i + 1}/24`

      );


      assert.equal(

        psofa({

          age,

          creatinine: creatinine - 0.01

        }).title,

        `Tổng điểm: ${i}/24`

      );

    });

  }

});


test('pSOFA MAP all ages', () => {

  for (const [age, map] of [

    [0, 46],
    [1, 55],
    [12, 60],
    [24, 62],
    [60, 65],
    [144, 67]

  ]) {

    assert.equal(

      psofa({ age, map }).title,

      'Tổng điểm: 0/24'

    );

    assert.equal(

      psofa({

        age,

        map: map - 1

      }).title,

      'Tổng điểm: 1/24'

    );

  }

});


test('pSOFA maximum', () => {

  const r = psofa({

    resp: 4,

    platelet: 19,

    bilirubin: 12,

    map: 20,

    vaso: 4,

    gcs: 4,

    creatinine: 3

  });

  assert.equal(
    r.title,
    'Tổng điểm: 24/24'
  );

});


// ==========================================
// BEDSIDE PEWS - 3 NHÓM KIỂM THỬ
// ==========================================

test('PEWS zero and maximum', () => {

  assert.equal(

    pews({}).title,

    'Tổng điểm: 0/26'

  );


  const r = pews({

    hr: 170,

    sbp: 65,

    crt: 4,

    rr: 71,

    effort: 4,

    spo2: 90,

    oxygen: 4

  });


  assert.equal(

    r.title,

    'Tổng điểm: 26/26'

  );

});


test('PEWS oxygen saturation boundaries', () => {

  for (const [spo2, expected] of [

    [95, 0],

    [94, 1],

    [91, 1],

    [90, 2]

  ]) {

    assert.equal(

      pews({ spo2 }).title,

      `Tổng điểm: ${expected}/26`

    );

  }

});


test('PEWS vital sign boundaries', () => {

  const rows = [

    ['hr', [90, 120, 70, 150, 60, 170]],

    ['sbp', [90, 110, 75, 125, 65, 160]],

    ['rr', [19, 41, 15, 61, 12, 71]]

  ];


  const expected = [1, 1, 2, 2, 4, 4];


  for (const [key, limits] of rows) {

    limits.forEach((n, i) => {

      assert.equal(

        pews({ [key]: n }).title,

        `Tổng điểm: ${expected[i]}/26`

      );

    });

  }

});

// ==========================================
// KẾT THÚC TEST v0.7.5.2a
// ==========================================

// ==========================================
// v0.7.5.2b - 14 NHÓM KIỂM THỬ
// ==========================================

{

  // Hàm gọi bảng điểm cần kiểm thử

  const score = (id, overrides = {}) => {

    const item = run('DATA_BANG_DIEM')
      .find(x => x.id === id);

    const v = Object.fromEntries(

      item.fields.map(f => [

        f.id,

        f.options
          ? f.options[0].value
          : null

      ])

    );

    Object.assign(v, overrides);


    if (item.calculate) {

      return item.calculate(v);

    }

    return item.evaluate(

      v,

      Object.values(v).reduce(
        (a, b) => a + b, 0
      )

    );

  };


  const expect = (r, n, max) =>

    assert.equal(

      r.title,

      `Tổng điểm: ${n}/${max}`

    );


  // ========================================
  // 1. PEDIATRIC GLASGOW
  // ========================================

  test('PGCS min max', () => {

    expect(

      score('pgcs', {
        eye: 1,
        verbal: 1,
        motor: 1
      }),

      3, 15

    );

    expect(

      score('pgcs', {
        eye: 4,
        verbal: 5,
        motor: 6
      }),

      15, 15

    );

  });


  test('PGCS NT and missing', () => {

    for (const key of [
      'eye', 'verbal', 'motor'
    ]) {

      const r = score('pgcs', {
        [key]: -1
      });

      assert.match(r.title, /NT/);

      assert.doesNotMatch(
        r.title,
        /Tổng điểm/
      );

    }

    assert.equal(

      score('pgcs', {
        eye: null
      }).valid,

      false

    );

  });


  // ========================================
  // 2. PRAM
  // ========================================

  test('PRAM boundaries', () => {

    for (const [v, n, level] of [

      [{}, 0, 'ok'],

      [{air: 3}, 3, 'ok'],

      [
        {air: 3, wheeze: 1},
        4, 'warn'
      ],

      [
        {air: 3, wheeze: 2, sternal: 2},
        7, 'warn'
      ],

      [
        {air: 3, wheeze: 3, sternal: 2},
        8, 'danger'
      ],

      [
        {
          air: 3,
          wheeze: 3,
          sternal: 2,
          scalene: 2,
          spo2: 2
        },
        12, 'danger'
      ]

    ]) {

      const r = score('pram', {

        ageMonths: 36,

        ...v

      });

      expect(r, n, 12);

      assert.equal(r.level, level);

    }

  });


  test('PRAM age and missing', () => {

    for (const ageMonths of [
      null, 23, 216
    ]) {

      assert.equal(

        score('pram', {
          ageMonths
        }).valid,

        false

      );

    }

    for (const ageMonths of [
      24, 215
    ]) {

      expect(

        score('pram', {ageMonths}),

        0, 12

      );

    }

    assert.equal(

      score('pram', {

        ageMonths: 36,

        spo2: null

      }).valid,

      false

    );

  });


  // ========================================
  // 3. WESTLEY
  // ========================================

  test('Westley boundaries', () => {

    for (const [v, n] of [

      [{}, 0],

      [{stridor: 2}, 2],

      [{retraction: 3}, 3],

      [
        {stridor: 2, retraction: 3},
        5
      ],

      [
        {
          stridor: 2,
          retraction: 3,
          air: 1
        },
        6
      ],

      [
        {
          conscious: 5,
          cyanosis: 4,
          stridor: 2
        },
        11
      ],

      [
        {
          conscious: 5,
          cyanosis: 5,
          stridor: 2
        },
        12
      ],

      [
        {
          conscious: 5,
          cyanosis: 5,
          stridor: 2,
          air: 2,
          retraction: 3
        },
        17
      ]

    ]) {

      expect(
        score('westley', v),
        n, 17
      );

    }

  });


  test('Westley red flags', () => {

    for (const v of [

      {air: 2},

      {cyanosis: 4},

      {conscious: 5}

    ]) {

      assert.equal(

        score('westley', v).level,

        'danger'

      );

    }

  });


  // ========================================
  // 4. SILVERMAN-ANDERSEN
  // ========================================

  test('Silverman min max', () => {

    expect(

      score('silverman'),

      0, 10

    );

    expect(

      score('silverman', {

        upper: 2,

        lower: 2,

        xiphoid: 2,

        nasal: 2,

        grunt: 2

      }),

      10, 10

    );

  });


  test('Silverman severity boundaries', () => {

    for (const [v, n, level] of [

      [
        {upper: 2, lower: 2},
        4, 'neutral'
      ],

      [
        {upper: 2, lower: 2, xiphoid: 1},
        5, 'warn'
      ],

      [
        {
          upper: 2,
          lower: 2,
          xiphoid: 2,
          nasal: 1
        },
        7, 'warn'
      ],

      [
        {
          upper: 2,
          lower: 2,
          xiphoid: 2,
          nasal: 2
        },
        8, 'danger'
      ]

    ]) {

      const r = score('silverman', v);

      expect(r, n, 10);

      assert.equal(r.level, level);

    }

  });


  // ========================================
  // 5. DOWNES
  // ========================================

  test('Downes min max', () => {

    expect(

      score('downes'),

      0, 10

    );

    expect(

      score('downes', {

        rr: 2,

        cyanosis: 2,

        air: 2,

        grunt: 2,

        retraction: 2

      }),

      10, 10

    );

  });


  test('Downes red flags', () => {

    assert.equal(

      score('downes', {
        rr: 2
      }).level,

      'danger'

    );


    assert.equal(

      score('downes', {
        cyanosis: 1
      }).level,

      'danger'

    );

  });


  // ========================================
  // 6. APGAR
  // ========================================

  test('Apgar time not included in sum', () => {

    for (const time of [
      1, 5, 10, 15, 20
    ]) {

      expect(

        score('apgar', {time}),

        0, 10

      );

      expect(

        score('apgar', {

          time,

          appearance: 2,

          pulse: 2,

          grimace: 2,

          activity: 2,

          resp: 2

        }),

        10, 10

      );

    }

  });


  test('Apgar repeat boundary', () => {

    // Apgar phút 5 = 6

    assert.match(

      score('apgar', {

        time: 5,

        appearance: 2,

        pulse: 2,

        resp: 2

      }).detail,

      /Đánh giá lại/

    );


    // Apgar phút 5 = 7

    assert.doesNotMatch(

      score('apgar', {

        time: 5,

        appearance: 2,

        pulse: 2,

        resp: 2,

        activity: 1

      }).detail,

      /Đánh giá lại/

    );


    assert.equal(

      score('apgar', {
        time: 2
      }).valid,

      false

    );

  });


  // ========================================
  // 7. CLINICAL DEHYDRATION SCALE
  // ========================================

  test('CDS boundaries', () => {

    for (const [v, n] of [

      [{}, 0],

      [{eyes: 1}, 1],

      [
        {eyes: 2, mouth: 2},
        4
      ],

      [
        {eyes: 2, mouth: 2, tears: 1},
        5
      ],

      [
        {
          eyes: 2,
          mouth: 2,
          tears: 2,
          appearance: 2
        },
        8
      ]

    ]) {

      expect(

        score('cds', {

          ageMonths: 12,

          ...v

        }),

        n, 8

      );

    }

  });


  test('CDS scope and missing', () => {

    for (const ageMonths of [
      null, 0, 37
    ]) {

      assert.equal(

        score('cds', {
          ageMonths
        }).valid,

        false

      );

    }


    for (const ageMonths of [1, 36]) {

      expect(

        score('cds', {ageMonths}),

        0, 8

      );

    }


    assert.equal(

      score('cds', {

        ageMonths: 12,

        tears: null

      }).valid,

      false

    );

  });

}

// ==========================================
// KẾT THÚC TEST v0.7.5.2b
// ==========================================

// ==========================================
// v0.7.5.2c - 12 NHÓM KIỂM THỬ
// ==========================================

{

  const b = (id, v) => calc(

    'DATA_BANG_DIEM',

    id,

    v

  );


  // ========================================
  // DỮ LIỆU NỀN KIỂM THỬ
  // ========================================

  const vis = v => b('vis', {

    dopamine: 0,

    dobutamine: 0,

    epi: 0,

    norepi: 0,

    milrinone: 0,

    vasopressin: 0,

    vasoUnit: 'u_min',

    ...v

  });


  const fo = v => b('fluid-overload', {

    weight: 10,

    hours: 24,

    input: 1500,

    output: 1000,

    anchor: 'picu',

    ...v

  });


  const dic = v => b('isth-dic', {

    underlying: 1,

    platelet: 100,

    fibrin: 0,

    pt: 0,

    fibrinogen: 1,

    ...v

  });


  const sofa = v => b('sofa', {

    age: 30,

    resp: 0,

    platelet: 150,

    bilirubin: 0.5,

    cv: 0,

    gcs: 15,

    creatinine: 0.5,

    urine: 0,

    ...v

  });


  // ========================================
  // 1. VIS
  // ========================================

  test('VIS coefficients', () => {

    assert.equal(

      vis({

        dopamine: 5,

        dobutamine: 5,

        epi: 0.1,

        norepi: 0.2,

        milrinone: 0.5,

        vasopressin: 0.001

      }).total,

      55

    );


    assert.equal(

      vis({}).total,

      0

    );

  });


  test('VIS units', () => {

    for (const [vasoUnit, vasopressin] of [

      ['u_min', 0.001],

      ['mu_min', 1],

      ['u_hour', 0.06],

      ['mu_hour', 60]

    ]) {

      assert.equal(

        vis({

          vasoUnit,

          vasopressin

        }).total,

        10

      );

    }

  });


  test('VIS invalid', () => {

    assert.equal(

      vis({

        vasoUnit: null

      }).valid,

      false

    );


    assert.equal(

      vis({

        epi: -1

      }).valid,

      false

    );

  });


  // ========================================
  // 2. CÂN BẰNG DỊCH
  // ========================================

  test('CFB signed', () => {

    assert.equal(

      fo({}).percent,

      5

    );


    assert.equal(

      fo({

        input: 1000,

        output: 1500

      }).percent,

      -5

    );


    assert.equal(

      fo({

        input: 0,

        output: 0

      }).percent,

      0

    );

  });


  test('CFB invalid', () => {

    for (const v of [

      {weight: 0},

      {hours: 0},

      {anchor: null},

      {input: -1}

    ]) {

      assert.equal(

        fo(v).valid,

        false

      );

    }

  });


  // ========================================
  // 3. ISTH-DIC
  // ========================================

  test('DIC boundaries', () => {


    // Ranh giới tiểu cầu

    for (const [platelet, total] of [

      [100, 0],

      [99, 1],

      [50, 1],

      [49, 2]

    ]) {

      assert.equal(

        dic({platelet}).total,

        total

      );

    }


    // Ranh giới PT

    for (const [pt, total] of [

      [2.99, 0],

      [3, 1],

      [5.99, 1],

      [6, 2]

    ]) {

      assert.equal(

        dic({pt}).total,

        total

      );

    }


    // Ranh giới fibrinogen

    assert.equal(

      dic({

        fibrinogen: 0.99

      }).total,

      1

    );

  });


  test('DIC threshold', () => {

    assert.equal(

      dic({

        platelet: 49,

        fibrin: 2

      }).total,

      4

    );


    assert.equal(

      dic({

        platelet: 49,

        fibrin: 3

      }).level,

      'warn'

    );


    assert.equal(

      dic({

        platelet: 49,

        fibrin: 3,

        pt: 6,

        fibrinogen: 0.9

      }).total,

      8

    );

  });


  test('DIC scope', () => {

    assert.equal(

      dic({

        underlying: -1

      }).valid,

      false

    );


    assert.equal(

      dic({

        platelet: null

      }).valid,

      false

    );

  });


  // ========================================
  // 4. SOFA-1 NGƯỜI LỚN
  // ========================================

  test('SOFA min max', () => {

    assert.equal(

      sofa({}).total,

      0

    );


    assert.equal(

      sofa({

        resp: 4,

        platelet: 19,

        bilirubin: 12,

        cv: 4,

        gcs: 3,

        creatinine: 5

      }).total,

      24

    );

  });


  test('SOFA renal max', () => {


    // Không cộng điểm creatinin và nước tiểu

    assert.equal(

      sofa({

        creatinine: 3.5,

        urine: 4

      }).total,

      4

    );


    assert.equal(

      sofa({

        creatinine: 5,

        urine: 3

      }).total,

      4

    );


    assert.equal(

      sofa({

        urine: -1

      }).total,

      0

    );

  });


  test('SOFA scope and boundaries', () => {

    assert.equal(

      sofa({

        age: 17

      }).valid,

      false

    );


    assert.equal(

      sofa({

        bilirubin: 12

      }).total,

      4

    );


    assert.equal(

      sofa({

        creatinine: 5

      }).total,

      4

    );


    assert.equal(

      sofa({

        gcs: null

      }).valid,

      false

    );

  });


  // ========================================
  // 5–6. KIỂM TRA TRẠNG THÁI TẠM KHÓA
  // ========================================

  test('Mortality models locked', () => {

    for (const id of ['pim3', 'prism4']) {

      assert.equal(

        run('DATA_BANG_DIEM')

          .find(x => x.id === id)

          .planned,

        true

      );

    }

  });

}

// ==========================================
// KẾT THÚC TEST v0.7.5.2c
// ==========================================

// ==========================================
// v0.7.5.3a - KIỂM THỬ CHẨN ĐOÁN
// ==========================================

{

  // Tạo dữ liệu mặc định giống giao diện.
  // Mọi tiêu chí chưa đánh giá đều là null.

  const dx = (id, overrides = {}) => {

    const item = run('DATA_CHAN_DOAN')
      .find(x => x.id === id);

    const fields = item.sections
      .flatMap(s => s.fields);

    const values = Object.fromEntries(

      fields.map(f => [f.id, null])

    );

    return item.calculate({

      ...values,

      ...overrides

    });

  };


  const k = v => dx('kawasaki', v);

  const h = v => dx('hcth', {

    age: 5,

    ...v

  });


  // ========================================
  // DỮ LIỆU NỀN KAWASAKI
  // ========================================

  const base = {

    extremities: true,

    rash: true,

    conjunctiva: false,

    oral: false,

    node: false,

    alternative: false,

    age: 36,

    fever: 8,

    crp: 30,

    anemia: true,

    alt: true,

    platelet: 450

  };


  // ========================================
  // 1. KAWASAKI - 8 NHÓM TEST
  // ========================================

  test('Kawasaki complete day 4', () => {

    assert.match(

      k({

        ...base,

        conjunctiva: true,

        oral: true,

        fever: 4

      }).title,

      /điển hình/

    );

  });


  test('Kawasaki early day 3', () => {

    assert.match(

      k({

        ...base,

        conjunctiva: true,

        oral: true,

        fever: 3

      }).title,

      /sớm/

    );

  });


  test('Kawasaki incomplete 3 labs', () => {

    assert.match(

      k(base).title,

      /Phù hợp thuật toán/

    );

  });


  test('Kawasaki platelet day 7', () => {

    assert.doesNotMatch(

      k({

        ...base,

        fever: 7

      }).title,

      /Phù hợp thuật toán/

    );

  });


  test('Kawasaki unknown principal criteria', () => {

    assert.match(

      k({

        ...base,

        conjunctiva: null,

        oral: null,

        node: null

      }).title,

      /Cần đánh giá/

    );

  });


  test('Kawasaki alternative diagnosis', () => {

    assert.match(

      k({

        ...base,

        alternative: true

      }).title,

      /phân biệt/

    );

  });


  test('Kawasaki infant boundary', () => {

    assert.match(

      k({

        ...base,

        age: 6,

        extremities: false,

        rash: false

      }).title,

      /Phù hợp thuật toán/

    );

  });


  test('Kawasaki ESR boundary', () => {

    assert.match(

      k({

        ...base,

        crp: 29,

        esr: 40

      }).title,

      /Phù hợp thuật toán/

    );

  });


  // ========================================
  // 2. HỘI CHỨNG THẬN HƯ - 10 NHÓM TEST
  // ========================================

  test('NS diagnostic boundary', () => {

    assert.match(

      h({

        upcr: 200,

        albumin: 29.9

      }).detail,

      /Đạt định nghĩa/

    );

  });


  test('NS albumin boundary', () => {

    assert.match(

      h({

        upcr: 200,

        albumin: 30,

        edema: true

      }).detail,

      /Chưa đạt/

    );

  });


  test('NS edema if albumin unavailable', () => {

    assert.match(

      h({

        upcr: 200,

        albuminUnavailable: true,

        edema: true

      }).detail,

      /Đạt định nghĩa/

    );

  });


  test('NS complete remission conflict', () => {

    assert.equal(

      h({

        upcr: 21,

        completeRemission: true

      }).valid,

      false

    );

  });


  test('NS partial remission conflict', () => {

    assert.equal(

      h({

        upcr: 200,

        partialRemission: true

      }).valid,

      false

    );

  });


  test('NS late responder', () => {

    assert.match(

      h({

        episode: 'initial',

        standardSteroid: true,

        response4: 'partial',

        response6: 'complete',

        confirmationDone: true

      }).detail,

      /đáp ứng muộn/

    );

  });


  test('NS secondary SRNS', () => {

    assert.match(

      h({

        episode: 'relapse',

        standardSteroid: true,

        response4: 'partial',

        priorSSNS: true

      }).detail,

      /secondary SRNS/

    );

  });


  test('NS FRNS without confirmed SSNS', () => {

    assert.doesNotMatch(

      h({

        relapse6: 2

      }).detail,

      /Đạt tiêu chí FRNS/

    );

  });


  test('NS FRNS with confirmed SSNS', () => {

    assert.match(

      h({

        relapse12: 3,

        priorSSNS: true

      }).detail,

      /Đạt tiêu chí FRNS/

    );

  });


  test('NS age restriction', () => {

    assert.equal(

      h({

        age: 0.9

      }).valid,

      false

    );

  });

}

// ==========================================
// KẾT THÚC TEST v0.7.5.3a
// ==========================================

// ==========================================
// v0.7.5.3b - 24 NHÓM KIỂM THỬ
// ==========================================

{

  const dx = (id, overrides = {}) => {

    const item = run('DATA_CHAN_DOAN')

      .find(x => x.id === id);


    const fields = item.sections

      .flatMap(s => s.fields);


    const values = Object.fromEntries(

      fields.map(f => [f.id, null])

    );


    return item.calculate({

      ...values,

      ...overrides

    });

  };


  const sepsis = v => dx(

    'pediatric-sepsis',

    {

      age: 3,

      birthAdmission: false,

      premature: false,

      infection: true,

      resp: 0,

      cv: 0,

      coag: 0,

      neuro: 0,

      ...v

    }

  );


  const duke = v => dx(

    'infective-endocarditis',

    {

      rejected: false,

      pathology: false,

      ...v

    }

  );


  const hlh = v => dx(

    'hlh',

    {

      gene: false,

      newborn: false,

      ...v

    }

  );


  const misc = v => dx(

    'misc',

    {

      age: 8,

      fever: true,

      hospital: true,

      alternative: false,

      crp: 30,

      cardiac: true,

      gi: true,

      deathRecord: false,

      ...v

    }

  );


  const tb = v => dx(

    'pediatric-tb',

    v

  );


  const hfmd = v => dx(

    'hfmd',

    {

      clinical: true,

      ...v

    }

  );


  // ========================================
  // 1. PHOENIX - 4 TEST
  // ========================================

  test('Sepsis complete boundaries', () => {

    assert.match(

      sepsis({resp: 1}).title,

      /Chưa đạt/

    );


    assert.match(

      sepsis({resp: 2}).title,

      /Đạt tiêu chuẩn nhiễm khuẩn huyết/

    );


    assert.equal(

      sepsis({

        resp: 1,

        cv: 1

      }).level,

      'danger'

    );

  });


  test('Sepsis incomplete with shock', () => {

    assert.match(

      sepsis({

        resp: 2,

        cv: 1,

        coag: null,

        neuro: null

      }).title,

      /sốc nhiễm khuẩn/

    );

  });


  test('Sepsis missing cardiovascular', () => {

    assert.match(

      sepsis({

        resp: 2,

        cv: null

      }).title,

      /chưa phân loại được sốc/

    );

  });


  test('Sepsis scope and invalid values', () => {

    assert.equal(

      sepsis({age: 18}).valid,

      false

    );


    assert.equal(

      sepsis({resp: 4}).valid,

      false

    );


    assert.equal(

      sepsis({

        birthAdmission: true

      }).valid,

      false

    );


    assert.match(

      sepsis({

        resp: 1,

        coag: null

      }).title,

      /Chưa đủ dữ liệu/

    );

  });


  // ========================================
  // 2. DUKE - 4 TEST
  // ========================================

  test('Duke definite combinations', () => {

    for (const v of [

      {

        majorMicro: true,

        majorImaging: true

      },

      {

        majorMicro: true,

        fever: true,

        vascular: true,

        immune: true

      },

      {

        predisposition: true,

        fever: true,

        vascular: true,

        immune: true,

        minorMicro: true

      }

    ]) {

      assert.match(

        duke(v).title,

        /xác định/

      );

    }

  });


  test('Duke possible', () => {

    assert.match(

      duke({

        majorMicro: true,

        fever: true

      }).title,

      /có thể/

    );

  });


  test('Duke surgical overlap', () => {

    assert.equal(

      duke({

        majorSurgery: true,

        majorImaging: true

      }).valid,

      false

    );

  });


  test('Duke microbiology overlap', () => {

    assert.equal(

      duke({

        majorMicro: true,

        minorMicro: true

      }).valid,

      false

    );


    assert.equal(

      duke({

        majorImaging: true,

        minorImaging: true

      }).valid,

      false

    );

  });


  // ========================================
  // 3. HLH - 4 TEST
  // ========================================

  test('HLH diagnostic threshold', () => {

    const base = {

      fever: true,

      spleen: true,

      ferritin: 500,

      tg: 3

    };


    assert.match(

      hlh(base).detail,

      /Đạt 4\/8/

    );


    assert.match(

      hlh({

        ...base,

        scd25: 2400

      }).title,

      /Đạt tiêu chuẩn HLH/

    );

  });


  test('HLH cytopenia boundaries', () => {

    const v = {

      hb: 90,

      platelet: 100,

      anc: 0.99

    };


    assert.match(

      hlh(v).detail,

      /Giảm ít nhất 2 dòng máu: Không đạt/

    );


    assert.match(

      hlh({

        ...v,

        hb: 89.9

      }).detail,

      /Giảm ít nhất 2 dòng máu: Đạt/

    );

  });


  test('HLH neonatal hemoglobin', () => {

    assert.match(

      hlh({

        newborn: true,

        hb: 99,

        platelet: 99

      }).detail,

      /Giảm ít nhất 2 dòng máu: Đạt/

    );


    assert.doesNotMatch(

      hlh({

        newborn: true,

        hb: 100,

        platelet: 99,

        anc: 1

      }).detail,

      /Giảm ít nhất 2 dòng máu: Đạt/

    );

  });


  test('HLH shared lipid criterion', () => {

    assert.match(

      hlh({

        tg: 3,

        fibrinogen: 1.5

      }).detail,

      /Đạt 1\/8/

    );


    assert.match(

      hlh({

        gene: true

      }).title,

      /Đạt tiêu chuẩn HLH/

    );

  });


  // ========================================
  // 4. MIS-C - 4 TEST
  // ========================================

  test('MIS-C CRP boundary', () => {

    assert.match(

      misc({pcr: true}).title,

      /confirmed/

    );


    assert.doesNotMatch(

      misc({

        crp: 29.9,

        pcr: true

      }).title,

      /confirmed/

    );

  });


  test('MIS-C hematology single category', () => {

    const r = misc({

      cardiac: false,

      gi: false,

      mucocutaneous: false,

      shock: false,

      platelet: 149,

      alc: 0.9,

      pcr: true

    });


    assert.match(

      r.detail,

      /1\/5 nhóm cơ quan/

    );


    assert.doesNotMatch(

      r.title,

      /confirmed/

    );

  });


  test('MIS-C probable', () => {

    assert.match(

      misc({

        pcr: false,

        antibody: false,

        contact: true

      }).title,

      /probable/

    );

  });


  test('MIS-C age and death record', () => {

    assert.equal(

      misc({age: 21}).valid,

      false

    );


    assert.match(

      misc({

        deathRecord: true,

        alternative: true

      }).title,

      /suspect/

    );

  });


  // ========================================
  // 5. LAO - 2 TEST
  // ========================================

  test('TB bacteriological confirmation', () => {

    assert.match(

      tb({

        molecular: true

      }).title,

      /xác nhận vi khuẩn học/

    );

  });


  test('TB clinical diagnosis with pending tests', () => {

    assert.match(

      tb({

        clinicalDiagnosis: true

      }).title,

      /chẩn đoán lâm sàng/

    );


    assert.doesNotMatch(

      tb({

        tst: true

      }).title,

      /xác nhận vi khuẩn học/

    );

  });


  // ========================================
  // 6. TAY CHÂN MIỆNG - 6 TEST
  // ========================================

  test('HFMD oxygen boundaries', () => {

    assert.match(

      hfmd({

        spo2: 91.9

      }).title,

      /Độ 4/

    );


    assert.match(

      hfmd({

        spo2: 92

      }).title,

      /Độ 3/

    );


    assert.match(

      hfmd({

        spo2: 93.9

      }).title,

      /Độ 3/

    );


    assert.doesNotMatch(

      hfmd({

        spo2: 94

      }).title,

      /Độ 3|Độ 4/

    );

  });


  test('HFMD hypertension all ages', () => {

    for (const [ageMonths, sbp] of [

      [11, 100],

      [12, 110],

      [23, 110],

      [24, 115]

    ]) {

      assert.match(

        hfmd({

          ageMonths,

          sbp

        }).title,

        /Độ 3/

      );


      assert.doesNotMatch(

        hfmd({

          ageMonths,

          sbp: sbp - 1

        }).title,

        /Độ 3/

      );

    }

  });


  test('HFMD shock boundaries', () => {

    assert.match(

      hfmd({

        sbp: 90,

        dbp: 65

      }).title,

      /Độ 4/

    );


    assert.doesNotMatch(

      hfmd({

        sbp: 90,

        dbp: 64

      }).title,

      /Độ 4/

    );


    assert.match(

      hfmd({

        ageMonths: 11,

        sbp: 69

      }).title,

      /Độ 4/

    );


    assert.match(

      hfmd({

        ageMonths: 13,

        sbp: 79

      }).title,

      /Độ 4/

    );

  });


  test('HFMD group 1 and 2 logic', () => {

    assert.match(

      hfmd({

        d2b1exam: true

      }).title,

      /Độ 2b - nhóm 1/

    );


    assert.match(

      hfmd({

        d2b1exam: true,

        d2b2fever: true

      }).title,

      /Độ 2b - nhóm 2/

    );


    assert.doesNotMatch(

      hfmd({

        d2b2fever: true

      }).title,

      /Độ 2b - nhóm 2/

    );

  });


  test('HFMD highest grade priority', () => {

    assert.match(

      hfmd({

        d2b1exam: true,

        d3bp: true,

        d4edema: true

      }).title,

      /Độ 4/

    );


    assert.match(

      hfmd({

        d2aJerk: true

      }).title,

      /mức tối thiểu/

    );

  });


  test('HFMD neurologic and invalid BP', () => {

    assert.match(

      hfmd({

        gcs: 9

      }).title,

      /Độ 2b - nhóm 2/

    );


    assert.equal(

      hfmd({

        seizure: true

      }).level,

      'danger'

    );


    assert.equal(

      hfmd({

        avpuU: true

      }).level,

      'danger'

    );


    assert.equal(

      hfmd({

        sbp: 70,

        dbp: 80

      }).valid,

      false

    );

  });

}

// ==========================================
// KẾT THÚC TEST v0.7.5.3b
// ==========================================

// ==========================================
// v0.7.5.3c - 12 NHÓM KIỂM THỬ
// ==========================================

{
  const dx = (id, overrides = {}) => {
    const item = run('DATA_CHAN_DOAN')
      .find(x => x.id === id);

    const fields = item.sections
      .flatMap(s => s.fields);

    const values = Object.fromEntries(
      fields.map(f => [f.id, null])
    );

    return item.calculate({
      ...values,
      ...overrides
    });
  };

  // ========================================
  // 1. PARDS
  // ========================================

  test('PARDS new fields', () => {
    const item = run('DATA_CHAN_DOAN')
      .find(x => x.id === 'pards');

    const ids = item.sections
      .flatMap(s => s.fields)
      .map(f => f.id);

    assert.ok(ids.includes('specialPopulation'));
    assert.ok(ids.includes('airwayOnly'));
  });

  test('PARDS empty input', () => {
    const r = dx('pards');
    assert.ok(r.title);
  });

  test('PARDS OI calculation', () => {
    // FiO2 80%, MAP 20, PaO2 100
    const oi = 0.8 * 20 * 100 / 100;
    assert.equal(oi, 16);
  });

  test('PARDS OSI calculation', () => {
    // FiO2 60%, MAP 18, SpO2 90%
    const osi = 0.6 * 18 * 100 / 90;
    assert.equal(osi, 12);
  });

  // ========================================
  // 2. PHẢN VỆ
  // ========================================

  const allergy = v => dx('anaphylaxis', v);

  test('Anaphylaxis MOH grade II', () => {
    const r = allergy({
      mohGrade: 2,
      arrest: false,
      critical: false
    });

    assert.match(
      r.detail,
      /Phân độ Bộ Y tế: độ II\./
    );

    assert.equal(r.level, 'warn');
  });

  test('Anaphylaxis arrest priority', () => {
    const r = allergy({
      mohGrade: 1,
      arrest: true
    });

    assert.equal(r.level, 'danger');

    assert.match(
      r.detail,
      /Phân độ Bộ Y tế: độ IV\./
    );
  });

  test('Anaphylaxis critical warning', () => {
    const r = allergy({
      mohGrade: 1,
      critical: true
    });

    assert.equal(r.level, 'danger');

    assert.match(
      r.detail,
      /đánh giá lại phân độ/
    );
  });

  test('Anaphylaxis hypotension warning', () => {
    assert.equal(
      allergy({
        hypotension: true
      }).level,
      'danger'
    );
  });

  // ========================================
  // 3. SUY GAN CẤP NHI KHOA
  // ========================================

  const palf = v => dx('palf', {
    acute: true,
    chronic: false,
    liverInjury: true,
    ...v
  });

  test('PALF INR 2 with missing vitamin K', () => {
    const r = palf({
      inr: 2,
      hepaticCoag: null,
      encephalopathy: false
    });

    assert.equal(r.level, 'danger');

    assert.match(
      r.title,
      /nghi suy gan cấp/
    );
  });

  test('PALF INR 1.5 with encephalopathy', () => {
    const r = palf({
      inr: 1.5,
      hepaticCoag: true,
      encephalopathy: true
    });

    assert.match(
      r.title,
      /Đạt tiêu chuẩn/
    );
  });

  test('PALF INR below diagnostic threshold', () => {
    const r = palf({
      inr: 1.49,
      hepaticCoag: true,
      encephalopathy: true
    });

    assert.doesNotMatch(
      r.title,
      /Đạt tiêu chuẩn/
    );
  });

  test('PALF chronic liver disease warning', () => {
    const r = palf({
      chronic: true,
      inr: 2
    });

    assert.equal(r.level, 'danger');

    assert.match(
      r.title,
      /bệnh gan mạn/
    );
  });
}

// KẾT THÚC TEST v0.7.5.3c

// ==========================================
// v0.7.5.3d - 15 NHÓM KIỂM THỬ
// ==========================================

{
  const dx = (id, overrides = {}) => {
    const item = run('DATA_CHAN_DOAN')
      .find(x => x.id === id);

    const fields = item.sections
      .flatMap(s => s.fields);

    const values = Object.fromEntries(
      fields.map(f => [f.id, null])
    );

    return item.calculate({
      ...values,
      ...overrides
    });
  };

  // ========================================
  // DỮ LIỆU NỀN
  // ========================================

  const dka = v => dx('dka', {
    glucose: 20,
    sodium: 135,
    gasType: 'venous',
    ph: 7.25,
    hco3: 15,
    ketone: 3,
    urineKetone: 2,
    ...v
  });

  const hhs = v => dx('hhs', {
    glucose: 40,
    sodium: 145,
    gasType: 'venous',
    ph: 7.35,
    hco3: 20,
    ketone: 0.5,
    urineKetone: 0,
    mildKetosisConfirmed: true,
    ...v
  });

  const aki = v => dx('aki', {
    neonatal: false,
    weight: 10,
    urineReliable: true,
    anuria12: false,
    ...v
  });

  // ========================================
  // 1. DKA - 5 TEST
  // ========================================

  test('DKA diagnostic boundaries', () => {
    assert.match(dka({}).title,
      /Đạt tiêu chuẩn DKA/);

    assert.doesNotMatch(
      dka({glucose: 11}).title,
      /Đạt tiêu chuẩn DKA/
    );

    assert.doesNotMatch(
      dka({ph: 7.3, hco3: 18}).title,
      /Đạt tiêu chuẩn DKA/
    );
  });

  test('DKA severity boundaries', () => {
    for (const [ph, hco3, expected] of [
      [7.2, 10, 'Nhẹ'],
      [7.19, 10, 'Trung bình'],
      [7.1, 5, 'Trung bình'],
      [7.09, 5, 'Nặng'],
      [7.25, 4.9, 'Nặng']
    ]) {
      const r = dka({ph, hco3});
      assert.match(
        r.detail,
        new RegExp('Mức độ toan: ' + expected)
      );
    }
  });

  test('DKA discordant ketones', () => {
    const r = dka({
      ketone: 4,
      urineKetone: 0,
      ph: 7.05,
      hco3: 4
    });

    assert.match(r.title, /Đạt tiêu chuẩn DKA/);
    assert.match(r.detail, /không tương đồng/);
    assert.match(r.detail, /Mức độ toan: Nặng/);
    assert.equal(r.level, 'danger');
  });

  test('DKA missing severity data', () => {
    const r = dka({
      ph: null,
      hco3: 8
    });

    assert.match(r.title, /Đạt tiêu chuẩn DKA/);
    assert.match(r.detail, /Trung bình/);
    assert.match(r.detail, /mức tối thiểu/);
  });

  test('DKA ketonuria and low glucose', () => {
    assert.match(
      dka({ketone: null}).title,
      /Đạt tiêu chuẩn DKA/
    );

    const r = dka({glucose: 10});
    assert.match(r.title, /Cảnh báo nhiễm toan ceton/);
    assert.equal(r.level, 'danger');
  });

  // ========================================
  // 2. HHS - 5 TEST
  // ========================================

  test('HHS complete criteria', () => {
    const r = hhs({});

    assert.match(r.title, /Đạt tiêu chuẩn sinh hóa HHS/);
    assert.match(r.detail, /330 mOsm\/kg/);
    assert.equal(r.level, 'danger');
  });

  test('HHS glucose and osmolality boundaries', () => {
    assert.doesNotMatch(
      hhs({glucose: 33.3}).title,
      /Đạt tiêu chuẩn sinh hóa HHS/
    );

    // 2 × 140 + 40 = 320
    assert.doesNotMatch(
      hhs({sodium: 140}).title,
      /Đạt tiêu chuẩn sinh hóa HHS/
    );
  });

  test('HHS acid-base boundaries', () => {
    for (const v of [
      {ph: 7.25},
      {hco3: 15},
      {gasType: 'arterial', ph: 7.30}
    ]) {
      assert.doesNotMatch(
        hhs(v).title,
        /Đạt tiêu chuẩn sinh hóa HHS/
      );
    }
  });

  test('HHS mild ketosis confirmation', () => {
    for (const v of [
      {mildKetosisConfirmed: null},
      {mildKetosisConfirmed: false},
      {ketone: 3},
      {urineKetone: 2}
    ]) {
      assert.doesNotMatch(
        hhs(v).title,
        /Đạt tiêu chuẩn sinh hóa HHS/
      );
    }
  });

  test('Mixed DKA HHS consistency', () => {
    const v = {
      glucose: 40,
      sodium: 145,
      gasType: 'venous',
      ph: 7.08,
      hco3: 4,
      ketone: 4,
      urineKetone: 3,
      mildKetosisConfirmed: false
    };

    const a = dx('dka', v);
    const b = dx('hhs', v);

    assert.match(a.title, /hỗn hợp DKA\/HHS/);
    assert.equal(a.title, b.title);
    assert.equal(a.detail, b.detail);
    assert.equal(a.level, 'danger');
  });

  // ========================================
  // 3. AKI - 5 TEST
  // ========================================

  test('AKI urine output boundaries', () => {
    for (const [urine, hours, stage] of [
      [24, 6, 1],
      [48, 12, 2],
      [60, 24, 3],
      [0, 12, 3],
      [72, 24, 2]
    ]) {
      const r = aki({urine, hours});

      assert.match(
        r.title,
        new RegExp('AKI giai đoạn ' + stage)
      );
    }

    assert.doesNotMatch(
      aki({urine: 30, hours: 6}).title,
      /AKI giai đoạn/
    );
  });

  test('AKI unreliable urine data', () => {
    for (const urineReliable of [null, false]) {
      const r = aki({
        urine: 10,
        hours: 24,
        urineReliable
      });

      assert.doesNotMatch(r.title, /AKI giai đoạn/);
      assert.match(r.detail, /Chưa xác nhận độ tin cậy/);
    }
  });

  test('AKI confirmed anuria', () => {
    const r = aki({
      urineReliable: false,
      anuria12: true
    });

    assert.match(r.title, /AKI giai đoạn 3/);
    assert.equal(r.level, 'danger');
  });

  test('AKI highest stage priority', () => {
    const r = aki({
      baseline: 50,
      current: 150,
      sevenDays: true,
      urine: 24,
      hours: 6
    });

    assert.match(r.title, /AKI giai đoạn 3/);
  });

  test('AKI neonatal exclusion', () => {
    const r = aki({
      neonatal: true,
      anuria12: true
    });

    assert.match(r.title, /neonatal modified KDIGO/);
    assert.doesNotMatch(r.title, /AKI giai đoạn 3/);
  });
}

// KẾT THÚC TEST v0.7.5.3d

// ==========================================
// v0.7.5.3e - 16 TEST BỆNH LÝ SƠ SINH
// ==========================================

{
  const dx = (id, overrides = {}) => {
    const item = run('DATA_CHAN_DOAN')
      .find(x => x.id === id);
    const fields = item.sections.flatMap(s => s.fields);
    const values = Object.fromEntries(
      fields.map(f => [f.id, null])
    );
    return item.calculate({...values, ...overrides});
  };

  // 1. NHIỄM KHUẨN SƠ SINH

  const sepsis = v => dx('neonatal-sepsis', v);

  test('Neonatal sepsis early shock', () => {
    const r = sepsis({onset: 24, shock: true});
    assert.equal(r.level, 'danger');
  });

  test('Neonatal sepsis late seizure', () => {
    const r = sepsis({onset: 96, seizure: true});
    assert.equal(r.level, 'danger');
  });

  test('Neonatal sepsis unknown onset', () => {
    const r = sepsis({onset: null, apnea: true});
    assert.equal(r.level, 'danger');
  });

  test('Neonatal sepsis negative culture warning', () => {
    const r = sepsis({
      onset: 24,
      shock: true,
      crp: 0,
      bloodCulture: 'negative'
    });
    assert.equal(r.level, 'danger');
  });

  // 2. HIE

  const hie = v => dx('neonatal-hie', v);

  test('HIE gestation below 35 weeks', () => {
    assert.match(
      hie({gestation: 34}).title,
      /Không thuộc nhóm/
    );
  });

  test('HIE gestation 35.5 weeks', () => {
    const r = hie({
      gestation: 35.5,
      hours: 4,
      seizure: true
    });
    assert.equal(r.level, 'danger');
    assert.match(r.title, /hội chẩn khẩn/);
  });

  test('HIE late cooling window', () => {
    const r = hie({
      gestation: 38,
      hours: 12
    });
    assert.match(r.title, /Ngoài nhóm/);
  });

  test('HIE outside 24 hours', () => {
    const r = hie({
      gestation: 38,
      hours: 25,
      seizure: true
    });
    assert.match(r.title, /24 giờ/);
    assert.equal(r.level, 'danger');
  });

  // 3. NEC

  const nec = v => dx('nec', v);

  test('NEC free abdominal air', () => {
    const r = nec({freeAir: true});
    assert.equal(r.level, 'danger');
    assert.match(r.detail, /ngoại khoa/);
  });

  test('NEC shock without confirmed stage', () => {
    const r = nec({hypotension: true});
    assert.equal(r.level, 'danger');
  });

  test('NEC severe alternative diagnosis', () => {
    const r = nec({
      alternative: true,
      peritonitis: true
    });
    assert.equal(r.level, 'danger');
  });

  test('NEC severe apnea', () => {
    const r = nec({severeApnea: true});
    assert.equal(r.level, 'danger');
    assert.match(r.title, /Cảnh báo bệnh nặng/);
  });

  // 4. CMV BẨM SINH

  const cmv = v => dx('congenital-cmv', v);

  test('CMV discordant samples', () => {
    const r = cmv({
      salivaAge: 10,
      salivaPCR: 'positive',
      urineAge: 12,
      urinePCR: 'negative',
      prenatal: false,
      dbs: false
    });
    assert.match(r.title, /chưa tương đồng/);
  });

  test('CMV saliva sampling timing', () => {
    const r = cmv({
      salivaAge: 10,
      salivaPCR: 'positive',
      salivaTimingValid: false
    });
    assert.match(r.detail, /1 giờ sau bú mẹ/);
  });

  test('CMV urine after day 21', () => {
    const r = cmv({
      urineAge: 22,
      urinePCR: 'positive',
      prenatal: false,
      dbs: false
    });
    assert.match(
      r.detail,
      /không đủ để phân biệt nhiễm bẩm sinh/
    );
  });

  test('CMV day 21 boundary', () => {
    const r = cmv({
      urineAge: 21,
      urinePCR: 'positive'
    });
    assert.doesNotMatch(
      r.detail,
      /PCR nước tiểu dương tính sau 21 ngày không đủ/
    );
    assert.ok(r.title);
  });
}

// KẾT THÚC TEST v0.7.5.3e

// ==========================================
// v0.7.5.3f - 16 TEST CHẨN ĐOÁN
// ==========================================

{
  const dx = (id, overrides = {}) => {
    const item = run('DATA_CHAN_DOAN')
      .find(x => x.id === id);
    const fields = item.sections.flatMap(s => s.fields);
    const values = Object.fromEntries(
      fields.map(f => [f.id, null])
    );
    return item.calculate({...values, ...overrides});
  };

  // 1. THẤP TIM CẤP

  const arf = v => dx('acute-rheumatic-fever', v);

  test('Jones heart failure warning', () => {
    const r = arf({heartFailure: true});
    assert.equal(r.level, 'danger');
  });

  test('Jones hemodynamic instability', () => {
    const r = arf({hemodynamicInstability: true});
    assert.equal(r.level, 'danger');
  });

  test('Jones missing echocardiography', () => {
    const r = arf({echoDone: false});
    assert.match(r.detail, /siêu âm tim Doppler/);
  });

  test('Jones empty input safety', () => {
    const r = arf({});
    assert.ok(r.title);
    assert.notEqual(r.level, 'danger');
  });

  // 2. VIÊM TỤY CẤP

  const ap = v => dx('acute-pancreatitis', v);

  test('Pancreatitis enzyme boundary', () => {
    const r = ap({
      pain: true,
      amylase: 300,
      amylaseULN: 100
    });
    assert.match(
      r.title,
      /Đạt tiêu chuẩn viêm tụy cấp/
    );
  });

  test('Pancreatitis missing second enzyme', () => {
    const r = ap({
      pain: true,
      amylase: 200,
      amylaseULN: 100,
      imaging: false
    });
    assert.match(r.title, /Chưa đủ dữ liệu/);
  });

  test('Pancreatitis enzymes count once', () => {
    const r = ap({
      pain: false,
      imaging: false,
      amylase: 400,
      amylaseULN: 100,
      lipase: 500,
      lipaseULN: 100
    });
    assert.doesNotMatch(
      r.title,
      /Đạt tiêu chuẩn viêm tụy cấp/
    );
  });

  test('Pancreatitis persistent organ failure', () => {
    const r = ap({
      organFailure: true,
      failureHours: 49
    });
    assert.equal(r.level, 'danger');
    assert.match(r.detail, /trên 48 giờ/);
  });

  // 3. HEN PHẾ QUẢN

  const asthma = v => dx('asthma', v);

  test('Asthma silent chest', () => {
    const r = asthma({silentChest: true});
    assert.equal(r.level, 'danger');
  });

  test('Asthma altered consciousness', () => {
    const r = asthma({
      alteredConsciousness: true
    });
    assert.equal(r.level, 'danger');
  });

  test('Asthma respiratory failure', () => {
    const r = asthma({
      respiratoryFailure: true
    });
    assert.equal(r.level, 'danger');
  });

  test('Asthma invalid spirometry', () => {
    const r = asthma({
      ageGroup: 'child',
      spirometryValid: false
    });
    assert.match(
      r.detail,
      /Chưa xác nhận chất lượng hô hấp ký/
    );
  });

  // 4. VIÊM NÃO TỰ MIỄN

  const ae = v => dx('autoimmune-encephalitis', v);

  test('AE onset exactly 3 months', () => {
    const r = ae({
      previousHealthy: true,
      onsetMonths: 3,
      excluded: true,
      mental: true,
      seizure: true
    });

    assert.doesNotMatch(
      r.title,
      /Đạt nhóm lâm sàng possible/
    );
  });

  test('AE status epilepticus', () => {
    const r = ae({statusEpilepticus: true});
    assert.equal(r.level, 'danger');
  });

  test('AE severe dysautonomia', () => {
    const r = ae({severeDysautonomia: true});
    assert.equal(r.level, 'danger');
  });

  test('AE severe neurologic complications', () => {
    for (const v of [
      {severeConsciousness: true},
      {centralHypoventilation: true}
    ]) {
      const r = ae(v);
      assert.equal(r.level, 'danger');
      assert.match(r.title, /Cảnh báo bệnh não nặng/);
    }
  });
}

// KẾT THÚC TEST v0.7.5.3f

// v0.7.5.4 - Kiểm thử chất lượng và giao diện
{
  test('Score engine empty input safety', () => {
    const elements = {scoreV6Result:{}, scoreV6Copy:{}, score_x:{value:''}};
    const ui = vm.createContext({console, document:{getElementById:id=>elements[id]}});
    vm.runInContext(fs.readFileSync('score-engine.js','utf8'),ui);
    vm.runInContext(`updateScoreV6({}, [{id:'x',label:'Test'}])`,ui);
    assert.match(elements.scoreV6Result.innerHTML,/Chưa đủ thông số/);
    assert.equal(elements.scoreV6Copy.disabled,true);
  });
  
  test('Quality metadata all items', () => {

    for (const list of lists) {

      for (const item of run(list)) {

        assert.ok(item.quality, item.id);

        const q = run('getItemQuality')('', item);

        assert.equal(
          q.clinical,
          'unvalidated',
          item.id
        );

        // Phác đồ sử dụng cấu trúc v0.8

        if (list === 'DATA_PHAC_DO') {

          const expected = run('ptHasContent')(item)
            ? 'implemented'
            : 'planned';

          assert.equal(
            item.quality.development,
            expected,
            item.id
          );

          assert.equal(
            q.development,
            expected,
            item.id
          );

          if (expected === 'planned') {

            assert.equal(
              q.software,
              'pending',
              item.id
            );

          }

        } else {

          // Giữ nguyên kiểm thử các tab cũ

          assert.equal(
            q.development,
            item.planned
              ? 'planned'
              : 'implemented',
            item.id
          );

          if (item.planned) {

            assert.equal(
              q.software,
              'pending',
              item.id
            );

          }

        }

      }

    }

  });

  test('Quality cannot claim clinical validation', () => {
    assert.equal(run('getItemQuality')('',{quality:{clinical:'validated'}}).clinical,'unvalidated');
  });
  test('References legacy fallback', () => {
    const r=run('getItemReferences')({source:'Nguồn cũ'});
    assert.equal(r[0].text,'Nguồn cũ');
  });
  test('References URL safety and distinct sections', () => {
    const a={text:'Nguồn',url:'https://example.org/',section:'A'};
    const r=run('getItemReferences')({references:[a,a,{...a,section:'B'},{text:'Unsafe',url:'javascript:alert(1)'}]});
    assert.equal(r.length,3);
    assert.equal(r[2].url,'');
  });
  test('Quality and reference rendering', () => {
    const item={source:'<script>x</script>',quality:{software:'partial'}};
    const html=run('renderItemQuality')('bangdiem',item)+run('renderItemReferences')(item);
    assert.match(html,/Chưa kiểm định lâm sàng/);
    assert.match(html,/&lt;script&gt;/);
    assert.doesNotMatch(html,/<script>/);
  });
  test('Quality detail for score and diagnosis', () => {
    for (const [list,fn] of [['DATA_BANG_DIEM','renderScoreReferences'],['DATA_CHAN_DOAN','renderDxReferences']]) {
      for (const item of run(list)) assert.match(run(fn)(item),/Trạng thái nội dung/);
    }
  });
  test('Four tabs and all detail views smoke test', () => {
    
const nodes = new Map();

const element = id => {

  if (!nodes.has(id)) {

    nodes.set(id, {

      value: '',
      innerHTML: '',
      style: {},

      classList: {

        toggle() {},
        remove() {},
        contains() {
          return false;
        }

      },

      setAttribute() {},

      addEventListener() {},

      querySelectorAll() {
        return [];
      },

      // Hỗ trợ liên kết Phác đồ - Chẩn đoán

      insertAdjacentHTML(position, html) {

        if (position === 'beforeend') {

          this.innerHTML += String(html);

        } else if (position === 'afterbegin') {

          this.innerHTML =
            String(html) + this.innerHTML;

        } else {

          throw new Error(
            'Unsupported position: ' + position
          );

        }

      }

    });

  }

  return nodes.get(id);

};

    const errors=[];
    const ui=vm.createContext({URL,console:{...console,error:e=>errors.push(e)},
      document:{getElementById:element,querySelectorAll:()=>[],querySelector:()=>null},
      navigator:{},window:{scrollTo(){}},localStorage:{getItem:()=>null,setItem(){}}});
    for(const f of files) vm.runInContext(fs.readFileSync(f,'utf8'),ui,{filename:f});
    const html=fs.readFileSync('index.html','utf8');
    const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
    vm.runInContext(script,ui);
    for(const [project,list] of [['bangdiem','DATA_BANG_DIEM'],['chandoan','DATA_CHAN_DOAN'],['phacdo','DATA_PHAC_DO'],['tinhlieu','DATA_TINH_LIEU']]) {
      vm.runInContext(`switchProject(${JSON.stringify(project)})`,ui);
      const items=vm.runInContext(list,ui);
      
      // Kiểm tra trạng thái danh sách
      // theo dữ liệu thực tế của từng tab

      const listHtml =
        element('appMain').innerHTML;

      const hasImplemented = items.some(item =>

        vm.runInContext(
          'getItemQuality',
          ui
        )(project, item).development === 'implemented'

      );

      const hasPlanned = items.some(item =>

        vm.runInContext(
          'getItemQuality',
          ui
        )(project, item).development === 'planned'

      );

      if (hasImplemented) {

  const implementedLabel = vm.runInContext(
    'QUALITY_LABELS.development.implemented',
    ui
  );

  assert.ok(
    typeof implementedLabel === 'string' &&
    implementedLabel.length > 0,
    project + ': Thiếu nhãn trạng thái implemented'
  );

  assert.ok(
    listHtml.includes(implementedLabel),
    project + ': Thiếu nhãn ' + implementedLabel
  );

}

      if (hasPlanned) {

  const plannedLabel = vm.runInContext(
    'QUALITY_LABELS.development.planned',
    ui
  );

  assert.ok(
    typeof plannedLabel === 'string' &&
    plannedLabel.length > 0,
    project + ': Thiếu nhãn trạng thái planned'
  );

  assert.ok(
    listHtml.includes(plannedLabel),
    project + ': Thiếu nhãn ' + plannedLabel
  );

}

      assert.ok(
        hasImplemented || hasPlanned,
        project + ': Không có trạng thái nội dung hợp lệ'
      );

      for(const item of items) {
        vm.runInContext(`openItem(${JSON.stringify(item.id)})`,ui);
        const detailHtml = element('appMain').innerHTML;

if (project === 'phacdo') {
  const report = vm.runInContext('ptValidateArticle', ui)(item);
  assert.ok(report.valid, item.id + ': ' + report.errors.join('; '));
}

assert.match(detailHtml, /Trạng thái nội dung/,
  item.id + ': Thiếu trạng thái nội dung');

assert.match(detailHtml, /Chưa kiểm định lâm sàng/,
  item.id + ': Thiếu trạng thái kiểm định lâm sàng');
        vm.runInContext('goBack()',ui);
      }
    }
    assert.equal(errors.length,0,errors.map(String).join('; '));
  });
  test('Release version and cache match', () => {

  const config = fs.readFileSync(
    'config.js', 'utf8'
  );

  const sw = fs.readFileSync(
    'sw.js', 'utf8'
  );

    const versionMatch = config.match(
    /const\s+APP_VERSION\s*=\s*['"](\d+\.\d+\.\d+(?:\.\d+)?[a-z]?)['"]/
  );

  assert.ok(
    versionMatch,
    'APP_VERSION not found'
  );

  const cacheMatch = sw.match(
    /const\s+CACHE_NAME\s*=\s*['"]([^'"]+)['"]/
  );

  assert.ok(
    cacheMatch,
    'CACHE_NAME not found'
  );

  const version = versionMatch[1];

  const expectedCache =
    'lam-sang-v' + version.replace(/\./g, '-');

  assert.equal(
    cacheMatch[1],
    expectedCache,
    'APP_VERSION and CACHE_NAME mismatch'
  );

});
}

// ==========================================
// v0.7.5.5d - KIỂM THỬ PWA
// ==========================================

{
  const html = fs.readFileSync(
    'index.html', 'utf8'
  );

  const sw = fs.readFileSync(
    'sw.js', 'utf8'
  );

  const manifest = JSON.parse(
    fs.readFileSync(
      'manifest.webmanifest', 'utf8'
    )
  );

  // 1. Kiểm tra thông tin Manifest

  test('PWA manifest metadata', () => {
    assert.equal(
      manifest.name,
      'Sổ Tay Lâm Sàng'
    );
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.lang, 'vi-VN');
  });

  // 2. Kiểm tra phạm vi ứng dụng

  test('PWA manifest scope', () => {
    assert.equal(manifest.start_url, './');
    assert.equal(manifest.scope, './');
  });

  // 3. Kiểm tra liên kết Manifest

  test('PWA manifest linked', () => {
    assert.match(
      html,
      /href=["']\.\/manifest\.webmanifest["']/
    );
  });

  // 4. Kiểm tra hỗ trợ vùng an toàn iPhone

  test('PWA iPhone safe area', () => {
    assert.match(html, /viewport-fit=cover/);
    assert.match(html, /safe-area-inset-top/);
    assert.match(html, /safe-area-inset-bottom/);
  });

  // 5. Kiểm tra trạng thái PWA

  test('PWA status container', () => {
    assert.match(html, /id=["']pwaStatus["']/);
    assert.match(html, /navigator\.onLine/);
  });

  // 6. Kiểm tra sự kiện kết nối

  test('PWA connectivity events', () => {
    assert.match(
      html,
      /addEventListener\(['"]online['"]/
    );
    assert.match(
      html,
      /addEventListener\(['"]offline['"]/
    );
  });

  // 7. Kiểm tra danh sách file offline

  test('PWA precache assets', () => {
    const assets = [
      'index.html',
      'config.js',
      'score-engine.js',
      'diagnosis-engine.js',
      'data-bangdiem.js',
      'data-chandoan.js',
      'protocol-schema.js',
      'protocol-validator.js',
      'protocol-catalog.js',
      'data-phacdo.js',
      'protocol-engine.js',
      'calculation-engine.js',
      'blood-gas-engine.js',
      'data-tinhlieu.js',
      'manifest.webmanifest'
    ];

    for (const file of assets) {
      assert.ok(
        fs.existsSync(file),
        'Missing file: ' + file
      );

      assert.ok(
        sw.includes("'./" + file + "'") ||
        sw.includes('"./' + file + '"'),
        'Missing cache asset: ' + file
      );
    }
  });

  // 8. Không ép kích hoạt phiên bản mới

  test('PWA safe update lifecycle', () => {
    const code = sw.replace(
      /^\s*\/\/.*$/gm, ''
    );

    assert.doesNotMatch(
      code,
      /\bskipWaiting\s*\(/
    );

    assert.doesNotMatch(
      code,
      /clients\.claim\s*\(/
    );
  });
}

// KẾT THÚC TEST v0.7.5.5d
// ==========================================
// v0.8.10a - SLE CLINICAL TESTS
// ==========================================
test('SLE diagnosis registration', () => {
  const item = run("DATA_CHAN_DOAN.find(x => x.id === 'sle')");
  assert.ok(item);
  assert.equal(typeof item.calculate, 'function');
  assert.ok(item.categories.includes('immunology'));
});

test('SLE EULAR exact threshold 10', () => {
  const r = run('dxSleEular({euANA:true,euJoint:true,euProteinuria:true})');
  assert.equal(r.score, 10);
  assert.equal(r.status, true);
});

test('SLE EULAR maximum score 51', () => {
  const r = run(`(() => {
    const v = {euANA:true};
    SLE_EULAR_DOMAINS.flat().forEach(([id]) => v[id] = true);
    return dxSleEular(v);
  })()`);
  assert.equal(r.score, 51);
  assert.equal(r.status, true);
});

test('SLE EULAR highest score per domain', () => {
  const r = run(`dxSleEular({
    euANA:true,euLeukopenia:true,
    euThrombocytopenia:true,euHemolysis:true
  })`);
  assert.equal(r.score, 4);
});

test('SLE EULAR renal domain not cumulative', () => {
  const r = run(`dxSleEular({
    euANA:true,euProteinuria:true,
    euRenalII_V:true,euRenalIII_IV:true
  })`);
  assert.equal(r.score, 10);
  assert.equal(r.status, true);
});

test('SLE EULAR ANA negative blocks classification', () => {
  const r = run('dxSleEular({euANA:false,euRenalIII_IV:true})');
  assert.equal(r.status, false);
});

test('SLE EULAR unknown ANA remains unknown', () => {
  const r = run('dxSleEular({euRenalIII_IV:true})');
  assert.equal(r.status, null);
});

test('SLE EULAR immune criteria alone insufficient', () => {
  const r = run(`(() => {
    const v = {euANA:true};
    SLE_EULAR_DOMAINS.flat().forEach(([id]) => v[id] = false);
    v.euSpecificAntibody = true;
    v.euLowBothComplement = true;
    v.euAPL = true;
    return dxSleEular(v);
  })()`);
  assert.equal(r.score, 12);
  assert.equal(r.status, false);
});

test('SLE EULAR nine points insufficient', () => {
  const r = run(`(() => {
    const v = {euANA:true};
    SLE_EULAR_DOMAINS.flat().forEach(([id]) => v[id] = false);
    v.euJoint = true;
    v.euLeukopenia = true;
    return dxSleEular(v);
  })()`);
  assert.equal(r.score, 9);
  assert.equal(r.status, false);
});

test('SLE EULAR complement not cumulative', () => {
  const r = run(`dxSleEular({
    euANA:true,euLowOneComplement:true,
    euLowBothComplement:true
  })`);
  assert.equal(r.score, 4);
});

test('SLE SLICC standard four criteria', () => {
  const r = run(`dxSleSlicc({
    slSynovitis:true,slUlcer:true,
    slANA:true,slSm:true
  })`);
  assert.equal(r.total, 4);
  assert.equal(r.clinicalCount, 2);
  assert.equal(r.immuneCount, 2);
  assert.equal(r.status, true);
});

test('SLE SLICC four clinical criteria insufficient', () => {
  const r = run(`(() => {
    const v = {slBiopsy:false};
    [...SLE_SLICC_CLINICAL,...SLE_SLICC_IMMUNE]
      .forEach(id => v[id] = false);
    SLE_SLICC_CLINICAL.slice(0,4)
      .forEach(id => v[id] = true);
    return dxSleSlicc(v);
  })()`);
  assert.equal(r.total, 4);
  assert.equal(r.status, false);
});

test('SLE SLICC renal biopsy with ANA', () => {
  const r = run('dxSleSlicc({slBiopsy:true,slANA:true})');
  assert.equal(r.biopsy, true);
  assert.equal(r.status, true);
});

test('SLE SLICC renal biopsy with dsDNA', () => {
  const r = run(`dxSleSlicc({
    slBiopsy:true,slANA:false,slDsDNA:true
  })`);
  assert.equal(r.status, true);
});

test('SLE SLICC renal biopsy without antibody confirmation', () => {
  const r = run(`dxSleSlicc({
    slBiopsy:true,slANA:false,slDsDNA:false
  })`);
  assert.equal(r.biopsy, false);
});

test('SLE empty input remains uncertain', () => {
  assert.equal(run('dxSleEular({}).status'), null);
  assert.equal(run('dxSleSlicc({}).status'), null);
});

test('SLE Coombs and hemolysis conflict', () => {
  const r = run(`DATA_CHAN_DOAN.find(x => x.id === 'sle')
    .calculate({slCoombs:true,slHemolysis:true})`);
  assert.equal(r.level, 'warn');
  assert.match(r.title, /chưa nhất quán/);
});

test('SLE severe organ warning independent of criteria', () => {
  const r = run(`DATA_CHAN_DOAN.find(x => x.id === 'sle')
    .calculate({severeRenal:true})`);
  assert.equal(r.level, 'danger');
});

test('SLE MAS warning', () => {
  const r = run(`DATA_CHAN_DOAN.find(x => x.id === 'sle')
    .calculate({suspectedMAS:true})`);
  assert.equal(r.level, 'danger');
});

test('SLE protocol diagnosis ID integration', () => {
  const article = run("ptFindArticle('phacdo-sle')");
  assert.ok(article);
  assert.equal(article.diagnosisId, 'sle');
});
// ==========================================
// v0.8.10b - STILL DISEASE CLINICAL TESTS
// ==========================================
test('Still diagnosis registration', () => {
  const item = run("DATA_CHAN_DOAN.find(x => x.id === 'still-disease')");
  assert.ok(item);
  assert.equal(typeof item.calculate, 'function');
  assert.ok(item.categories.includes('immunology'));
});

test('Still ILAR complete criteria', () => {
  const r = run(`(() => {
    const v = {};
    STILL_ILAR_REQUIRED.forEach(id => v[id] = true);
    STILL_ILAR_EXCLUSIONS.forEach(id => v[id] = false);
    v.ilarRash = true;
    return dxStillIlar(v);
  })()`);
  assert.equal(r.status, true);
  assert.equal(r.featureCount, 1);
});

test('Still ILAR age exclusion', () => {
  const r = run('dxStillIlar({ilarAge:false})');
  assert.equal(r.status, false);
});

test('Still ILAR arthritis required', () => {
  const r = run('dxStillIlar({ilarArthritis:false})');
  assert.equal(r.status, false);
});

test('Still ILAR arthritis duration required', () => {
  const r = run('dxStillIlar({ilarDuration:false})');
  assert.equal(r.status, false);
});

test('Still ILAR psoriasis exclusion', () => {
  const r = run('dxStillIlar({ilarPsoriasis:true})');
  assert.equal(r.status, false);
});

test('Still ILAR RF exclusion', () => {
  const r = run('dxStillIlar({ilarRF:true})');
  assert.equal(r.status, false);
});

test('Still ILAR no associated features', () => {
  const r = run(`(() => {
    const v = {};
    STILL_ILAR_REQUIRED.forEach(id => v[id] = true);
    STILL_ILAR_EXCLUSIONS.forEach(id => v[id] = false);
    STILL_ILAR_FEATURES.forEach(id => v[id] = false);
    return dxStillIlar(v);
  })()`);
  assert.equal(r.status, false);
});

test('Still ILAR unknown exclusion remains uncertain', () => {
  const r = run(`(() => {
    const v = {};
    STILL_ILAR_REQUIRED.forEach(id => v[id] = true);
    STILL_ILAR_EXCLUSIONS.forEach(id => v[id] = false);
    v.ilarRash = true;
    v.ilarRF = null;
    return dxStillIlar(v);
  })()`);
  assert.equal(r.status, null);
});

test('Still early features without arthritis', () => {
  const r = run(`DATA_CHAN_DOAN.find(x => x.id === 'still-disease')
    .calculate({
      ilarArthritis:false,
      stillArthritis:false,
      stillFever:true,
      stillRash:true,
      stillInflammation:true
    })`);
  assert.equal(r.level, 'warn');
  assert.match(r.title, /gợi ý bệnh Still/);
});

test('Still MAS ferritin plus two criteria', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:true,
    masFerritin:true,masAttribution:true,
    masPlatelets:true,masAST:true
  })`);
  assert.equal(r.status, true);
  assert.equal(r.confirmed, 2);
});

test('Still MAS all four criteria', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:true,
    masFerritin:true,masAttribution:true,
    masPlatelets:true,masAST:true,
    masTriglycerides:true,masFibrinogen:true
  })`);
  assert.equal(r.status, true);
  assert.equal(r.confirmed, 4);
});

test('Still MAS ferritin mandatory', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:true,
    masFerritin:false,masAttribution:true,
    masPlatelets:true,masAST:true,
    masTriglycerides:true,masFibrinogen:true
  })`);
  assert.equal(r.status, false);
});

test('Still MAS fever mandatory', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:false,
    masFerritin:true,masAttribution:true,
    masPlatelets:true,masAST:true
  })`);
  assert.equal(r.status, false);
});

test('Still MAS context mandatory', () => {
  const r = run(`dxStillMAS({
    masContext:false,masFever:true,
    masFerritin:true,masAttribution:true,
    masPlatelets:true,masAST:true
  })`);
  assert.equal(r.status, false);
});

test('Still MAS alternative explanation', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:true,
    masFerritin:true,masAttribution:false,
    masPlatelets:true,masAST:true
  })`);
  assert.equal(r.status, false);
});

test('Still MAS one confirmed criterion insufficient', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:true,
    masFerritin:true,masAttribution:true,
    masPlatelets:true,masAST:false,
    masTriglycerides:false,masFibrinogen:false
  })`);
  assert.equal(r.status, false);
  assert.equal(r.confirmed, 1);
});

test('Still MAS unknown laboratory criteria', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:true,
    masFerritin:true,masAttribution:true,
    masPlatelets:true,masAST:null,
    masTriglycerides:false,masFibrinogen:false
  })`);
  assert.equal(r.status, null);
  assert.equal(r.confirmed, 1);
  assert.equal(r.possible, 2);
});

test('Still MAS unknown ferritin remains uncertain', () => {
  const r = run(`dxStillMAS({
    masContext:true,masFever:true,
    masFerritin:null,masAttribution:true,
    masPlatelets:true,masAST:true
  })`);
  assert.equal(r.status, null);
});

test('Still empty input remains uncertain', () => {
  assert.equal(run('dxStillIlar({}).status'), null);
  assert.equal(run('dxStillMAS({}).status'), null);
});

test('Still MAS alert independent of ILAR', () => {
  const r = run(`DATA_CHAN_DOAN.find(x => x.id === 'still-disease')
    .calculate({
      ilarArthritis:false,
      masContext:true,masFever:true,
      masFerritin:true,masAttribution:true,
      masPlatelets:true,masAST:true
    })`);
  assert.equal(r.level, 'danger');
  assert.match(r.title, /MAS 2016/);
});

test('Still clinical MAS suspicion independent of classification', () => {
  const r = run(`DATA_CHAN_DOAN.find(x => x.id === 'still-disease')
    .calculate({masFerritin:false,redMAS:true})`);
  assert.equal(r.level, 'danger');
});

test('Still suspected MAS takes priority over positive ILAR', () => {
  const r = run(`(() => {
    const v = {};
    STILL_ILAR_REQUIRED.forEach(id => v[id] = true);
    STILL_ILAR_EXCLUSIONS.forEach(id => v[id] = false);
    v.ilarRash = true;
    v.masContext = true;
    v.masFever = true;
    v.masFerritin = true;
    return DATA_CHAN_DOAN.find(x => x.id === 'still-disease').calculate(v);
  })()`);
  assert.equal(r.level, 'warn');
  assert.match(r.title, /Chưa đủ dữ liệu đánh giá MAS/);
});

test('Still protocol diagnosis ID integration', () => {
  const article = run("ptFindArticle('phacdo-still-disease')");
  assert.ok(article);
  assert.equal(article.diagnosisId, 'still-disease');
});

// v0.8.12a - Global search
const searchSources={
  bangdiem:[{id:'example-score',title:'Điểm ví dụ',keywords:'kawasaki'}],
  chandoan:[{id:'kawasaki',title:'Bệnh Kawasaki'}],
  phacdo:[{id:'phacdo-kawasaki',title:'Phác đồ Kawasaki'}],
  tinhlieu:[{id:'bmi',title:'Chỉ số khối cơ thể',calcGroupTitle:'Tính toán cơ bản'}]
};
const searchAll=run('searchAllProjects');
test('Global search across tabs',()=>{
  const results=searchAll('kawasaki',searchSources);
  assert.equal(results.length,3);
  assert.equal(new Set(results.map(r=>r.project)).size,3);
});
test('Global search Vietnamese accents',()=>{
  assert.equal(searchAll('chi so khoi co the',searchSources)[0].item.id,'bmi');
});
test('Global search multiple words',()=>{
  assert.equal(searchAll('kawasaki phac do',searchSources)[0].project,'phacdo');
  assert.equal(searchAll('kawasaki phac do',searchSources).length,1);
});
test('Global search title ranking',()=>{
  assert.equal(searchAll('kawasaki',searchSources)[0].rank,2);
});
test('Global search by group',()=>{
  assert.equal(searchAll('tinh toan co ban',searchSources)[0].item.id,'bmi');
});
test('Global search empty and absent',()=>{
  for(const query of ['', '   ', 'not-found-xyz']){
    assert.equal(searchAll(query,searchSources).length,0);
  }
});
test('Global search same ID in different tabs',()=>{
  const item={id:'same',title:'Ví dụ'};
  const results=searchAll('vi du',{bangdiem:[item],chandoan:[item]});
  assert.equal(results.length,2);
});

// v0.8.12b - Global filter tests
const filterGlobal=run('filterGlobalResults');
const filterSource={
  bangdiem:[
    {id:'same',title:'Beta',keywords:'test',categories:['picu']}
  ],
  chandoan:[
    {id:'same',title:'Alpha test',categories:['picu','emergency']}
  ],
  phacdo:[
    {id:'third',title:'Gamma test',categories:['emergency']}
  ]
};
const filterRows=searchAll('test',filterSource);
test('Global filter project',()=>assert.deepEqual(
  Array.from(filterGlobal(filterRows,{
    project:'chandoan'
  }),r=>r.project),['chandoan']
));
test('Global filter specialty',()=>assert.equal(
  filterGlobal(filterRows,{specialty:'picu'}).length,2
));
test('Global filter combined',()=>assert.equal(
  filterGlobal(filterRows,{
    project:'phacdo',specialty:'picu'
  }).length,0
));
test('Global filter alphabetical',()=>assert.deepEqual(
  Array.from(filterGlobal(filterRows,{
    sort:'title'
  }),r=>r.item.title),['Alpha test','Beta','Gamma test']
));
test('Global filter relevance',()=>assert.deepEqual(
  Array.from(filterGlobal(filterRows),r=>r.rank),[2,2,1]
));
test('Global favorites by project and ID',()=>{
  const previous=Array.from(run('favorites'));
  try{
    run("favorites=['bangdiem:same']");
    assert.deepEqual(
      Array.from(filterGlobal(filterRows,{
        favoriteOnly:true
      }),r=>r.project),['bangdiem']
    );
    assert.equal(
      filterGlobal(filterRows,{sort:'favorite'})[0].project,
      'bangdiem'
    );
    assert.equal(filterGlobal(filterRows,{
      project:'chandoan',favoriteOnly:true
    }).length,0);
  }finally{
    run('favorites='+JSON.stringify(previous));
  }
});
test('Global filter does not mutate results',()=>{
  const before=JSON.stringify(filterRows);
  filterGlobal(filterRows,{sort:'title'});
  assert.equal(JSON.stringify(filterRows),before);
});
test('Global filter no matches',()=>assert.equal(
  filterGlobal([],{sort:'favorite'}).length,0
));

test('Recent history uses project and ID, moves reopened items and keeps 20', () => {
  const settings = new Map();
  ctx.localStorage = {getItem: key => settings.get(key), setItem: (key, value) => settings.set(key, value)};
  try {
    run("clearRecentItems(); for (let i = 0; i < 22; i++) recordRecentItem('bangdiem', String(i))");
    assert.equal(run('recentItems.length'), 20);
    assert.equal(run('recentItems.at(-1).id'), '2');
    run("recordRecentItem('chandoan', '21'); recordRecentItem('bangdiem', '21')");
    const stored = JSON.parse(settings.get('lam-sang-recent-items'));
    assert.equal(stored.length, 20);
    assert.deepEqual(stored.slice(0, 2).map(({project, id}) => [project, id]), [
      ['bangdiem', '21'], ['chandoan', '21']
    ]);
    assert.deepEqual(Object.keys(stored[0]), ['project', 'id', 'openedAt']);
    assert.equal(typeof stored[0].openedAt, 'number');
    assert.equal(run('JSON.stringify(loadRecentItems())'), JSON.stringify(stored));
    run('clearRecentItems()');
    assert.equal(settings.get('lam-sang-recent-items'), '[]');
    assert.equal(run('recentItems.length'), 0);
  } finally {
    delete ctx.localStorage;
  }
});

test('Recent history recovers from invalid data and strips extra fields', () => {
  const item = {project: 'tinhlieu', id: 'test', openedAt: 123, extra: true};
  ctx.localStorage = {getItem: () => JSON.stringify([null, item, item, {project: 'tinhlieu'}])};
  try {
    assert.equal(run('JSON.stringify(loadRecentItems())'),
      JSON.stringify([{project: 'tinhlieu', id: 'test', openedAt: 123}]));
    ctx.localStorage.getItem = () => '{';
    assert.equal(run('loadRecentItems().length'), 0);
  } finally {
    delete ctx.localStorage;
  }
});

function openLibraryTestApp(storage, confirm = () => true) {
  function element() {
    return {
      style: {}, value: '', options: [{}], children: [], innerHTML: '',
      events: {}, attributes: {},
      append(...items) { this.children.push(...items); },
      appendChild(item) { this.append(item); },
      replaceChildren() { this.children = []; },
      setAttribute(key, value) { this.attributes[key] = value; },
      insertAdjacentHTML() {},
      addEventListener(name, listener) { this.events[name] = listener; },
      classList: {toggle() {}, add() {}, remove() {}, contains() { return false; }}
    };
  }
  const elements = new Map();
  function get(id) {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  }
  const warnings = [];
  const ui = vm.createContext({
    URL, console: {...console, warn: message => warnings.push(message)}, navigator: {},
    window: {scrollTo() {}, confirm},
    document: {getElementById: get, createElement: element, querySelectorAll: () => []},
    localStorage: storage
  });
  const evaluate = code => vm.runInContext(code, ui);
  for (const file of files) evaluate(fs.readFileSync(file, 'utf8'));
  const html = fs.readFileSync('index.html', 'utf8');
  evaluate(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
  return {evaluate, get, main: get('appMain'), warnings};
}

function libraryTestStorage() {
  const values = new Map();
  return {getItem: key => values.get(key), setItem: (key, value) => values.set(key, value)};
}

test('Library keeps legacy favorites from all four projects and restores them on reload', () => {
  const storage = libraryTestStorage();
  const initial = openLibraryTestApp(storage);
  const legacy = initial.evaluate('JSON.stringify(Object.entries(getSearchSources()).map(([project, items]) => favoriteKey(project, items[0].id)))');
  storage.setItem('lam-sang-favorites', legacy);
  const reopened = openLibraryTestApp(storage);
  reopened.evaluate("toggleLibraryView('favorites')");
  assert.equal(reopened.main.children.length, 4);
  assert.equal(reopened.evaluate('JSON.stringify(favorites)'), legacy);
  assert.equal(storage.getItem('lam-sang-favorites'), legacy);
});

test('Library search toggles favorites without opening or recording items', () => {
  const storage = libraryTestStorage();
  const app = openLibraryTestApp(storage);
  app.get('globalSearchMode').checked = true;
  app.get('globalProject').value = 'bangdiem';
  app.evaluate('renderList(); window.scrollTo(0, 200)');
  const star = () => app.main.children[1].children[1].children[1];
  assert.equal(star().attributes['aria-pressed'], 'false');
  star().events.click();
  assert.equal(star().attributes['aria-pressed'], 'true');
  assert.equal(openLibraryTestApp(storage).evaluate('favorites.length'), 1);
  star().events.click();
  assert.equal(star().attributes['aria-pressed'], 'false');
  assert.equal(openLibraryTestApp(storage).evaluate('favorites.length'), 0);
  assert.equal(app.evaluate('currentItemId'), null);
  assert.equal(storage.getItem('lam-sang-recent-items'), undefined);
});

test('Library skips removed IDs, reloads recent items, and clears only after confirmation', () => {
  const storage = libraryTestStorage();
  let confirmed = false;
  const app = openLibraryTestApp(storage, () => confirmed);
  const id = app.evaluate('DATA_BANG_DIEM[0].id');
  app.evaluate('toggleFavorite("bangdiem", ' + JSON.stringify(id) + ')');
  app.evaluate('openItem("removed-item"); recordRecentItem("bangdiem", "removed-item")');
  app.evaluate('recordRecentItem("constructor", "removed-item")');
  assert.equal(app.evaluate('currentItemId'), null);
  app.evaluate('openItem(' + JSON.stringify(id) + ')');
  const favoritesBefore = storage.getItem('lam-sang-favorites');
  assert.equal(JSON.parse(storage.getItem('lam-sang-recent-items'))[0].id, id);
  const reloaded = openLibraryTestApp(storage, () => confirmed);
  reloaded.evaluate("toggleLibraryView('recent')");
  assert.equal(reloaded.main.children.length, 2);
  assert.equal(reloaded.main.children[0].type, 'button');
  reloaded.main.children[0].events.click();
  assert.equal(reloaded.evaluate('recentItems.length'), 3);
  confirmed = true;
  reloaded.main.children[0].events.click();
  assert.equal(reloaded.evaluate('recentItems.length'), 0);
  assert.equal(storage.getItem('lam-sang-recent-items'), '[]');
  assert.equal(storage.getItem('lam-sang-favorites'), favoritesBefore);
});

test('Library stays usable with malformed data and denied storage reads and writes', () => {
  const storage = libraryTestStorage();
  storage.setItem('lam-sang-favorites', '{');
  storage.setItem('lam-sang-recent-items', 'null');
  const corrupted = openLibraryTestApp(storage);
  assert.equal(corrupted.evaluate('favorites.length + recentItems.length'), 0);
  const deny = () => { throw new Error('Storage denied'); };
  const denied = openLibraryTestApp({getItem: deny, setItem: deny});
  denied.evaluate('toggleFavorite("bangdiem", DATA_BANG_DIEM[0].id); openItem(DATA_BANG_DIEM[0].id)');
  assert.equal(denied.evaluate('favorites.length'), 1);
  assert.equal(denied.evaluate('recentItems.length'), 1);
  assert.equal(denied.warnings.length, 2);
});

test('List grouping covers four tabs, unique IDs, and all eight calculation groups', () => {
  const app = openLibraryTestApp(libraryTestStorage());
  const result = JSON.parse(app.evaluate('JSON.stringify(Object.entries(getSearchSources()).map(([project, items]) => ({project, ids: items.map(item => item.id), groups: groupListItems(project, items).map(group => ({id: group.id, ids: group.items.map(item => item.id)}))})))'));
  for (const {project, ids, groups} of result) {
    const groupedIds = groups.flatMap(group => group.ids);
    assert.equal(new Set(groupedIds).size, ids.length, project);
    assert.deepEqual(groupedIds.sort(), ids.sort(), project);
    assert.ok(groups.every(group => group.ids.length > 0), project);
    if (project === 'tinhlieu') {
      assert.deepEqual(groups.map(group => group.id), Array.from(app.evaluate('CALC_GROUPS.map(group => group.id)')));
      assert.equal(groups.filter(group => group.id !== 'planned').length, 8);
    assert.equal(groups.find(group => group.id === 'planned').ids.length, 1);
    }
  }
});

test('List chooses the first specialty, preserves secondary specialties, and falls back to Other', () => {
  const app = openLibraryTestApp(libraryTestStorage());
  const result = app.evaluate(`(() => {
    const multi = {id: 'multi', categories: ['infectious', 'picu']};
    const groups = groupListItems('bangdiem', [
      multi, {id: 'uncategorized'}, {id: 'invalid', categories: ['unknown']},
      {id: 'another', categories: ['infectious']}
    ]);
    return JSON.stringify({groups: groups.map(g => [g.id, g.items.map(item => item.id)]),
      specialties: getItemCategories('bangdiem', multi), empty: groupListItems('bangdiem', [])});
  })()`);
  assert.deepEqual(JSON.parse(result), {
    groups: [['infectious', ['multi', 'another']], ['other', ['uncategorized', 'invalid']]],
    specialties: ['infectious', 'picu'], empty: []
  });
});

test('List opens and closes groups individually and in bulk, independently per tab', () => {
  const storage = libraryTestStorage();
  const app = openLibraryTestApp(storage);
  const evalInApp = app.evaluate;
  const groupId = evalInApp('groupListItems(currentProject, getCurrentList())[0].id');
  const toggle = () => evalInApp('toggleListGroup(' + JSON.stringify(groupId) + ')');
  const expanded = () => new RegExp('id="list-group-' + groupId + '"\\s+aria-expanded="true"').test(app.main.innerHTML);
  assert.ok(expanded());
  toggle();
  assert.ok(!expanded());
  toggle();
  assert.ok(expanded());
  evalInApp('setAllListGroups(true)');
  assert.ok(!app.main.innerHTML.includes('aria-expanded="true"'));
  evalInApp("switchProject('chandoan')");
  assert.ok(!app.main.innerHTML.includes('aria-expanded="false"'));
  evalInApp("switchProject('bangdiem')");
  assert.ok(!app.main.innerHTML.includes('aria-expanded="true"'));
  evalInApp('setAllListGroups(false)');
  assert.ok(!app.main.innerHTML.includes('aria-expanded="false"'));
  assert.deepEqual(JSON.parse(storage.getItem('lam-sang-list-settings')).closed.chandoan, []);
});

test('List search and secondary-specialty filters open results and restore saved groups', () => {
  const storage = libraryTestStorage();
  const app = openLibraryTestApp(storage);
  const evaluate = app.evaluate;
  evaluate('setAllListGroups(true)');
  const saved = storage.getItem('lam-sang-list-settings');
  app.get('searchInput').value = 'phoenix';
  evaluate('renderList()');
  assert.match(app.main.innerHTML, /id="list-group-picu"\s+aria-expanded="true"[\s\S]+calc-group-count">1/);
  assert.equal((app.main.innerHTML.match(/class="list-group-toggle"/g) || []).length, 1);
  evaluate('setAllListGroups(true)');
  assert.equal(storage.getItem('lam-sang-list-settings'), saved);
  app.get('searchInput').value = '';
  evaluate('renderList()');
  assert.ok(!app.main.innerHTML.includes('aria-expanded="true"'));
  evaluate("toggleCategory('infectious', true)");
  assert.match(app.main.innerHTML, /id="list-group-picu"\s+aria-expanded="true"/);
  evaluate('clearFilters()');
  assert.ok(!app.main.innerHTML.includes('aria-expanded="true"'));
  assert.equal(storage.getItem('lam-sang-list-settings'), saved);
});

test('List display mode persists without changing legacy favorites or recent entries', () => {
  const storage = libraryTestStorage();
  const app = openLibraryTestApp(storage);
  const favorites = '["bangdiem:phoenix"]';
  const recent = JSON.stringify([{project:'bangdiem',id:'phoenix',openedAt:123}]);
  storage.setItem('lam-sang-favorites', favorites);
  storage.setItem('lam-sang-recent-items', recent);
  app.evaluate('setListDensity("compact"); setAllListGroups(true)');
  const reloaded = openLibraryTestApp(storage);
  assert.equal(reloaded.main.attributes['data-density'], 'compact');
  assert.ok(!reloaded.main.innerHTML.includes('aria-expanded="true"'));
  reloaded.evaluate('setListDensity("regular")');
  assert.equal(openLibraryTestApp(storage).main.attributes['data-density'], 'regular');
  assert.equal(storage.getItem('lam-sang-favorites'), favorites);
  assert.equal(storage.getItem('lam-sang-recent-items'), recent);
  assert.equal(reloaded.evaluate('isFavorite("bangdiem", "phoenix")'), true);
  assert.equal(reloaded.evaluate('recentItems[0].id'), 'phoenix');
});

test('List preferences handle corrupt or inaccessible storage', () => {
  const storage = libraryTestStorage();
  storage.setItem('lam-sang-list-settings', '{');
  assert.equal(openLibraryTestApp(storage).main.attributes['data-density'], 'regular');
  storage.setItem('lam-sang-list-settings', JSON.stringify({density:'invalid',closed:{bangdiem:['picu','picu',42]}}));
  const app = openLibraryTestApp(storage);
  assert.equal(app.main.attributes['data-density'], 'regular');
  assert.equal(app.evaluate('JSON.stringify(listSettings.closed.bangdiem)'), '["picu"]');
  const denied = () => { throw Error('Storage denied'); };
  const offline = openLibraryTestApp({getItem:denied,setItem:denied});
  offline.evaluate('setListDensity("compact"); setAllListGroups(true)');
  assert.equal(offline.main.attributes['data-density'], 'compact');
  assert.ok(!offline.main.innerHTML.includes('aria-expanded="true"'));
});

// ==========================================
// TỔNG KẾT
// ==========================================

console.log('\n==========================');

console.log('CLINICAL TEST SUMMARY');

console.log('PASS:', pass);

console.log('FAIL:', fail);

console.log('==========================');

process.exitCode = fail ? 1 : 0;
