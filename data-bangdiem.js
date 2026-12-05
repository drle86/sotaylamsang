const DATA_BANG_DIEM = [
  {
    id: 'phoenix',
    title: 'Phoenix Sepsis Score',
    subtitle: 'Đánh giá nhiễm khuẩn huyết & sốc nhiễm khuẩn ở trẻ em (< 18 tuổi)',
    keywords: 'phoenix sepsis soc nhiem khuan nhi tre em',
    source: 'JAMA 2024 - Phoenix Sepsis Criteria',
    groups: [
      {
        id: 'resp',
        name: '1. Hô hấp (0–3 điểm)',
        note: 'PaO₂/FiO₂ hoặc SpO₂/FiO₂ (khi SpO₂ ≤ 97%)',
        options: [
          { label: 'PaO₂/FiO₂ ≥ 400 hoặc SpO₂/FiO₂ ≥ 292', score: 0 },
          { label: 'PaO₂/FiO₂ < 400 hoặc SpO₂/FiO₂ < 292 (hỗ trợ hô hấp bất kỳ)', score: 1 },
          { label: 'PaO₂/FiO₂ 100–199 hoặc SpO₂/FiO₂ 148–219 kèm thở máy xâm nhập (IMV)', score: 2 },
          { label: 'PaO₂/FiO₂ < 100 hoặc SpO₂/FiO₂ < 148 kèm thở máy xâm nhập (IMV)', score: 3 }
        ]
      },
      {
        id: 'vaso',
        name: '2a. Tim mạch - Thuốc vận mạch (0–2 điểm)',
        note: 'Epinephrine, Norepinephrine, Dopamine, Dobutamine, Milrinone, Vasopressin',
        options: [
          { label: 'Không dùng thuốc vận mạch', score: 0 },
          { label: 'Dùng 1 loại thuốc vận mạch', score: 1 },
          { label: 'Dùng ≥ 2 loại thuốc vận mạch', score: 2 }
        ]
      },
      {
        id: 'lac',
        name: '2b. Tim mạch - Lactate máu (0–2 điểm)',
        note: 'Đơn vị mmol/L',
        options: [
          { label: '< 5.0 mmol/L (hoặc chưa đo)', score: 0 },
          { label: '5.0 – 10.9 mmol/L', score: 1 },
          { label: '≥ 11.0 mmol/L', score: 2 }
        ]
      },
      {
        id: 'map',
        name: '2c. Tim mạch - Huyết áp trung bình MAP (0–2 điểm)',
        note: 'Phân tầng theo lứa tuổi',
        options: [
          { label: 'Bình thường theo tuổi', score: 0 },
          { label: 'Giảm vừa (<1th: 17–30; 1–11th: 25–38; 1–2t: 31–43; 2–5t: 32–44; 5–12t: 36–48; 12–17t: 38–51 mmHg)', score: 1 },
          { label: 'Giảm nặng (<1th: <17; 1–11th: <25; 1–2t: <31; 2–5t: <32; 5–12t: <36; 12–17t: <38 mmHg)', score: 2 }
        ]
      },
      {
        id: 'coag',
        name: '3. Đông máu (Tối đa 2 điểm)',
        note: 'Tiểu cầu < 100, INR > 1.3, D-dimer > 2 mg/L FEU, Fibrinogen < 100 mg/dL',
        options: [
          { label: 'Không có tiêu chí nào bất thường', score: 0 },
          { label: 'Có 1 tiêu chí bất thường', score: 1 },
          { label: 'Có ≥ 2 tiêu chí bất thường', score: 2 }
        ]
      },
      {
        id: 'neuro',
        name: '4. Thần kinh (0–2 điểm)',
        note: 'Thang điểm Glasgow (GCS) và phản xạ đồng tử',
        options: [
          { label: 'GCS > 10 và đồng tử còn phản xạ ánh sáng', score: 0 },
          { label: 'GCS ≤ 10', score: 1 },
          { label: 'Đồng tử giãn cố định cả 2 bên', score: 2 }
        ]
      }
    ],
    evaluate: function(scores, total) {
      const cv = (scores.vaso || 0) + (scores.lac || 0) + (scores.map || 0);
      if (total >= 2 && cv >= 1) {
        return {
          level: 'danger',
          title: `Tổng ${total}/13 đ — SỐC NHIỄM KHUẨN (Phoenix Septic Shock)`,
          detail: `Tổng ≥ 2 điểm kèm điểm tim mạch = ${cv} đ (≥ 1 đ).`
        };
      }
      if (total >= 2) {
        return {
          level: 'warn',
          title: `Tổng ${total}/13 đ — NHIỄM KHUẨN HUYẾT (Phoenix Sepsis)`,
          detail: 'Tổng ≥ 2 điểm ở trẻ nghi ngờ hoặc xác định nhiễm trùng.'
        };
      }
      return {
        level: 'ok',
        title: `Tổng ${total}/13 đ — Chưa đủ tiêu chuẩn Sepsis (< 2 đ)`,
        detail: 'Theo dõi diễn biến lâm sàng và đánh giá lại khi có thay đổi.'
      };
    }
  },
  {
    id: 'sofa',
    title: 'SOFA Score',
    subtitle: 'Đánh giá suy tạng tuần tự (6 hệ cơ quan, 0–24 điểm)',
    keywords: 'sofa suy tang nhiem khuan sepsis 3',
    source: 'Sepsis-3 / Sequential Organ Failure Assessment',
    groups: [
      {
        id: 'resp',
        name: '1. Hô hấp: PaO₂/FiO₂ (mmHg)',
        options: [
          { label: '≥ 400', score: 0 },
          { label: '< 400', score: 1 },
          { label: '< 300', score: 2 },
          { label: '< 200 kèm hỗ trợ hô hấp', score: 3 },
          { label: '< 100 kèm hỗ trợ hô hấp', score: 4 }
        ]
      },
      {
        id: 'coag',
        name: '2. Đông máu: Tiểu cầu (×10³/µL)',
        options: [
          { label: '≥ 150', score: 0 },
          { label: '< 150', score: 1 },
          { label: '< 100', score: 2 },
          { label: '< 50', score: 3 },
          { label: '< 20', score: 4 }
        ]
      },
      {
        id: 'liver',
        name: '3. Gan: Bilirubin toàn phần (µmol/L | mg/dL)',
        options: [
          { label: '< 20 µmol/L (< 1.2 mg/dL)', score: 0 },
          { label: '20–32 µmol/L (1.2–1.9 mg/dL)', score: 1 },
          { label: '33–101 µmol/L (2.0–5.9 mg/dL)', score: 2 },
          { label: '102–204 µmol/L (6.0–11.9 mg/dL)', score: 3 },
          { label: '> 204 µmol/L (> 12.0 mg/dL)', score: 4 }
        ]
      },
      {
        id: 'cv',
        name: '4. Tim mạch: MAP hoặc Vận mạch (µg/kg/phút)',
        options: [
          { label: 'MAP ≥ 70 mmHg', score: 0 },
          { label: 'MAP < 70 mmHg', score: 1 },
          { label: 'Dopamine ≤ 5 hoặc Dobutamine (liều bất kỳ)', score: 2 },
          { label: 'Dopamine > 5 hoặc Epi/Norepi ≤ 0.1', score: 3 },
          { label: 'Dopamine > 15 hoặc Epi/Norepi > 0.1', score: 4 }
        ]
      },
      {
        id: 'cns',
        name: '5. Thần kinh: Thang điểm Glasgow (GCS)',
        options: [
          { label: 'GCS 15', score: 0 },
          { label: 'GCS 13–14', score: 1 },
          { label: 'GCS 10–12', score: 2 },
          { label: 'GCS 6–9', score: 3 },
          { label: 'GCS < 6', score: 4 }
        ]
      },
      {
        id: 'renal',
        name: '6. Thận: Creatinine (µmol/L | mg/dL) hoặc Nước tiểu',
        options: [
          { label: '< 110 µmol/L (< 1.2 mg/dL)', score: 0 },
          { label: '110–170 µmol/L (1.2–1.9 mg/dL)', score: 1 },
          { label: '171–299 µmol/L (2.0–3.4 mg/dL)', score: 2 },
          { label: '300–440 µmol/L (3.5–4.9) hoặc nước tiểu < 500 mL/ngày', score: 3 },
          { label: '> 440 µmol/L (> 5.0) hoặc nước tiểu < 200 mL/ngày', score: 4 }
        ]
      }
    ],
    evaluate: function(scores, total) {
      if (total >= 10) {
        return {
          level: 'danger',
          title: `Tổng ${total}/24 đ — Rối loạn chức năng đa cơ quan rất nặng`,
          detail: 'Nguy cơ tử vong cao, cần hồi sức tích cực và theo dõi sát.'
        };
      }
      if (total >= 2) {
        return {
          level: 'warn',
          title: `Tổng ${total}/24 đ — Đạt ngưỡng rối loạn cơ quan (≥ 2 đ)`,
          detail: 'Nếu tăng cấp tính ≥ 2 điểm so với nền ở bệnh nhân nhiễm trùng → đủ tiêu chuẩn Sepsis-3.'
        };
      }
      return {
        level: 'ok',
        title: `Tổng ${total}/24 đ — Điểm SOFA thấp (0–1 đ)`,
        detail: 'Chưa ghi nhận suy chức năng cơ quan đáng kể theo SOFA.'
      };
    }
  }
];

// ==========================================
// BẢNG ĐIỂM LÂM SÀNG v0.6
// ==========================================

// Tạo trường lựa chọn có điểm

function bdGroup(id, label, options) {

  return {
    id,
    label,
    type: 'score',

    options: options.map(([label, value]) => ({
      label,
      value
    }))
  };

}


// Tạo trường lựa chọn thông thường

function bdSelect(id, label, options) {

  return {
    id,
    label,
    type: 'select',

    options: options.map(([label, value]) => ({
      label,
      value
    }))
  };

}


// Tạo trường nhập số

function bdNumber(id, label, unit, min = 0,
                  max = undefined, integer = false) {

  return {
    id,
    label,
    unit,
    min,
    max,
    integer,
    type: 'number'
  };

}


// Tạo lựa chọn 0 - 1 - 2 điểm

function bd012(id, label, a, b, c) {

  return bdGroup(id, label, [
    [a, 0],
    [b, 1],
    [c, 2]
  ]);

}


// Hiển thị tổng điểm

function bdResult(total, max, detail = '', level = '') {

  return {
    title: `Tổng điểm: ${total}/${max}`,
    detail,
    level
  };

}


// Tạo tài liệu tham khảo

function bdRef(text, url) {

  return { text, url };

}

DATA_BANG_DIEM.push({

  id: 'pgcs',

  title: 'Pediatric Glasgow Coma Scale',

  subtitle: 'Đánh giá tri giác ở trẻ em (3–15 điểm)',

  categories: [
    'emergency', 'picu', 'neurology'
  ],

  keywords: 'gcs glasgow tri giac hon me than kinh',

  scope: 'Đánh giá mức độ ý thức ở trẻ em.',

  note: 'Chọn đáp ứng phù hợp với khả năng phát triển của trẻ. Nếu không đánh giá được do nội khí quản, an thần hoặc liệt cơ, ghi NT; không tự quy thành 1 điểm.',

  fields: [

    bdGroup('eye', '1. Mở mắt (E)', [

      ['Tự nhiên', 4],
      ['Khi gọi', 3],
      ['Khi kích thích đau', 2],
      ['Không đáp ứng', 1],
      ['Không đánh giá được (NT)', -1]

    ]),

    bdGroup('verbal', '2. Đáp ứng lời nói (V)', [

      ['Định hướng tốt / tương tác phù hợp tuổi', 5],

      ['Lú lẫn / khóc nhưng dỗ được', 4],

      ['Lời nói không phù hợp / kích thích dai dẳng', 3],

      ['Âm thanh không hiểu được / lơ mơ, bứt rứt', 2],

      ['Không đáp ứng', 1],

      ['Không đánh giá được (NT)', -1]

    ]),

    bdGroup('motor', '3. Vận động (M)', [

      ['Làm theo lệnh / vận động tự nhiên phù hợp tuổi', 6],

      ['Định vị kích thích đau', 5],

      ['Co chi tránh kích thích đau', 4],

      ['Gấp chi bất thường', 3],

      ['Duỗi chi bất thường', 2],

      ['Không đáp ứng', 1],

      ['Không đánh giá được (NT)', -1]

    ])

  ],

  calculate: function(v) {

    const format = n => n === -1 ? 'NT' : n;

    const components =
      `E${format(v.eye)} V${format(v.verbal)} M${format(v.motor)}`;

    if (Object.values(v).includes(-1)) {

      return {
        title: components,
        detail: 'Không tính tổng vì có thành phần không đánh giá được.'
      };

    }

    const total = v.eye + v.verbal + v.motor;

    return bdResult(total, 15, components);

  },

  references: [

    bdRef(
      'University of Washington. Glasgow Coma Scale in Infants and Children. Pediatric Trauma, Module 4.',
      'https://pedtrauma.uw.edu/edition-3/module-4-pediatric-head-injuries/slide-10'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'pram',

  title: 'PRAM Score',

  subtitle: 'Phân độ cơn hen cấp (0–12 điểm)',

  categories: ['respiratory', 'emergency'],

  keywords: 'pram hen phe quan asthma kho khe',

  scope: 'Đánh giá mức độ nặng cơn hen cấp ở trẻ em.',

  note: 'Đánh giá phối hợp toàn trạng và dấu hiệu suy hô hấp. Không trì hoãn xử trí để hoàn thành bảng điểm.',

  fields: [

    bd012('spo2', '1. SpO₂ khí phòng',

      '≥ 95%',
      '92–94%',
      '< 92%'

    ),

    bdGroup('sternal', '2. Co kéo hõm ức', [

      ['Không', 0],
      ['Có', 2]

    ]),

    bdGroup('scalene', '3. Co cơ bậc thang', [

      ['Không', 0],
      ['Có', 2]

    ]),

    bdGroup('air', '4. Thông khí phổi', [

      ['Bình thường', 0],
      ['Giảm ở đáy phổi', 1],
      ['Giảm cả đỉnh và đáy', 2],
      ['Rất ít hoặc không thông khí', 3]

    ]),

    bdGroup('wheeze', '5. Ran rít', [

      ['Không', 0],
      ['Chỉ thì thở ra', 1],
      ['Thì hít vào ± thở ra', 2],
      ['Nghe không cần ống nghe hoặc phổi im lặng do thông khí rất kém', 3]

    ])

  ],

  evaluate: function(v, total) {

    if (total >= 8) {

      return bdResult(
        total, 12, 'Cơn hen mức độ nặng', 'danger'
      );

    }

    if (total >= 4) {

      return bdResult(
        total, 12, 'Cơn hen mức độ trung bình', 'warn'
      );

    }

    return bdResult(
      total, 12, 'Cơn hen mức độ nhẹ', 'ok'
    );

  },

  references: [

    bdRef(
      'Canadian Paediatric Society. Managing an acute asthma exacerbation in children. 2021. Table 1.',
      'https://cps.ca/en/documents/position/managing-an-acute-asthma-exacerbation'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'westley',

  title: 'Westley Croup Score',

  subtitle: 'Đánh giá viêm thanh quản cấp (0–17 điểm)',

  categories: ['respiratory', 'emergency', 'infectious'],

  keywords: 'westley croup viem thanh quan tho rit',

  scope: 'Trẻ có biểu hiện viêm thanh khí quản cấp.',

  note: 'Không kích thích trẻ chỉ để đánh giá điểm. Dấu hiệu suy hô hấp hoặc tắc nghẽn đường thở cần được xử trí ngay.',

  fields: [

    bdGroup('conscious', '1. Ý thức', [

      ['Bình thường', 0],
      ['Rối loạn định hướng', 5]

    ]),

    bdGroup('cyanosis', '2. Tím', [

      ['Không', 0],
      ['Khi kích thích', 4],
      ['Khi nghỉ', 5]

    ]),

    bd012('stridor', '3. Thở rít',

      'Không',
      'Khi kích thích',
      'Khi nghỉ'

    ),

    bd012('air', '4. Thông khí',

      'Bình thường',
      'Giảm',
      'Giảm rõ'

    ),

    bdGroup('retraction', '5. Co kéo lồng ngực', [

      ['Không', 0],
      ['Nhẹ', 1],
      ['Vừa', 2],
      ['Nặng', 3]

    ])

  ],

  evaluate: function(v, total) {

    if (total >= 12) {

      return bdResult(
        total, 17,
        'Nguy cơ suy hô hấp tiến triển',
        'danger'
      );

    }

    if (total >= 6) {

      return bdResult(
        total, 17, 'Mức độ nặng', 'danger'
      );

    }

    if (total >= 3) {

      return bdResult(
        total, 17, 'Mức độ trung bình', 'warn'
      );

    }

    return bdResult(
      total, 17, 'Mức độ nhẹ', 'ok'
    );

  },

  references: [

    bdRef(
      'Westley CR, Cotton EK, Brooks JG. Nebulized racemic epinephrine by IPPB for the treatment of croup. Am J Dis Child. 1978;132:484–487.',
      'https://www.ncbi.nlm.nih.gov/books/NBK431070/table/article-20142.table2/'
    ),

    bdRef(
      'Canadian Paediatric Society. Acute management of croup in the emergency department.',
      'https://cps.ca/en/documents/position/acute-management-of-croup'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'silverman',

  title: 'Silverman-Andersen Score',

  subtitle: 'Đánh giá công thở sơ sinh (0–10 điểm)',

  categories: ['neonatal', 'respiratory'],

  keywords: 'silverman andersen suy ho hap so sinh non thang',

  scope: 'Đánh giá suy hô hấp sơ sinh, đặc biệt ở trẻ non tháng.',

  note: 'Điểm càng cao biểu thị công thở càng tăng. Không dùng đơn độc để quyết định hỗ trợ hô hấp.',

  fields: [

    bd012('upper', '1. Di động ngực trên',

      'Đồng bộ với bụng',
      'Ngực trên di động chậm khi hít vào',
      'Ngực và bụng di động nghịch thường'

    ),

    bd012('lower', '2. Co kéo ngực dưới',

      'Không',
      'Nhẹ, vừa nhìn thấy',
      'Rõ'

    ),

    bd012('xiphoid', '3. Co kéo vùng mũi ức',

      'Không',
      'Nhẹ',
      'Rõ'

    ),

    bd012('nasal', '4. Phập phồng cánh mũi',

      'Không',
      'Nhẹ',
      'Rõ'

    ),

    bd012('grunt', '5. Tiếng rên thì thở ra',

      'Không',
      'Nghe bằng ống nghe',
      'Nghe không cần ống nghe'

    )

  ],

  evaluate: function(v, total) {

    return bdResult(
      total, 10,
      'Theo dõi xu hướng điểm và phối hợp SpO₂, FiO₂, khí máu, tình trạng toàn thân.'
    );

  },

  references: [

    bdRef(
      'Mathai SS, Raju U, Kanitkar M. Management of Respiratory Distress in the Newborn. 2007.',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC4922755/'
    ),

    bdRef(
      'Standard Treatment Guidelines. Respiratory Distress in Term Newborn. Table 2.',
      'https://hfwmizoramstg.in/guidelines/respiratory-distress-in-term-newborn'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'downes',

  title: 'Downes Score',

  subtitle: 'Đánh giá suy hô hấp sơ sinh (0–10 điểm)',

  categories: ['neonatal', 'respiratory'],

  keywords: 'downes suy ho hap so sinh',

  scope: 'Đánh giá suy hô hấp ở trẻ sơ sinh, thường dùng ở trẻ đủ tháng.',

  note: 'Phối hợp với SpO₂, nhu cầu oxy, khí máu và toàn trạng. Không quyết định CPAP hoặc đặt nội khí quản chỉ dựa trên điểm.',

  fields: [

    bd012('rr', '1. Nhịp thở',

      '< 60 lần/phút',
      '60–80 lần/phút',
      '> 80 lần/phút hoặc ngừng thở'

    ),

    bd012('cyanosis', '2. Tím',

      'Không tím',
      'Tím khi thở khí phòng',
      'Tím dù FiO₂ > 40%'

    ),

    bd012('air', '3. Thông khí phổi',

      'Bình thường',
      'Giảm nhẹ',
      'Giảm rõ'

    ),

    bd012('grunt', '4. Tiếng rên',

      'Không',
      'Nghe bằng ống nghe',
      'Nghe không cần ống nghe'

    ),

    bd012('retraction', '5. Co kéo lồng ngực',

      'Không',
      'Nhẹ',
      'Vừa đến nặng'

    )

  ],

  evaluate: function(v, total) {

    return bdResult(
      total, 10,
      'Điểm càng cao, mức độ suy hô hấp càng đáng lo ngại. Đánh giá kết hợp các dấu hiệu lâm sàng khác.'
    );

  },

  references: [

    bdRef(
      'Downes JJ et al. Respiratory distress syndrome of newborn infants. Clin Pediatr. 1970.',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC4922755/'
    ),

    bdRef(
      'Standard Treatment Guidelines. Respiratory Distress in Term Newborn. Table 1.',
      'https://hfwmizoramstg.in/guidelines/respiratory-distress-in-term-newborn'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'apgar',

  title: 'APGAR Score',

  subtitle: 'Đánh giá tình trạng trẻ sau sinh (0–10 điểm)',

  categories: ['neonatal'],

  keywords: 'apgar hoi suc so sinh sau de',

  scope: 'Ghi nhận tình trạng trẻ sau sinh tại phút thứ 1 và 5; đánh giá tiếp theo khi có chỉ định.',

  note: 'Không chờ điểm Apgar để bắt đầu hồi sức. Không sử dụng Apgar đơn độc để chẩn đoán ngạt hoặc dự báo kết cục thần kinh cá thể.',

  fields: [

    bdSelect('time', 'Thời điểm đánh giá', [

      ['Phút thứ 1', 1],
      ['Phút thứ 5', 5],
      ['Phút thứ 10', 10],
      ['Phút thứ 15', 15],
      ['Phút thứ 20', 20]

    ]),

    bd012('appearance', 'A - Màu da',

      'Tím toàn thân hoặc tái',
      'Thân hồng, đầu chi tím',
      'Toàn thân hồng'

    ),

    bd012('pulse', 'P - Nhịp tim',

      'Không có',
      '< 100 lần/phút',
      '≥ 100 lần/phút'

    ),

    bd012('grimace', 'G - Phản xạ kích thích',

      'Không đáp ứng',
      'Nhăn mặt',
      'Ho, hắt hơi hoặc đáp ứng mạnh'

    ),

    bd012('activity', 'A - Trương lực cơ',

      'Mềm nhẽo',
      'Gấp chi nhẹ',
      'Vận động tích cực'

    ),

    bd012('resp', 'R - Hô hấp',

      'Không thở',
      'Thở chậm hoặc không đều',
      'Thở tốt, khóc mạnh'

    )

  ],

  calculate: function(v) {

    const total =
      v.appearance +
      v.pulse +
      v.grimace +
      v.activity +
      v.resp;

    let detail = `Apgar phút thứ ${v.time}.`;

    if (v.time === 5) {

      detail += total >= 7
        ? ' Điểm trong khoảng 7–10.'
        : total >= 4
          ? ' Điểm trong khoảng 4–6.'
          : ' Điểm thấp, trong khoảng 0–3.';

    }

    return bdResult(total, 10, detail);

  },

  references: [

    bdRef(
      'American Academy of Pediatrics; American College of Obstetricians and Gynecologists. The Apgar Score. Pediatrics. 2015;136:819–822.',
      'https://doi.org/10.1542/peds.2015-2651'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'cds',

  title: 'Clinical Dehydration Scale',

  subtitle: 'Đánh giá mất nước ở trẻ nhỏ (0–8 điểm)',

  categories: [
    'general', 'emergency', 'gastroenterology'
  ],

  keywords: 'cds dehydration mat nuoc tieu chay',

  scope: 'Thang điểm ban đầu được xây dựng cho trẻ 1–36 tháng tuổi bị viêm dạ dày ruột cấp.',

  note: 'Không sử dụng đơn độc để xác định thể tích dịch bù hoặc loại trừ sốc.',

  fields: [

    bd012('appearance', '1. Toàn trạng',

      'Bình thường',

      'Khát, bứt rứt hoặc lừ đừ nhưng kích thích có đáp ứng',

      'Lơ mơ, mềm nhẽo, lạnh hoặc vã mồ hôi'

    ),

    bd012('eyes', '2. Mắt',

      'Bình thường',
      'Hơi trũng',
      'Rất trũng'

    ),

    bd012('mouth', '3. Niêm mạc miệng',

      'Ẩm',
      'Dính',
      'Khô'

    ),

    bd012('tears', '4. Nước mắt',

      'Bình thường',
      'Giảm',
      'Không có'

    )

  ],

  evaluate: function(v, total) {

    const detail = total === 0
      ? 'Không ghi nhận dấu hiệu mất nước theo CDS.'
      : total <= 4
        ? 'Có dấu hiệu mất nước.'
        : 'Nhóm điểm mất nước trung bình đến nặng theo CDS.';

    return bdResult(total, 8, detail);

  },

  references: [

    bdRef(
      'Friedman JN et al. Development of a clinical dehydration scale for use in children between 1 and 36 months of age. J Pediatr. 2004;145:201–207.',
      'https://pubmed.ncbi.nlm.nih.gov/15289767/'
    ),

    bdRef(
      'External Validation and Comparison of Three Pediatric Clinical Dehydration Scales.',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC4008432/'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'vis',

  title: 'Vasoactive-Inotropic Score (VIS)',

  subtitle: 'Định lượng mức hỗ trợ thuốc vận mạch',

  categories: ['picu', 'cardiology', 'emergency'],

  keywords: 'vis van mach dopamine dobutamine noradrenaline adrenaline milrinone vasopressin',

  scope: 'Định lượng mức hỗ trợ vận mạch và tăng co bóp cơ tim tại thời điểm đánh giá.',

  note: 'Nhập 0 nếu xác định không sử dụng thuốc. Không tự phân loại sốc nhẹ, vừa hoặc nặng theo VIS. Kiểm tra đặc biệt đơn vị Vasopressin.',

  fields: [

    bdNumber('dopamine', 'Dopamine', 'µg/kg/phút'),

    bdNumber('dobutamine', 'Dobutamine', 'µg/kg/phút'),

    bdNumber('epi', 'Epinephrine', 'µg/kg/phút'),

    bdNumber('norepi', 'Norepinephrine', 'µg/kg/phút'),

    bdNumber('milrinone', 'Milrinone', 'µg/kg/phút'),

    bdNumber('vasopressin', 'Vasopressin', 'U/kg/phút')

  ],

  calculate: function(v) {

    const vis =

      v.dopamine +

      v.dobutamine +

      100 * v.epi +

      100 * v.norepi +

      10 * v.milrinone +

      10000 * v.vasopressin;

    return {

      title: 'VIS = ' + scoreFormat(vis),

      detail: 'Chỉ số định lượng mức hỗ trợ vận mạch hiện tại. Không phải chỉ định điều chỉnh liều thuốc.'

    };

  },

  references: [

    bdRef(
      'Gaies MG et al. Vasoactive-inotropic score as a predictor of morbidity and mortality in infants after cardiopulmonary bypass. Pediatr Crit Care Med. 2010.',
      'https://doi.org/10.1097/PCC.0b013e3181b806fc'
    ),

    bdRef(
      'Cardiovascular Dysfunction Criteria in Critically Ill Children: The PODIUM Consensus Conference. Pediatrics. 2022.',
      'https://doi.org/10.1542/peds.2021-052888F'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'fluid-overload',

  title: 'Fluid Overload (%FO)',

  subtitle: 'Tỷ lệ cân bằng dịch tích lũy',

  categories: ['picu', 'nephrology'],

  keywords: 'fluid overload fo qua tai dich can bang dich',

  scope: 'Đánh giá cân bằng dịch trong một khoảng thời gian xác định.',

  note: 'Dịch vào và ra phải tính trong cùng khoảng thời gian. Sử dụng cân nặng tham chiếu nhất quán. Không tự chỉ định lợi tiểu hoặc lọc máu theo kết quả.',

  fields: [

    bdNumber(
      'weight',
      'Cân nặng tham chiếu',
      'kg',
      0.001
    ),

    bdNumber(
      'hours',
      'Khoảng thời gian đánh giá',
      'giờ',
      0.001
    ),

    bdNumber(
      'input',
      'Tổng dịch vào',
      'mL'
    ),

    bdNumber(
      'output',
      'Tổng dịch ra',
      'mL'
    )

  ],

  calculate: function(v) {

    const balance = v.input - v.output;

    const percent = balance / (10 * v.weight);

    return {

      title: scoreFormat(percent) + '%',

      detail:
        'Cân bằng dịch: ' +
        scoreFormat(balance) + ' mL trong ' +
        scoreFormat(v.hours) + ' giờ. ' +
        'Giá trị dương biểu thị cân bằng dịch dương; giá trị âm biểu thị cân bằng dịch âm.'

    };

  },

  references: [

    bdRef(
      'Fluid assessment, fluid balance, and fluid overload in sick children: Pediatric Acute Disease Quality Initiative (ADQI). 2024.',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC10817849/'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'psofa',

  title: 'Pediatric SOFA (pSOFA)',

  subtitle: 'Rối loạn chức năng cơ quan nhi khoa (0–24 điểm)',

  categories: ['picu', 'infectious'],

  keywords: 'psofa sofa nhi khoa suy tang creatinin sepsis',

  scope: 'Đánh giá rối loạn chức năng 6 hệ cơ quan. Khi tính điểm theo ngày, sử dụng thông số theo cửa sổ đánh giá của nghiên cứu gốc.',

  note: 'Không sử dụng pSOFA thay thế tiêu chuẩn Phoenix Sepsis 2024. Creatinin và Bilirubin nhập mg/dL. Chỉ dùng S/F khi SpO₂ ≤ 97%.',

  fields: [

    bdNumber('age', 'Tuổi sau sinh', 'tháng', 0, 216),

    bdGroup('resp', '1. Hô hấp', [

      ['P/F ≥ 400 hoặc S/F ≥ 292', 0],

      ['P/F 300–399 hoặc S/F 264–291', 1],

      ['P/F 200–299 hoặc S/F 221–263; hoặc thấp hơn nhưng không có hỗ trợ hô hấp', 2],

      ['P/F 100–199 hoặc S/F 148–220, có hỗ trợ hô hấp', 3],

      ['P/F < 100 hoặc S/F < 148, có hỗ trợ hô hấp', 4]

    ]),

    bdNumber(
      'platelet',
      '2. Tiểu cầu',
      'G/L'
    ),

    bdNumber(
      'bilirubin',
      '3. Bilirubin toàn phần',
      'mg/dL'
    ),

    bdNumber(
      'map',
      '4a. Huyết áp trung bình MAP',
      'mmHg'
    ),

    bdGroup('vaso', '4b. Thuốc vận mạch', [

      ['Không sử dụng', 0],

      ['Dopamine ≤ 5 hoặc Dobutamine bất kỳ liều', 2],

      ['Dopamine > 5 đến 15 hoặc Epinephrine/Norepinephrine ≤ 0,1', 3],

      ['Dopamine > 15 hoặc Epinephrine/Norepinephrine > 0,1', 4]

    ]),

    bdGroup('gcs', '5. Glasgow', [

      ['15 điểm', 0],
      ['13–14 điểm', 1],
      ['10–12 điểm', 2],
      ['6–9 điểm', 3],
      ['3–5 điểm', 4]

    ]),

    bdNumber(
      'creatinine',
      '6. Creatinin máu',
      'mg/dL'
    )

  ],

  calculate: function(v) {

    const a = v.age;

    const ageIndex =
      a < 1 ? 0 :
      a < 12 ? 1 :
      a < 24 ? 2 :
      a < 60 ? 3 :
      a < 144 ? 4 : 5;

    const mapThresholds = [
      46, 55, 60, 62, 65, 67
    ];

    const renalThresholds = [

      [0.8, 1.0, 1.2, 1.6],

      [0.3, 0.5, 0.8, 1.2],

      [0.4, 0.6, 1.1, 1.5],

      [0.6, 0.9, 1.6, 2.3],

      [0.7, 1.1, 1.8, 2.6],

      [1.0, 1.7, 2.9, 4.2]

    ];

    const renal =
      renalThresholds[ageIndex]
        .filter(x => v.creatinine >= x)
        .length;

    const cv = Math.max(

      v.map < mapThresholds[ageIndex]
        ? 1 : 0,

      v.vaso

    );

    const coag =

      v.platelet < 20 ? 4 :

      v.platelet < 50 ? 3 :

      v.platelet < 100 ? 2 :

      v.platelet < 150 ? 1 : 0;


    const liver =

      v.bilirubin >= 12 ? 4 :

      v.bilirubin >= 6 ? 3 :

      v.bilirubin >= 2 ? 2 :

      v.bilirubin >= 1.2 ? 1 : 0;


    const total =

      v.resp + coag + liver +
      cv + v.gcs + renal;


    return bdResult(

      total,

      24,

      `Hô hấp: ${v.resp}; Đông máu: ${coag}; Gan: ${liver}; Tim mạch: ${cv}; Thần kinh: ${v.gcs}; Thận: ${renal}.`

    );

  },

  references: [

    bdRef(
      'Matics TJ, Sanchez-Pinto LN. Adaptation and Validation of a Pediatric Sequential Organ Failure Assessment Score. JAMA Pediatr. 2017;171:e172352.',
      'https://doi.org/10.1001/jamapediatrics.2017.2352'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'isth-dic',

  title: 'ISTH DIC Score (2001)',

  subtitle: 'Đánh giá đông máu nội mạch lan tỏa',

  categories: [
    'hematology', 'picu', 'infectious'
  ],

  keywords: 'isth dic dong mau noi mach lan toa ddimer fibrinogen',

  scope: 'Bệnh nhân có bệnh nền hoặc tình trạng lâm sàng liên quan DIC.',

  note: 'Phiên bản overt DIC 2001, không phải phiên bản 2025. Đánh giá mức tăng D-dimer/FDP theo quy định phòng xét nghiệm. Có giới hạn khi áp dụng ở trẻ em, đặc biệt sơ sinh.',

  fields: [

    bdSelect('underlying', 'Có bệnh lý liên quan DIC?', [

      ['Có', 1],
      ['Không hoặc chưa xác định', 0]

    ]),

    bd012('platelet', '1. Tiểu cầu',

      '> 100 G/L',
      '50–100 G/L',
      '< 50 G/L'

    ),

    bdGroup('fibrin', '2. D-dimer hoặc FDP', [

      ['Không tăng', 0],

      ['Tăng vừa theo chuẩn xét nghiệm', 2],

      ['Tăng mạnh theo chuẩn xét nghiệm', 3]

    ]),

    bd012('pt', '3. PT kéo dài so với chứng',

      '< 3 giây',
      '3–6 giây',
      '> 6 giây'

    ),

    bdGroup('fibrinogen', '4. Fibrinogen', [

      ['≥ 1 g/L', 0],
      ['< 1 g/L', 1]

    ])

  ],

  calculate: function(v) {

    if (!v.underlying) {

      return {

        title: 'Chưa phù hợp phạm vi áp dụng',

        detail: 'Cần xác định bệnh lý nền liên quan DIC trước khi diễn giải.',

        valid: false

      };

    }

    const total =

      v.platelet +

      v.fibrin +

      v.pt +

      v.fibrinogen;

    if (total >= 5) {

      return bdResult(

        total, 8,

        'Phù hợp overt DIC theo hệ thống ISTH 2001 trong bối cảnh lâm sàng thích hợp.',

        'warn'

      );

    }

    return bdResult(

      total, 8,

      'Chưa đạt ngưỡng overt DIC. Không loại trừ DIC đang tiến triển; cần đánh giá lại theo diễn biến.'

    );

  },

  references: [

    bdRef(
      'Taylor FB Jr et al. Towards definition, clinical and laboratory criteria, and a scoring system for disseminated intravascular coagulation. Thromb Haemost. 2001.',
      'https://doi.org/10.1055/s-0037-1616068'
    ),

    bdRef(
      'Diagnostic Scores and Treatment Options for Acute Disseminated Intravascular Coagulation in Children. 2021.',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC8415803/'
    )

  ]

});

DATA_BANG_DIEM.push({

  id: 'bedside-pews',

  title: 'Bedside PEWS',

  subtitle: 'Cảnh báo sớm diễn biến nặng (0–26 điểm)',

  categories: ['general', 'emergency', 'picu'],

  keywords: 'pews pediatric early warning canh bao som',

  scope: 'Theo dõi nguy cơ diễn biến nặng ở trẻ nằm viện ngoài hồi sức tích cực.',

  note: 'Sử dụng phiên bản Bedside PEWS của Parshuram. Ngưỡng kích hoạt báo động và tần suất theo dõi cần thống nhất với quy trình của bệnh viện.',

  fields: [

    bdSelect('age', 'Nhóm tuổi', [

      ['0 đến dưới 3 tháng', 0],

      ['3 đến dưới 12 tháng', 1],

      ['1–4 tuổi', 2],

      ['5–12 tuổi', 3],

      ['Trên 12 tuổi', 4]

    ]),

    bdNumber('hr', '1. Nhịp tim', 'lần/phút'),

    bdNumber('sbp', '2. Huyết áp tâm thu', 'mmHg'),

    bdGroup('crt', '3. Thời gian làm đầy mao mạch', [

      ['< 3 giây', 0],

      ['≥ 3 giây', 4]

    ]),

    bdNumber('rr', '4. Nhịp thở', 'lần/phút'),

    bdGroup('effort', '5. Công thở', [

      ['Bình thường', 0],

      ['Tăng nhẹ', 1],

      ['Tăng vừa', 2],

      ['Tăng nặng hoặc có cơn ngừng thở', 4]

    ]),

    bdNumber('spo2', '6. SpO₂', '%', 0, 100),

    bdGroup('oxygen', '7. Liệu pháp oxy', [

      ['Khí phòng', 0],

      ['Có oxy dưới 4 L/phút hoặc FiO₂ dưới 50%', 2],

      ['Oxy ≥ 4 L/phút hoặc FiO₂ ≥ 50%', 4]

    ])

  ],

  calculate: function(v) {

    const thresholds = {

      hr: [

        [110,150,90,180,80,190],

        [100,150,80,170,70,180],

        [90,120,70,150,60,170],

        [70,110,60,130,50,150],

        [60,100,50,120,40,140]

      ],

      sbp: [

        [60,80,50,100,45,130],

        [80,100,70,120,60,150],

        [90,110,75,125,65,160],

        [90,120,80,140,70,170],

        [100,130,85,150,75,190]

      ],

      rr: [

        [29,61,19,81,15,91],

        [24,51,19,71,15,81],

        [19,41,15,61,12,71],

        [19,31,14,41,10,51],

        [11,17,10,23,9,30]

      ]

    };

    function subscore(n, limits) {

      const [l1,h1,l2,h2,l4,h4] = limits;

      if (n <= l4 || n >= h4) return 4;

      if (n <= l2 || n >= h2) return 2;

      if (n <= l1 || n >= h1) return 1;

      return 0;

    }

    const hr =
      subscore(v.hr, thresholds.hr[v.age]);

    const sbp =
      subscore(v.sbp, thresholds.sbp[v.age]);

    const rr =
      subscore(v.rr, thresholds.rr[v.age]);

    const spo2 =
      v.spo2 <= 90 ? 2 :
      v.spo2 <= 94 ? 1 : 0;

    const total =

      hr + sbp + v.crt + rr +
      v.effort + spo2 + v.oxygen;

    return bdResult(

      total, 26,

      `Nhịp tim: ${hr}; Huyết áp: ${sbp}; CRT: ${v.crt}; Nhịp thở: ${rr}; Công thở: ${v.effort}; SpO₂: ${spo2}; Oxy: ${v.oxygen}.`

    );

  },

  references: [

    bdRef(
      'Parshuram CS et al. Development and initial validation of the Bedside Paediatric Early Warning System score. Crit Care. 2009;13:R135.',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC2750193/'
    ),

    bdRef(
      'Parshuram CS et al. Multicentre validation of the Bedside Paediatric Early Warning System score. Crit Care. 2011.',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC3387627/'
    )

  ]

});

DATA_BANG_DIEM.push(

  {

    id: 'pim3',

    title: 'Pediatric Index of Mortality 3 (PIM-3)',

    subtitle: 'Mô hình tiên lượng tử vong PICU — chưa kích hoạt',

    categories: ['picu'],

    keywords: 'pim3 pim mortality tu vong tien luong',

    planned: true,

    scope: 'Tiên lượng nguy cơ tử vong dựa trên dữ liệu tại thời điểm nhập hồi sức nhi khoa theo quy tắc PIM-3.',

    note: 'Cần hoàn tất kiểm định quy tắc mã hóa, hệ số hồi quy và các trường hợp dữ liệu thiếu trước khi kích hoạt.',

    references: [

      bdRef(
        'Straney L et al. Paediatric Index of Mortality 3: an updated model for predicting mortality in pediatric intensive care. Pediatr Crit Care Med. 2013;14:673–681.',
        'https://pubmed.ncbi.nlm.nih.gov/23863821/'
      )

    ]

  },

  {

    id: 'prism4',

    title: 'Pediatric Risk of Mortality IV (PRISM IV)',

    subtitle: 'Mô hình tiên lượng tử vong PICU — chưa kích hoạt',

    categories: ['picu'],

    keywords: 'prism4 prism iv mortality tien luong tu vong',

    planned: true,

    scope: 'Mô hình tiên lượng dựa trên các biến sinh lý, thần kinh và đặc điểm nhập hồi sức nhi khoa.',

    note: 'Cần kiểm định ngưỡng sinh lý theo tuổi, cửa sổ lấy dữ liệu và phương trình tiên lượng. Không sử dụng hệ số PRISM III thay cho PRISM IV.',

    references: [

      bdRef(
        'Pollack MM et al. The Pediatric Risk of Mortality Score: Update 2015. Pediatr Crit Care Med. 2016;17:2–9.',
        'https://doi.org/10.1097/PCC.0000000000000558'
      ),

      bdRef(
        'Full text: The Pediatric Risk of Mortality Score: Update 2015.',
        'https://pmc.ncbi.nlm.nih.gov/articles/PMC5048467/'
      )

    ]

  }

);

// ==========================================
// RÀ SOÁT CÁC BẢNG ĐIỂM CŨ
// ==========================================

const oldSofa =
  DATA_BANG_DIEM.find(x => x.id === 'sofa');

if (oldSofa) {

  oldSofa.title = 'SOFA Score - Người lớn';

  oldSofa.categories = ['picu'];

  oldSofa.scope =
    'Thang điểm SOFA cổ điển dành cho người lớn.';

  oldSofa.note =
    'Không áp dụng trực tiếp các ngưỡng người lớn cho trẻ em. Sử dụng pSOFA khi cần đánh giá rối loạn cơ quan nhi khoa.';

  oldSofa.references = [

    bdRef(
      'Vincent JL et al. The SOFA score to describe organ dysfunction/failure. Intensive Care Med. 1996.',
      'https://doi.org/10.1007/BF01709751'
    )

  ];

}


const oldPhoenix =
  DATA_BANG_DIEM.find(x => x.id === 'phoenix');

if (oldPhoenix) {

  oldPhoenix.categories = [
    'picu',
    'infectious',
    'emergency'
  ];

  oldPhoenix.planned = true;

  oldPhoenix.subtitle =
    'Phoenix Sepsis 2024 — đang rà soát thuật toán';

  oldPhoenix.scope =
    'Đánh giá rối loạn chức năng cơ quan ở trẻ nghi ngờ nhiễm trùng theo đồng thuận Phoenix 2024.';

  oldPhoenix.note =
    'Tạm khóa thuật toán cũ để rà soát ngưỡng MAP theo tuổi, tiêu chí hỗ trợ hô hấp và xử lý thông số không có sẵn.';

  oldPhoenix.references = [

    bdRef(
      'Schlapbach LJ et al. International Consensus Criteria for Pediatric Sepsis and Septic Shock. JAMA. 2024;331:665–674.',
      'https://doi.org/10.1001/jama.2024.0179'
    ),

    bdRef(
      'Development and Validation of the Phoenix Criteria for Pediatric Sepsis and Septic Shock. JAMA. 2024.',
      'https://doi.org/10.1001/jama.2024.0196'
    )

  ];

}
