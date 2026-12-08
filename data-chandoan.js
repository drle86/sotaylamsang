
// ==========================================
// DỮ LIỆU CHẨN ĐOÁN - v0.7.0
// ==========================================

const DATA_CHAN_DOAN = [

  // ========================================
  // 1. BỆNH KAWASAKI - AHA 2024
  // ========================================

  {

    id: 'kawasaki',

    title: 'Bệnh Kawasaki',

    subtitle: 'Tiêu chuẩn chẩn đoán AHA 2024',

    categories: [
      'cardiology',
      'infectious',
      'immunology'
    ],

    keywords: 'kawasaki sot phat ban mach vanh aha',

    scope:
      'Trẻ nghi ngờ Kawasaki điển hình hoặc không đầy đủ.',

    note:
      'Các dấu hiệu chính có thể xuất hiện ở những thời điểm khác nhau. Siêu âm tim bình thường ở giai đoạn sớm không loại trừ Kawasaki. Không trì hoãn đánh giá và xử trí chỉ để chờ đủ số ngày sốt.',


    sections: [

      dxSection('1. Bệnh sử và chẩn đoán phân biệt', [

        dxNumber(
          'age',
          'Tuổi',
          'tháng',
          0,
          216
        ),

        dxNumber(
          'fever',
          'Số ngày sốt',
          'ngày',
          0,
          undefined,
          true
        ),

        dxYesNo(
          'alternative',
          'Có bệnh lý khác giải thích đầy đủ triệu chứng?',
          'Cân nhắc nhiễm trùng, MIS-C, bệnh viêm hệ thống và các nguyên nhân khác.'
        )

      ]),


      dxSection('2. Năm tiêu chí lâm sàng chính', [

        dxYesNo(

          'extremities',

          'Biến đổi đầu chi',

          'Đỏ lòng bàn tay/chân, phù bàn tay/chân hoặc bong da quanh móng trong giai đoạn bán cấp.'

        ),

        dxYesNo(

          'rash',

          'Phát ban đa hình thái',

          'Ban dát sẩn, dạng sởi hoặc dạng tinh hồng nhiệt; ban mụn nước không điển hình.'

        ),

        dxYesNo(

          'conjunctiva',

          'Sung huyết kết mạc hai bên',

          'Không xuất tiết mủ.'

        ),

        dxYesNo(

          'oral',

          'Biến đổi môi và khoang miệng',

          'Môi đỏ nứt, lưỡi dâu tây, đỏ niêm mạc miệng họng.'

        ),

        dxYesNo(

          'node',

          'Hạch cổ ≥ 1,5 cm',

          'Thường ưu thế một bên.'

        )

      ]),


      dxSection('3. Chỉ số viêm', [

        dxNumber(
          'crp',
          'CRP',
          'mg/L'
        ),

        dxNumber(
          'esr',
          'Tốc độ máu lắng',
          'mm/giờ'
        )

      ]),


      dxSection('4. Xét nghiệm hỗ trợ', [

        dxYesNo(

          'anemia',

          'Thiếu máu theo tuổi'

        ),

        dxNumber(

          'platelet',

          'Tiểu cầu',

          'G/L'

        ),

        dxNumber(

          'albumin',

          'Albumin máu',

          'g/L'

        ),

        dxYesNo(

          'alt',

          'ALT tăng so với giới hạn bình thường theo tuổi'

        ),

        dxNumber(

          'wbc',

          'Bạch cầu máu',

          'G/L'

        ),

        dxYesNo(

          'pyuria',

          'Bạch cầu niệu ≥ 10/vi trường',

          'Đánh giá đồng thời khả năng nhiễm khuẩn tiết niệu.'

        )

      ]),


      dxSection('5. Siêu âm tim', [

        dxNumber(

          'lad',

          'Z-score động mạch liên thất trước (LAD)',

          '',

          -10,

          50

        ),

        dxNumber(

          'rca',

          'Z-score động mạch vành phải (RCA)',

          '',

          -10,

          50

        ),

        dxYesNo(

          'aneurysm',

          'Có phình động mạch vành trên siêu âm'

        ),

        dxYesNo(

          'lv',

          'Giảm chức năng tâm thu thất trái'

        ),

        dxYesNo(

          'mr',

          'Hở van hai lá'

        ),

        dxYesNo(

          'effusion',

          'Tràn dịch màng ngoài tim'

        )

      ])

    ],


    // ======================================
    // THUẬT TOÁN KAWASAKI
    // ======================================

    calculate: function(v) {

      const principal = [

        v.extremities,
        v.rash,
        v.conjunctiva,
        v.oral,
        v.node

      ];

      const count = principal
        .filter(x => x === true).length;

      const unknown = principal
        .filter(x => x === null).length;

      const complete = dxAnd(

        dxCompare(v.fever, n => n >= 4),

        dxAtLeast(principal, 4)

      );


      // Xét nghiệm hỗ trợ

      const plateletPositive = dxAnd(

        dxCompare(v.fever, n => n > 7),

        dxCompare(v.platelet, n => n >= 450)

      );

      const labCriteria = [

        v.anemia,

        plateletPositive,

        dxCompare(v.albumin, n => n <= 30),

        v.alt,

        dxCompare(v.wbc, n => n >= 15),

        v.pyuria

      ];

      const labCount = labCriteria
        .filter(x => x === true).length;


      // Chỉ số viêm

      const inflammation = dxOr(

        dxCompare(v.crp, n => n >= 30),

        dxCompare(v.esr, n => n >= 40)

      );


      // Siêu âm tim hỗ trợ

      const borderlineZ = dxOr(

        dxCompare(
          v.lad,
          n => n >= 2 && n < 2.5
        ),

        dxCompare(
          v.rca,
          n => n >= 2 && n < 2.5
        )

      );

      const echoFeatures = [

        v.lv,

        v.mr,

        v.effusion,

        borderlineZ

      ];

      const echoPositive = dxOr(

        dxCompare(v.lad, n => n >= 2.5),

        dxCompare(v.rca, n => n >= 2.5),

        v.aneurysm,

        dxAtLeast(echoFeatures, 3)

      );


      // Xác định đối tượng cần đánh giá
      // Kawasaki không đầy đủ

      const twoOrThree =

        count >= 2 && count + unknown <= 3

          ? true

          : count > 3 || count + unknown < 2

            ? false

            : null;


      const incompleteEntry = dxOr(

        dxAnd(

          dxCompare(v.fever, n => n >= 5),

          twoOrThree

        ),

        dxAnd(

          dxCompare(v.age, n => n < 6),

          dxCompare(v.fever, n => n >= 7)

        )

      );


      const incomplete = dxAnd(

        incompleteEntry,

        inflammation,

        dxOr(

          dxAtLeast(labCriteria, 3),

          echoPositive

        )

      );


      const summary = [

        `Tiêu chí chính: ${count}/5.`,

        `Chưa rõ: ${unknown} tiêu chí chính.`,

        `Xét nghiệm hỗ trợ: ${labCount}/6.`

      ].join('\n');


      const highRisk = dxOr(

        dxCompare(v.age, n => n < 6),

        dxCompare(v.lad, n => n >= 2.5),

        dxCompare(v.rca, n => n >= 2.5)

      );

      const riskNote = highRisk === true

        ? '\nCó yếu tố nguy cơ cao theo AHA 2024: tuổi dưới 6 tháng hoặc LAD/RCA Z-score ≥ 2,5.'

        : '';


      // Không tự loại bỏ chẩn đoán phân biệt

      if (v.alternative === true) {

        return dxResult(

          'Cần đánh giá chẩn đoán phân biệt',

          summary +
          '\nĐã ghi nhận bệnh lý khác có thể giải thích triệu chứng. Cần đánh giá lại trước khi kết luận Kawasaki.' +
          riskNote,

          'warn'

        );

      }


      // Kawasaki điển hình

      if (complete === true) {

        return dxResult(

          v.alternative === false

            ? 'Phù hợp tiêu chuẩn Kawasaki điển hình'

            : 'Đạt nhóm tiêu chí Kawasaki điển hình',

          summary +

          '\nSốt ≥ 4 ngày và có ít nhất 4/5 tiêu chí chính.' +

          (v.alternative === null

            ? '\nChưa hoàn tất đánh giá nguyên nhân khác.'

            : '') +

          riskNote,

          'warn'

        );

      }


      // Kawasaki không đầy đủ

      if (incomplete === true) {

        return dxResult(

          'Phù hợp thuật toán Kawasaki không đầy đủ',

          summary +

          '\nCó tăng chỉ số viêm và đủ tiêu chí xét nghiệm hỗ trợ hoặc siêu âm tim dương tính.' +

          '\nCần đánh giá toàn diện và hội chẩn chuyên khoa.' +

          riskNote,

          'warn'

        );

      }


      if (echoPositive === true) {

        return dxResult(

          'Có bất thường siêu âm tim hỗ trợ Kawasaki',

          summary +

          '\nCần đánh giá chuyên khoa tim mạch ngay cả khi chưa đủ các tiêu chí lâm sàng.' +

          riskNote,

          'warn'

        );

      }


      if (incompleteEntry === true) {

        return dxResult(

          'Nghi ngờ Kawasaki không đầy đủ',

          summary +

          '\nCần đánh giá CRP, máu lắng, xét nghiệm hỗ trợ và siêu âm tim. Đánh giá lại theo diễn biến.' +

          riskNote,

          'warn'

        );

      }


      if (complete === null ||
          incomplete === null) {

        return dxResult(

          'Chưa đủ dữ liệu đánh giá',

          summary +

          '\nTiếp tục đánh giá triệu chứng và xét nghiệm cần thiết.' +

          riskNote

        );

      }


      return dxResult(

        'Chưa đạt nhóm tiêu chí đã đánh giá',

        summary +

        '\nKhông loại trừ Kawasaki giai đoạn sớm hoặc Kawasaki không đầy đủ.' +

        riskNote

      );

    },


    references: [

      dxRef(

        'Jone PN et al. Update on Diagnosis and Management of Kawasaki Disease: A Scientific Statement From the American Heart Association. Circulation. 2024.',

        'https://doi.org/10.1161/CIR.0000000000001295'

      ),

      dxRef(

        'McCrindle BW et al. Diagnosis, Treatment, and Long-Term Management of Kawasaki Disease. AHA Scientific Statement. Circulation. 2017.',

        'https://doi.org/10.1161/CIR.0000000000000484'

      ),

      dxRef(

        'Canadian Paediatric Society. Kawasaki disease: Practical guidance on diagnosis and management.',

        'https://cps.ca/en/documents/position/kawasaki-disease'

      )

    ]

  },


  // ========================================
  // 2. HỘI CHỨNG THẬN HƯ - KDIGO 2025
  // ========================================

  {

    id: 'hcth',

    title: 'Hội chứng thận hư ở trẻ em',

    subtitle: 'Chẩn đoán và phân loại đáp ứng — KDIGO 2025',

    categories: ['nephrology'],

    keywords: 'hoi chung than hu hcth protein nieu albumin phu corticoid kdigo',

    scope:
      'Định nghĩa và phân loại hội chứng thận hư ở trẻ 1–18 tuổi theo KDIGO 2025.',

    note:
      'Đạt định nghĩa hội chứng thận hư không đồng nghĩa đã xác định nguyên nhân tiên phát. Trẻ dưới 1 tuổi hoặc có biểu hiện không điển hình cần đánh giá riêng.',


    sections: [

      dxSection('1. Chẩn đoán hội chứng thận hư', [

        dxNumber(

          'age',

          'Tuổi',

          'năm',

          0,

          18

        ),

        dxNumber(

          'upcr',

          'Tỷ số protein/creatinin niệu (uPCR)',

          'mg/mmol'

        ),

        dxNumber(

          'protein24',

          'Protein niệu 24 giờ',

          'mg/m²/ngày'

        ),

        dxSelect(

          'dipstick',

          'Que thử protein niệu',

          [

            ['Âm tính', 0],

            ['Vết (trace)', 0.5],

            ['1+', 1],

            ['2+', 2],

            ['3+', 3],

            ['4+', 4]

          ]

        ),

        dxNumber(

          'albumin',

          'Albumin máu',

          'g/L'

        ),

        dxYesNo(

          'albuminUnavailable',

          'Không có kết quả albumin máu',

          'Chỉ chọn Có nếu albumin thực sự chưa có sẵn.'

        ),

        dxYesNo(

          'edema',

          'Có phù trên lâm sàng'

        )

      ]),


      dxSection('2. Đánh giá lui bệnh hoặc tái phát', [

        dxYesNo(

          'priorRemission',

          'Trước đây đã lui bệnh hoàn toàn'

        ),

        dxYesNo(

          'completeRemission',

          'Đạt tiêu chuẩn lui bệnh hoàn toàn',

          'Protein niệu âm tính/vết hoặc uPCR ≤ 20 mg/mmol, hoặc protein niệu dưới 100 mg/m²/ngày trong ít nhất 3 ngày liên tiếp.'

        ),

        dxYesNo(

          'partialRemission',

          'Đạt tiêu chuẩn lui bệnh một phần',

          'uPCR trên 20 nhưng dưới 200 mg/mmol; albumin ≥ 30 g/L nếu có kết quả.'

        ),

        dxYesNo(

          'relapse',

          'Protein niệu ngưỡng thận hư xuất hiện trở lại sau lui bệnh hoàn toàn',

          'Nếu đánh giá bằng que thử, protein niệu ≥ 3+ trong 3 ngày liên tiếp.'

        )

      ]),


      dxSection('3. Tần suất tái phát', [

        dxNumber(

          'relapse6',

          'Số lần tái phát trong 6 tháng đầu sau lui bệnh của đợt đầu',

          'lần',

          0,

          undefined,

          true

        ),

        dxNumber(

          'relapse12',

          'Số lần tái phát trong một giai đoạn 12 tháng tiếp theo',

          'lần',

          0,

          undefined,

          true

        ),

        dxYesNo(

          'dependent',

          'Có 2 lần tái phát liên tiếp trong khi dùng corticoid hoặc trong vòng 14 ngày sau ngừng',

          'Áp dụng khi sử dụng phác đồ prednisone/prednisolone được khuyến nghị.'

        )

      ]),


      dxSection('4. Đáp ứng với corticoid', [

        dxYesNo(

          'standardSteroid',

          'Đã điều trị prednisone/prednisolone đúng liều chuẩn'

        ),

        dxSelect(

          'response4',

          'Đáp ứng tại tuần thứ 4',

          [

            ['Lui bệnh hoàn toàn', 'complete'],

            ['Lui bệnh một phần', 'partial'],

            ['Chưa đạt lui bệnh một phần', 'none']

          ]

        ),

        dxSelect(

          'response6',

          'Đáp ứng tại tuần thứ 6 nếu cần giai đoạn xác nhận',

          [

            ['Lui bệnh hoàn toàn', 'complete'],

            ['Lui bệnh một phần', 'partial'],

            ['Không lui bệnh', 'none']

          ]

        )

      ])

    ],


    // ======================================
    // THUẬT TOÁN HỘI CHỨNG THẬN HƯ
    // ======================================

    calculate: function(v) {


      // Kiểm tra độ tuổi

      if (v.age === null) {

        return dxResult(

          'Cần nhập tuổi',

          'Định nghĩa này áp dụng cho trẻ 1–18 tuổi.'

        );

      }

      if (v.age < 1 || v.age > 18) {

        return dxResult(

          'Ngoài phạm vi áp dụng',

          'Cần đánh giá hội chứng thận hư theo nhóm tuổi thích hợp.',

          'warn'

        );

      }


      // Kiểm tra dữ liệu albumin

      if (

        v.albumin !== null &&

        v.albuminUnavailable === true

      ) {

        return dxResult(

          'Thông số chưa nhất quán',

          'Đã nhập albumin nhưng đồng thời chọn không có kết quả albumin.',

          'warn'

        );

      }


      // Protein niệu ngưỡng thận hư
      // Ưu tiên kết quả định lượng

      const quantitative = [

        dxCompare(v.upcr, n => n >= 200),

        dxCompare(v.protein24, n => n >= 1000)

      ].filter(x => x !== null);


      if (

        quantitative.includes(true) &&

        quantitative.includes(false)

      ) {

        return dxResult(

          'Kết quả protein niệu không nhất quán',

          'Cần kiểm tra thời điểm lấy mẫu, đơn vị và kết quả định lượng trước khi kết luận.',

          'warn'

        );

      }


      const nephroticProtein =

        quantitative.length > 0

          ? quantitative[0]

          : dxCompare(v.dipstick, n => n >= 3);


      // Albumin thấp hoặc phù khi không có albumin

      const albuminCriterion =

        v.albumin !== null

          ? v.albumin < 30

          : v.albuminUnavailable === true

            ? v.edema

            : null;


      const nephroticSyndrome = dxAnd(

        nephroticProtein,

        albuminCriterion

      );


      const results = [];


      // Chẩn đoán hiện tại

      if (nephroticSyndrome === true) {

        results.push(

          'Đạt định nghĩa hội chứng thận hư theo KDIGO 2025.'

        );

        if (quantitative.length === 0) {

          results.push(

            'Protein niệu đang được đánh giá bán định lượng bằng que thử; nên xác nhận bằng xét nghiệm định lượng.'

          );

        }

      } else if (nephroticSyndrome === null) {

        results.push(

          'Chưa đủ dữ liệu xác định hội chứng thận hư.'

        );

      } else {

        results.push(

          'Chưa đạt định nghĩa hội chứng thận hư trên các thông số hiện tại.'

        );

      }


      // Kiểm tra mâu thuẫn giữa các trạng thái

      if (

        v.completeRemission === true &&

        (

          v.partialRemission === true ||

          v.relapse === true ||

          nephroticProtein === true

        )

      ) {

        return dxResult(

          'Thông số đáp ứng chưa nhất quán',

          'Kiểm tra lại thời điểm đánh giá lui bệnh và tái phát.',

          'warn'

        );

      }


      // Đánh giá lui bệnh

      if (v.completeRemission === true) {

        results.push(

          'Đáp ứng hiện tại: lui bệnh hoàn toàn.'

        );

      } else if (v.partialRemission === true) {

        results.push(

          'Đáp ứng hiện tại: lui bệnh một phần.'

        );

      }


      // Tái phát

      if (

        v.priorRemission === true &&

        v.relapse === true

      ) {

        results.push(

          'Phù hợp định nghĩa tái phát.'

        );

      }


      // Tái phát thường xuyên

      const frequentRelapse = dxOr(

        dxCompare(v.relapse6, n => n >= 2),

        dxCompare(v.relapse12, n => n >= 3)

      );

      if (frequentRelapse === true) {

        results.push(

          'Đạt tiêu chí tái phát thường xuyên (FRNS).'

        );

      }


      // Phụ thuộc corticoid

      if (v.dependent === true) {

        results.push(

          'Đạt tiêu chí phụ thuộc corticoid (SDNS).'

        );

      }


      // Đáp ứng corticoid

      if (v.standardSteroid === true) {

        if (v.response4 === 'complete') {

          results.push(

            'Nhạy corticoid (SSNS): lui bệnh hoàn toàn trong 4 tuần.'

          );

        }


        if (v.response4 === 'none') {

          results.push(

            'Không lui bệnh hoàn toàn sau 4 tuần; phù hợp tiêu chí kháng corticoid (SRNS). Cần đánh giá chuyên khoa.'

          );

        }


        if (v.response4 === 'partial') {

          if (v.response6 === 'complete') {

            results.push(

              'Đáp ứng corticoid muộn: lui bệnh hoàn toàn trong giai đoạn xác nhận tuần 4–6.'

            );

          } else if (

            v.response6 === 'partial' ||

            v.response6 === 'none'

          ) {

            results.push(

              'Kháng corticoid: không lui bệnh hoàn toàn sau giai đoạn xác nhận đến tuần 6.'

            );

          } else {

            results.push(

              'Lui bệnh một phần tại tuần 4; cần đánh giá trong giai đoạn xác nhận tuần 4–6.'

            );

          }

        }

      }


      return dxResult(

        'Đánh giá hội chứng thận hư',

        results.join('\n\n'),

        nephroticSyndrome === true

          ? 'warn'

          : 'neutral'

      );

    },


    references: [

      dxRef(

        'KDIGO 2025 Clinical Practice Guideline for the Management of Nephrotic Syndrome in Children. Kidney International. 2025;107(5S):S241–S289. Figure 1, Practice Point 1.1.1.',

        'https://kdigo.org/wp-content/uploads/2025/04/KDIGO-2025-Guideline-for-Nephrotic-Syndrome-in-Children.pdf'

      )

    ]

  }

];

// ==========================================
// v0.7.1 - TRUYỀN NHIỄM VÀ MIỄN DỊCH
// ==========================================

DATA_CHAN_DOAN.push(

  // ========================================
  // 1. SEPSIS VÀ SỐC NHIỄM KHUẨN
  // PHOENIX 2024
  // ========================================

  {

    id: 'pediatric-sepsis',

    title: 'Nhiễm khuẩn huyết và sốc nhiễm khuẩn',

    subtitle: 'Tiêu chuẩn Phoenix Sepsis 2024',

    categories: [
      'picu', 'infectious', 'emergency'
    ],

    keywords: 'sepsis phoenix soc nhiem khuan suy tang',

    scope:
      'Trẻ dưới 18 tuổi nghi ngờ hoặc xác định nhiễm trùng, thuộc phạm vi áp dụng Phoenix 2024.',

    note:
      'Không áp dụng cho trẻ trong đợt nằm viện sau sinh hoặc tuổi sau thụ thai dưới 37 tuần. Phoenix không phải công cụ sàng lọc sớm. Không trì hoãn hồi sức hoặc điều trị nhiễm trùng để chờ đủ điểm. Nhập điểm đã được kiểm tra theo bảng Phoenix gốc.',

    sections: [

      dxSection('1. Phạm vi áp dụng', [

        dxNumber(
          'age',
          'Tuổi sau sinh',
          'năm',
          0
        ),

        dxYesNo(
          'birthAdmission',
          'Đang trong đợt nằm viện sau sinh'
        ),

        dxYesNo(
          'premature',
          'Tuổi sau thụ thai dưới 37 tuần'
        ),

        dxYesNo(
          'infection',
          'Nghi ngờ hoặc xác định nhiễm trùng'
        )

      ]),

      dxSection('2. Điểm thành phần Phoenix', [

        dxNumber(
          'resp',
          'Hô hấp',
          'điểm',
          0, 3, true
        ),

        dxNumber(
          'cv',
          'Tim mạch',
          'điểm',
          0, 6, true
        ),

        dxNumber(
          'coag',
          'Đông máu',
          'điểm',
          0, 2, true
        ),

        dxNumber(
          'neuro',
          'Thần kinh',
          'điểm',
          0, 2, true
        )

      ])

    ],

    calculate: function(v) {

      if (
        (v.age !== null && v.age >= 18) ||
        v.birthAdmission === true ||
        v.premature === true
      ) {

        return dxResult(
          'Ngoài phạm vi Phoenix',
          'Sử dụng tiêu chuẩn phù hợp với đối tượng bệnh nhân.',
          'warn'
        );

      }

      if (
        v.age === null ||
        v.birthAdmission === null ||
        v.premature === null
      ) {

        return dxResult(
          'Chưa xác định phạm vi áp dụng',
          'Cần hoàn thành phần thông tin đối tượng.'
        );

      }

      if (v.infection === false) {

        return dxResult(
          'Chưa đáp ứng điều kiện nhiễm trùng',
          'Cần đánh giá nguyên nhân rối loạn chức năng cơ quan.'
        );

      }

      const scores = [
        v.resp, v.cv, v.coag, v.neuro
      ];

      if (scores.some(x => x === null)) {

        return dxResult(
          'Chưa đủ điểm thành phần',
          'Nhập điểm từ bảng Phoenix đã được kiểm tra. Không tự coi ô trống là 0 điểm.'
        );

      }

      const total = scores.reduce(
        (a, b) => a + b, 0
      );

      const detail =
        `Phoenix: ${total}/13 điểm.\n` +
        `Điểm tim mạch: ${v.cv}/6.`;

      if (v.infection === null) {

        return dxResult(
          'Chưa xác định tình trạng nhiễm trùng',
          detail
        );

      }

      if (total >= 2 && v.cv >= 1) {

        return dxResult(
          'Đạt tiêu chuẩn sốc nhiễm khuẩn',
          detail +
          '\nPhoenix ≥ 2 điểm và tim mạch ≥ 1 điểm.',
          'danger'
        );

      }

      if (total >= 2) {

        return dxResult(
          'Đạt tiêu chuẩn nhiễm khuẩn huyết',
          detail +
          '\nCó nhiễm trùng và Phoenix ≥ 2 điểm.',
          'warn'
        );

      }

      return dxResult(
        'Chưa đạt ngưỡng Phoenix Sepsis',
        detail +
        '\nKhông loại trừ nhiễm khuẩn huyết đang tiến triển.'
      );

    },

    references: [

      dxRef(
        'Schlapbach LJ et al. International Consensus Criteria for Pediatric Sepsis and Septic Shock. JAMA. 2024;331:665–674.',
        'https://doi.org/10.1001/jama.2024.0179'
      ),

      dxRef(
        'Development and Validation of the Phoenix Criteria for Pediatric Sepsis and Septic Shock. JAMA. 2024.',
        'https://doi.org/10.1001/jama.2024.0196'
      )

    ]

  },


  // ========================================
  // 2. VIÊM NỘI TÂM MẠC NHIỄM KHUẨN
  // DUKE-ISCVID 2023
  // ========================================

  {

    id: 'infective-endocarditis',

    title: 'Viêm nội tâm mạc nhiễm khuẩn',

    subtitle: 'Tiêu chuẩn Duke-ISCVID 2023',

    categories: [
      'cardiology', 'infectious'
    ],

    keywords: 'duke iscvid viem noi tam mac endocarditis',

    scope:
      'Bệnh nhân nghi ngờ viêm nội tâm mạc nhiễm khuẩn.',

    note:
      'Mỗi nhóm tiêu chuẩn chính hoặc phụ chỉ được tính một lần. Đây là bộ tổng hợp tiêu chí đã được bác sĩ xác nhận, không tự diễn giải toàn bộ kết quả vi sinh, PET/CT hoặc mô bệnh học. Đối chiếu Table 1 và Table 2 của tài liệu gốc.',

    sections: [

      dxSection('1. Tiêu chuẩn bệnh học và loại trừ', [

        dxYesNo(
          'pathology',
          'Đạt tiêu chuẩn xác định về bệnh học',
          'Vi sinh hoặc mô bệnh học phù hợp viêm nội tâm mạc theo Duke-ISCVID.'
        ),

        dxYesNo(
          'rejected',
          'Đạt tiêu chuẩn loại trừ độc lập',
          'Chẩn đoán thay thế chắc chắn, hoặc đáp ứng các điều kiện loại trừ sau kháng sinh/phẫu thuật theo Table 1.'
        )

      ]),

      dxSection('2. Tiêu chuẩn chính', [

        dxYesNo(
          'majorMicro',
          'Tiêu chuẩn chính về vi sinh',
          'Tác nhân điển hình trong ít nhất 2 bộ cấy máu hoặc tác nhân không điển hình trong ít nhất 3 bộ, hoặc xét nghiệm đặc hiệu đủ điều kiện theo Table 2.'
        ),

        dxYesNo(
          'majorImaging',
          'Tiêu chuẩn chính về hình ảnh',
          'Tổn thương đặc hiệu trên siêu âm tim, CT tim hoặc PET/CT đủ điều kiện.'
        ),

        dxYesNo(
          'majorSurgery',
          'Tiêu chuẩn chính khi phẫu thuật',
          'Bằng chứng trực tiếp trong mổ đáp ứng tiêu chuẩn phẫu thuật của Duke-ISCVID.'
        )

      ]),

      dxSection('3. Tiêu chuẩn phụ', [

        dxYesNo(
          'predisposition',
          'Yếu tố cơ địa hoặc bệnh tim thuận lợi',
          'Ví dụ bệnh tim bẩm sinh, van nhân tạo, tiền sử viêm nội tâm mạc hoặc thiết bị nội tâm mạc phù hợp.'
        ),

        dxYesNo(
          'fever',
          'Nhiệt độ trên 38°C'
        ),

        dxYesNo(
          'vascular',
          'Hiện tượng mạch máu',
          'Ví dụ tắc mạch nhiễm khuẩn, tổn thương Janeway, xuất huyết nội sọ hoặc tổn thương mạch máu đủ tiêu chuẩn.'
        ),

        dxYesNo(
          'immune',
          'Hiện tượng miễn dịch',
          'Ví dụ nốt Osler, đốm Roth, viêm cầu thận do phức hợp miễn dịch hoặc yếu tố dạng thấp.'
        ),

        dxYesNo(
          'minorMicro',
          'Vi sinh đạt tiêu chuẩn phụ',
          'Bằng chứng vi sinh phù hợp nhưng không đạt tiêu chuẩn chính. Không đếm trùng.'
        ),

        dxYesNo(
          'minorImaging',
          'Hình ảnh đạt tiêu chuẩn phụ',
          'PET/CT đáp ứng điều kiện tiêu chuẩn phụ theo Table 2.'
        ),

        dxYesNo(
          'auscultation',
          'Hở van mới qua thăm khám',
          'Chỉ áp dụng tiêu chí nghe tim này khi không có siêu âm tim để đánh giá.'

        )

      ])

    ],

    calculate: function(v) {

      const major = [
        v.majorMicro,
        v.majorImaging,
        v.majorSurgery
      ];

      const minor = [
        v.predisposition,
        v.fever,
        v.vascular,
        v.immune,
        v.minorMicro,
        v.minorImaging,
        v.auscultation
      ];

      const m = major.filter(
        x => x === true
      ).length;

      const n = minor.filter(
        x => x === true
      ).length;

      const summary =
        `Tiêu chuẩn chính: ${m}.\n` +
        `Tiêu chuẩn phụ: ${n}.`;

      const definite = dxOr(
        dxAtLeast(major, 2),
        dxAnd(
          dxAtLeast(major, 1),
          dxAtLeast(minor, 3)
        ),
        dxAtLeast(minor, 5)
      );

      const possible = dxOr(
        dxAnd(
          dxAtLeast(major, 1),
          dxAtLeast(minor, 1)
        ),
        dxAtLeast(minor, 3)
      );

      if (
        v.rejected === true &&
        (v.pathology === true || definite === true)
      ) {

        return dxResult(
          'Tiêu chí mâu thuẫn',
          summary +
          '\nCần kiểm tra lại tiêu chuẩn xác định và loại trừ.',
          'warn'
        );

      }

      if (v.rejected === true) {

        return dxResult(
          'Đã ghi nhận tiêu chuẩn loại trừ',
          summary +
          '\nCần xác nhận điều kiện loại trừ theo tài liệu gốc.'
        );

      }

      if (v.pathology === true || definite === true) {

        return dxResult(
          'Đạt tiêu chuẩn viêm nội tâm mạc xác định',
          summary +
          (v.pathology === true
            ? '\nCó tiêu chuẩn bệnh học.'
            : '\nĐạt tổ hợp tiêu chuẩn lâm sàng.') +
          (v.rejected === null
            ? '\nChưa hoàn tất đánh giá tiêu chuẩn loại trừ.'
            : ''),
          'warn'
        );

      }

      if (possible === true) {

        return dxResult(
          'Đạt mức viêm nội tâm mạc có thể',
          summary +
          '\nTiếp tục đánh giá vi sinh và hình ảnh. Có thể còn tiêu chuẩn chưa xác định.',
          'warn'
        );

      }

      if (
        possible === null ||
        definite === null ||
        v.pathology === null
      ) {

        return dxResult(
          'Chưa đủ dữ liệu phân loại',
          summary
        );

      }

      return dxResult(
        'Chưa đạt ngưỡng Duke-ISCVID',
        summary +
        '\nKhông sử dụng kết quả này để loại trừ bệnh khi đánh giá chưa đầy đủ.'
      );

    },

    references: [

      dxRef(
        'Fowler VG Jr et al. The 2023 Duke-ISCVID Criteria for Infective Endocarditis. Clin Infect Dis. 2023;77:518–526. Tables 1–2.',
        'https://doi.org/10.1093/cid/ciad271'
      )

    ]

  },


  // ========================================
  // 3. HỘI CHỨNG THỰC BÀO MÁU
  // HLH-2004
  // ========================================

  {

    id: 'hlh',

    title: 'Hội chứng thực bào máu (HLH)',

    subtitle: 'Tiêu chuẩn HLH-2004',

    categories: [
      'hematology', 'infectious',
      'picu', 'immunology'
    ],

    keywords: 'hlh thuc bao mau ferritin triglycerid macrophage',

    scope:
      'Bệnh nhân nghi ngờ hội chứng hoạt hóa miễn dịch HLH.',

    note:
      'HLH-2004 là bộ tiêu chí kinh điển. Không đạt 5/8 tiêu chí không loại trừ HLH giai đoạn sớm. Cần đánh giá nguyên nhân di truyền, nhiễm trùng, ác tính và bệnh viêm hệ thống.',

    sections: [

      dxSection('1. Chẩn đoán phân tử và lâm sàng', [

        dxYesNo(
          'gene',
          'Chẩn đoán phân tử phù hợp HLH',
          'Kết quả được chuyên gia xác nhận.'
        ),

        dxYesNo(
          'fever',
          'Sốt theo tiêu chuẩn HLH-2004'
        ),

        dxYesNo(
          'spleen',
          'Lách to'
        )

      ]),

      dxSection('2. Giảm các dòng tế bào máu', [

        dxYesNo(
          'newborn',
          'Trẻ dưới 4 tuần tuổi'
        ),

        dxNumber(
          'hb',
          'Hemoglobin',
          'g/L'
        ),

        dxNumber(
          'platelet',
          'Tiểu cầu',
          'G/L'
        ),

        dxNumber(
          'anc',
          'Bạch cầu trung tính tuyệt đối',
          'G/L'
        )

      ]),

      dxSection('3. Xét nghiệm sinh hóa', [

        dxNumber(
          'tg',
          'Triglycerid lúc đói',
          'mmol/L'
        ),

        dxNumber(
          'fibrinogen',
          'Fibrinogen',
          'g/L'
        ),

        dxNumber(
          'ferritin',
          'Ferritin',
          'ng/mL'
        ),

        dxNumber(
          'scd25',
          'sCD25 - thụ thể IL-2 hòa tan',
          'U/mL'
        )

      ]),

      dxSection('4. Xét nghiệm chuyên sâu', [

        dxYesNo(
          'hemophagocytosis',
          'Đạt tiêu chí hình ảnh thực bào máu',
          'Trong tủy xương, lách hoặc hạch theo tiêu chuẩn gốc.'
        ),

        dxYesNo(
          'nk',
          'Giảm hoặc mất hoạt tính tế bào NK',
          'Theo giới hạn tham chiếu của phòng xét nghiệm.'
        )

      ])

    ],

    calculate: function(v) {

      let lowHb = null;

      if (v.hb !== null) {

        if (v.newborn === true) {

          lowHb = v.hb < 100;

        } else if (v.newborn === false) {

          lowHb = v.hb < 90;

        } else if (v.hb < 90) {

          lowHb = true;

        } else if (v.hb >= 100) {

          lowHb = false;

        }

      }

      const cytopenia = dxAtLeast([

        lowHb,

        dxCompare(
          v.platelet,
          n => n < 100
        ),

        dxCompare(
          v.anc,
          n => n < 1
        )

      ], 2);

      const lipid = dxOr(

        dxCompare(
          v.tg,
          n => n >= 3
        ),

        dxCompare(
          v.fibrinogen,
          n => n <= 1.5
        )

      );

      const criteria = [

        ['Sốt', v.fever],

        ['Lách to', v.spleen],

        ['Giảm ít nhất 2 dòng máu', cytopenia],

        ['Triglycerid/fibrinogen', lipid],

        ['Thực bào máu', v.hemophagocytosis],

        ['Hoạt tính NK', v.nk],

        ['Ferritin', dxCompare(
          v.ferritin,
          n => n >= 500
        )],

        ['sCD25', dxCompare(
          v.scd25,
          n => n >= 2400
        )]

      ];

      const yes = criteria.filter(
        x => x[1] === true
      ).length;

      const unknown = criteria.filter(
        x => x[1] === null
      ).length;

      const summary =

        `Đạt ${yes}/8 tiêu chí.\n` +

        `Chưa xác định: ${unknown}.\n\n` +

        criteria.map(([name, value]) =>

          name + ': ' +

          (value === true
            ? 'Đạt'
            : value === false
              ? 'Không đạt'
              : 'Chưa rõ')

        ).join('\n');

      if (v.gene === true || yes >= 5) {

        return dxResult(
          'Đạt tiêu chuẩn HLH-2004',
          summary +
          (v.gene === true
            ? '\nCó chẩn đoán phân tử phù hợp.'
            : '') +
          '\nCần đánh giá nguyên nhân và mức độ hoạt hóa bệnh.',
          'danger'
        );

      }

      if (
        yes + unknown >= 5 ||
        v.gene === null
      ) {

        return dxResult(
          'Chưa đủ dữ liệu xác định HLH',
          summary +
          '\nKhông trì hoãn đánh giá chuyên khoa nếu nghi ngờ cao.',
          'warn'
        );

      }

      return dxResult(
        'Chưa đạt tiêu chuẩn HLH-2004',
        summary +
        '\nKhông loại trừ HLH.'
      );

    },

    references: [

      dxRef(
        'Henter JI et al. HLH-2004: Diagnostic and therapeutic guidelines for hemophagocytic lymphohistiocytosis. Pediatr Blood Cancer. 2007;48:124–131.',
        'https://doi.org/10.1002/pbc.21039'
      ),

      dxRef(
        'Diagnostic guidelines for familial hemophagocytic lymphohistiocytosis revisited. 2024.',
        'https://pmc.ncbi.nlm.nih.gov/articles/PMC11619794/'
      )

    ]

  },


  // ========================================
  // 4. MIS-C
  // CDC/CSTE 2023
  // ========================================

  {

    id: 'misc',

    title: 'Hội chứng viêm đa hệ thống (MIS-C)',

    subtitle: 'Định nghĩa giám sát CDC/CSTE 2023',

    categories: [
      'immunology', 'infectious',
      'cardiology', 'picu'
    ],

    keywords: 'mis-c misc covid viem da he thong sars cov 2',

    scope:
      'Định nghĩa giám sát ca bệnh MIS-C liên quan SARS-CoV-2 ở người dưới 21 tuổi.',

    note:
      'Đây là định nghĩa giám sát dịch tễ, không phải tiêu chuẩn chẩn đoán lâm sàng độc lập. Không sử dụng để loại trừ MIS-C hoặc trì hoãn điều trị. Chẩn đoán Kawasaki cuối cùng được xem là chẩn đoán thay thế trong hệ thống giám sát CDC.',

    sections: [

      dxSection('1. Điều kiện lâm sàng', [

        dxNumber(
          'age',
          'Tuổi',
          'năm'
        ),

        dxYesNo(
          'fever',
          'Có sốt chủ quan hoặc ghi nhận ≥ 38°C'
        ),

        dxYesNo(
          'hospital',
          'Mức độ bệnh cần nhập viện hoặc dẫn đến tử vong'
        ),

        dxNumber(
          'crp',
          'CRP',
          'mg/L'
        ),

        dxYesNo(
          'alternative',
          'Có chẩn đoán khác phù hợp hơn'
        )

      ]),

      dxSection('2. Biểu hiện mới tại các hệ cơ quan', [

        dxYesNo(
          'cardiac',
          'Tổn thương tim',
          'EF < 55%, bất thường động mạch vành hoặc tăng troponin.'
        ),

        dxYesNo(
          'mucocutaneous',
          'Tổn thương da và niêm mạc',
          'Ban da, biến đổi niêm mạc miệng, kết mạc hoặc đầu chi.'
        ),

        dxYesNo(
          'shock',
          'Sốc được xác định trên lâm sàng'
        ),

        dxYesNo(
          'gi',
          'Tổn thương tiêu hóa',
          'Đau bụng, nôn hoặc tiêu chảy.'
        ),

        dxNumber(
          'platelet',
          'Tiểu cầu',
          'G/L'
        ),

        dxNumber(
          'alc',
          'Lymphocyte tuyệt đối',
          'G/L'
        )

      ]),

      dxSection('3. Bằng chứng SARS-CoV-2', [

        dxYesNo(
          'pcr',
          'PCR hoặc kháng nguyên SARS-CoV-2 dương tính đúng cửa sổ thời gian',
          'Trong 60 ngày trước nhập viện, trong đợt nằm viện hoặc bệnh phẩm sau tử vong.'
        ),

        dxYesNo(
          'antibody',
          'Kháng thể SARS-CoV-2 dương tính liên quan đợt bệnh hiện tại',
          'Kháng thể anti-S có thể xuất hiện sau tiêm chủng; cần diễn giải trong bối cảnh lâm sàng.'
        ),

        dxYesNo(
          'contact',
          'Tiếp xúc gần với ca COVID-19 trong 60 ngày trước nhập viện'
        )

      ]),

      dxSection('4. Hồ sơ tử vong nếu có', [

        dxYesNo(
          'deathRecord',
          'Giấy chứng tử ghi MIS-C là nguyên nhân hoặc yếu tố góp phần'
        )

      ])

    ],

    calculate: function(v) {

      if (v.age === null) {

        return dxResult(
          'Cần nhập tuổi'
        );

      }

      if (v.age >= 21) {

        return dxResult(
          'Ngoài phạm vi định nghĩa MIS-C'
        );

      }

      if (v.alternative === true) {

        return dxResult(
          'Có chẩn đoán thay thế phù hợp hơn',
          'Không đạt điều kiện lâm sàng của định nghĩa giám sát CDC.',
          'warn'
        );

      }

      const hematologic = dxOr(

        dxCompare(
          v.platelet,
          n => n < 150
        ),

        dxCompare(
          v.alc,
          n => n < 1
        )

      );

      const organs = [

        v.cardiac,

        v.mucocutaneous,

        v.shock,

        v.gi,

        hematologic

      ];

      const organCount = organs.filter(
        x => x === true
      ).length;

      const clinical = dxAnd(

        v.fever,

        v.hospital,

        dxCompare(v.crp, n => n >= 30),

        dxAtLeast(organs, 2),

        v.alternative === null
          ? null
          : !v.alternative

      );

      const lab = dxOr(
        v.pcr,
        v.antibody
      );

      const detail =
        `Số nhóm tổn thương đã xác định: ${organCount}/5.\n` +
        'Kết quả theo định nghĩa giám sát CDC/CSTE.';

      if (
        clinical === true &&
        lab === true
      ) {

        return dxResult(
          'MIS-C: đạt định nghĩa ca xác định',
          detail,
          'warn'
        );

      }

      if (
        clinical === true &&
        v.contact === true
      ) {

        return dxResult(
          'MIS-C: đạt mức ca probable',
          detail +
          '\nCó liên hệ dịch tễ; chưa xác lập mức confirmed.',
          'warn'
        );

      }

      if (v.deathRecord === true) {

        return dxResult(
          'MIS-C: đạt tiêu chí ca suspect qua hồ sơ tử vong',
          detail
        );

      }

      if (
        clinical === null ||
        (clinical === true &&
          (lab === null || v.contact === null))
      ) {

        return dxResult(
          'Chưa đủ dữ liệu phân loại',
          detail
        );

      }

      return dxResult(
        'Chưa đạt định nghĩa giám sát MIS-C',
        detail +
        '\nKhông loại trừ MIS-C trên lâm sàng.'
      );

    },

    references: [

      dxRef(
        'CDC/CSTE. MIS-C Surveillance Case Definition, effective January 2023. CDC page updated February 19, 2026.',
        'https://www.cdc.gov/mis/hcp/case-definition-reporting/index.html'
      ),

      dxRef(
        'Council of State and Territorial Epidemiologists/CDC Surveillance Case Definition for MIS-C. MMWR. 2022.',
        'https://www.cdc.gov/mmwr/volumes/71/rr/rr7104a1.htm'
      )

    ]

  },


  // ========================================
  // 5. LAO TRẺ EM - WHO
  // ========================================

  {

    id: 'pediatric-tb',

    title: 'Lao trẻ em',

    subtitle: 'Đánh giá chẩn đoán theo WHO',

    categories: [
      'infectious', 'respiratory'
    ],

    keywords: 'lao tuberculosis tb xpert mantoux igra',

    scope:
      'Trẻ em và thanh thiếu niên nghi ngờ mắc lao.',

    note:
      'Đây là phiếu đánh giá chẩn đoán có cấu trúc, chưa tích hợp toàn bộ thuật toán quyết định điều trị lao phổi ở trẻ dưới 10 tuổi của WHO. TST/IGRA dương tính không tự xác định lao hoạt động; âm tính không loại trừ lao.',

    sections: [

      dxSection('1. Bệnh sử và yếu tố nguy cơ', [

        dxNumber(
          'age',
          'Tuổi',
          'năm'
        ),

        dxYesNo(
          'contact',
          'Tiền sử tiếp xúc nguồn lây lao'
        ),

        dxYesNo(
          'cough',
          'Ho kéo dài hoặc dai dẳng'
        ),

        dxYesNo(
          'fever',
          'Sốt kéo dài không giải thích được'
        ),

        dxYesNo(
          'weight',
          'Sụt cân hoặc không tăng cân'
        ),

        dxYesNo(
          'risk',
          'HIV, suy giảm miễn dịch hoặc suy dinh dưỡng nặng'
        )

      ]),

      dxSection('2. Hình ảnh và bằng chứng nhiễm lao', [

        dxYesNo(
          'imaging',
          'Hình ảnh học gợi ý bệnh lao'
        ),

        dxYesNo(
          'extrapulmonary',
          'Biểu hiện nghi lao ngoài phổi'
        ),

        dxYesNo(
          'tst',
          'TST hoặc IGRA dương tính'
        )

      ]),

      dxSection('3. Xét nghiệm vi khuẩn học', [

        dxYesNo(
          'molecular',
          'Xét nghiệm nhanh được WHO khuyến nghị dương tính với lao',
          'Ví dụ Xpert MTB/RIF hoặc Ultra; kết quả đã được diễn giải theo hướng dẫn.'
        ),

        dxYesNo(
          'culture',
          'Nuôi cấy xác định vi khuẩn thuộc phức hợp M. tuberculosis'
        ),

        dxYesNo(
          'smear',
          'Soi bệnh phẩm dương tính đáp ứng định nghĩa xác nhận vi khuẩn học của WHO'
        ),

        dxYesNo(
          'clinicalDiagnosis',
          'Bác sĩ đã xác định lao hoạt động bằng đánh giá lâm sàng đầy đủ',
          'Chỉ chọn Có khi đã hoàn tất quy trình chẩn đoán và quyết định điều trị lao đầy đủ.'
        )

      ])

    ],

    calculate: function(v) {

      const confirmed = dxOr(

        v.molecular,

        v.culture,

        v.smear

      );

      const flags = [

        ['Tiếp xúc lao', v.contact],

        ['Ho kéo dài', v.cough],

        ['Sốt kéo dài', v.fever],

        ['Sụt cân/không tăng cân', v.weight],

        ['Yếu tố nguy cơ cao', v.risk],

        ['Hình ảnh gợi ý lao', v.imaging],

        ['Nghi lao ngoài phổi', v.extrapulmonary],

        ['TST/IGRA dương tính', v.tst]

      ].filter(
        x => x[1] === true
      ).map(
        x => x[0]
      );

      const detail =

        'Các yếu tố đã ghi nhận:\n' +

        (flags.length
          ? flags.join('\n')
          : 'Chưa ghi nhận yếu tố dương tính.');

      if (confirmed === true) {

        return dxResult(
          'Có bằng chứng xác nhận vi khuẩn học',
          detail +
          '\nCần xác định vị trí bệnh và tình trạng kháng thuốc.',
          'warn'
        );

      }

      if (
        v.clinicalDiagnosis === true &&
        confirmed === false
      ) {

        return dxResult(
          'Lao được chẩn đoán lâm sàng',
          detail +
          '\nPhân loại dựa trên quyết định chẩn đoán của bác sĩ, không phải điểm tự động.',
          'warn'
        );

      }

      if (flags.length > 0) {

        return dxResult(
          'Cần tiếp tục quy trình đánh giá lao',
          detail +
          '\nĐánh giá bệnh phẩm, xét nghiệm vi sinh, hình ảnh và thuật toán WHO phù hợp.',
          'warn'
        );

      }

      return dxResult(
        'Chưa xác lập chẩn đoán lao',
        detail +
        '\nKhông loại trừ lao khi xét nghiệm hoặc triệu chứng chưa đầy đủ.'
      );

    },

    references: [

      dxRef(
        'WHO. Treatment decision algorithms for pulmonary TB in children aged below 10 years.',
        'https://tbksp.who.int/en/node/1761'
      ),

      dxRef(
        'WHO TB Knowledge Sharing Platform. Definitions of tuberculosis cases.',
        'https://tbksp.who.int/en/node/2955'
      )

    ]

  },


  // ========================================
  // 6. TAY CHÂN MIỆNG
  // BỘ Y TẾ - QĐ 292/QĐ-BYT 2024
  // ========================================

  {

    id: 'hfmd',

    title: 'Bệnh tay chân miệng',

    subtitle: 'Chẩn đoán và phân độ - Bộ Y tế 2024',

    categories: [
      'infectious', 'emergency', 'picu'
    ],

    keywords: 'tay chan mieng tcm hfmd ev71 coxsackie',

    scope:
      'Trẻ nghi ngờ hoặc được chẩn đoán tay chân miệng.',

    note:
      'Phân độ theo Quyết định 292/QĐ-BYT ngày 06/02/2024. Luôn ưu tiên độ cao nhất có dấu hiệu phù hợp. Nếu chưa loại trừ được dấu hiệu độ cao hơn, kết quả chỉ là mức tối thiểu ghi nhận. Không trì hoãn cấp cứu để hoàn thành phiếu.',

    sections: [

      dxSection('1. Chẩn đoán bệnh', [

        dxYesNo(
          'clinical',
          'Bệnh cảnh lâm sàng và dịch tễ phù hợp tay chân miệng',
          'Tổn thương da/miệng đặc trưng; đánh giá cả các thể không điển hình.'
        ),

        dxYesNo(
          'virus',
          'RT-PCR hoặc phân lập Enterovirus dương tính',
          'Bệnh phẩm phù hợp và đã được diễn giải trong bối cảnh bệnh.'
        )

      ]),

      dxSection('2. Dấu hiệu độ 4', [

        dxYesNo(
          'd4breath',
          'Ngừng thở hoặc rối loạn nhịp thở'
        ),

        dxYesNo(
          'd4cyanosis',
          'Tím tái hoặc SpO₂ dưới 92%'
        ),

        dxYesNo(
          'd4edema',
          'Phù phổi cấp'
        ),

        dxYesNo(
          'd4shock',
          'Sốc theo tiêu chuẩn tay chân miệng',
          'Mạch/HA không đo được, tụt HA theo tuổi hoặc hiệu áp ≤ 25 mmHg. Đối chiếu mục 6.4.'
        )

      ]),

      dxSection('3. Dấu hiệu độ 3', [

        dxYesNo(
          'd3pulse',
          'Mạch trên 170 lần/phút khi không sốt',
          'Hiệu chỉnh ảnh hưởng của sốt theo hướng dẫn Bộ Y tế.'
        ),

        dxYesNo(
          'd3bp',
          'Tăng huyết áp tâm thu theo tuổi',
          'Dưới 12 tháng: ≥ 100 mmHg; 12 đến dưới 24 tháng: ≥ 110; từ 24 tháng: ≥ 115.'
        ),

        dxYesNo(
          'd3breath',
          'Thở nhanh, khó thở, thở rít hoặc SpO₂ dưới 94%'
        ),

        dxYesNo(
          'd3vascular',
          'Rối loạn vận mạch',
          'Da nổi bông, vã mồ hôi hoặc chi lạnh.'
        )

      ]),

      dxSection('4. Dấu hiệu độ 2b - nhóm 2', [

        dxYesNo(
          'd2b2fever',
          'Sốt ≥ 39°C không đáp ứng thuốc hạ sốt'
        ),

        dxYesNo(
          'd2b2pulse',
          'Mạch trên 150 lần/phút khi không sốt',
          'Hiệu chỉnh ảnh hưởng của sốt theo hướng dẫn.'
        ),

        dxYesNo(
          'd2b2ataxia',
          'Thất điều hoặc run chi, run người'
        ),

        dxYesNo(
          'd2b2eye',
          'Rung giật nhãn cầu hoặc lác mắt'
        ),

        dxYesNo(
          'd2b2weak',
          'Yếu hoặc liệt chi'
        ),

        dxYesNo(
          'd2b2cranial',
          'Liệt thần kinh sọ',
          'Ví dụ nuốt sặc hoặc thay đổi giọng nói.'
        ),

        dxYesNo(
          'd2b2tone',
          'Tăng trương lực cơ'
        ),

        dxYesNo(
          'd2b2gcs',
          'Glasgow dưới 10 hoặc mức P theo AVPU'
        )

      ]),

      dxSection('5. Dấu hiệu độ 2b - nhóm 1', [

        dxYesNo(
          'd2b1exam',
          'Giật mình ghi nhận lúc khám'
        ),

        dxYesNo(
          'd2b1freq',
          'Bệnh sử giật mình ≥ 2 lần/30 phút'
        ),

        dxYesNo(
          'jerkHistory',
          'Bệnh sử có giật mình'
        ),

        dxYesNo(
          'drowsy',
          'Ngủ gà'
        ),

        dxYesNo(
          'pulse130',
          'Mạch trên 130 lần/phút khi không sốt'
        )

      ]),

      dxSection('6. Dấu hiệu độ 2a và độ 1', [

        dxYesNo(
          'd2aJerk',
          'Giật mình dưới 2 lần/30 phút theo bệnh sử, không có lúc khám'
        ),

        dxYesNo(
          'd2aFever',
          'Đạt nhóm tiêu chí sốt và triệu chứng kèm theo của độ 2a',
          'Sốt trên 39°C hoặc sốt trên 2 ngày kèm nôn nhiều, lừ đừ, khó ngủ, quấy khóc vô cớ; đối chiếu mục 6.2.1.'
        ),

        dxYesNo(
          'd1',
          'Có phát ban tay chân miệng và/hoặc loét miệng'
        )

      ])

    ],

    calculate: function(v) {

      const d4 = dxOr(

        v.d4breath,

        v.d4cyanosis,

        v.d4edema,

        v.d4shock

      );

      const d3 = dxOr(

        v.d3pulse,

        v.d3bp,

        v.d3breath,

        v.d3vascular

      );

      const d2b1 = dxOr(

        v.d2b1exam,

        v.d2b1freq,

        dxAnd(

          v.jerkHistory,

          dxOr(
            v.drowsy,
            v.pulse130
          )

        )

      );

      const d2b2 = dxOr(

        dxAnd(
          d2b1,
          v.d2b2fever
        ),

        v.d2b2pulse,

        v.d2b2ataxia,

        v.d2b2eye,

        v.d2b2weak,

        v.d2b2cranial,

        v.d2b2tone,

        v.d2b2gcs

      );

      const d2a = dxOr(

        v.d2aJerk,

        v.d2aFever

      );

      const diagnosis = dxOr(
        v.clinical,
        v.virus
      );

      const grades = [

        [
          'Độ 4',
          d4,
          'Suy hô hấp hoặc tuần hoàn nặng.',
          'danger'
        ],

        [
          'Độ 3',
          d3,
          'Rối loạn thần kinh thực vật nặng.',
          'danger'
        ],

        [
          'Độ 2b - nhóm 2',
          d2b2,
          'Biến chứng thần kinh nặng nhóm 2.',
          'warn'
        ],

        [
          'Độ 2b - nhóm 1',
          d2b1,
          'Biến chứng thần kinh nặng nhóm 1.',
          'warn'
        ],

        [
          'Độ 2a',
          d2a,
          'Có dấu hiệu biến chứng thần kinh theo phân độ.',
          'warn'
        ],

        [
          'Độ 1',
          v.d1,
          'Biểu hiện da/niêm mạc, chưa ghi nhận biến chứng.',
          'neutral'
        ]

      ];

      let diagnosisText =

        v.virus === true

          ? 'Có bằng chứng xác nhận căn nguyên virus.'

          : v.clinical === true

            ? 'Phù hợp chẩn đoán ca lâm sàng.'

            : 'Chưa xác lập chẩn đoán tay chân miệng.';

      const index = grades.findIndex(
        g => g[1] === true
      );

      if (index === -1) {

        return dxResult(
          'Chưa xác định được phân độ',
          diagnosisText +
          '\nTiếp tục đánh giá dấu hiệu biến chứng.'
        );

      }

      const [name, status, detail, level] =
        grades[index];

      const higherUnknown = grades

        .slice(0, index)

        .filter(g => g[1] === null)

        .map(g => g[0]);

      let title =

        diagnosis === true

          ? 'Tay chân miệng: ' + name

          : 'Có dấu hiệu tương ứng ' + name;

      if (higherUnknown.length > 0) {

        title += ' (mức tối thiểu)';

      }

      return dxResult(

        title,

        diagnosisText +

        '\n' + detail +

        (higherUnknown.length > 0

          ? '\nChưa loại trừ: ' +
            higherUnknown.join(', ') + '.'

          : '') +

        '\nCần đánh giá lại theo diễn biến lâm sàng.',

        level

      );

    },

    references: [

      dxRef(
        'Bộ Y tế. Quyết định 292/QĐ-BYT ngày 06/02/2024. Hướng dẫn chẩn đoán, điều trị bệnh tay chân miệng. Mục II.3, II.6 và Phụ lục 1.',
        'https://dulieuphapluat.vn/van-ban/the-thao-y-te-van-ban/quyet-dinh-292qd-byt-nam-2024-huong-dan-chan-doan-dieu-tri-benh-tay-chan-mieng-do-bo-truong-bo-y-te-ban-hanh-1178994.html'
      )

    ]

  }

);

// ==========================================
// KẾT THÚC DỮ LIỆU v0.7.1
// ==========================================

// ==========================================
// v0.7.2 - CẤP CỨU VÀ HỒI SỨC TÍCH CỰC
// ==========================================


// ==========================================
// HÀM HỖ TRỢ v0.7.2
// ==========================================

function dx72Format(n, digits = 2) {

  if (n === null || !Number.isFinite(n)) {
    return 'Chưa rõ';
  }

  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: digits
  }).format(n);

}


// Hiển thị trạng thái tiêu chí

function dx72Status(value) {

  return value === true
    ? 'Đạt'
    : value === false
      ? 'Không đạt'
      : 'Chưa rõ';

}


// Hàm dùng chung cho DKA và HHS

function dx72MetabolicFields() {

  return [

    dxNumber(
      'glucose',
      'Glucose máu',
      'mmol/L'
    ),

    dxNumber(
      'sodium',
      'Natri máu đo được (chưa hiệu chỉnh)',
      'mmol/L',
      1
    ),

    dxSelect(
      'gasType',
      'Loại mẫu khí máu',
      [
        ['Tĩnh mạch', 'venous'],
        ['Động mạch', 'arterial']
      ]
    ),

    dxNumber(
      'ph',
      'pH máu',
      '',
      6,
      8
    ),

    dxNumber(
      'hco3',
      'Bicarbonate (HCO₃⁻)',
      'mmol/L'
    ),

    dxNumber(
      'ketone',
      'Beta-hydroxybutyrate máu',
      'mmol/L'
    ),

    dxSelect(
      'urineKetone',
      'Ceton niệu',
      [

        ['Âm tính hoặc vết', 0],

        ['Ít (small)', 1],

        ['Trung bình (moderate)', 2],

        ['Nhiều (large)', 3]

      ],
      'Sử dụng phân loại tương ứng của bộ xét nghiệm.'

    )

  ];

}


// Đánh giá các tiêu chuẩn chuyển hóa

function dx72Metabolic(v) {

  const venousPH =

    v.gasType === 'venous'

      ? v.ph

      : null;


  const hyperglycemia = dxCompare(

    v.glucose,

    n => n > 11

  );


  const acidosis = dxOr(

    dxCompare(
      venousPH,
      n => n < 7.3
    ),

    dxCompare(
      v.hco3,
      n => n < 18
    )

  );


  // Khi không có pH tĩnh mạch,
  // bicarbonate có thể thay thế.

  const dkaAcidosis =

    venousPH === null &&
    v.hco3 !== null

      ? v.hco3 < 18

      : acidosis;


  // Ưu tiên beta-hydroxybutyrate máu

  const ketosis =

    v.ketone !== null

      ? v.ketone >= 3

      : dxCompare(
          v.urineKetone,
          n => n >= 2
        );


  const mildKetosis =

    v.ketone !== null

      ? v.ketone < 3

      : dxCompare(
          v.urineKetone,
          n => n <= 1
        );


  const dka = dxAnd(

    hyperglycemia,

    dkaAcidosis,

    ketosis

  );


  // Áp lực thẩm thấu hiệu dụng:
  // 2 × Na đo được + glucose

  const osmolality =

    v.sodium !== null &&
    v.glucose !== null

      ? 2 * v.sodium + v.glucose

      : null;


  const hyperosmolar = dxCompare(

    osmolality,

    n => n > 320

  );


  const severeHyperglycemia = dxCompare(

    v.glucose,

    n => n > 33.3

  );


  let hhsPH = null;

  if (
    v.ph !== null &&
    v.gasType !== null
  ) {

    hhsPH =

      v.gasType === 'venous'

        ? v.ph > 7.25

        : v.ph > 7.30;

  }


  const hhs = dxAnd(

    severeHyperglycemia,

    hhsPH,

    dxCompare(
      v.hco3,
      n => n > 15
    ),

    mildKetosis,

    hyperosmolar

  );


  // Thể DKA có đặc điểm tăng áp lực thẩm thấu

  const mixed = dxAnd(

    dka,

    severeHyperglycemia,

    hyperosmolar

  );


  // Phân độ DKA theo mức độ toan
  // Luôn ưu tiên mức nặng hơn.

  let severity = 'Chưa xác định';

  if (

    (venousPH !== null &&
      venousPH < 7.1) ||

    (v.hco3 !== null &&
      v.hco3 < 5)

  ) {

    severity = 'Nặng';

  } else if (

    (venousPH !== null &&
      venousPH < 7.2) ||

    (v.hco3 !== null &&
      v.hco3 < 10)

  ) {

    severity = 'Trung bình';

  } else if (dkaAcidosis === true) {

    severity = 'Nhẹ';

  }


  return {

    dka,

    hhs,

    mixed,

    ketosis,

    acidosis: dkaAcidosis,

    hyperglycemia,

    hyperosmolar,

    osmolality,

    severity

  };

}


// Tài liệu dùng chung DKA và HHS

const DX72_ISPAD = [

  dxRef(

    'Glaser N et al. ISPAD Clinical Practice Consensus Guidelines 2022: Diabetic ketoacidosis and hyperglycemic hyperosmolar state. Pediatr Diabetes. 2022;23:835–856. Sections 2, 4, 12.',

    'https://doi.org/10.1111/pedi.13406'

  )

];


// ==========================================
// BỔ SUNG 6 BỆNH LÝ
// ==========================================

DATA_CHAN_DOAN.push(


  // ========================================
  // 1. PARDS - PALICC-2 2023
  // ========================================

  {

    id: 'pards',

    title: 'Hội chứng suy hô hấp cấp tiến triển nhi khoa (PARDS)',

    subtitle: 'Chẩn đoán và phân độ PALICC-2 2023',

    categories: [
      'picu',
      'respiratory',
      'emergency'
    ],

    keywords: 'pards ards suy ho hap oi osi pf sf palicc',

    scope:
      'Trẻ dưới 18 tuổi, không có bệnh phổi chu sinh đang hoạt động.',

    note:
      'Đo oxy hóa ở trạng thái ổn định. Ưu tiên PaO₂ khi có kết quả phù hợp. Khi sử dụng SpO₂, cần nằm trong khoảng 88–97%. Phân độ sau ít nhất 4 giờ kể từ chẩn đoán ban đầu. MAP trong mục này là áp lực đường thở trung bình, không phải huyết áp trung bình.',


    sections: [

      dxSection('1. Điều kiện chẩn đoán', [

        dxNumber(
          'age',
          'Tuổi',
          'năm'
        ),

        dxYesNo(
          'perinatal',
          'Có bệnh phổi chu sinh đang hoạt động'
        ),

        dxYesNo(
          'timing',
          'Khởi phát trong vòng 7 ngày sau yếu tố gây tổn thương đã biết'
        ),

        dxYesNo(
          'edema',
          'Tổn thương không được giải thích hoàn toàn bởi suy tim hoặc quá tải dịch'
        ),

        dxSelect(
          'imaging',
          'Hình ảnh học phổi',
          [

            [
              'Có tổn thương nhu mô phổi mới phù hợp',
              'positive'
            ],

            [
              'Không có tổn thương phù hợp',
              'negative'
            ],

            [
              'Không thể thực hiện hình ảnh học do giới hạn nguồn lực',
              'unavailable'
            ]

          ],
          'Tổn thương một hoặc hai bên, không chủ yếu do xẹp phổi hoặc tràn dịch.'

        ),

        dxYesNo(
          'baseline',
          'Đã đánh giá phù hợp bệnh tim phổi nền',
          'Chọn Có nếu không có bệnh nền liên quan, hoặc có suy giảm oxy hóa cấp so với nền đáp ứng PALICC-2.'
        )

      ]),


      dxSection('2. Hỗ trợ hô hấp', [

        dxSelect(
          'support',
          'Phương thức hỗ trợ',
          [

            ['Thở máy xâm nhập', 'imv'],

            ['NIV mặt nạ toàn mặt', 'niv'],

            ['CPAP/BiPAP qua mũi', 'nasal'],

            ['HFNC đủ ngưỡng PALICC-2', 'hfnc'],

            ['Oxy hoặc hỗ trợ khác', 'other']

          ],
          'HFNC đủ ngưỡng: ≥ 1,5 L/kg/phút hoặc ≥ 30 L/phút.'

        ),

        dxNumber(

          'epap',

          'CPAP hoặc EPAP nếu dùng NIV toàn mặt',

          'cmH₂O'

        ),

        dxNumber(

          'map',

          'Áp lực đường thở trung bình nếu thở máy xâm nhập',

          'cmH₂O',

          0.1

        )

      ]),


      dxSection('3. Thông số oxy hóa', [

        dxNumber(

          'fio2',

          'FiO₂',

          '%',

          21,

          100

        ),

        dxNumber(

          'pao2',

          'PaO₂ động mạch',

          'mmHg',

          0.1

        ),

        dxNumber(

          'spo2',

          'SpO₂',

          '%',

          0,

          100

        ),

        dxYesNo(

          'steady',

          'Các thông số được đo đồng thời ở trạng thái ổn định'

        ),

        dxYesNo(

          'fourHours',

          'Đã qua ít nhất 4 giờ kể từ chẩn đoán PARDS ban đầu'

        )

      ])

    ],


    calculate: function(v) {

      if (

        (v.age !== null && v.age >= 18) ||

        v.perinatal === true

      ) {

        return dxResult(

          'Ngoài phạm vi PALICC-2',

          'Cần áp dụng tiêu chuẩn phù hợp với bệnh nhân.'

        );

      }


      const fio2 =

        v.fio2 !== null

          ? v.fio2 / 100

          : null;


      const usableSpO2 =

        v.spo2 !== null &&

        v.spo2 >= 88 &&

        v.spo2 <= 97;


      const pf =

        fio2 !== null &&
        v.pao2 !== null

          ? v.pao2 / fio2

          : null;


      const sf =

        fio2 !== null &&
        usableSpO2

          ? v.spo2 / fio2

          : null;


      const oi =

        v.support === 'imv' &&
        v.map !== null &&
        fio2 !== null &&
        v.pao2 !== null

          ? 100 * fio2 * v.map / v.pao2

          : null;


      const osi =

        v.support === 'imv' &&
        v.map !== null &&
        fio2 !== null &&
        usableSpO2

          ? 100 * fio2 * v.map / v.spo2

          : null;


      const summary = [

        'P/F: ' + dx72Format(pf),

        'S/F: ' + dx72Format(sf),

        'OI: ' + dx72Format(oi),

        'OSI: ' + dx72Format(osi),

        !usableSpO2 && v.spo2 !== null

          ? 'SpO₂ ngoài khoảng sử dụng 88–97%; không diễn giải S/F hoặc OSI.'

          : ''

      ].filter(Boolean).join('\n');


      if (v.steady !== true) {

        return dxResult(

          'Chưa xác nhận điều kiện đo oxy hóa',

          summary +

          '\nCác chỉ số trên chỉ là phép tính số học.'

        );

      }


      const common = dxAnd(

        dxCompare(v.age, n => n < 18),

        v.perinatal === null
          ? null
          : !v.perinatal,

        v.timing,

        v.edema,

        v.baseline

      );


      if (common !== true) {

        return dxResult(

          common === false

            ? 'Chưa đạt điều kiện nền PARDS'

            : 'Chưa đủ dữ liệu chẩn đoán',

          summary

        );

      }


      // Ưu tiên PaO₂ nếu có.

      const invasiveOxygenation =

        oi !== null

          ? oi >= 4

          : dxCompare(
              osi,
              n => n >= 5
            );


      const noninvasiveOxygenation =

        pf !== null

          ? pf <= 300

          : dxCompare(
              sf,
              n => n <= 250
            );


      let definite = null;

      let possible = false;


      if (v.support === 'imv') {

        definite = invasiveOxygenation;

      } else if (v.support === 'niv') {

        definite = dxAnd(

          dxCompare(
            v.epap,
            n => n >= 5
          ),

          noninvasiveOxygenation

        );

      } else if (

        v.support === 'nasal' ||

        v.support === 'hfnc'

      ) {

        possible =

          noninvasiveOxygenation === true;

        definite = false;

      } else if (v.support === 'other') {

        definite = false;

      }


      if (

        v.imaging === 'unavailable' &&

        (definite === true || possible)

      ) {

        return dxResult(

          'Possible PARDS',

          summary +

          '\nThiếu hình ảnh học do giới hạn nguồn lực.',

          'warn'

        );

      }


      if (v.imaging !== 'positive') {

        return dxResult(

          'Chưa xác lập tiêu chuẩn hình ảnh học',

          summary

        );

      }


      if (possible) {

        return dxResult(

          'Possible PARDS',

          summary +

          '\nĐạt ngưỡng oxy hóa trên hỗ trợ hô hấp qua mũi đủ điều kiện.',

          'warn'

        );

      }


      if (definite === true) {

        if (v.fourHours !== true) {

          return dxResult(

            'Đạt tiêu chuẩn PARDS',

            summary +

            '\nChưa phân độ: cần đánh giá sau ít nhất 4 giờ kể từ chẩn đoán ban đầu.',

            'warn'

          );

        }


        let severe = false;


        if (v.support === 'imv') {

          severe =

            oi !== null

              ? oi >= 16

              : osi >= 12;

        } else {

          severe =

            pf !== null

              ? pf <= 100

              : sf <= 150;

        }


        return dxResult(

          severe

            ? 'PARDS mức độ nặng'

            : 'PARDS mức độ nhẹ/trung bình',

          summary +

          '\nPhân độ theo PALICC-2.',

          severe ? 'danger' : 'warn'

        );

      }


      return dxResult(

        definite === null

          ? 'Chưa đủ thông số oxy hóa'

          : 'Chưa đạt ngưỡng PARDS trên dữ liệu hiện tại',

        summary +

        '\nCó thể vẫn thuộc nhóm nguy cơ PARDS; cần theo dõi diễn biến.'

      );

    },


    references: [

      dxRef(

        'Emeriaud G et al. Executive Summary of the Second International Guidelines for the Diagnosis and Management of Pediatric Acute Respiratory Distress Syndrome (PALICC-2). Pediatr Crit Care Med. 2023. Tables 2–3.',

        'https://doi.org/10.1097/PCC.0000000000003147'

      )

    ]

  },


  // ========================================
  // 2. PHẢN VỆ - WAO 2020
  // ========================================

  {

    id: 'anaphylaxis',

    title: 'Phản vệ (Anaphylaxis)',

    subtitle: 'Tiêu chuẩn chẩn đoán WAO 2020',

    categories: [
      'emergency',
      'immunology',
      'picu'
    ],

    keywords: 'phan ve anaphylaxis di ung soc phan ve adrenaline',

    scope:
      'Bệnh nhân có biểu hiện nghi phản vệ cấp tính.',

    note:
      'Phản vệ là chẩn đoán lâm sàng. Không chờ đủ tiêu chuẩn hoặc kết quả xét nghiệm để xử trí phản vệ nghi ngờ. Công cụ này đánh giá tiêu chuẩn WAO, chưa tích hợp phân độ phản vệ của Bộ Y tế Việt Nam.',


    sections: [

      dxSection('1. Khởi phát và biểu hiện', [

        dxYesNo(

          'acute',

          'Khởi phát cấp tính trong vài phút đến vài giờ'

        ),

        dxYesNo(

          'skin',

          'Tổn thương da hoặc niêm mạc',

          'Mày đay toàn thân, ngứa, đỏ bừng, phù môi, lưỡi hoặc lưỡi gà.'

        ),

        dxYesNo(

          'resp',

          'Tổn thương hô hấp',

          'Khó thở, co thắt phế quản, thở rít, giảm PEF hoặc giảm oxy máu.'

        ),

        dxYesNo(

          'circulation',

          'Tụt huyết áp hoặc biểu hiện giảm tưới máu cơ quan',

          'Ví dụ ngất, trụy tuần hoàn, giảm trương lực hoặc tiểu tiện không tự chủ.'

        ),

        dxYesNo(

          'gi',

          'Triệu chứng tiêu hóa nặng',

          'Đau bụng quặn dữ dội hoặc nôn lặp lại, đặc biệt sau tiếp xúc dị nguyên không phải thức ăn.'

        )

      ]),


      dxSection('2. Dị nguyên và tiêu chí độc lập', [

        dxYesNo(

          'allergen',

          'Khởi phát sau tiếp xúc dị nguyên đã biết hoặc rất có khả năng'

        ),

        dxYesNo(

          'hypotension',

          'Có tụt huyết áp theo tiêu chuẩn WAO',

          'Giảm HA tâm thu trên 30% so với nền, hoặc dưới ngưỡng theo tuổi.'

        ),

        dxYesNo(

          'bronchospasm',

          'Co thắt phế quản phù hợp tiêu chí phản vệ',

          'Không tính triệu chứng hô hấp dưới đơn độc do dị nguyên hít thông thường hoặc hít mùi thức ăn khi không ăn.'

        ),

        dxYesNo(

          'larynx',

          'Tổn thương thanh quản',

          'Thở rít, thay đổi giọng nói hoặc nuốt đau phù hợp.'

        )

      ])

    ],


    calculate: function(v) {

      const criterion1 = dxAnd(

        v.acute,

        v.skin,

        dxOr(

          v.resp,

          v.circulation,

          v.hypotension,

          v.gi

        )

      );


      const criterion2 = dxAnd(

        v.acute,

        v.allergen,

        dxOr(

          v.hypotension,

          v.bronchospasm,

          v.larynx

        )

      );


      const summary = [

        'Tiêu chuẩn 1: ' +

          dx72Status(criterion1),

        'Tiêu chuẩn 2: ' +

          dx72Status(criterion2)

      ].join('\n');


      const diagnosis = dxOr(

        criterion1,

        criterion2

      );


      if (diagnosis === true) {

        return dxResult(

          'Rất có khả năng phản vệ theo WAO 2020',

          summary +

          '\nKhông cần có tổn thương da nếu đạt tiêu chuẩn 2. Cần xử trí cấp cứu ngay.',

          'danger'

        );

      }


      return dxResult(

        diagnosis === null

          ? 'Chưa đủ dữ liệu đánh giá'

          : 'Chưa đạt tiêu chuẩn WAO',

        summary +

        '\nKhông loại trừ phản vệ. Không trì hoãn xử trí nếu nghi ngờ trên lâm sàng.',

        'warn'

      );

    },


    references: [

      dxRef(

        'Cardona V et al. World Allergy Organization Anaphylaxis Guidance 2020. World Allergy Organ J. 2020;13:100472. Table 2.',

        'https://doi.org/10.1016/j.waojou.2020.100472'

      )

    ]

  },


  // ========================================
  // 3. DKA - ISPAD 2022
  // ========================================

  {

    id: 'dka',

    title: 'Nhiễm toan ceton đái tháo đường (DKA)',

    subtitle: 'Chẩn đoán và phân độ ISPAD 2022',

    categories: [
      'endocrinology',
      'emergency',
      'picu'
    ],

    keywords: 'dka toan ceton dai thao duong glucose insulin ketone',

    scope:
      'Trẻ em và thanh thiếu niên nghi nhiễm toan ceton do đái tháo đường.',

    note:
      'Sử dụng xét nghiệm cùng thời điểm. Không loại trừ DKA có glucose không tăng rõ, đặc biệt sau điều trị một phần hoặc nhịn ăn. Ưu tiên ceton máu. Công cụ chưa tính liều insulin hoặc dịch điều trị.',


    sections: [

      dxSection(

        '1. Xét nghiệm chẩn đoán',

        dx72MetabolicFields()

      )

    ],


    calculate: function(v) {

      const m = dx72Metabolic(v);


      const summary = [

        'Tăng glucose: ' +

          dx72Status(m.hyperglycemia),

        'Toan chuyển hóa: ' +

          dx72Status(m.acidosis),

        'Tăng ceton: ' +

          dx72Status(m.ketosis),

        'Áp lực thẩm thấu hiệu dụng: ' +

          dx72Format(m.osmolality) +

          ' mOsm/kg'

      ].join('\n');


      if (

        v.ketone !== null &&

        v.urineKetone !== null &&

        (v.ketone >= 3) !==

          (v.urineKetone >= 2)

      ) {

        return dxResult(

          'Kết quả ceton không tương đồng',

          summary +

          '\nƯu tiên đánh giá beta-hydroxybutyrate máu và kiểm tra thời điểm lấy mẫu trước khi kết luận.',

          'warn'

        );

      }


      if (m.mixed === true) {

        return dxResult(

          'DKA có đặc điểm tăng áp lực thẩm thấu (thể hỗn hợp)',

          summary +

          '\nMức độ toan ghi nhận: ' +

          m.severity +

          '.\nCần đánh giá theo hướng dẫn DKA/HHS hỗn hợp.',

          'danger'

        );

      }


      if (m.dka === true) {

        return dxResult(

          'Đạt tiêu chuẩn DKA — ' +

          m.severity,

          summary +

          (m.osmolality === null

            ? '\nChưa đánh giá được tăng áp lực thẩm thấu.'

            : '') +

          (v.ph === null ||

           v.gasType !== 'venous' ||

           v.hco3 === null

            ? '\nMức độ dựa trên thông số toan có sẵn; cần bổ sung khi phù hợp.'

            : ''),

          m.severity === 'Nặng'

            ? 'danger'

            : 'warn'

        );

      }


      if (

        m.acidosis === true &&

        m.ketosis === true &&

        m.hyperglycemia === false

      ) {

        return dxResult(

          'Toan ceton không tăng glucose rõ',

          summary +

          '\nCân nhắc DKA đường huyết không cao và các nguyên nhân toan ceton khác.',

          'danger'

        );

      }


      if (m.hhs === true) {

        return dxResult(

          'Đạt nhóm tiêu chuẩn sinh hóa HHS',

          summary +

          '\nTham khảo mục HHS trong ứng dụng.',

          'danger'

        );

      }


      return dxResult(

        m.dka === null

          ? 'Chưa đủ dữ liệu chẩn đoán DKA'

          : 'Chưa đạt tiêu chuẩn sinh hóa DKA',

        summary +

        '\nKhông loại trừ DKA đang tiến triển hoặc đã được điều trị một phần.'

      );

    },


    references: DX72_ISPAD

  },


  // ========================================
  // 4. AKI - KDIGO 2012
  // ========================================

  {

    id: 'aki',

    title: 'Tổn thương thận cấp (AKI)',

    subtitle: 'Chẩn đoán và phân giai đoạn KDIGO 2012',

    categories: [
      'nephrology',
      'picu',
      'emergency'
    ],

    keywords: 'aki suy than cap creatinin nuoc tieu kdigo',

    scope:
      'Đánh giá tổn thương thận cấp ở trẻ em ngoài giai đoạn sơ sinh.',

    note:
      'Không áp dụng trực tiếp cho sơ sinh; cần neonatal modified KDIGO. Creatinin sử dụng µmol/L. Phân giai đoạn theo mức cao nhất đã đạt. Không tự suy diễn creatinin nền khi chưa có dữ liệu. eGFR trong AKI có giới hạn do creatinin chưa ổn định.',


    sections: [

      dxSection('1. Phạm vi và creatinin', [

        dxYesNo(

          'neonatal',

          'Bệnh nhân thuộc giai đoạn sơ sinh'

        ),

        dxNumber(

          'baseline',

          'Creatinin nền',

          'µmol/L',

          0.1

        ),

        dxNumber(

          'current',

          'Creatinin hiện tại',

          'µmol/L',

          0.1

        ),

        dxYesNo(

          'sevenDays',

          'Mức tăng so với nền xảy ra hoặc được cho là xảy ra trong 7 ngày qua'

        ),

        dxNumber(

          'previous48',

          'Creatinin thấp hơn đã ghi nhận trong 48 giờ qua',

          'µmol/L',

          0.1

        ),

        dxYesNo(

          'acuteRise',

          'Có bằng chứng creatinin tăng cấp tính'

        )

      ]),


      dxSection('2. Lượng nước tiểu', [

        dxNumber(

          'weight',

          'Cân nặng',

          'kg',

          0.1

        ),

        dxNumber(

          'urine',

          'Tổng nước tiểu trong khoảng đánh giá',

          'mL'

        ),

        dxNumber(

          'hours',

          'Thời gian theo dõi liên tục tương ứng',

          'giờ',

          0.1

        )

      ]),


      dxSection('3. Tiêu chí giai đoạn 3', [

        dxYesNo(

          'rrt',

          'Đã khởi trị liệu pháp thay thế thận do AKI'

        ),

        dxYesNo(

          'lowEgfr',

          'Ở trẻ dưới 18 tuổi: eGFR giảm cấp xuống dưới 35 mL/phút/1,73 m²',

          'Không chọn Có nếu chỉ có eGFR thấp mạn tính.'

        )

      ])

    ],


    calculate: function(v) {

      if (v.neonatal !== false) {

        return dxResult(

          v.neonatal === true

            ? 'Cần sử dụng neonatal modified KDIGO'

            : 'Chưa xác định đối tượng áp dụng'

        );

      }


      const ratio =

        v.baseline !== null &&

        v.current !== null

          ? v.current / v.baseline

          : null;


      const rise48 =

        v.previous48 !== null &&

        v.current !== null

          ? v.current - v.previous48

          : null;


      const urineRate =

        v.weight !== null &&

        v.urine !== null &&

        v.hours !== null

          ? v.urine / v.weight / v.hours

          : null;


      let creatinineStage = null;


      // Giai đoạn theo tỷ số creatinin

      if (

        ratio !== null &&

        v.sevenDays === true

      ) {

        creatinineStage =

          ratio >= 3 ? 3 :

          ratio >= 2 ? 2 :

          ratio >= 1.5 ? 1 : 0;

      }


      // Tăng creatinin ≥ 26,5 µmol/L/48 giờ

      if (

        rise48 !== null &&

        rise48 >= 26.5

      ) {

        creatinineStage = Math.max(

          creatinineStage ?? 0,

          1

        );

      }


      // Creatinin tăng cấp tới ≥ 4 mg/dL
      // Tương đương 353,6 µmol/L

      if (

        v.current !== null &&

        v.current >= 353.6 &&

        (

          v.acuteRise === true ||

          (rise48 !== null &&
            rise48 >= 26.5) ||

          (ratio !== null &&
            ratio >= 1.5 &&
            v.sevenDays === true)

        )

      ) {

        creatinineStage = 3;

      }


      let urineStage = null;


      if (urineRate !== null) {

        if (

          (v.urine === 0 &&
            v.hours >= 12) ||

          (urineRate < 0.3 &&
            v.hours >= 24)

        ) {

          urineStage = 3;

        } else if (

          urineRate < 0.5 &&

          v.hours >= 12

        ) {

          urineStage = 2;

        } else if (

          urineRate < 0.5 &&

          v.hours >= 6

        ) {

          urineStage = 1;

        } else if (v.hours >= 6) {

          urineStage = 0;

        }

      }


      const otherStage =

        v.rrt === true ||

        v.lowEgfr === true

          ? 3

          : null;


      const known = [

        creatinineStage,

        urineStage,

        otherStage

      ].filter(x => x !== null);


      const stage = known.length

        ? Math.max(...known)

        : null;


      const summary = [

        'Creatinin hiện tại/nền: ' +

          dx72Format(ratio) + ' lần',

        'Mức tăng creatinin trong 48 giờ: ' +

          dx72Format(rise48) + ' µmol/L',

        'Nước tiểu trung bình: ' +

          dx72Format(urineRate, 3) +

          ' mL/kg/giờ',

        'Giai đoạn theo creatinin: ' +

          (creatinineStage ?? 'Chưa rõ'),

        'Giai đoạn theo nước tiểu: ' +

          (urineStage ?? 'Chưa rõ')

      ].join('\n');


      if (stage !== null && stage > 0) {

        return dxResult(

          'AKI giai đoạn ' +

          stage +

          (stage < 3
            ? ' (mức đã ghi nhận)'
            : ''),

          summary +

          '\nCần kiểm tra các khoảng theo dõi khác và đánh giá nguyên nhân. Giai đoạn có thể cao hơn nếu còn dữ liệu thiếu.',

          stage === 3
            ? 'danger'
            : 'warn'

        );

      }


      return dxResult(

        'Chưa xác lập tiêu chuẩn AKI',

        summary +

        '\nKhông loại trừ AKI nếu chưa đủ dữ liệu creatinin, thời gian hoặc nước tiểu.'

      );

    },


    references: [

      dxRef(

        'KDIGO Clinical Practice Guideline for Acute Kidney Injury. Kidney Int Suppl. 2012;2:1–138. Section 2.1, Table 2.',

        'https://kdigo.org/guidelines/acute-kidney-injury/'

      ),

      dxRef(

        'Kellum JA, Lameire N. Diagnosis, evaluation, and management of acute kidney injury: a KDIGO summary (Part 1). Crit Care. 2013;17:204.',

        'https://pmc.ncbi.nlm.nih.gov/articles/PMC4057151/'

      )

    ]

  },


  // ========================================
  // 5. SUY GAN CẤP NHI KHOA - PALF
  // ========================================

  {

    id: 'palf',

    title: 'Suy gan cấp ở trẻ em (PALF)',

    subtitle: 'Tiêu chuẩn PALFSG / NASPGHAN 2022',

    categories: [
      'gastroenterology',
      'picu',
      'emergency'
    ],

    keywords: 'palf suy gan cap inr benh nao gan vitamin k',

    scope:
      'Trẻ nghi suy gan cấp, không có bệnh gan mạn đã biết.',

    note:
      'Không bắt buộc có bệnh não gan nếu INR ≥ 2. Cần xác nhận rối loạn đông máu có nguồn gốc từ gan và không được điều chỉnh bằng vitamin K. Bệnh não gan ở trẻ nhỏ có thể khó nhận biết. Không trì hoãn hội chẩn chuyên khoa chỉ để hoàn thành tiêu chuẩn.',


    sections: [

      dxSection('1. Điều kiện bệnh nền', [

        dxYesNo(

          'acute',

          'Khởi phát tổn thương gan cấp trong khoảng dưới 8 tuần'

        ),

        dxYesNo(

          'chronic',

          'Có bệnh gan mạn đã biết'

        ),

        dxYesNo(

          'liverInjury',

          'Có bằng chứng sinh hóa tổn thương gan cấp'

        )

      ]),


      dxSection('2. Đông máu và thần kinh', [

        dxNumber(

          'inr',

          'INR sau đánh giá đáp ứng vitamin K',

          '',

          0.1

        ),

        dxYesNo(

          'hepaticCoag',

          'Rối loạn đông máu có nguồn gốc từ gan, không được điều chỉnh bằng vitamin K'

        ),

        dxYesNo(

          'encephalopathy',

          'Có bệnh não gan trên lâm sàng'

        )

      ])

    ],


    calculate: function(v) {

      const noChronic =

        v.chronic === null

          ? null

          : !v.chronic;


      const coagCriterion = dxOr(

        dxCompare(

          v.inr,

          n => n >= 2

        ),

        dxAnd(

          dxCompare(

            v.inr,

            n => n >= 1.5

          ),

          v.encephalopathy

        )

      );


      const diagnosis = dxAnd(

        v.acute,

        noChronic,

        v.liverInjury,

        v.hepaticCoag,

        coagCriterion

      );


      const summary = [

        'Tổn thương gan cấp: ' +

          dx72Status(v.liverInjury),

        'Không có bệnh gan mạn đã biết: ' +

          dx72Status(noChronic),

        'INR: ' +

          dx72Format(v.inr),

        'Tiêu chí INR/bệnh não gan: ' +

          dx72Status(coagCriterion)

      ].join('\n');


      if (diagnosis === true) {

        return dxResult(

          'Đạt tiêu chuẩn suy gan cấp nhi khoa',

          summary +

          '\nCần đánh giá chuyên khoa gan mật và hồi sức khẩn trương.',

          'danger'

        );

      }


      if (coagCriterion === true) {

        return dxResult(

          'Có bất thường INR đáp ứng ngưỡng PALF',

          summary +

          '\nChưa xác lập đầy đủ các điều kiện còn lại. Cần đánh giá nguyên nhân rối loạn đông máu.',

          'warn'

        );

      }


      return dxResult(

        diagnosis === null

          ? 'Chưa đủ dữ liệu xác định PALF'

          : 'Chưa đạt tiêu chuẩn PALF',

        summary +

        '\nKhông loại trừ suy gan đang tiến triển.'

      );

    },


    references: [

      dxRef(

        'NASPGHAN Position Paper on the Diagnosis and Management of Pediatric Acute Liver Failure. J Pediatr Gastroenterol Nutr. 2022;74:138–158.',

        'https://doi.org/10.1097/MPG.0000000000003268'

      ),

      dxRef(

        'Acute Liver Dysfunction Criteria in Critically Ill Children: The PODIUM Consensus Conference. Pediatrics. 2022.',

        'https://publications.aap.org/pediatrics/article/149/Supplement_1/S59/184300/Acute-Liver-Dysfunction-Criteria-in-Critically-Ill'

      )

    ]

  },


  // ========================================
  // 6. HHS - ISPAD 2022
  // ========================================

  {

    id: 'hhs',

    title: 'Hội chứng tăng áp lực thẩm thấu do tăng đường huyết (HHS)',

    subtitle: 'Tiêu chuẩn ISPAD 2022 và đánh giá thể hỗn hợp',

    categories: [
      'endocrinology',
      'picu',
      'emergency'
    ],

    keywords: 'hhs tang ap luc tham thau glucose natri osmolality insulin',

    scope:
      'Trẻ em và thanh thiếu niên có tăng đường huyết nặng, nghi HHS.',

    note:
      'Tính áp lực thẩm thấu hiệu dụng bằng natri đo được, không dùng natri đã hiệu chỉnh theo glucose. HHS và DKA có thể chồng lấp. Không sử dụng công cụ này để tự chỉ định liều dịch hoặc insulin.',


    sections: [

      dxSection(

        '1. Xét nghiệm chẩn đoán',

        dx72MetabolicFields()

      ),

      dxSection('2. Biểu hiện lâm sàng', [

        dxYesNo(

          'neurologic',

          'Có rối loạn ý thức, kích động hoặc co giật'

        ),

        dxYesNo(

          'dehydration',

          'Có biểu hiện mất nước nặng'

        )

      ])

    ],


    calculate: function(v) {

      const m = dx72Metabolic(v);


      const summary = [

        'Glucose: ' +

          dx72Format(v.glucose) +

          ' mmol/L',

        'Áp lực thẩm thấu hiệu dụng: ' +

          dx72Format(m.osmolality) +

          ' mOsm/kg',

        'Tăng áp lực thẩm thấu: ' +

          dx72Status(m.hyperosmolar),

        'Tiêu chuẩn DKA: ' +

          dx72Status(m.dka),

        'Tiêu chuẩn sinh hóa HHS: ' +

          dx72Status(m.hhs),

        v.neurologic === true

          ? 'Có biểu hiện thần kinh.'

          : '',

        v.dehydration === true

          ? 'Có mất nước nặng.'

          : ''

      ].filter(Boolean).join('\n');


      if (

        v.ketone !== null &&

        v.urineKetone !== null &&

        (v.ketone >= 3) !==

          (v.urineKetone >= 2)

      ) {

        return dxResult(

          'Cần kiểm tra kết quả ceton',

          summary +

          '\nCeton máu và ceton niệu không tương đồng. Kiểm tra thời điểm và phương pháp xét nghiệm.',

          'warn'

        );

      }


      if (m.mixed === true) {

        return dxResult(

          'Thể hỗn hợp DKA/HHS',

          summary +

          '\nĐạt tiêu chuẩn DKA đồng thời có tăng glucose nặng và tăng áp lực thẩm thấu.',

          'danger'

        );

      }


      if (m.hhs === true) {

        return dxResult(

          'Đạt tiêu chuẩn sinh hóa HHS',

          summary +

          '\nCần đánh giá toàn diện mất nước, điện giải, tuần hoàn và thần kinh.',

          'danger'

        );

      }


      if (m.hyperosmolar === true) {

        return dxResult(

          'Có tăng áp lực thẩm thấu hiệu dụng',

          summary +

          '\nChưa xác lập đầy đủ tiêu chuẩn HHS. Cần đánh giá DKA hỗn hợp và các nguyên nhân khác.',

          'warn'

        );

      }


      if (m.dka === true) {

        return dxResult(

          'Đạt tiêu chuẩn DKA',

          summary +

          '\nTham khảo mục DKA để đánh giá mức độ toan.',

          'warn'

        );

      }


      return dxResult(

        m.hhs === null

          ? 'Chưa đủ dữ liệu xác định HHS'

          : 'Chưa đạt tiêu chuẩn sinh hóa HHS',

        summary

      );

    },


    references: DX72_ISPAD

  }

);

// ==========================================
// KẾT THÚC DỮ LIỆU v0.7.2
// ==========================================

// ==========================================
// v0.7.3 - BỆNH LÝ SƠ SINH
// ==========================================


// ==========================================
// HÀM HỖ TRỢ v0.7.3
// ==========================================

// Tạo trường đánh giá Sarnat cải biên

function dx73Sarnat(id, label, mild, moderate, severe) {

  return dxSelect(

    id,

    label,

    [

      ['Bình thường', 0],

      ['Nhẹ: ' + mild, 1],

      ['Trung bình: ' + moderate, 2],

      ['Nặng: ' + severe, 3]

    ]

  );

}


// Hiển thị tên mức độ Sarnat

function dx73SarnatLabel(value) {

  return [

    'Bình thường',

    'Nhẹ',

    'Trung bình',

    'Nặng'

  ][value] ?? 'Chưa đánh giá';

}


// Đếm tiêu chí dương tính

function dx73Count(values) {

  return values.filter(
    x => x === true
  ).length;

}


// ==========================================
// BỔ SUNG 4 BỆNH SƠ SINH
// ==========================================

DATA_CHAN_DOAN.push(


  // ========================================
  // 1. NHIỄM KHUẨN SƠ SINH
  // NICE NG195
  // ========================================

  {

    id: 'neonatal-sepsis',

    title: 'Nhiễm khuẩn sơ sinh',

    subtitle: 'Khởi phát sớm và muộn - NICE NG195',

    categories: [
      'neonatal',
      'infectious',
      'picu'
    ],

    keywords: 'nhiem khuan so sinh neonatal sepsis eos los gbs crp cay mau',

    scope:
      'Đánh giá nhiễm khuẩn ở trẻ sơ sinh, bao gồm nhiễm khuẩn khởi phát sớm và muộn.',

    note:
      'Sử dụng mốc 72 giờ theo NICE. Đây là công cụ đánh giá nguy cơ và dấu hiệu nghi nhiễm khuẩn, không phải thang điểm xác định sepsis. Không loại trừ nhiễm khuẩn chỉ dựa trên CRP thấp hoặc cấy máu âm tính. Không trì hoãn xử trí trẻ không ổn định.',


    sections: [


      dxSection('1. Thông tin bệnh nhân', [

        dxNumber(

          'gestation',

          'Tuổi thai khi sinh',

          'tuần',

          20,

          44

        ),

        dxNumber(

          'onset',

          'Tuổi sau sinh khi khởi phát triệu chứng hoặc đánh giá nguy cơ',

          'giờ'

        )

      ]),


      dxSection('2. Yếu tố nguy cơ khởi phát sớm', [

        dxYesNo(

          'twin',

          'Trẻ khác trong cùng thai kỳ đa thai nghi ngờ hoặc xác định nhiễm khuẩn',

          'Yếu tố nguy cơ cảnh báo đỏ.'

        ),

        dxYesNo(

          'gbs',

          'Mẹ có yếu tố nguy cơ liên quan liên cầu nhóm B (GBS)',

          'GBS trong thai kỳ hiện tại hoặc tiền sử con mắc nhiễm GBS xâm lấn.'

        ),

        dxYesNo(

          'pretermLabour',

          'Sinh non dưới 37 tuần sau chuyển dạ tự nhiên'

        ),

        dxNumber(

          'rom',

          'Thời gian từ vỡ ối đến sinh',

          'giờ'

        ),

        dxYesNo(

          'maternalSepsis',

          'Mẹ nghi ngờ hoặc xác định nhiễm khuẩn huyết trong giai đoạn quanh sinh'

        ),

        dxYesNo(

          'chorio',

          'Mẹ nghi ngờ hoặc xác định viêm màng ối'

        )

      ]),


      dxSection('3. Dấu hiệu cảnh báo đỏ', [

        dxYesNo(

          'apnea',

          'Ngừng thở'

        ),

        dxYesNo(

          'seizure',

          'Co giật'

        ),

        dxYesNo(

          'cpr',

          'Cần hồi sức tim phổi'

        ),

        dxYesNo(

          'ventilation',

          'Cần thở máy'

        ),

        dxYesNo(

          'shock',

          'Có dấu hiệu sốc'

        )

      ]),


      dxSection('4. Dấu hiệu lâm sàng khác', [

        dxYesNo(

          'behaviour',

          'Thay đổi hành vi hoặc giảm đáp ứng'

        ),

        dxYesNo(

          'tone',

          'Bất thường trương lực cơ'

        ),

        dxYesNo(

          'feeding',

          'Bú kém hoặc bỏ bú'

        ),

        dxYesNo(

          'intolerance',

          'Không dung nạp thức ăn',

          'Nôn, tăng dịch tồn dư hoặc chướng bụng.'

        ),

        dxYesNo(

          'heartRate',

          'Nhịp tim bất thường'

        ),

        dxYesNo(

          'respiratory',

          'Dấu hiệu suy hô hấp',

          'Thở nhanh, rên, co kéo lồng ngực.'

        ),

        dxYesNo(

          'hypoxia',

          'Giảm oxy máu hoặc tím trung tâm'

        ),

        dxYesNo(

          'pphn',

          'Tăng áp động mạch phổi tồn tại'

        ),

        dxYesNo(

          'jaundice',

          'Vàng da trong 24 giờ đầu sau sinh'

        ),

        dxYesNo(

          'neonatalEncephalopathy',

          'Bệnh não sơ sinh'

        ),

        dxYesNo(

          'tempAbnormal',

          'Thân nhiệt dưới 36°C hoặc trên 38°C không do môi trường'

        ),

        dxYesNo(

          'bleeding',

          'Chảy máu bất thường, giảm tiểu cầu hoặc rối loạn đông máu'

        ),

        dxYesNo(

          'glucoseAbnormal',

          'Rối loạn cân bằng glucose máu'

        ),

        dxNumber(

          'baseDeficit',

          'Base deficit',

          'mmol/L',

          -30,

          50

        )

      ]),


      dxSection('5. Đánh giá nhiễm khuẩn khởi phát muộn', [

        dxYesNo(

          'centralLine',

          'Có catheter mạch máu trung tâm'

        ),

        dxYesNo(

          'surgery',

          'Có tiền sử phẫu thuật trong đợt nằm viện'

        ),

        dxYesNo(

          'lateVentilation',

          'Có hỗ trợ thở máy trong đợt nằm viện'

        ),

        dxYesNo(

          'lateSigns',

          'Có dấu hiệu nghi nhiễm khuẩn muộn theo NICE Table 2',

          'Ví dụ giảm đáp ứng, thay đổi bú, thở nhanh ≥ 60 lần/phút, ngừng thở, tăng nhu cầu oxy, nhịp tim ≥ 160 hoặc < 100 kéo dài, nhiệt độ ≥ 38°C hoặc < 36°C không do môi trường.'

        )

      ]),


      dxSection('6. Xét nghiệm và vi sinh', [

        dxNumber(

          'crp',

          'CRP',

          'mg/L'

        ),

        dxSelect(

          'bloodCulture',

          'Kết quả cấy máu',

          [

            ['Chưa có kết quả', 'pending'],

            ['Âm tính', 'negative'],

            ['Dương tính, tác nhân gây bệnh đã xác nhận', 'positive'],

            ['Dương tính, chưa rõ nhiễm thật hay ngoại nhiễm', 'uncertain']

          ]

        ),

        dxYesNo(

          'csfInfection',

          'Có bằng chứng vi sinh xác định nhiễm khuẩn dịch não tủy'

        )

      ])

    ],


    calculate: function(v) {


      // Phân biệt thời điểm khởi phát

      const early =

        v.onset === null

          ? null

          : v.onset < 72;


      const onsetText =

        early === null

          ? 'Chưa xác định thời điểm khởi phát.'

          : early

            ? 'Khởi phát sớm: dưới 72 giờ.'

            : 'Khởi phát muộn: từ 72 giờ.';


      // Vỡ ối kéo dài:
      // Áp dụng cập nhật NICE 2026.

      let prolongedROM = null;

      if (

        v.gestation !== null &&

        v.rom !== null

      ) {

        prolongedROM =

          v.gestation < 37

            ? v.rom > 18

            : v.rom > 24;

      }


      // Dấu hiệu cảnh báo đỏ ở trẻ

      const redFlags = [

        v.apnea,

        v.seizure,

        v.cpr,

        v.ventilation,

        v.shock

      ];


      const redCount =
        dx73Count(redFlags);


      // Yếu tố nguy cơ nhiễm khuẩn sớm

      const risks = [

        v.gbs,

        v.pretermLabour,

        prolongedROM,

        v.maternalSepsis,

        v.chorio

      ];


      // Các dấu hiệu lâm sàng không phải red flag

      const signs = [

        v.behaviour,

        v.tone,

        v.feeding,

        v.intolerance,

        v.heartRate,

        v.respiratory,

        v.hypoxia,

        v.pphn,

        v.jaundice,

        v.neonatalEncephalopathy,

        v.tempAbnormal,

        v.bleeding,

        v.glucoseAbnormal,

        dxCompare(

          v.baseDeficit,

          n => n >= 10

        )

      ];


      const riskCount =
        dx73Count(risks);


      const signCount =
        dx73Count(signs);


      const unknownCount = [

        ...risks,

        ...signs,

        ...redFlags,

        v.twin

      ].filter(
        x => x === null
      ).length;


      const earlySummary = [

        onsetText,

        'Yếu tố nguy cơ đã ghi nhận: ' +
          riskCount + '.',

        'Dấu hiệu lâm sàng đã ghi nhận: ' +
          signCount + '.',

        'Cảnh báo đỏ ở trẻ: ' +
          redCount + '.',

        'Tiêu chí chưa rõ: ' +
          unknownCount + '.'

      ].join('\n');


      // Ưu tiên dấu hiệu nguy hiểm

      if (redCount > 0) {

        return dxResult(

          'Có dấu hiệu nguy hiểm ở trẻ sơ sinh',

          onsetText +

          '\nCảnh báo đỏ: ' + redCount + '.' +

          '\nCần đánh giá và ổn định bệnh nhân khẩn cấp.' +

          '\nKhông chờ hoàn thành phiếu đánh giá nhiễm khuẩn.',

          'danger'

        );

      }


      // Nhiễm khuẩn xác định bằng vi sinh

      if (

        v.bloodCulture === 'positive' ||

        v.csfInfection === true

      ) {

        return dxResult(

          'Có bằng chứng vi sinh xác định nhiễm khuẩn',

          onsetText +

          (v.bloodCulture === 'positive'

            ? '\nCấy máu xác định tác nhân gây bệnh.'

            : '') +

          (v.csfInfection === true

            ? '\nCó bằng chứng nhiễm khuẩn dịch não tủy.'

            : '') +

          '\nCần đánh giá vị trí nhiễm khuẩn, rối loạn chức năng cơ quan và kháng sinh đồ.',

          'warn'

        );

      }


      if (early === null) {

        return dxResult(

          'Cần xác định thời điểm khởi phát',

          'Nhập tuổi sau sinh theo giờ để phân nhánh đánh giá.'

        );

      }


      // NHIỄM KHUẨN KHỞI PHÁT SỚM

      if (early === true) {

        if (

          v.twin === true ||

          riskCount + signCount >= 2

        ) {

          return dxResult(

            'Đạt ngưỡng đánh giá và điều trị nghi nhiễm khuẩn sớm theo NICE',

            earlySummary +

            '\nCó yếu tố nguy cơ cảnh báo đỏ hoặc ít nhất 2 yếu tố nguy cơ/dấu hiệu không phải cảnh báo đỏ.' +

            '\nCần áp dụng quy trình nhiễm khuẩn sơ sinh của cơ sở điều trị.',

            'warn'

          );

        }


        if (riskCount + signCount === 1) {

          return dxResult(

            'Có một yếu tố nguy cơ hoặc dấu hiệu nghi nhiễm khuẩn sớm',

            earlySummary +

            '\nCần nhận định lâm sàng để quyết định xét nghiệm, điều trị hoặc theo dõi.' +

            '\nKhông mặc định trẻ thuộc nhóm nguy cơ thấp khi còn tiêu chí chưa rõ.',

            'warn'

          );

        }


        if (unknownCount > 0) {

          return dxResult(

            'Chưa hoàn tất đánh giá nhiễm khuẩn sớm',

            earlySummary

          );

        }


        return dxResult(

          'Chưa ghi nhận yếu tố nguy cơ hoặc dấu hiệu theo phiếu NICE',

          earlySummary +

          '\nKhông loại trừ nhiễm khuẩn đang tiến triển.'

        );

      }


      // NHIỄM KHUẨN KHỞI PHÁT MUỘN

      const lateRisk = [

        dxCompare(

          v.gestation,

          n => n < 37

        ),

        v.centralLine,

        v.surgery,

        v.lateVentilation

      ];


      const lateRiskCount =
        dx73Count(lateRisk);


      const lateSummary = [

        onsetText,

        'Yếu tố nguy cơ muộn đã ghi nhận: ' +
          lateRiskCount + '.',

        'CRP: ' +
          (v.crp ?? 'Chưa có') +
          ' mg/L.'

      ].join('\n');


      if (

        v.lateSigns === true ||

        v.behaviour === true ||

        v.feeding === true ||

        v.respiratory === true ||

        v.hypoxia === true

      ) {

        return dxResult(

          'Có dấu hiệu nghi nhiễm khuẩn khởi phát muộn',

          lateSummary +

          '\nCần đánh giá lâm sàng, lấy bệnh phẩm và xử trí theo hướng dẫn phù hợp.',

          'warn'

        );

      }


      return dxResult(

        'Chưa xác lập nhiễm khuẩn khởi phát muộn',

        lateSummary +

        '\nKhông sử dụng số lượng yếu tố nguy cơ hoặc CRP đơn độc để chẩn đoán hay loại trừ.'

      );

    },


    references: [

      dxRef(

        'NICE. Neonatal infection: antibiotics for prevention and treatment. NG195. Updated 13 May 2026.',

        'https://www.nice.org.uk/guidance/ng195'

      ),

      dxRef(

        'NICE NG195. Risk factors and clinical indicators: early-onset neonatal infection. Boxes 1–2.',

        'https://www.nice.org.uk/guidance/ng195/chapter/Risk-factors-and-clinical-indicators-early-onset-neonatal-infection'

      ),

      dxRef(

        'NICE NG195. Risk factors and clinical indicators: late-onset neonatal infection. Table 2.',

        'https://www.nice.org.uk/guidance/ng195/chapter/Risk-factors-and-clinical-indicators-late-onset-neonatal-infection'

      )

    ]

  },


  // ========================================
  // 2. BỆNH NÃO THIẾU OXY - THIẾU MÁU
  // HIE / SARNAT CẢI BIÊN / AAP 2026
  // ========================================

  {

    id: 'neonatal-hie',

    title: 'Bệnh não thiếu oxy - thiếu máu cục bộ (HIE)',

    subtitle: 'Sarnat cải biên và đánh giá hạ thân nhiệt',

    categories: [

      'neonatal',

      'neurology',

      'picu'

    ],

    keywords: 'hie sarnat ngat so sinh benh nao thieu oxy ha than nhiet cooling',

    scope:
      'Đánh giá bệnh não sơ sinh và các điều kiện thường dùng khi xem xét hạ thân nhiệt điều trị.',

    note:
      'Bệnh não sơ sinh không đồng nghĩa với HIE. Cần đánh giá căn nguyên thiếu oxy - thiếu máu và loại trừ các nguyên nhân khác. Thuốc an thần, liệt cơ, tuổi thai và tình trạng bệnh có thể ảnh hưởng khám thần kinh. Không sử dụng kết quả tự động để tự bắt đầu hạ thân nhiệt.',


    sections: [


      dxSection('1. Tuổi thai và thời gian sau sinh', [

        dxNumber(

          'gestation',

          'Tuổi thai khi sinh - số tuần tròn',

          'tuần',

          20,

          44,

          true

        ),

        dxNumber(

          'gestationDays',

          'Số ngày lẻ của tuổi thai',

          'ngày',

          0,

          6,

          true

        ),

        dxNumber(

          'hours',

          'Tuổi sau sinh hiện tại',

          'giờ'

        )

      ]),


      dxSection('2. Bằng chứng thiếu oxy quanh sinh', [

        dxYesNo(

          'sentinel',

          'Có biến cố cấp tính quanh sinh',

          'Ví dụ bong rau, sa dây rốn, vỡ tử cung hoặc bất thường tim thai nghiêm trọng.'

        ),

        dxSelect(

          'gasAvailable',

          'Khí máu dây rốn hoặc máu trẻ trong 60 phút đầu',

          [

            ['Có kết quả phù hợp thời điểm', 'yes'],

            ['Không có mẫu khí máu trong thời điểm yêu cầu', 'no']

          ]

        ),

        dxNumber(

          'ph',

          'pH khí máu',

          '',

          6,

          8

        ),

        dxNumber(

          'bd',

          'Base deficit',

          'mmol/L',

          -30,

          50

        ),

        dxNumber(

          'apgar10',

          'Apgar phút thứ 10',

          'điểm',

          0,

          10,

          true

        ),

        dxYesNo(

          'vent10',

          'Cần thông khí hỗ trợ từ lúc sinh và kéo dài ít nhất 10 phút'

        )

      ]),


      dxSection('3. Khám thần kinh - Sarnat cải biên', [


        dx73Sarnat(

          'consciousness',

          'Mức độ ý thức',

          'Tăng tỉnh táo hoặc kích thích',

          'Li bì',

          'Sững sờ hoặc hôn mê'

        ),


        dx73Sarnat(

          'activity',

          'Hoạt động tự phát',

          'Tăng hoặc bất thường nhẹ',

          'Giảm hoạt động',

          'Không có hoạt động tự phát'

        ),


        dx73Sarnat(

          'posture',

          'Tư thế',

          'Gấp nhẹ đầu chi',

          'Gấp đầu chi hoặc duỗi toàn thân',

          'Tư thế mất não'

        ),


        dx73Sarnat(

          'tone',

          'Trương lực cơ',

          'Tăng trương lực nhẹ',

          'Giảm trương lực',

          'Mềm nhẽo'

        ),


        dx73Sarnat(

          'reflex',

          'Phản xạ nguyên thủy',

          'Bú hoặc Moro bất thường nhẹ',

          'Bú yếu hoặc Moro không hoàn toàn',

          'Mất phản xạ bú hoặc Moro'

        ),


        dx73Sarnat(

          'autonomic',

          'Chức năng thần kinh tự chủ',

          'Tăng hoạt giao cảm nhẹ',

          'Co đồng tử, nhịp chậm hoặc thở chu kỳ',

          'Đồng tử bất thường/mất phản xạ, nhịp tim biến thiên hoặc ngừng thở'

        ),


        dxYesNo(

          'seizure',

          'Co giật sơ sinh đã được xác định'

        ),


        dxYesNo(

          'examValid',

          'Khám thần kinh đủ tin cậy để diễn giải',

          'Đã xem xét thuốc an thần, liệt cơ, tuổi thai và các yếu tố gây nhiễu.'

        )

      ]),


      dxSection('4. Điều kiện xem xét điều trị', [

        dxYesNo(

          'hypoxicCause',

          'Căn nguyên thiếu oxy - thiếu máu quanh sinh phù hợp'

        ),

        dxYesNo(

          'alternative',

          'Có nguyên nhân khác giải thích bệnh não',

          'Ví dụ nhiễm khuẩn, xuất huyết nội sọ, rối loạn chuyển hóa hoặc bệnh lý di truyền.'

        ),

        dxYesNo(

          'contraindication',

          'Có chống chỉ định hoặc điều kiện loại trừ theo phác đồ cơ sở'

        ),

        dxYesNo(

          'facility',

          'Có khả năng điều trị tại đơn vị sơ sinh đủ điều kiện',

          'Kiểm soát thân nhiệt, theo dõi thần kinh, hô hấp, tuần hoàn và xét nghiệm.'

        )

      ])

    ],


    calculate: function(v) {


      // Sáu nhóm khám Sarnat

      const domains = [

        ['Ý thức', v.consciousness],

        ['Hoạt động', v.activity],

        ['Tư thế', v.posture],

        ['Trương lực', v.tone],

        ['Phản xạ', v.reflex],

        ['Tự chủ', v.autonomic]

      ];


      const moderate = domains.filter(

        x => x[1] === 2

      ).length;


      const severe = domains.filter(

        x => x[1] === 3

      ).length;


      const mild = domains.filter(

        x => x[1] === 1

      ).length;


      const unknown = domains.filter(

        x => x[1] === null

      ).length;


      const significantCount =

        moderate + severe;


      const significant = dxOr(

        v.seizure,

        dxAtLeast(

          domains.map(

            x => dxCompare(

              x[1],

              n => n >= 2

            )

          ),

          3

        )

      );


      let neuroText =
        'Chưa xác định mức độ bệnh não.';


      if (v.examValid === true) {

        if (significantCount >= 3) {

          if (severe > moderate + unknown) {

            neuroText =
              'Bệnh não mức độ nặng theo các nhóm đã đánh giá.';

          } else if (moderate > severe + unknown) {

            neuroText =
              'Bệnh não mức độ trung bình theo các nhóm đã đánh giá.';

          } else {

            neuroText =
              'Đạt nhóm dấu hiệu bệnh não trung bình/nặng; cần phân độ lâm sàng khi các nhóm không đồng nhất.';

          }

        } else if (v.seizure === true) {

          neuroText =
            'Có co giật sơ sinh; cần đánh giá bệnh não và nguyên nhân co giật.';

        } else if (

          unknown === 0 &&

          v.seizure === false

        ) {

          neuroText =

            significantCount === 0 && mild === 0

              ? 'Chưa ghi nhận bất thường trong sáu nhóm khám.'

              : 'Có bất thường thần kinh nhưng chưa đạt ngưỡng ≥ 3 nhóm trung bình/nặng.';

        }

      }


      const neuroSummary = [

        neuroText,

        'Nhóm mức nhẹ: ' + mild + '.',

        'Nhóm mức trung bình: ' +
          moderate + '.',

        'Nhóm mức nặng: ' +
          severe + '.',

        'Nhóm chưa đánh giá: ' +
          unknown + '.'

      ].join('\n');


      // Kiểm tra tính nhất quán của khí máu

      if (

        v.gasAvailable === 'no' &&

        (v.ph !== null || v.bd !== null)

      ) {

        return dxResult(

          'Dữ liệu khí máu chưa nhất quán',

          neuroSummary +

          '\nĐã chọn không có khí máu phù hợp thời điểm nhưng vẫn nhập giá trị pH hoặc base deficit.',

          'warn'

        );

      }


      // Nhánh khí máu nặng:
      // pH ≤ 7,00 hoặc BD ≥ 16.

      const severeGas =

        v.gasAvailable === 'yes'

          ? dxOr(

              dxCompare(

                v.ph,

                n => n <= 7.00

              ),

              dxCompare(

                v.bd,

                n => n >= 16

              )

            )

          : v.gasAvailable === 'no'

            ? false

            : null;


      // Nhánh khí máu giới hạn:
      // pH 7,01 - 7,15
      // hoặc BD 10 đến dưới 16.

      const borderlineGas =

        v.gasAvailable === 'no'

          ? true

          : v.gasAvailable === 'yes'

            ? dxOr(

                dxCompare(

                  v.ph,

                  n => n > 7.00 && n <= 7.15

                ),

                dxCompare(

                  v.bd,

                  n => n >= 10 && n < 16

                )

              )

            : null;


      const resuscitation = dxOr(

        dxCompare(

          v.apgar10,

          n => n <= 5

        ),

        v.vent10

      );


      const perinatal = dxOr(

        severeGas,

        dxAnd(

          borderlineGas,

          v.sentinel,

          resuscitation

        )

      );


      // Tuổi thai nhóm bằng chứng mạnh nhất

      const gestationEligible = dxCompare(

        v.gestation,

        n => n >= 36

      );


      const ageEligible = dxCompare(

        v.hours,

        n => n <= 6

      );


      const coolingCriteria = dxAnd(

        gestationEligible,

        ageEligible,

        perinatal,

        significant,

        v.examValid

      );


      const summary = [

        neuroSummary,

        '',

        'Bằng chứng thiếu oxy quanh sinh: ' +

          (perinatal === true

            ? 'Đạt nhóm tiêu chí đánh giá.'

            : perinatal === false

              ? 'Chưa đạt.'

              : 'Chưa rõ.'),

        'Tuổi thai ≥ 36 tuần: ' +

          (gestationEligible === true

            ? 'Có'

            : gestationEligible === false

              ? 'Không'

              : 'Chưa rõ'),

        'Tuổi sau sinh ≤ 6 giờ: ' +

          (ageEligible === true

            ? 'Có'

            : ageEligible === false

              ? 'Không'

              : 'Chưa rõ')

      ].join('\n');


      // Cảnh báo căn nguyên hoặc chống chỉ định

      if (

        v.alternative === true ||

        v.contraindication === true

      ) {

        return dxResult(

          'Cần đánh giá chuyên khoa trước quyết định hạ thân nhiệt',

          summary +

          '\nCó căn nguyên thay thế hoặc điều kiện loại trừ đã ghi nhận.',

          'warn'

        );

      }


      if (

        v.hours !== null &&

        v.hours > 6 &&

        v.hours <= 24

      ) {

        return dxResult(

          'Ngoài cửa sổ điều trị chuẩn 6 giờ',

          summary +

          '\nTrường hợp 6–24 giờ cần hội chẩn cá thể hóa theo AAP 2026; bằng chứng lợi ích còn hạn chế.',

          'warn'

        );

      }


      if (

        v.gestation !== null &&

        v.gestation === 35

      ) {

        return dxResult(

          'Tuổi thai 35 tuần - cần hội chẩn cá thể hóa',

          summary +

          '\nKhông áp dụng tự động tiêu chuẩn điều trị thường quy của nhóm ≥ 36 tuần.',

          'warn'

        );

      }


      if (coolingCriteria === true) {

        const additionalReady = dxAnd(

          v.hypoxicCause,

          v.alternative === null

            ? null

            : !v.alternative,

          v.contraindication === null

            ? null

            : !v.contraindication,

          v.facility

        );


        return dxResult(

          'Đạt nhóm tiêu chí sàng lọc xem xét hạ thân nhiệt',

          summary +

          (additionalReady === true

            ? '\nCác điều kiện bổ sung đã được xác nhận.'

            : '\nChưa xác nhận đầy đủ căn nguyên, chống chỉ định hoặc điều kiện điều trị.') +

          '\nCần hội chẩn đơn vị sơ sinh có năng lực điều trị.' +

          '\nĐây không phải chỉ định tự động bắt đầu hạ thân nhiệt.',

          'danger'

        );

      }


      if (significant === true) {

        return dxResult(

          'Có dấu hiệu bệnh não trung bình/nặng hoặc co giật',

          summary +

          '\nChưa xác lập đầy đủ điều kiện hạ thân nhiệt; cần đánh giá chuyên khoa khẩn trương.',

          'danger'

        );

      }


      return dxResult(

        coolingCriteria === null

          ? 'Chưa đủ dữ liệu đánh giá HIE'

          : 'Chưa đạt nhóm tiêu chí hạ thân nhiệt thường quy',

        summary +

        '\nCần khám thần kinh nối tiếp và đánh giá căn nguyên bệnh não.'

      );

    },


    references: [

      dxRef(

        'American Academy of Pediatrics. Therapeutic Hypothermia for Neonatal Hypoxic-Ischemic Encephalopathy: Clinical Report. Pediatrics. 2026;157(2):e2025073627. Table 1, Figure 1 and Table 2.',

        'https://doi.org/10.1542/peds.2025-073627'

      ),

      dxRef(

        'Shankaran S et al. Whole-body hypothermia for neonates with hypoxic-ischemic encephalopathy. N Engl J Med. 2005;353:1574–1584.',

        'https://doi.org/10.1056/NEJMoa051966'

      ),

      dxRef(

        'Neonatal Life Support: 2025 ILCOR Consensus on Science With Treatment Recommendations. Section on therapeutic hypothermia in limited-resource settings.',

        'https://publications.aap.org/pediatrics/article/157/1/e2025074766/205238/Neonatal-Life-Support-2025-International-Liaison'

      )

    ]

  },


  // ========================================
  // 3. VIÊM RUỘT HOẠI TỬ - NEC
  // MODIFIED BELL
  // ========================================

  {

    id: 'nec',

    title: 'Viêm ruột hoại tử sơ sinh (NEC)',

    subtitle: 'Phân giai đoạn Modified Bell',

    categories: [

      'neonatal',

      'gastroenterology',

      'picu'

    ],

    keywords: 'nec viem ruot hoai tu bell pneumatosis hoi tinh mach cua thung ruot',

    scope:
      'Trẻ sơ sinh nghi ngờ viêm ruột hoại tử.',

    note:
      'Modified Bell kết hợp dấu hiệu toàn thân, tiêu hóa, xét nghiệm và hình ảnh. Cần phân biệt thủng ruột tự phát, tắc ruột và các nguyên nhân đi ngoài máu khác. Phân giai đoạn tự động chỉ là mức gợi ý dựa trên dữ liệu nhập.',


    sections: [


      dxSection('1. Bệnh cảnh lâm sàng', [

        dxYesNo(

          'suspected',

          'Bệnh cảnh nghi ngờ NEC trên lâm sàng'

        ),

        dxYesNo(

          'alternative',

          'Có nguyên nhân khác giải thích tổn thương ruột',

          'Ví dụ thủng ruột tự phát, xoắn ruột hoặc bệnh lý ngoại khoa khác.'

        ),

        dxYesNo(

          'temperature',

          'Thân nhiệt không ổn định'

        ),

        dxYesNo(

          'apnea',

          'Ngừng thở hoặc nhịp tim chậm'

        ),

        dxYesNo(

          'lethargy',

          'Li bì'

        )

      ]),


      dxSection('2. Biểu hiện tiêu hóa', [

        dxYesNo(

          'residual',

          'Tăng dịch tồn dư dạ dày hoặc không dung nạp thức ăn'

        ),

        dxYesNo(

          'distension',

          'Chướng bụng'

        ),

        dxYesNo(

          'vomiting',

          'Nôn'

        ),

        dxYesNo(

          'occultBlood',

          'Máu ẩn trong phân'

        ),

        dxYesNo(

          'grossBlood',

          'Máu đại thể trong phân'

        ),

        dxYesNo(

          'absentBowel',

          'Mất nhu động ruột'

        ),

        dxYesNo(

          'tenderness',

          'Ấn đau thành bụng rõ'

        ),

        dxYesNo(

          'cellulitis',

          'Viêm hoặc đỏ thành bụng, hoặc khối vùng hố chậu phải'

        ),

        dxYesNo(

          'peritonitis',

          'Dấu hiệu viêm phúc mạc hoặc tổn thương bụng rất nặng'

        )

      ]),


      dxSection('3. Xét nghiệm và dấu hiệu toàn thân nặng', [

        dxYesNo(

          'mildAcidosis',

          'Có toan chuyển hóa mức độ nhẹ'

        ),

        dxYesNo(

          'thrombocytopenia',

          'Giảm tiểu cầu'

        ),

        dxYesNo(

          'hypotension',

          'Tụt huyết áp hoặc sốc'

        ),

        dxYesNo(

          'severeApnea',

          'Ngừng thở nặng hoặc suy hô hấp nghiêm trọng'

        ),

        dxYesNo(

          'mixedAcidosis',

          'Toan chuyển hóa kết hợp toan hô hấp'

        ),

        dxYesNo(

          'dic',

          'Đông máu nội mạch lan tỏa'

        ),

        dxYesNo(

          'neutropenia',

          'Giảm bạch cầu trung tính'

        )

      ]),


      dxSection('4. Hình ảnh học', [

        dxYesNo(

          'imaging',

          'Đã có đánh giá hình ảnh học phù hợp'

        ),

        dxYesNo(

          'ileus',

          'Giãn quai ruột hoặc liệt ruột trên hình ảnh'

        ),

        dxYesNo(

          'pneumatosis',

          'Khí trong thành ruột (pneumatosis intestinalis)'

        ),

        dxYesNo(

          'portalGas',

          'Khí tĩnh mạch cửa'

        ),

        dxYesNo(

          'ascites',

          'Dịch ổ bụng bất thường phù hợp bệnh cảnh'

        ),

        dxYesNo(

          'freeAir',

          'Tràn khí phúc mạc hoặc bằng chứng thủng ruột'

        )

      ])

    ],


    calculate: function(v) {


      const systemic = dxOr(

        v.temperature,

        v.apnea,

        v.lethargy

      );


      const gastrointestinal = dxOr(

        v.residual,

        v.distension,

        v.vomiting,

        v.occultBlood,

        v.grossBlood,

        v.absentBowel,

        v.tenderness,

        v.cellulitis,

        v.peritonitis

      );


      const specificImaging = dxOr(

        v.pneumatosis,

        v.portalGas

      );


      const stage2Support = dxOr(

        v.mildAcidosis,

        v.thrombocytopenia,

        v.cellulitis,

        v.tenderness,

        v.portalGas,

        v.ascites

      );


      const severeSystemic = dxOr(

        v.hypotension,

        v.severeApnea,

        v.mixedAcidosis,

        v.dic,

        v.neutropenia

      );


      const summary = [

        'Dấu hiệu toàn thân: ' +

          dx72Status(systemic),

        'Biểu hiện tiêu hóa: ' +

          dx72Status(gastrointestinal),

        'Khí trong thành ruột hoặc tĩnh mạch cửa: ' +

          dx72Status(specificImaging),

        'Dấu hiệu toàn thân nặng: ' +

          dx72Status(severeSystemic),

        'Thủng ruột: ' +

          dx72Status(v.freeAir)

      ].join('\n');


      // Ưu tiên cấp cứu ngoại khoa

      if (v.freeAir === true) {

        if (

          v.suspected === true &&

          specificImaging === true &&

          v.alternative === false

        ) {

          return dxResult(

            'Gợi ý NEC giai đoạn IIIB - có thủng ruột',

            summary +

            '\nCần hội chẩn ngoại khoa khẩn cấp và xác nhận toàn bộ bệnh cảnh.',

            'danger'

          );

        }


        return dxResult(

          'Có dấu hiệu thủng ruột - cần đánh giá ngoại khoa khẩn cấp',

          summary +

          '\nChưa đủ căn cứ tự quy kết thủng ruột do NEC.' +

          '\nCần phân biệt NEC IIIB với thủng ruột tự phát.',

          'danger'

        );

      }


      if (v.alternative === true) {

        return dxResult(

          'Cần đánh giá chẩn đoán phân biệt',

          summary +

          '\nKhông tự động phân giai đoạn NEC khi có căn nguyên thay thế đã ghi nhận.',

          'warn'

        );

      }


      if (

        v.suspected !== true ||

        v.imaging !== true

      ) {

        return dxResult(

          severeSystemic === true ||

          v.peritonitis === true

            ? 'Có dấu hiệu bệnh lý ruột nặng'

            : 'Chưa đủ dữ liệu phân giai đoạn NEC',

          summary +

          '\nCần xác nhận bệnh cảnh lâm sàng và hình ảnh học.',

          severeSystemic === true ||

          v.peritonitis === true

            ? 'danger'

            : 'neutral'

        );

      }


      // NEC tiến triển nặng

      if (

        specificImaging === true &&

        severeSystemic === true &&

        v.peritonitis === true

      ) {

        return dxResult(

          v.freeAir === false

            ? 'Gợi ý NEC giai đoạn IIIA'

            : 'Gợi ý NEC giai đoạn III - chưa rõ thủng ruột',

          summary +

          '\nCó tổn thương ruột đặc hiệu kết hợp bệnh cảnh toàn thân và ổ bụng nặng.' +

          '\nCần đánh giá ngoại khoa khẩn trương.',

          'danger'

        );

      }


      // NEC xác định về mặt hình ảnh

      if (specificImaging === true) {

        const advancedUnknown =

          v.freeAir === null ||

          severeSystemic === null ||

          severeSystemic === true ||

          v.peritonitis === null ||

          v.peritonitis === true;


        if (stage2Support === true) {

          return dxResult(

            'Gợi ý NEC giai đoạn IIB' +

            (advancedUnknown

              ? ' (mức ghi nhận)'

              : ''),

            summary +

            '\nCó tổn thương hình ảnh đặc hiệu và dấu hiệu hỗ trợ mức độ trung bình.' +

            '\nCần đối chiếu toàn bộ tiêu chí Modified Bell.',

            advancedUnknown

              ? 'danger'

              : 'warn'

          );

        }


        return dxResult(

          'Gợi ý NEC giai đoạn IIA' +

          (stage2Support === null ||
           advancedUnknown

            ? ' (chưa loại trừ mức cao hơn)'

            : ''),

          summary,

          'warn'

        );

      }


      // NEC nghi ngờ

      if (gastrointestinal === true) {

        const stage1 =

          v.grossBlood === true

            ? 'IB'

            : v.grossBlood === false

              ? 'IA'

              : 'I';


        return dxResult(

          'Gợi ý NEC giai đoạn ' + stage1 +

          (specificImaging !== false ||
           v.freeAir !== false ||
           severeSystemic !== false

            ? ' (phân độ tạm thời)'

            : ''),

          summary +

          '\nChưa xác lập đầy đủ tổn thương hình ảnh đặc hiệu.' +

          '\nCần đánh giá lại theo diễn biến.',

          severeSystemic === true ||

          v.peritonitis === true

            ? 'danger'

            : 'warn'

        );

      }


      return dxResult(

        'Chưa xác định được giai đoạn NEC',

        summary +

        '\nKhông loại trừ NEC sớm khi chưa đủ dấu hiệu hoặc hình ảnh.'

      );

    },


    references: [

      dxRef(

        'Walsh MC, Kliegman RM. Necrotizing enterocolitis: treatment based on staging criteria. Pediatr Clin North Am. 1986;33:179–201.',

        'https://pubmed.ncbi.nlm.nih.gov/?term=Walsh+Kliegman+necrotizing+enterocolitis+treatment+based+on+staging+criteria'

      ),

      dxRef(

        'Turkish Neonatal Society Necrotizing Enterocolitis Diagnosis, Treatment and Prevention Guidelines. Table 3: Modified Bell staging criteria.',

        'https://pmc.ncbi.nlm.nih.gov/articles/PMC8848581/'

      )

    ]

  },


  // ========================================
  // 4. CMV BẨM SINH
  // ECCI 2024 / AAP 2026
  // ========================================

  {

    id: 'congenital-cmv',

    title: 'Nhiễm CMV bẩm sinh (cCMV)',

    subtitle: 'Chẩn đoán ECCI 2024 và AAP 2026',

    categories: [

      'neonatal',

      'infectious',

      'neurology'

    ],

    keywords: 'cmv bam sinh ccmv cytomegalovirus pcr nuoc tieu nuoc bot giam thinh luc',

    scope:
      'Trẻ nghi ngờ nhiễm CMV bẩm sinh hoặc cần phân loại biểu hiện sau khi xác định nhiễm.',

    note:
      'Ưu tiên xét nghiệm PCR nước tiểu trong 21 ngày đầu sau sinh. PCR nước bọt dương tính cần xác nhận bằng nước tiểu lấy trong cửa sổ thời gian thích hợp. IgG hoặc IgM không đủ để xác định nhiễm CMV bẩm sinh. DBS âm tính không loại trừ cCMV.',


    sections: [


      dxSection('1. Xét nghiệm xác định nhiễm bẩm sinh', [

        dxYesNo(

          'prenatal',

          'Đã xác nhận nhiễm CMV thai nhi trước sinh',

          'Ví dụ PCR dịch ối phù hợp, được chuyên gia xác nhận.'

        ),

        dxNumber(

          'urineAge',

          'Tuổi trẻ lúc lấy mẫu nước tiểu',

          'ngày'

        ),

        dxSelect(

          'urinePCR',

          'CMV PCR nước tiểu',

          [

            ['Dương tính', 'positive'],

            ['Âm tính', 'negative'],

            ['Chưa thực hiện/chưa có kết quả', 'pending']

          ]

        ),

        dxNumber(

          'salivaAge',

          'Tuổi trẻ lúc lấy mẫu nước bọt',

          'ngày'

        ),

        dxSelect(

          'salivaPCR',

          'CMV PCR nước bọt',

          [

            ['Dương tính', 'positive'],

            ['Âm tính', 'negative'],

            ['Chưa thực hiện/chưa có kết quả', 'pending']

          ]

        ),

        dxYesNo(

          'dbs',

          'CMV PCR dương tính trên mẫu máu gót chân lưu từ giai đoạn sơ sinh sớm',

          'Chỉ chọn Có khi nguồn gốc, thời điểm và kết quả mẫu đã được xác nhận.'

        )

      ]),


      dxSection('2. Biểu hiện thần kinh và giác quan', [

        dxYesNo(

          'microcephaly',

          'Đầu nhỏ phù hợp tổn thương do CMV'

        ),

        dxYesNo(

          'neurologic',

          'Co giật hoặc bất thường thần kinh liên quan CMV'

        ),

        dxYesNo(

          'brainImaging',

          'Hình ảnh hệ thần kinh trung ương bất thường liên quan CMV',

          'Ví dụ vôi hóa nội sọ, giãn não thất, tổn thương chất trắng hoặc bất thường phát triển vỏ não.'

        ),

        dxYesNo(

          'chorioretinitis',

          'Viêm màng mạch - võng mạc hoặc tổn thương mắt liên quan CMV'

        ),

        dxYesNo(

          'hearing',

          'Giảm thính lực tiếp nhận thần kinh đã xác nhận',

          'Không đồng nhất với sàng lọc thính lực không đạt.'

        ),

        dxYesNo(

          'hearingScreen',

          'Không đạt sàng lọc thính lực sơ sinh'

        )

      ]),


      dxSection('3. Biểu hiện ngoài thần kinh', [

        dxYesNo(

          'growth',

          'Hạn chế tăng trưởng trong tử cung hoặc nhỏ so với tuổi thai'

        ),

        dxYesNo(

          'petechiae',

          'Chấm xuất huyết hoặc ban xuất huyết liên quan CMV'

        ),

        dxYesNo(

          'hepatospleno',

          'Gan to hoặc lách to liên quan CMV'

        ),

        dxYesNo(

          'platelet',

          'Giảm tiểu cầu liên quan CMV'

        ),

        dxYesNo(

          'hepatitis',

          'Viêm gan hoặc tăng men gan liên quan CMV'

        ),

        dxYesNo(

          'cholestasis',

          'Tăng bilirubin trực tiếp hoặc ứ mật liên quan CMV'

        ),

        dxYesNo(

          'severeOrgan',

          'Tổn thương cơ quan nặng hoặc bệnh đa cơ quan do CMV'

        )

      ]),


      dxSection('4. Hoàn tất đánh giá ban đầu', [

        dxYesNo(

          'physicalDone',

          'Đã hoàn tất khám lâm sàng và nhân trắc'

        ),

        dxYesNo(

          'bloodDone',

          'Đã đánh giá công thức máu, men gan và bilirubin'

        ),

        dxYesNo(

          'audioDone',

          'Đã hoàn tất đánh giá thính lực chẩn đoán'

        ),

        dxYesNo(

          'eyeDone',

          'Đã đánh giá mắt phù hợp'

        ),

        dxYesNo(

          'imagingDone',

          'Đã hoàn tất đánh giá hình ảnh thần kinh theo chỉ định'

        )

      ])

    ],


    calculate: function(v) {


      // Kiểm tra thời điểm lấy bệnh phẩm

      const earlyUrine = dxAnd(

        dxCompare(

          v.urineAge,

          n => n <= 21

        ),

        v.urinePCR === null ||

        v.urinePCR === 'pending'

          ? null

          : v.urinePCR === 'positive'

      );


      const earlySaliva = dxAnd(

        dxCompare(

          v.salivaAge,

          n => n <= 21

        ),

        v.salivaPCR === null ||

        v.salivaPCR === 'pending'

          ? null

          : v.salivaPCR === 'positive'

      );


      const confirmed = dxOr(

        earlyUrine,

        v.prenatal,

        v.dbs

      );


      // Nhóm dấu hiệu thần kinh/mắt

      const cns = dxOr(

        v.microcephaly,

        v.neurologic,

        v.brainImaging,

        v.chorioretinitis

      );


      // Nhóm biểu hiện ngoài thần kinh

      const systemic = [

        v.growth,

        v.petechiae,

        v.hepatospleno,

        v.platelet,

        v.hepatitis,

        v.cholestasis,

        v.severeOrgan

      ];


      const systemicPositive =

        systemic.filter(

          x => x === true

        ).length;


      const systemicDisease =
        dxOr(...systemic);


      const assessmentDone = dxAnd(

        v.physicalDone,

        v.bloodDone,

        v.audioDone,

        v.eyeDone,

        v.imagingDone

      );


      const summary = [

        'Bằng chứng nước tiểu trong cửa sổ chẩn đoán: ' +

          dx72Status(earlyUrine),

        'PCR nước bọt dương tính sớm: ' +

          dx72Status(earlySaliva),

        'Tổn thương thần kinh/mắt: ' +

          dx72Status(cns),

        'Giảm thính lực đã xác nhận: ' +

          dx72Status(v.hearing),

        'Biểu hiện ngoài thần kinh ghi nhận: ' +

          systemicPositive + '.'

      ].join('\n');


      // Kết quả xét nghiệm cần đối chiếu

      if (

        confirmed === true &&

        v.urinePCR === 'negative' &&

        v.urineAge !== null &&

        v.urineAge <= 21

      ) {

        return dxResult(

          'Kết quả xác định CMV chưa tương đồng',

          summary +

          '\nCần kiểm tra lại bệnh phẩm, phương pháp xét nghiệm và kết quả trước sinh hoặc DBS.',

          'warn'

        );

      }


      // Phân loại nhiễm CMV đã xác định

      if (confirmed === true) {


        if (

          cns === true ||

          v.severeOrgan === true

        ) {

          return dxResult(

            'CMV bẩm sinh có tổn thương cơ quan quan trọng',

            summary +

            '\nCó tổn thương thần kinh, mắt hoặc bệnh cơ quan nặng.' +

            '\nCần đánh giá chuyên khoa về mức độ bệnh và khả năng điều trị kháng virus.',

            'warn'

          );

        }


        if (

          v.hearing === true &&

          cns === false &&

          systemicDisease === false &&

          assessmentDone === true

        ) {

          return dxResult(

            'CMV bẩm sinh với giảm thính lực đơn độc',

            summary +

            '\nCần đánh giá chuyên khoa truyền nhiễm và thính học về điều trị và theo dõi.',

            'warn'

          );

        }


        if (systemicDisease === true) {

          return dxResult(

            'CMV bẩm sinh có biểu hiện ngoài thần kinh',

            summary +

            '\nCần xác định mức độ, tính kéo dài và mức độ liên quan CMV của từng tổn thương.' +

            '\nChưa tự phân loại nhẹ hoặc nặng chỉ bằng số dấu hiệu.',

            'warn'

          );

        }


        if (

          v.hearing === true ||

          v.hearingScreen === true

        ) {

          return dxResult(

            'CMV bẩm sinh - cần hoàn tất đánh giá thính lực và tổn thương khác',

            summary,

            'warn'

          );

        }


        if (

          assessmentDone === true &&

          cns === false &&

          v.hearing === false &&

          systemicDisease === false &&

          v.hearingScreen !== true

        ) {

          return dxResult(

            'CMV bẩm sinh chưa ghi nhận triệu chứng sau đánh giá',

            summary +

            '\nVẫn cần theo dõi thính lực và phát triển theo khuyến cáo.',

            'neutral'

          );

        }


        return dxResult(

          'Đã xác lập nhiễm CMV bẩm sinh - chưa phân loại đầy đủ biểu hiện',

          summary +

          '\nCần hoàn tất khám, xét nghiệm, thính lực và đánh giá hình ảnh theo chỉ định.',

          'warn'

        );

      }


      // Nước bọt dương tính cần xác nhận

      if (earlySaliva === true) {

        return dxResult(

          'Sàng lọc CMV dương tính - cần xác nhận',

          summary +

          '\nCần PCR nước tiểu lấy trong cửa sổ chẩn đoán, nếu còn phù hợp thời gian.' +

          '\nKhông tự xác định cCMV chỉ từ PCR nước bọt dương tính.',

          'warn'

        );

      }


      // PCR dương tính sau cửa sổ chẩn đoán

      const latePositive = dxOr(

        dxAnd(

          dxCompare(

            v.urineAge,

            n => n > 21

          ),

          v.urinePCR === 'positive'

        ),

        dxAnd(

          dxCompare(

            v.salivaAge,

            n => n > 21

          ),

          v.salivaPCR === 'positive'

        )

      );


      if (latePositive === true) {

        return dxResult(

          'Phát hiện CMV sau cửa sổ chẩn đoán bẩm sinh',

          summary +

          '\nChưa phân biệt được nhiễm bẩm sinh và nhiễm sau sinh.' +

          '\nCân nhắc xét nghiệm mẫu DBS lưu từ lúc sinh nếu có.',

          'warn'

        );

      }


      if (

        v.urinePCR === 'negative' &&

        v.urineAge !== null &&

        v.urineAge <= 21

      ) {

        return dxResult(

          'PCR nước tiểu âm tính trong cửa sổ chẩn đoán',

          summary +

          '\nChưa có bằng chứng xác nhận cCMV. Nếu nghi ngờ cao, cần kiểm tra chất lượng mẫu và đánh giá chuyên khoa.'

        );

      }


      return dxResult(

        'Chưa đủ bằng chứng xác định CMV bẩm sinh',

        summary +

        '\nCần đánh giá thời điểm lấy mẫu và xét nghiệm vi sinh phù hợp.'

      );

    },


    references: [

      dxRef(

        'European Congenital Cytomegalovirus Initiative (ECCI). Consensus recommendation for prenatal, neonatal and postnatal management of congenital cytomegalovirus infection. Lancet Reg Health Eur. 2024.',

        'https://pmc.ncbi.nlm.nih.gov/articles/PMC10999471/'

      ),

      dxRef(

        'American Academy of Pediatrics. Care of the Infant With Congenital Cytomegalovirus Infection: Clinical Report. Pediatrics. 2026;158(4):e2026078595.',

        'https://doi.org/10.1542/peds.2026-078595'

      ),

      dxRef(

        'CDC. Clinical Overview of CMV and Congenital CMV.',

        'https://www.cdc.gov/cytomegalovirus/hcp/clinical-overview/'

      )

    ]

  }

);

// ==========================================
// KẾT THÚC DỮ LIỆU v0.7.3
// ==========================================

// ==========================================
// v0.7.4 - HOÀN THIỆN THƯ VIỆN CHẨN ĐOÁN
// ==========================================


// ==========================================
// HÀM HỖ TRỢ v0.7.4
// ==========================================

// Phủ định logic ba trạng thái

function dx74Not(value) {
  return value === null ? null : !value;
}


// Tóm tắt các tiêu chí

function dx74Summary(criteria) {

  return criteria.map(([name, value]) =>

    name + ': ' + dx72Status(value)

  ).join('\n');

}


// Đếm tiêu chí dương tính

function dx74Count(values) {

  return values.filter(
    x => x === true
  ).length;

}


// ==========================================
// BỔ SUNG 4 BỆNH LÝ
// ==========================================

DATA_CHAN_DOAN.push(


  // ========================================
  // 1. THẤP TIM CẤP
  // JONES 2015 / WHO 2024
  // ========================================

  {

    id: 'acute-rheumatic-fever',

    title: 'Thấp tim cấp (Acute Rheumatic Fever)',

    subtitle: 'Tiêu chuẩn Jones cải biên 2015',

    categories: [
      'cardiology',
      'infectious',
      'immunology'
    ],

    keywords: 'thap tim rheumatic fever jones lien cau aso aslo carditis',

    scope:
      'Trẻ nghi thấp tim cấp lần đầu hoặc tái phát. Áp dụng ngưỡng Jones 2015 theo nhóm nguy cơ dịch tễ.',

    note:
      'Không tính trùng biểu hiện khớp vào tiêu chuẩn chính và phụ. Không tính PR kéo dài khi viêm tim đã được tính là tiêu chuẩn chính. Siêu âm tim Doppler được khuyến nghị ở mọi trường hợp nghi ngờ. Múa giật Sydenham hoặc viêm tim tiến triển âm thầm có thể là ngoại lệ của tổ hợp Jones thông thường.',


    sections: [


      dxSection('1. Phân nhóm bệnh nhân', [

        dxSelect(

          'risk',

          'Nhóm nguy cơ dịch tễ',

          [

            ['Nguy cơ thấp', 'low'],

            ['Nguy cơ trung bình hoặc cao', 'high']

          ],

          'Nhóm nguy cơ thấp: tỷ lệ thấp tim cấp ≤ 2/100.000 trẻ tuổi học đường mỗi năm hoặc tỷ lệ bệnh tim do thấp ≤ 1/1.000 dân. Nếu không xác định rõ thuộc nhóm thấp, xem xét nhóm trung bình/cao.'

        ),

        dxSelect(

          'episode',

          'Đợt bệnh',

          [

            ['Đợt thấp tim đầu tiên', 'initial'],

            ['Tái phát trên bệnh nhân có tiền sử thấp tim hoặc bệnh tim do thấp', 'recurrent']

          ]

        ),

        dxYesNo(

          'excluded',

          'Đã loại trừ hợp lý các nguyên nhân phù hợp hơn',

          'Ví dụ viêm khớp nhiễm khuẩn, viêm nội tâm mạc, bệnh tự miễn hoặc viêm cơ tim.'

        )

      ]),


      dxSection('2. Bằng chứng nhiễm liên cầu nhóm A trước đó', [

        dxYesNo(

          'culture',

          'Cấy họng dương tính với liên cầu nhóm A'

        ),

        dxYesNo(

          'rapid',

          'Test kháng nguyên liên cầu nhóm A dương tính'

        ),

        dxYesNo(

          'antibody',

          'ASO hoặc anti-DNase B tăng hoặc tăng dần',

          'Đánh giá theo giới hạn bình thường của tuổi và quần thể; không dùng một ngưỡng ASO cố định cho mọi bệnh nhân.'

        )

      ]),


      dxSection('3. Biểu hiện chính', [

        dxYesNo(

          'carditis',

          'Viêm tim lâm sàng hoặc dưới lâm sàng',

          'Bao gồm viêm van tim được xác định bằng siêu âm Doppler theo tiêu chuẩn.'

        ),

        dxSelect(

          'joint',

          'Biểu hiện khớp',

          [

            ['Không có biểu hiện khớp', 'none'],

            ['Viêm nhiều khớp', 'polyarthritis'],

            ['Viêm một khớp', 'monoarthritis'],

            ['Đau nhiều khớp', 'polyarthralgia'],

            ['Đau một khớp', 'monoarthralgia']

          ],

          'Chọn biểu hiện phù hợp nhất sau đánh giá nguyên nhân khác. Chỉ tính tối đa một tiêu chí khớp.'

        ),

        dxYesNo(

          'chorea',

          'Múa giật Sydenham'

        ),

        dxYesNo(

          'erythema',

          'Ban vòng (erythema marginatum)'

        ),

        dxYesNo(

          'nodules',

          'Hạt dưới da'

        )

      ]),


      dxSection('4. Biểu hiện phụ', [

        dxNumber(

          'temperature',

          'Nhiệt độ cao nhất đã ghi nhận',

          '°C',

          30,

          45

        ),

        dxNumber(

          'esr',

          'Máu lắng cao nhất',

          'mm/giờ'

        ),

        dxNumber(

          'crp',

          'CRP',

          'mg/L'

        ),

        dxYesNo(

          'crpAboveULN',

          'CRP cao hơn giới hạn bình thường của phòng xét nghiệm'

        ),

        dxYesNo(

          'pr',

          'Khoảng PR kéo dài so với tuổi'

        )

      ]),


      dxSection('5. Ngoại lệ cần đánh giá chuyên khoa', [

        dxYesNo(

          'indolentCarditis',

          'Nghi viêm tim do thấp tiến triển âm thầm'

        )

      ])

    ],


    calculate: function(v) {


      // Bằng chứng nhiễm liên cầu trước đó

      const gas = dxOr(

        v.culture,

        v.rapid,

        v.antibody

      );


      if (v.risk === null) {

        return dxResult(

          'Cần chọn nhóm nguy cơ',

          'Các tiêu chí khớp, sốt và máu lắng phụ thuộc nhóm nguy cơ dịch tễ.'

        );

      }


      const highRisk =
        v.risk === 'high';


      // Phân loại biểu hiện khớp

      let jointMajor = null;

      let jointMinor = null;


      if (v.joint !== null) {

        jointMajor = highRisk

          ? [

              'monoarthritis',

              'polyarthritis',

              'polyarthralgia'

            ].includes(v.joint)

          : v.joint === 'polyarthritis';


        jointMinor = highRisk

          ? v.joint === 'monoarthralgia'

          : v.joint === 'polyarthralgia';

      }


      // Không tính đau nhiều khớp là tiêu chí
      // chính nếu chưa đánh giá nguyên nhân khác.

      if (

        highRisk &&

        v.joint === 'polyarthralgia'

      ) {

        jointMajor = v.excluded;

      }


      // Tiêu chí sốt theo Jones 2015

      const fever = dxCompare(

        v.temperature,

        n => n >= (highRisk ? 38 : 38.5)

      );


      // Chỉ số viêm: tính tối đa một tiêu chí

      const inflammation = dxOr(

        dxCompare(

          v.esr,

          n => n >= (highRisk ? 30 : 60)

        ),

        dxAnd(

          dxCompare(

            v.crp,

            n => n >= 30

          ),

          v.crpAboveULN

        )

      );


      // PR không tính nếu đã có viêm tim

      const prolongedPR = dxAnd(

        v.pr,

        dx74Not(v.carditis)

      );


      const major = [

        ['Viêm tim', v.carditis],

        ['Biểu hiện khớp chính', jointMajor],

        ['Múa giật Sydenham', v.chorea],

        ['Ban vòng', v.erythema],

        ['Hạt dưới da', v.nodules]

      ];


      const minor = [

        ['Biểu hiện khớp phụ', jointMinor],

        ['Sốt', fever],

        ['Tăng chỉ số viêm', inflammation],

        ['PR kéo dài', prolongedPR]

      ];


      const majorValues =
        major.map(x => x[1]);

      const minorValues =
        minor.map(x => x[1]);


      const m = dx74Count(majorValues);

      const n = dx74Count(minorValues);


      const standardCombination = dxOr(

        dxAtLeast(majorValues, 2),

        dxAnd(

          dxAtLeast(majorValues, 1),

          dxAtLeast(minorValues, 2)

        )

      );


      const recurrentCombination = dxOr(

        standardCombination,

        dxAnd(

          dxAtLeast(minorValues, 3),

          v.excluded

        )

      );


      const combination =

        v.episode === 'initial'

          ? standardCombination

          : v.episode === 'recurrent'

            ? recurrentCombination

            : null;


      const diagnosis = dxAnd(

        gas,

        combination,

        v.excluded

      );


      const summary = [

        'Nhóm nguy cơ: ' +

          (highRisk
            ? 'Trung bình/cao'
            : 'Thấp'),

        'Tiêu chuẩn chính: ' + m + '/5.',

        'Tiêu chuẩn phụ: ' + n + '/4.',

        'Bằng chứng nhiễm GAS: ' +

          dx72Status(gas),

        '',

        'TIÊU CHUẨN CHÍNH',

        dx74Summary(major),

        '',

        'TIÊU CHUẨN PHỤ',

        dx74Summary(minor)

      ].join('\n');


      if (v.excluded === false) {

        return dxResult(

          'Chưa hoàn tất chẩn đoán phân biệt',

          summary +

          '\nCần đánh giá các nguyên nhân khác trước khi xác lập thấp tim cấp.',

          'warn'

        );

      }


      if (diagnosis === true) {

        return dxResult(

          v.episode === 'recurrent'

            ? 'Đạt tiêu chuẩn Jones cho thấp tim tái phát'

            : 'Đạt tiêu chuẩn Jones cho thấp tim cấp',

          summary +

          '\nCần đánh giá tổn thương tim bằng siêu âm Doppler.',

          'warn'

        );

      }


      if (

        v.chorea === true ||

        v.indolentCarditis === true

      ) {

        return dxResult(

          'Có biểu hiện ngoại lệ cần đánh giá thấp tim',

          summary +

          '\nMúa giật Sydenham hoặc viêm tim tiến triển âm thầm có thể không đủ tổ hợp Jones hoặc bằng chứng GAS thường quy.',

          'warn'

        );

      }


      if (

        gas === true &&

        combination === true

      ) {

        return dxResult(

          'Đạt tổ hợp Jones - cần hoàn tất chẩn đoán phân biệt',

          summary,

          'warn'

        );

      }


      return dxResult(

        diagnosis === null

          ? 'Chưa đủ dữ liệu đánh giá Jones'

          : 'Chưa đạt tổ hợp Jones thông thường',

        summary +

        '\nKhông loại trừ thấp tim cấp. Cần đánh giá lại theo bệnh cảnh và diễn biến.'

      );

    },


    references: [

      dxRef(

        'Gewitz MH et al. Revision of the Jones Criteria for the Diagnosis of Acute Rheumatic Fever in the Era of Doppler Echocardiography. Circulation. 2015;131:1806–1818.',

        'https://doi.org/10.1161/CIR.0000000000000205'

      ),

      dxRef(

        'WHO guideline on the prevention and diagnosis of rheumatic fever and rheumatic heart disease. 2024.',

        'https://www.ncbi.nlm.nih.gov/books/NBK609686/'

      ),

      dxRef(

        'Jones Criteria 2015. NCBI Bookshelf. Reproduced from Gewitz et al.',

        'https://www.ncbi.nlm.nih.gov/books/NBK606315/table/rheumaticfever.T.jones_criteria_arf_acut/'

      )

    ]

  },


  // ========================================
  // 2. VIÊM TỤY CẤP
  // INSPPIRE / NASPGHAN
  // ========================================

  {

    id: 'acute-pancreatitis',

    title: 'Viêm tụy cấp ở trẻ em',

    subtitle: 'Tiêu chuẩn INSPPIRE / NASPGHAN',

    categories: [

      'gastroenterology',

      'general',

      'picu'

    ],

    keywords: 'viem tuy cap pancreatitis amylase lipase insp pire',

    scope:
      'Trẻ em nghi viêm tụy cấp.',

    note:
      'Cần đạt ít nhất hai trong ba nhóm tiêu chí. Amylase và lipase chỉ được tính chung thành một tiêu chí. Mức tăng men tụy không phản ánh trực tiếp mức độ nặng. Sử dụng giới hạn trên bình thường của phòng xét nghiệm tương ứng tuổi.',


    sections: [


      dxSection('1. Lâm sàng', [

        dxYesNo(

          'pain',

          'Đau bụng phù hợp viêm tụy cấp',

          'Thường đau thượng vị, có thể lan ra lưng. Trẻ nhỏ có thể biểu hiện không điển hình.'

        )

      ]),


      dxSection('2. Men tụy', [

        dxNumber(

          'amylase',

          'Amylase máu',

          'U/L'

        ),

        dxNumber(

          'amylaseULN',

          'Giới hạn trên bình thường của Amylase',

          'U/L',

          0.1

        ),

        dxNumber(

          'lipase',

          'Lipase máu',

          'U/L'

        ),

        dxNumber(

          'lipaseULN',

          'Giới hạn trên bình thường của Lipase',

          'U/L',

          0.1

        )

      ]),


      dxSection('3. Hình ảnh học', [

        dxYesNo(

          'imaging',

          'Hình ảnh học phù hợp viêm tụy cấp',

          'Siêu âm, CT hoặc MRI/MRCP khi có chỉ định.'

        )

      ]),


      dxSection('4. Biến chứng và đánh giá mức độ', [

        dxYesNo(

          'localComplication',

          'Có biến chứng tại chỗ hoặc toàn thân liên quan viêm tụy'

        ),

        dxYesNo(

          'organFailure',

          'Có suy cơ quan liên quan viêm tụy cấp'

        ),

        dxNumber(

          'failureHours',

          'Thời gian suy cơ quan',

          'giờ'

        )

      ])

    ],


    calculate: function(v) {


      // Tính số lần tăng so với ULN

      const amylaseRatio =

        v.amylase !== null &&

        v.amylaseULN !== null

          ? v.amylase / v.amylaseULN

          : null;


      const lipaseRatio =

        v.lipase !== null &&

        v.lipaseULN !== null

          ? v.lipase / v.lipaseULN

          : null;


      const knownRatios = [

        amylaseRatio,

        lipaseRatio

      ].filter(x => x !== null);


    const enzyme = dxOr(
  dxCompare(amylaseRatio, n => n >= 3),
  dxCompare(lipaseRatio, n => n >= 3)
);


      const criteria = [

        ['Đau bụng phù hợp', v.pain],

        ['Men tụy ≥ 3 lần ULN', enzyme],

        ['Hình ảnh học phù hợp', v.imaging]

      ];


      const values =
        criteria.map(x => x[1]);


      const diagnosis =
        dxAtLeast(values, 2);


      const count =
        dx74Count(values);


      const summary = [

        'Đạt ' + count + '/3 tiêu chí.',

        'Amylase: ' +

          dx72Format(amylaseRatio) +

          ' lần ULN.',

        'Lipase: ' +

          dx72Format(lipaseRatio) +

          ' lần ULN.',

        '',

        dx74Summary(criteria),

        '',

        knownRatios.length === 1

          ? 'Đánh giá men tụy dựa trên xét nghiệm định lượng có sẵn.'

          : ''

      ].filter(Boolean).join('\n');


      // Không đợi đủ tiêu chí khi có suy tạng

      if (

        v.organFailure === true &&

        diagnosis !== true

      ) {

        return dxResult(

          'Có suy cơ quan - cần đánh giá khẩn',

          summary +

          '\nChưa xác định đầy đủ tiêu chuẩn viêm tụy cấp hoặc nguyên nhân suy cơ quan.',

          'danger'

        );

      }


      if (diagnosis === true) {


        let severity =

          'Chưa hoàn tất đánh giá mức độ.';


        let level = 'warn';


        if (v.organFailure === true) {

          level = 'danger';


          if (

            v.failureHours !== null &&

            v.failureHours > 48

          ) {

            severity =
              'Có suy cơ quan kéo dài trên 48 giờ, phù hợp nhóm viêm tụy cấp nặng.';

          } else {

            severity =
              'Có suy cơ quan; cần theo dõi diễn biến và thời gian kéo dài để phân loại mức độ.';

          }

        } else if (

          v.organFailure === false &&

          v.localComplication === true

        ) {

          severity =
            'Có biến chứng không kèm suy cơ quan tại thời điểm đánh giá; gợi ý mức độ trung bình-nặng.';

        } else if (

          v.organFailure === false &&

          v.localComplication === false

        ) {

          severity =
            'Chưa ghi nhận suy cơ quan hoặc biến chứng tại thời điểm đánh giá.';

        }


        return dxResult(

          'Đạt tiêu chuẩn viêm tụy cấp',

          summary +

          '\n\n' + severity +

          '\nCần đánh giá nguyên nhân và diễn biến lâm sàng.',

          level

        );

      }


      return dxResult(

        diagnosis === null

          ? 'Chưa đủ dữ liệu chẩn đoán'

          : 'Chưa đạt tiêu chuẩn INSPPIRE',

        summary +

        '\nKhông loại trừ viêm tụy cấp ở giai đoạn sớm.'

      );

    },


    references: [

      dxRef(

        'Morinville VD et al. Definitions of Pediatric Pancreatitis and Survey of Present Clinical Practices: Report from INSPPIRE. J Pediatr Gastroenterol Nutr. 2012.',

        'https://pmc.ncbi.nlm.nih.gov/articles/PMC3626452/'

      ),

      dxRef(

        'Abu-El-Haija M et al. The Management of Acute Pancreatitis in the Pediatric Population: A Clinical Report from the NASPGHAN Pancreas Committee. 2018.',

        'https://pmc.ncbi.nlm.nih.gov/articles/PMC5755713/'

      ),

      dxRef(

        'International Association of Pancreatology Revised Guidelines on Acute Pancreatitis 2025.',

        'https://doi.org/10.1016/j.pan.2025.04.020'

      )

    ]

  },


  // ========================================
  // 3. HEN PHẾ QUẢN
  // GINA 2026
  // ========================================

  {

    id: 'asthma',

    title: 'Hen phế quản ở trẻ em',

    subtitle: 'Chẩn đoán và kiểm soát hen - GINA 2026',

    categories: [

      'respiratory',

      'immunology',

      'general'

    ],

    keywords: 'hen phe quan asthma gina fev1 pef kho khe ho kiem soat hen',

    scope:
      'Trẻ dưới 18 tuổi nghi hen phế quản hoặc đã được chẩn đoán hen.',

    note:
      'Trẻ dưới 6 tuổi sử dụng ba nhóm tiêu chí lâm sàng của GINA. Trẻ lớn cần đánh giá triệu chứng biến thiên và bằng chứng khách quan về biến thiên luồng khí. Xét nghiệm âm tính một lần không loại trừ hen. Không sử dụng công cụ để quyết định bậc điều trị tự động. Cơn hen cấp có thể đánh giá thêm bằng PRAM trong tab Bảng điểm.',


    sections: [


      dxSection('1. Thông tin chung', [

        dxSelect(

          'ageGroup',

          'Nhóm tuổi',

          [

            ['5 tuổi trở xuống', 'young'],

            ['6–11 tuổi', 'child'],

            ['12–17 tuổi', 'adolescent']

          ]

        ),

        dxYesNo(

          'alternative',

          'Có nguyên nhân khác phù hợp hơn với triệu chứng hô hấp',

          'Ví dụ dị vật đường thở, bất thường đường thở, lao, xơ nang hoặc bệnh tim.'

        )

      ]),


      dxSection('2. Chẩn đoán ở trẻ 5 tuổi trở xuống', [

        dxNumber(

          'episodes',

          'Số đợt khò khè cấp phù hợp trong 12 tháng qua',

          'đợt',

          0,

          undefined,

          true

        ),

        dxYesNo(

          'interval',

          'Có triệu chứng giống hen giữa các đợt',

          'Ví dụ ho khan hoặc khò khè khi ngủ, vận động, cười hoặc khóc.'

        ),

        dxYesNo(

          'wheezeConfirmed',

          'Khò khè đã được xác nhận ít nhất một lần',

          'Ưu tiên xác nhận bởi nhân viên y tế; hoặc bệnh sử đáng tin cậy từ người chăm sóc có khả năng nhận biết khò khè.'

        ),

        dxYesNo(

          'sabaResponse',

          'Có đáp ứng lâm sàng kịp thời với thuốc điều trị đợt khò khè',

          'Đáp ứng trong 20–60 phút sau SABA, hoặc trong 3–4 giờ ở đợt nặng hơn cần phối hợp corticosteroid toàn thân.'

        ),

        dxYesNo(

          'icsResponse',

          'Cải thiện tần suất hoặc mức độ triệu chứng sau thử điều trị ICS hằng ngày 2–3 tháng'

        )

      ]),


      dxSection('3. Chẩn đoán ở trẻ từ 6 tuổi', [

        dxYesNo(

          'variableSymptoms',

          'Triệu chứng hô hấp điển hình, biến thiên theo thời gian và mức độ',

          'Khò khè, khó thở, tức ngực hoặc ho; thay đổi theo thời gian, yếu tố khởi phát hoặc về đêm.'

        ),

        dxYesNo(

          'spirometryValid',

          'Nghiệm pháp giãn phế quản đạt yêu cầu kỹ thuật và thời điểm'

        ),

        dxNumber(

          'fevBefore',

          'FEV₁ trước giãn phế quản',

          'mL',

          1

        ),

        dxNumber(

          'fevAfter',

          'FEV₁ sau giãn phế quản',

          'mL',

          1

        ),

        dxNumber(

          'fevPredicted',

          'FEV₁ dự đoán theo tuổi, chiều cao và giới',

          'mL',

          1

        ),

        dxNumber(

          'fvcBefore',

          'FVC trước giãn phế quản',

          'mL',

          1

        ),

        dxNumber(

          'fvcAfter',

          'FVC sau giãn phế quản',

          'mL',

          1

        ),

        dxYesNo(

          'otherVariability',

          'Có bằng chứng khách quan khác về biến thiên luồng khí đạt GINA',

          'Ví dụ PEF biến thiên quá mức trong 2 tuần, cải thiện chức năng phổi sau điều trị ICS hoặc nghiệm pháp kích thích phế quản dương tính. Bác sĩ cần xác nhận ngưỡng phù hợp lứa tuổi.'

        )

      ]),


      dxSection('4. Kiểm soát triệu chứng trong 4 tuần qua', [

        dxYesNo(

          'established',

          'Bệnh nhân đã được chẩn đoán hen'

        ),

        dxYesNo(

          'daySymptoms',

          'Triệu chứng ban ngày vượt ngưỡng tần suất theo tuổi',

          'Trẻ từ 6 tuổi: trên 2 lần/tuần. Trẻ ≤ 5 tuổi: triệu chứng kéo dài hơn vài phút, trên 1 lần/tuần.'

        ),

        dxYesNo(

          'night',

          'Thức giấc ban đêm do hen',

          'Ở trẻ nhỏ, đánh giá thêm ho ban đêm do hen.'

        ),

        dxYesNo(

          'limitation',

          'Hạn chế hoạt động do hen'

        ),

        dxSelect(

          'reliever',

          'Loại thuốc cắt cơn đang sử dụng',

          [

            ['SABA', 'saba'],

            ['Thuốc cắt cơn có ICS', 'air'],

            ['Không sử dụng thuốc cắt cơn', 'none']

          ]

        ),

        dxYesNo(

          'relieverFrequent',

          'SABA cắt triệu chứng vượt ngưỡng tần suất theo tuổi',

          'Trẻ từ 6 tuổi: trên 2 lần/tuần; trẻ ≤ 5 tuổi: trên 1 lần/tuần. Không tính liều dự phòng trước vận động.'

        )

      ])

    ],


    calculate: function(v) {


      if (v.ageGroup === null) {

        return dxResult(

          'Cần chọn nhóm tuổi',

          'Tiêu chuẩn chẩn đoán hen khác nhau giữa trẻ nhỏ và trẻ lớn.'

        );

      }


      const young =
        v.ageGroup === 'young';


      // ====================================
      // NHÓM TRẺ NHỎ
      // ====================================

      const episodePattern = dxOr(

        dxCompare(

          v.episodes,

          n => n >= 2

        ),

        dxAnd(

          dxCompare(

            v.episodes,

            n => n >= 1

          ),

          v.interval

        )

      );


      const youngCriterion1 = dxAnd(

        episodePattern,

        v.wheezeConfirmed

      );


      const noAlternative =
        dx74Not(v.alternative);


      const youngCriterion3 = dxOr(

        v.sabaResponse,

        v.icsResponse

      );


      // ====================================
      // NHÓM TRẺ LỚN
      // ====================================

      const fevChange =

        v.fevBefore !== null &&

        v.fevAfter !== null

          ? v.fevAfter - v.fevBefore

          : null;


      const fevChangePredicted =

        fevChange !== null &&

        v.fevPredicted !== null

          ? 100 * fevChange / v.fevPredicted

          : null;


      const fevChangeBaseline =

        fevChange !== null

          ? 100 * fevChange / v.fevBefore

          : null;


      const fvcChangeBaseline =

        v.fvcBefore !== null &&

        v.fvcAfter !== null

          ? 100 *

            (v.fvcAfter - v.fvcBefore) /

            v.fvcBefore

          : null;


      let bdr = null;


      if (v.spirometryValid === true) {

        if (v.ageGroup === 'child') {

          bdr = dxCompare(

            fevChangePredicted,

            n => n >= 12

          );

        } else if (

          v.ageGroup === 'adolescent'

        ) {

          bdr = dxOr(

            dxCompare(

              fevChangeBaseline,

              n => n >= 12

            ),

            dxCompare(

              fvcChangeBaseline,

              n => n >= 12

            )

          );

        }

      }


      const objectiveVariability = dxOr(

        bdr,

        v.otherVariability

      );


      const criteria = young

        ? [

            [
              'Kiểu khò khè phù hợp',
              youngCriterion1
            ],

            [
              'Không có nguyên nhân phù hợp hơn',
              noAlternative
            ],

            [
              'Đáp ứng điều trị',
              youngCriterion3
            ]

          ]

        : [

            [
              'Triệu chứng biến thiên',
              v.variableSymptoms
            ],

            [
              'Biến thiên luồng khí khách quan',
              objectiveVariability
            ],

            [
              'Không có nguyên nhân phù hợp hơn',
              noAlternative
            ]

          ];


      const values =
        criteria.map(x => x[1]);


      const diagnosis = dxAnd(...values);


      const count = dx74Count(values);


      const summary = [

        'Đạt ' + count + '/3 nhóm đánh giá.',

        dx74Summary(criteria),

        '',

        !young

          ? 'Thay đổi FEV₁: ' +

            dx72Format(fevChange) + ' mL.'

          : '',

        !young

          ? 'Thay đổi FEV₁ theo giá trị dự đoán: ' +

            dx72Format(fevChangePredicted) + '%.'

          : '',

        !young

          ? 'Thay đổi FEV₁ so với trước test: ' +

            dx72Format(fevChangeBaseline) + '%.'

          : '',

        !young

          ? 'Thay đổi FVC so với trước test: ' +

            dx72Format(fvcChangeBaseline) + '%.'

          : ''

      ].filter(Boolean).join('\n');


      // ====================================
      // KIỂM SOÁT TRIỆU CHỨNG
      // ====================================

      let controlText = '';


      if (v.established === true) {

        const controlItems = [

          v.daySymptoms,

          v.night,

          v.limitation

        ];


        if (v.reliever === 'saba') {

          controlItems.push(

            v.relieverFrequent

          );

        } else if (v.reliever === 'none') {

          controlItems.push(false);

        } else if (

          v.reliever === null

        ) {

          controlItems.push(null);

        }


        const positive =

          dx74Count(controlItems);


        const missing =

          controlItems.filter(

            x => x === null

          ).length;


        let control =

          'Chưa đủ dữ liệu phân loại.';


        if (positive >= 3) {

          control = 'Không kiểm soát.';

        } else if (missing === 0) {

          control =

            positive === 0

              ? 'Kiểm soát tốt.'

              : 'Kiểm soát một phần.';

        } else if (

          positive >= 1 &&

          positive + missing <= 2

        ) {

          control = 'Kiểm soát một phần.';

        }


        controlText =

          '\n\nKIỂM SOÁT TRIỆU CHỨNG' +

          '\n' + control +

          '\nTiêu chí dương tính: ' +

          positive + '.' +

          '\nChưa rõ: ' +

          missing + '.' +

          '\nCần đánh giá riêng nguy cơ đợt cấp và chức năng phổi.';


        if (v.reliever === 'air') {

          controlText +=

            '\nKhông áp dụng ngưỡng tần suất SABA cho thuốc cắt cơn có ICS.';

        }

      }


      // ====================================
      // KẾT QUẢ
      // ====================================

      if (v.alternative === true) {

        return dxResult(

          'Cần đánh giá nguyên nhân hô hấp khác',

          summary + controlText,

          'warn'

        );

      }


      if (diagnosis === true) {

        return dxResult(

          'Đạt nhóm tiêu chuẩn chẩn đoán hen',

          summary + controlText,

          'warn'

        );

      }


      if (

        young &&

        count >= 1

      ) {

        return dxResult(

          'Nghi ngờ hen phế quản ở trẻ nhỏ',

          summary +

          '\nChưa đạt đủ ba tiêu chí GINA; cần theo dõi và đánh giá lại đáp ứng điều trị.' +

          controlText,

          'warn'

        );

      }


      if (v.established === true) {

        return dxResult(

          'Đánh giá bệnh nhân đã được chẩn đoán hen',

          summary +

          '\nKhông sử dụng kết quả xét nghiệm hiện tại để tự hủy bỏ chẩn đoán hen trước đó.' +

          controlText

        );

      }


      return dxResult(

        diagnosis === null

          ? 'Chưa đủ dữ liệu xác nhận hen'

          : 'Chưa đạt nhóm tiêu chuẩn chẩn đoán',

        summary +

        '\nCó thể cần lặp lại xét nghiệm chức năng phổi hoặc đánh giá bằng phương pháp khác.' +

        controlText

      );

    },


    references: [

      dxRef(

        'Global Initiative for Asthma (GINA). Global Strategy for Asthma Management and Prevention. 2026. Box 1-2, Box 2-2A and Box 10-2.',

        'https://ginasthma.org/wp-content/uploads/2026/05/GINA-2026-Strategy-Report-WMS.pdf'

      ),

      dxRef(

        'GINA. Official reports and asthma management resources.',

        'https://ginasthma.org/'

      )

    ]

  },


  // ========================================
  // 4. VIÊM NÃO TỰ MIỄN NHI KHOA
  // CELLUCCI 2020
  // ========================================

  {

    id: 'autoimmune-encephalitis',

    title: 'Viêm não tự miễn ở trẻ em',

    subtitle: 'Tiêu chuẩn đề xuất Cellucci 2020',

    categories: [

      'neurology',

      'immunology',

      'infectious',

      'picu'

    ],

    keywords: 'viem nao tu mien autoimmune encephalitis anti nmda nmdar mog gad65',

    scope:
      'Trẻ nghi viêm não tự miễn với hội chứng thần kinh hoặc tâm thần khởi phát cấp hoặc bán cấp.',

    note:
      'Sử dụng tiêu chuẩn phân loại đề xuất dành cho nhi khoa của Cellucci 2020. Cần loại trừ hợp lý viêm não nhiễm trùng, bệnh chuyển hóa, động kinh, bệnh lý di truyền và các nguyên nhân khác. EEG bất thường không được tính như bằng chứng viêm thần kinh độc lập. Kháng thể huyết thanh đơn độc cần diễn giải thận trọng.',


    sections: [


      dxSection('1. Bệnh cảnh khởi phát', [

        dxYesNo(

          'previousHealthy',

          'Trước đây trẻ khỏe mạnh theo phạm vi tiêu chuẩn đề xuất'

        ),

        dxNumber(

          'onsetMonths',

          'Thời gian diễn tiến khởi phát triệu chứng thần kinh/tâm thần',

          'tháng'

        ),

        dxYesNo(

          'excluded',

          'Đã loại trừ hợp lý các căn nguyên thay thế',

          'Đặc biệt nhiễm HSV và các nhiễm trùng thần kinh trung ương khác.'

        ),

        dxYesNo(

          'functional',

          'Có suy giảm chức năng rõ rệt so với trước bệnh'

        )

      ]),


      dxSection('2. Biểu hiện thần kinh và tâm thần', [

        dxYesNo(

          'mental',

          'Thay đổi trạng thái tâm thần hoặc mức độ ý thức'

        ),

        dxYesNo(

          'eeg',

          'EEG có sóng chậm hoặc hoạt động dạng động kinh',

          'Có thể hỗ trợ nhóm biểu hiện bệnh não, không tính riêng thành tiêu chí viêm.'

        ),

        dxYesNo(

          'focal',

          'Dấu hiệu thần kinh khu trú mới'

        ),

        dxYesNo(

          'cognitive',

          'Suy giảm nhận thức mới xuất hiện'

        ),

        dxYesNo(

          'regression',

          'Thoái triển phát triển cấp tính'

        ),

        dxYesNo(

          'movement',

          'Rối loạn vận động mới xuất hiện, không bao gồm tic đơn thuần'

        ),

        dxYesNo(

          'psychiatric',

          'Triệu chứng tâm thần mới xuất hiện'

        ),

        dxYesNo(

          'seizure',

          'Co giật mới không giải thích được bởi bệnh động kinh đã biết hoặc nguyên nhân khác'

        )

      ]),


      dxSection('3. Bằng chứng viêm thần kinh', [

        dxNumber(

          'csfWbc',

          'Bạch cầu dịch não tủy',

          'tế bào/mm³'

        ),

        dxYesNo(

          'ocb',

          'Có dải oligoclonal phù hợp viêm thần kinh trong dịch não tủy'

        ),

        dxYesNo(

          'mri',

          'MRI sọ não có tổn thương phù hợp viêm não'

        ),

        dxYesNo(

          'biopsy',

          'Sinh thiết não có thâm nhiễm viêm và đã loại trừ bệnh lý khác'

        )

      ]),


      dxSection('4. Kháng thể thần kinh', [

        dxSelect(

          'csfAntibody',

          'Kháng thể thần kinh trong dịch não tủy',

          [

            ['Chưa xét nghiệm/chưa có kết quả', 'pending'],

            ['Âm tính sau đánh giá phù hợp', 'negative'],

            ['Dương tính với kháng thể phù hợp bệnh cảnh', 'positive']

          ]

        ),

        dxSelect(

          'serumAntibody',

          'Kháng thể thần kinh trong huyết thanh',

          [

            ['Chưa xét nghiệm/chưa có kết quả', 'pending'],

            ['Âm tính sau đánh giá phù hợp', 'negative'],

            ['Dương tính với kháng thể phù hợp bệnh cảnh', 'positive']

          ]

        ),

        dxYesNo(

          'antibodyValid',

          'Tính đặc hiệu, kỹ thuật xét nghiệm và bệnh cảnh phù hợp đã được chuyên gia xác nhận'

        ),

        dxYesNo(

          'csfException',

          'Kháng thể dịch não tủy thuộc nhóm không cần thêm dấu ấn viêm để xác định theo Cellucci',

          'Ví dụ anti-NMDAR, GABA-A receptor hoặc GAD65 đáp ứng điều kiện của tài liệu gốc. Cần xác nhận tính đặc hiệu.'

        ),

        dxYesNo(

          'panelComplete',

          'Đã hoàn tất xét nghiệm kháng thể huyết thanh và dịch não tủy phù hợp'

        )

      ])

    ],


    calculate: function(v) {


      // EEG có thể thay thế bằng chứng
      // bệnh não nhưng không đếm trùng.

      const encephalopathy = dxOr(

        v.mental,

        v.eeg

      );


      const clinical = [

        ['Bệnh não hoặc EEG phù hợp', encephalopathy],

        ['Dấu hiệu khu trú', v.focal],

        ['Suy giảm nhận thức', v.cognitive],

        ['Thoái triển phát triển', v.regression],

        ['Rối loạn vận động', v.movement],

        ['Triệu chứng tâm thần', v.psychiatric],

        ['Co giật mới', v.seizure]

      ];


      const clinicalValues =

        clinical.map(x => x[1]);


      const clinicalCount =

        dx74Count(clinicalValues);


      const basicCriteria = dxAnd(

        v.previousHealthy,

        dxCompare(

          v.onsetMonths,

          n => n < 3

        ),

        dxAtLeast(

          clinicalValues,

          2

        ),

        v.excluded

      );


      // Bằng chứng viêm thần kinh

      const csfInflammation = dxOr(

        dxCompare(

          v.csfWbc,

          n => n > 5

        ),

        v.ocb

      );


      const inflammationCriteria = [

        [

          'Dịch não tủy có dấu ấn viêm',

          csfInflammation

        ],

        ['MRI phù hợp', v.mri],

        ['Sinh thiết phù hợp', v.biopsy]

      ];


      const inflammation = dxOr(

        ...inflammationCriteria.map(

          x => x[1]

        )

      );


      // Chỉ xác định kháng thể âm tính
      // khi đã có kết quả đánh giá đầy đủ.

      const antibodyNegative = dxAnd(

        v.panelComplete,

        v.csfAntibody === 'negative'

          ? true

          : v.csfAntibody === 'positive'

            ? false

            : null,

        v.serumAntibody === 'negative'

          ? true

          : v.serumAntibody === 'positive'

            ? false

            : null

      );


      const csfPositive =

        v.csfAntibody === 'positive'

          ? true

          : v.csfAntibody === 'negative'

            ? false

            : null;


      const serumPositive =

        v.serumAntibody === 'positive'

          ? true

          : v.serumAntibody === 'negative'

            ? false

            : null;


      const antibodyPositive = dxOr(

        csfPositive,

        serumPositive

      );


      // Kháng thể dịch não tủy đặc hiệu
      // có thể không cần dấu ấn viêm khác.

      const csfDefinite = dxAnd(

        csfPositive,

        v.antibodyValid,

        dxOr(

          v.csfException,

          inflammation

        )

      );


      const serumDefinite = dxAnd(

        serumPositive,

        v.antibodyValid,

        inflammation

      );


      const definite = dxAnd(

        basicCriteria,

        dxOr(

          csfDefinite,

          serumDefinite

        )

      );


      const probable = dxAnd(

        basicCriteria,

        antibodyNegative,

        inflammation

      );


      const summary = [

        'Nhóm biểu hiện thần kinh: ' +

          clinicalCount + '/7.',

        'Tiêu chuẩn lâm sàng nền: ' +

          dx72Status(basicCriteria),

        'Bằng chứng viêm thần kinh: ' +

          dx72Status(inflammation),

        'Kháng thể phù hợp: ' +

          dx72Status(antibodyPositive),

        '',

        dx74Summary(clinical),

        '',

        dx74Summary(inflammationCriteria)

      ].join('\n');


      // Ưu tiên đánh giá căn nguyên thay thế

      if (v.excluded === false) {

        return dxResult(

          'Chưa loại trừ được các căn nguyên khác',

          summary +

          '\nCần tiếp tục đánh giá nhiễm trùng và các bệnh lý giả viêm não tự miễn.',

          'warn'

        );

      }


      if (definite === true) {

        return dxResult(

          'Đạt tiêu chuẩn đề xuất viêm não tự miễn xác định, kháng thể dương tính',

          summary +

          '\nCần xác định thể bệnh và ý nghĩa của kháng thể trong bệnh cảnh cụ thể.',

          'warn'

        );

      }


      if (probable === true) {

        return dxResult(

          'Đạt mức probable viêm não tự miễn kháng thể âm tính',

          summary +

          '\nCó bằng chứng viêm thần kinh và xét nghiệm kháng thể âm tính phù hợp. Cần hội chẩn chuyên khoa và đánh giá lại căn nguyên.',

          'warn'

        );

      }


      if (basicCriteria === true) {


        // Không duy trì chẩn đoán possible
        // nếu đã đánh giá đầy đủ mà không có
        // bằng chứng miễn dịch hoặc viêm.

        if (

          antibodyNegative === true &&

          inflammation === false

        ) {

          return dxResult(

            'Chưa có bằng chứng hỗ trợ viêm não tự miễn',

            summary +

            '\nCần đánh giá lại chẩn đoán khi xét nghiệm kháng thể và dấu ấn viêm đều không hỗ trợ.',

            'warn'

          );

        }


        if (

          serumPositive === true &&

          csfPositive !== true &&

          inflammation !== true

        ) {

          return dxResult(

            'Kháng thể huyết thanh dương tính - chưa đủ tiêu chuẩn xác định',

            summary +

            '\nCần diễn giải tính đặc hiệu và tìm bằng chứng viêm thần kinh.',

            'warn'

          );

        }


        if (

          v.panelComplete !== true ||

          antibodyPositive === null ||

          inflammation === null

        ) {

          return dxResult(

            'Đạt nhóm lâm sàng possible viêm não tự miễn',

            summary +

            '\nCần hoàn tất xét nghiệm kháng thể và bằng chứng viêm thần kinh.' +

            (v.functional === true

              ? '\nCó suy giảm chức năng rõ rệt; cần đánh giá chuyên khoa khẩn trương.'

              : ''),

            'warn'

          );

        }


        return dxResult(

          'Hội chứng thần kinh phù hợp - cần hoàn tất phân loại',

          summary +

          '\nKết quả hiện tại chưa đủ để tự xác lập mức chẩn đoán cụ thể.',

          'warn'

        );

      }


      return dxResult(

        basicCriteria === null

          ? 'Chưa đủ dữ liệu đánh giá viêm não tự miễn'

          : 'Chưa đạt nhóm tiêu chuẩn lâm sàng đề xuất',

        summary +

        '\nKhông loại trừ bệnh cảnh không điển hình hoặc hội chứng kháng thể đặc hiệu.'

      );

    },


    references: [

      dxRef(

        'Cellucci T et al. Clinical approach to the diagnosis of autoimmune encephalitis in the pediatric patient. Neurol Neuroimmunol Neuroinflamm. 2020;7:e663. Table 4 and diagnostic algorithm.',

        'https://doi.org/10.1212/NXI.0000000000000663'

      ),

      dxRef(

        'Cellucci et al. Open-access full text.',

        'https://pmc.ncbi.nlm.nih.gov/articles/PMC7051207/'

      )

    ]

  }

);

// ==========================================
// KẾT THÚC DỮ LIỆU v0.7.4
// ==========================================

// ==========================================
// v0.7.5.3a - KIỂM ĐỊNH CHẨN ĐOÁN
// KAWASAKI VÀ HỘI CHỨNG THẬN HƯ
// ==========================================

(() => {

  const k = DATA_CHAN_DOAN.find(
    x => x.id === 'kawasaki'
  );

  const h = DATA_CHAN_DOAN.find(
    x => x.id === 'hcth'
  );

  const cmp = dxCompare;

  const yes = a =>
    a.filter(x => x === true).length;

  const warn = (title, detail) =>
    dxResult(title, detail, 'warn');

  const invalid = (title, detail) => ({
    ...warn(title, detail),
    valid: false
  });


  // ========================================
  // 1. KAWASAKI
  // ========================================

  k.subtitle =
    'AHA 2024; nhánh không đầy đủ AHA 2017 / CPS 2026';

  k.note +=
    ' Ngày khởi phát sốt là ngày 1. Ghi dấu hiệu đã xuất hiện trong đợt bệnh, không chỉ tại lúc khám. Nhánh không đầy đủ sử dụng thuật toán truyền thống, không thay thế đánh giá sớm theo AHA 2024.';


  k.calculate = v => {

    // Năm tiêu chí chính

    const p = [

      v.extremities,

      v.rash,

      v.conjunctiva,

      v.oral,

      v.node

    ];

    const n = yes(p);

    const u = p.filter(
      x => x == null
    ).length;


    // Chỉ số viêm

    const inflammation = dxOr(

      cmp(v.crp, x => x >= 30),

      cmp(v.esr, x => x >= 40)

    );


    // Sáu xét nghiệm hỗ trợ
    // Theo thuật toán truyền thống

    const labs = [

      v.anemia,

      dxAnd(

        cmp(v.fever, x => x > 7),

        cmp(v.platelet, x => x >= 450)

      ),

      cmp(v.albumin, x => x <= 30),

      v.alt,

      cmp(v.wbc, x => x >= 15),

      v.pyuria

    ];


    // Bất thường động mạch vành

    const z = dxOr(

      cmp(v.lad, x => x >= 2.5),

      cmp(v.rca, x => x >= 2.5)

    );


    const borderline = dxOr(

      cmp(v.lad, x => x >= 2 && x < 2.5),

      cmp(v.rca, x => x >= 2 && x < 2.5)

    );


    // Siêu âm hỗ trợ chẩn đoán

    const echo = dxOr(

      z,

      v.aneurysm,

      dxAtLeast([

        v.lv,

        v.mr,

        v.effusion,

        borderline

      ], 3)

    );


    // Kawasaki điển hình

    const complete = dxAnd(

      cmp(v.fever, x => x >= 4),

      dxAtLeast(p, 4)

    );


    // Kiểm tra chính xác nhóm 2–3 dấu hiệu

    const twoThree =

      n >= 2 && n + u <= 3

        ? true

        : n > 3 || n + u < 2

          ? false

          : null;


    // Nhánh trẻ nhỏ của thuật toán 2017

    const infant = dxAnd(

      cmp(v.age, x => x <= 6),

      cmp(v.fever, x => x >= 7)

    );


    const entry = dxOr(

      dxAnd(

        cmp(v.fever, x => x >= 5),

        twoThree

      ),

      infant

    );


    // Kawasaki không đầy đủ

    const incomplete = dxAnd(

      entry,

      inflammation,

      dxOr(

        dxAtLeast(labs, 3),

        echo

      )

    );


    // Tóm tắt kết quả

    const summary = [

      `Tiêu chí chính: ${n}/5; chưa rõ: ${u}.`,

      `Xét nghiệm hỗ trợ: ${yes(labs)}/6.`,

      `Viêm: ${dx72Status(inflammation)}; siêu âm hỗ trợ: ${dx72Status(echo)}.`,

      dxOr(

        cmp(v.age, x => x < 6),

        z

      ) === true

        ? 'Có dấu hiệu nguy cơ cao theo AHA 2024; cần đánh giá chuyên khoa.'

        : '',

      'Không loại trừ Kawasaki bằng siêu âm bình thường hoặc tiêu chí chưa đủ.'

    ].filter(Boolean).join('\n');


    // Ưu tiên chẩn đoán phân biệt

    if (v.alternative === true) {

      return warn(

        'Cần đánh giá chẩn đoán phân biệt',

        summary

      );

    }


    // Kawasaki điển hình

    if (complete === true) {

      return warn(

        'Đạt nhóm tiêu chí Kawasaki điển hình',

        summary +

        (v.alternative !== false

          ? '\nChưa hoàn tất đánh giá căn nguyên khác.'

          : '')

      );

    }


    // Kawasaki không đầy đủ

    if (

      incomplete === true &&

      complete === false

    ) {

      return warn(

        v.alternative === false

          ? 'Phù hợp thuật toán Kawasaki không đầy đủ'

          : 'Đạt nhóm tiêu chí hỗ trợ Kawasaki không đầy đủ',

        summary +

        (v.alternative !== false

          ? '\nChưa hoàn tất đánh giá căn nguyên khác.'

          : '')

      );

    }


    // Không bỏ qua tổn thương vành
    // khi chưa đủ tiêu chí lâm sàng

    if (echo === true) {

      return warn(

        'Có bất thường siêu âm hỗ trợ Kawasaki',

        summary

      );

    }


    // Nhận diện Kawasaki từ ngày sốt thứ 3

    if (v.fever >= 3 && n >= 4) {

      return warn(

        'Nghi Kawasaki sớm',

        summary

      );

    }


    // Cảnh báo đánh giá sớm

    if (

      entry === true ||

      (v.fever >= 4 && n >= 2 && n <= 3) ||

      (v.age != null && v.age < 12 && v.fever >= 7)

    ) {

      return warn(

        'Cần đánh giá Kawasaki không đầy đủ',

        summary

      );

    }


    return dxResult(

      complete === null ||
      incomplete === null

        ? 'Chưa đủ dữ liệu đánh giá'

        : 'Chưa đạt nhóm tiêu chí đã đánh giá',

      summary

    );

  };


  // ========================================
  // 2. HỘI CHỨNG THẬN HƯ - KDIGO 2025
  // ========================================

  h.note +=

    ' Phần protein niệu và lui bệnh phản ánh cùng thời điểm hiện tại; đáp ứng tuần 4–6 phản ánh đợt điều trị được chọn. Không dùng kết quả để tự đổi thuốc.';


  // Bổ sung trường nhập liệu để phân biệt
  // đợt đầu với các đợt tái phát

  h.sections[3].fields.unshift(

    dxSelect(

      'episode',

      'Đợt điều trị đang đánh giá',

      [

        ['Đợt đầu', 'initial'],

        ['Đợt tái phát', 'relapse']

      ]

    ),

    dxYesNo(

      'priorSSNS',

      'Đã xác nhận nhạy corticoid ở đợt đầu'

    ),

    dxYesNo(

      'confirmationDone',

      'Đã hoàn tất giai đoạn xác nhận đến tuần 6 theo chuyên khoa'

    )

  );


  h.sections[3].fields.find(

    f => f.id === 'standardSteroid'

  ).label =

    'Đã hoàn tất ít nhất 4 tuần prednisone/prednisolone hằng ngày đúng phác đồ';


  // ========================================
  // THUẬT TOÁN HỘI CHỨNG THẬN HƯ
  // ========================================

  h.calculate = v => {


    // Phạm vi áp dụng

    if (v.age == null) {

      return invalid(

        'Cần nhập tuổi',

        'Phạm vi 1–18 tuổi.'

      );

    }


    if (v.age < 1 || v.age > 18) {

      return invalid(

        'Ngoài phạm vi áp dụng',

        'Cần đánh giá theo nhóm tuổi thích hợp.'

      );

    }


    // Kiểm tra dữ liệu albumin

    if (

      v.albumin != null &&

      v.albuminUnavailable === true

    ) {

      return invalid(

        'Thông số chưa nhất quán',

        'Albumin đã nhập nhưng đánh dấu không có kết quả.'

      );

    }


    // Protein niệu định lượng

    const q = [

      cmp(v.upcr, x => x >= 200),

      cmp(v.protein24, x => x >= 1000)

    ].filter(x => x !== null);


    if (

      q.includes(true) &&

      q.includes(false)

    ) {

      return invalid(

        'Kết quả protein niệu không nhất quán',

        'Kiểm tra thời điểm, đơn vị và bệnh phẩm.'

      );

    }


    // Ưu tiên định lượng

    const protein =

      q.length

        ? q[0]

        : cmp(v.dipstick, x => x >= 3);


    // Chỉ sử dụng phù thay cho albumin
    // nếu xác nhận không có albumin

    const albumin =

      v.albumin != null

        ? v.albumin < 30

        : v.albuminUnavailable === true

          ? v.edema

          : null;


    const ns = dxAnd(

      protein,

      albumin

    );


    // ======================================
    // KIỂM TRA MÂU THUẪN DỮ LIỆU
    // ======================================

    const completeConflict =

      v.completeRemission === true &&

      (

        v.partialRemission === true ||

        v.relapse === true ||

        (v.upcr != null && v.upcr > 20) ||

        (v.protein24 != null && v.protein24 >= 100) ||

        (v.dipstick != null && v.dipstick >= 1)

      );


    const partialConflict =

      v.partialRemission === true &&

      (

        v.relapse === true ||

        protein === true ||

        (v.upcr != null && v.upcr <= 20) ||

        (v.albumin != null && v.albumin < 30)

      );


    const relapseConflict =

      v.relapse === true &&

      (

        v.priorRemission === false ||

        protein === false

      );


    if (

      completeConflict ||

      partialConflict ||

      relapseConflict

    ) {

      return invalid(

        'Thông số đáp ứng chưa nhất quán',

        'Kiểm tra protein niệu và thời điểm đánh giá lui bệnh/tái phát.'

      );

    }


    // ======================================
    // CHẨN ĐOÁN HIỆN TẠI
    // ======================================

    const out = [

      ns === true

        ? 'Đạt định nghĩa hội chứng thận hư theo KDIGO 2025.'

        : ns === false

          ? 'Chưa đạt định nghĩa hội chứng thận hư trên dữ liệu hiện tại.'

          : 'Chưa đủ dữ liệu xác định hội chứng thận hư.'

    ];


    if (!q.length && protein === true) {

      out.push(

        'Protein niệu bán định lượng; nên xác nhận định lượng.'

      );

    }


    // ======================================
    // LUI BỆNH VÀ TÁI PHÁT
    // ======================================

    if (v.completeRemission === true) {

      out.push(

        'Lui bệnh hoàn toàn: tiêu chí theo chuỗi ngày đã được xác nhận.'

      );

    }


    if (v.partialRemission === true) {

      out.push(

        'Lui bệnh một phần: tiêu chí đã được xác nhận.'

      );

    }


    if (v.relapse === true) {

      out.push(

        v.priorRemission === true

          ? 'Phù hợp định nghĩa tái phát.'

          : 'Chưa xác nhận tiền sử lui bệnh hoàn toàn.'

      );

    }


    // ======================================
    // XÁC NHẬN TIỀN SỬ SSNS
    // ======================================

    const initialSensitive =

      v.episode === 'initial' &&

      v.standardSteroid === true &&

      (

        v.response4 === 'complete' ||

        (

          v.response4 === 'partial' &&

          v.response6 === 'complete' &&

          v.confirmationDone === true

        )

      );


    const ssns =

      v.priorSSNS === true ||

      initialSensitive;


    // Tái phát thường xuyên

    const frequent = dxOr(

      cmp(v.relapse6, x => x >= 2),

      cmp(v.relapse12, x => x >= 3)

    );


    if (frequent === true) {

      out.push(

        ssns

          ? 'Đạt tiêu chí FRNS.'

          : 'Đạt ngưỡng tần suất tái phát; cần xác nhận SSNS trước phân loại FRNS.'

      );

    }


    // Phụ thuộc corticoid

    if (v.dependent === true) {

      out.push(

        ssns

          ? 'Đạt tiêu chí SDNS.'

          : 'Có tiền sử gợi ý phụ thuộc corticoid; cần xác nhận SSNS.'

      );

    }


    // ======================================
    // ĐÁP ỨNG CORTICOID ĐỢT ĐẦU
    // ======================================

    if (

      v.standardSteroid === true &&

      v.episode === 'initial'

    ) {


      if (v.response4 === 'complete') {

        out.push(

          'Nhạy corticoid (SSNS).'

        );

      }


      if (v.response4 === 'none') {

        out.push(

          'Phù hợp tiêu chí SRNS sau 4 tuần; cần đánh giá chuyên khoa.'

        );

      }


      if (v.response4 === 'partial') {


        if (

          v.confirmationDone === true &&

          v.response6 === 'complete'

        ) {

          out.push(

            'SSNS đáp ứng muộn.'

          );

        } else if (

          v.confirmationDone === true &&

          ['partial', 'none'].includes(v.response6)

        ) {

          out.push(

            'SRNS sau giai đoạn xác nhận tuần 4–6.'

          );

        } else {

          out.push(

            'Lui bệnh một phần tuần 4; chưa hoàn tất phân loại trong giai đoạn xác nhận.'

          );

        }

      }


    // ======================================
    // KHÁNG CORTICOID THỨ PHÁT
    // ======================================

    } else if (

      v.standardSteroid === true &&

      v.episode === 'relapse' &&

      v.priorSSNS === true &&

      ['partial', 'none'].includes(v.response4)

    ) {

      out.push(

        'Phù hợp tiêu chí kháng corticoid thứ phát (secondary SRNS) theo KDIGO 2025; cần xác nhận chuyên khoa.'

      );


    } else if (

      v.response4 != null ||

      v.response6 != null

    ) {

      out.push(

        'Chưa đủ điều kiện phân loại đáp ứng corticoid của đợt điều trị.'

      );

    }


    return dxResult(

      'Đánh giá hội chứng thận hư',

      out.join('\n\n'),

      ns === true

        ? 'warn'

        : 'neutral'

    );

  };

})();

// ==========================================
// KẾT THÚC v0.7.5.3a
// ==========================================

// ==========================================
// v0.7.5.3b - TRUYỀN NHIỄM VÀ MIỄN DỊCH
// ==========================================

(() => {

  // ========================================
  // HÀM HỖ TRỢ
  // ========================================

  const get = id => {

    const item = DATA_CHAN_DOAN.find(
      x => x.id === id
    );

    if (!item) {
      throw new Error('Missing diagnosis: ' + id);
    }

    return item;

  };


  const field = (item, id) =>

    item.sections

      .flatMap(s => s.fields)

      .find(f => f.id === id);


  const invalid = (title, detail) => ({

    ...dxResult(title, detail, 'warn'),

    valid: false

  });


  const status = dx72Status;


  // ========================================
  // 1. PHOENIX SEPSIS
  // ========================================

  const sepsis = get('pediatric-sepsis');


  sepsis.note +=

    ' Nhập điểm thành phần đã tính bằng Phoenix 2024. Có thể tham khảo mục Phoenix trong tab Bảng điểm. Ô trống là chưa xác định, không mặc định bằng 0.';


  sepsis.calculate = v => {


    // Kiểm tra phạm vi

    if (

      (v.age != null && v.age >= 18) ||

      v.birthAdmission === true ||

      v.premature === true

    ) {

      return invalid(

        'Ngoài phạm vi Phoenix',

        'Cần áp dụng tiêu chuẩn phù hợp với đối tượng bệnh nhân.'

      );

    }


    if (

      v.age == null ||

      v.age < 0 ||

      v.birthAdmission !== false ||

      v.premature !== false

    ) {

      return dxResult(

        'Chưa xác nhận phạm vi Phoenix'

      );

    }


    // Điểm tối đa từng hệ cơ quan

    const organs = [

      ['resp', 'Hô hấp', 3],

      ['cv', 'Tim mạch', 6],

      ['coag', 'Đông máu', 2],

      ['neuro', 'Thần kinh', 2]

    ];


    let minimum = 0;

    let maximum = 0;

    const missing = [];


    for (const [id, label, limit] of organs) {

      const n = v[id];


      if (n == null) {

        maximum += limit;

        missing.push(label);

        continue;

      }


      if (

        !Number.isInteger(n) ||

        n < 0 ||

        n > limit

      ) {

        return invalid(

          'Điểm thành phần không hợp lệ',

          label + ': cần nhập từ 0 đến ' + limit + ' điểm.'

        );

      }


      minimum += n;

      maximum += n;

    }


    const summary = [

      minimum === maximum

        ? `Phoenix: ${minimum}/13 điểm.`

        : `Phoenix: khoảng ${minimum}–${maximum}/13 điểm.`,

      `Điểm tim mạch: ${v.cv ?? 'Chưa rõ'}.`,

      missing.length

        ? 'Chưa xác định: ' + missing.join(', ') + '.'

        : 'Đã nhập đủ bốn điểm thành phần.',

      'Không sử dụng điểm thấp để loại trừ sepsis.'

    ].join('\n');


    // Điều kiện nhiễm trùng

    if (v.infection !== true) {

      return dxResult(

        v.infection === false

          ? 'Chưa đáp ứng điều kiện nhiễm trùng'

          : 'Chưa xác định tình trạng nhiễm trùng',

        summary

      );

    }


    // Đã chắc chắn đạt ngưỡng sốc

    if (

      minimum >= 2 &&

      v.cv != null &&

      v.cv >= 1

    ) {

      return dxResult(

        'Đạt tiêu chuẩn sốc nhiễm khuẩn',

        summary,

        'danger'

      );

    }


    // Đã chắc chắn đạt ngưỡng sepsis

    if (minimum >= 2) {

      return dxResult(

        v.cv == null

          ? 'Đạt ngưỡng sepsis - chưa phân loại được sốc'

          : 'Đạt tiêu chuẩn nhiễm khuẩn huyết',

        summary,

        'warn'

      );

    }


    // Dữ liệu thiếu có thể thay đổi kết luận

    if (maximum >= 2) {

      return dxResult(

        'Chưa đủ dữ liệu xác định Phoenix Sepsis',

        summary,

        'warn'

      );

    }


    return dxResult(

      'Chưa đạt ngưỡng Phoenix Sepsis',

      summary

    );

  };


  // ========================================
  // 2. DUKE-ISCVID 2023
  // ========================================

  const duke = get('infective-endocarditis');


  field(duke, 'majorSurgery').note =

    'Chỉ tính khi đáp ứng tiêu chuẩn phẫu thuật của Table 2 và không có tiêu chuẩn chính hình ảnh hoặc xác nhận mô bệnh học/vi sinh từ phẫu thuật tương ứng.';


  field(duke, 'minorMicro').note =

    'Bằng chứng vi sinh phù hợp tiêu chuẩn phụ nhưng không đủ tiêu chuẩn chính. Không đếm lại cùng bằng chứng.';


  field(duke, 'minorImaging').note =

    'PET/CT đạt tiêu chuẩn phụ theo Table 2. Không đếm lại cùng bằng chứng hình ảnh đã dùng cho tiêu chuẩn chính.';


  field(duke, 'auscultation').note =

    'Hở van mới qua nghe tim chỉ được tính khi không có siêu âm tim để đánh giá theo Duke-ISCVID.';


  // Bổ sung xác nhận không đếm trùng

  duke.sections.push(

    dxSection('4. Kiểm tra tính nhất quán', [

      dxYesNo(

        'distinctMicro',

        'Nếu cả hai tiêu chuẩn vi sinh đều dương tính: đã xác nhận là bằng chứng độc lập đủ điều kiện'

      ),

      dxYesNo(

        'distinctImaging',

        'Nếu cả hai tiêu chuẩn hình ảnh đều dương tính: đã xác nhận là bằng chứng độc lập đủ điều kiện'

      )

    ])

  );


  const dukeOld = duke.calculate;


  duke.calculate = v => {


    if (

      v.majorSurgery === true &&

      (

        v.majorImaging === true ||

        v.pathology === true

      )

    ) {

      return invalid(

        'Cần kiểm tra tiêu chuẩn phẫu thuật',

        'Có khả năng tính trùng tiêu chuẩn chính. Đối chiếu Table 2 của Duke-ISCVID 2023.'

      );

    }


    if (

      v.majorMicro === true &&

      v.minorMicro === true &&

      v.distinctMicro !== true

    ) {

      return invalid(

        'Cần kiểm tra tiêu chuẩn vi sinh',

        'Chưa xác nhận các bằng chứng độc lập; không tự động đếm hai lần.'

      );

    }


    if (

      v.majorImaging === true &&

      v.minorImaging === true &&

      v.distinctImaging !== true

    ) {

      return invalid(

        'Cần kiểm tra tiêu chuẩn hình ảnh',

        'Chưa xác nhận các bằng chứng độc lập.'

      );

    }


    if (

      v.majorImaging === true &&

      v.auscultation === true

    ) {

      return invalid(

        'Cần kiểm tra tiêu chuẩn nghe tim',

        'Xác nhận điều kiện áp dụng tiêu chuẩn phụ nghe tim trước khi tính.'

      );

    }


    return dukeOld(v);

  };


  // ========================================
  // 3. HLH-2004
  // ========================================

  const hlh = get('hlh');


  field(hlh, 'fever').note =

    'Xác nhận tiêu chí sốt theo HLH-2004; bảng GeneReviews trình bày ngưỡng trên 38,5°C.';


  field(hlh, 'gene').note =

    'Chẩn đoán phân tử phù hợp HLH đã được chuyên gia xác nhận; không tự tính biến thể chưa rõ ý nghĩa là dương tính.';


  field(hlh, 'hemophagocytosis').note =

    'Xác nhận hình ảnh thực bào phù hợp tiêu chuẩn. Không có thực bào trên một mẫu tủy không loại trừ HLH.';


  hlh.note +=

    ' Ferritin tăng đơn độc không xác định HLH. Không tự thay đổi ngưỡng 5/8 thành 4/8 trong phiên bản HLH-2004.';


  hlh.references.push(

    dxRef(

      'GeneReviews. HLH-2004 Diagnostic Criteria. Table 1.',

      'https://www.ncbi.nlm.nih.gov/books/NBK1444/table/hlh.T.hlh2004_diagnostic_criteria/'

    )

  );


  // Giữ nguyên thuật toán HLH hiện tại.
  // Kiểm thử các ranh giới ở clinical-tests.js.


  // ========================================
  // 4. MIS-C - CDC/CSTE
  // ========================================

  const misc = get('misc');


  misc.calculate = v => {


    if (v.age == null) {

      return dxResult('Cần nhập tuổi');

    }


    if (v.age < 0 || v.age >= 21) {

      return invalid(

        'Ngoài phạm vi định nghĩa MIS-C',

        'CDC/CSTE áp dụng cho người dưới 21 tuổi.'

      );

    }


    const hematologic = dxOr(

      dxCompare(

        v.platelet,

        n => n < 150

      ),

      dxCompare(

        v.alc,

        n => n < 1

      )

    );


    const organs = [

      v.cardiac,

      v.mucocutaneous,

      v.shock,

      v.gi,

      hematologic

    ];


    const count = organs.filter(

      x => x === true

    ).length;


    const noAlternative =

      v.alternative == null

        ? null

        : !v.alternative;


    const clinical = dxAnd(

      v.fever,

      v.hospital,

      dxCompare(v.crp, n => n >= 30),

      dxAtLeast(organs, 2),

      noAlternative

    );


    const lab = dxOr(

      v.pcr,

      v.antibody

    );


    const detail = [

      `Tổn thương ${count}/5 nhóm cơ quan.`,

      'Tiêu chí lâm sàng: ' +

        status(clinical),

      'Bằng chứng xét nghiệm: ' +

        status(lab),

      'Liên hệ dịch tễ: ' +

        status(v.contact),

      'Tiêu chí hồ sơ tử vong: ' +

        status(v.deathRecord),

      'Đây là định nghĩa giám sát, không phải tiêu chuẩn chẩn đoán lâm sàng độc lập.'

    ].join('\n');


    // Kawasaki là chẩn đoán thay thế
    // cần loại khỏi báo cáo giám sát.

    // Confirmed

    if (

      clinical === true &&

      lab === true

    ) {

      return dxResult(

        'MIS-C: đạt mức ca xác định (confirmed)',

        detail,

        'warn'

      );

    }


    // Probable

    if (

      clinical === true &&

      v.contact === true

    ) {

      return dxResult(

        'MIS-C: đạt mức ca probable',

        detail +

        (lab === null

          ? '\nCó thể chuyển confirmed khi hoàn tất xét nghiệm.'

          : ''),

        'warn'

      );

    }


    // Suspect là nhánh độc lập.

    if (v.deathRecord === true) {

      return dxResult(

        'MIS-C: đạt tiêu chí hồ sơ tử vong (suspect)',

        detail +

        (v.alternative === true

          ? '\nCó chẩn đoán thay thế đã ghi nhận; cần đối chiếu hồ sơ trước báo cáo giám sát.'

          : ''),

        'warn'

      );

    }


    if (v.alternative === true) {

      return dxResult(

        'Không đạt điều kiện lâm sàng của định nghĩa giám sát',

        detail +

        '\nCó chẩn đoán thay thế phù hợp hơn.',

        'warn'

      );

    }


    if (

      clinical === null ||

      v.deathRecord == null ||

      (

        clinical === true &&

        (

          lab === null ||

          v.contact == null

        )

      )

    ) {

      return dxResult(

        'Chưa đủ dữ liệu phân loại MIS-C',

        detail

      );

    }


    return dxResult(

      'Chưa đạt định nghĩa giám sát MIS-C',

      detail +

      '\nKhông loại trừ MIS-C trên lâm sàng.'

    );

  };


  // ========================================
  // 5. LAO TRẺ EM
  // ========================================

  const tb = get('pediatric-tb');


  const tbOld = tb.calculate;


  tb.calculate = v => {


    const confirmed = dxOr(

      v.molecular,

      v.culture,

      v.smear

    );


    // Đã được bác sĩ chẩn đoán và quyết định
    // điều trị lao đầy đủ nhưng chưa xác nhận
    // được vi khuẩn học.

    if (

      v.clinicalDiagnosis === true &&

      confirmed !== true

    ) {

      return dxResult(

        'Lao được chẩn đoán lâm sàng',

        'Bác sĩ đã xác định bệnh lao và quyết định điều trị đầy đủ.\n' +

        'Chưa có bằng chứng xác nhận vi khuẩn học.\n' +

        'Có thể phân loại lại khi nhận được kết quả vi sinh dương tính.\n' +

        'Không phải chẩn đoán do ứng dụng tự suy ra từ số triệu chứng.',

        'warn'

      );

    }


    return tbOld(v);

  };


  tb.note +=

    ' Lao chẩn đoán lâm sàng không bắt buộc phải có tất cả xét nghiệm vi sinh âm tính. TST/IGRA dương tính đơn độc không xác định lao hoạt động.';


  tb.references.push(

    dxRef(

      'WHO operational handbook on tuberculosis. Module 5: Management of tuberculosis in children and adolescents. Definitions.',

      'https://www.ncbi.nlm.nih.gov/books/NBK588561/'

    )

  );


  // ========================================
  // 6. TAY CHÂN MIỆNG
  // QĐ 292/QĐ-BYT NGÀY 06/02/2024
  // ========================================

  const hfmd = get('hfmd');


  // Bổ sung sinh hiệu hỗ trợ tính tự động.
  // Giữ các lựa chọn lâm sàng cũ để
  // không bỏ sót dấu hiệu ngoài sinh hiệu.

  hfmd.sections.splice(

    1,

    0,

    dxSection('Sinh hiệu hỗ trợ phân độ', [

      dxNumber(

        'ageMonths',

        'Tuổi sau sinh',

        'tháng tròn',

        0,

        undefined,

        true

      ),

      dxNumber(

        'sbp',

        'Huyết áp tâm thu',

        'mmHg',

        1

      ),

      dxNumber(

        'dbp',

        'Huyết áp tâm trương',

        'mmHg',

        0

      ),

      dxNumber(

        'spo2',

        'SpO₂',

        '%',

        0,

        100

      ),

      dxNumber(

        'gcs',

        'Glasgow có thể đánh giá',

        'điểm',

        3,

        15,

        true

      ),

      dxYesNo(

        'avpuU',

        'AVPU mức U hoặc có hôn mê'

      ),

      dxYesNo(

        'seizure',

        'Có co giật'

      )

    ])

  );


  field(hfmd, 'd4shock').note =

    'Xác nhận sốc theo mục II.6.4. Bao gồm mạch/HA không đo được, tụt HA theo tuổi hoặc hiệu áp ≤25 mmHg.';


  field(hfmd, 'd3bp').note =

    'HA tâm thu ≥100 nếu dưới 12 tháng; ≥110 nếu 12 đến dưới 24 tháng; ≥115 nếu từ 24 tháng.';


  field(hfmd, 'd3pulse').note =

    'Ngưỡng trên 170 lần/phút khi không sốt. Đối chiếu ảnh hưởng thân nhiệt theo Bộ Y tế. Mạch chậm cũng cần đánh giá HA và tri giác.';


  field(hfmd, 'd2b2ataxia').label =

    'Thất điều: run chi, run người hoặc đi loạng choạng';


  field(hfmd, 'd3breath').label =

    'Thở nhanh, khó thở, thở rít hoặc SpO₂ dưới 94%';


  const hfmdOld = hfmd.calculate;


  hfmd.calculate = original => {


    const v = { ...original };


    // Cảnh báo nguy hiểm độc lập
    // với kết quả phân độ tự động.

    const urgent =

      v.avpuU === true ||

      v.seizure === true ||

      v.d4breath === true ||

      v.d4edema === true ||

      v.d4shock === true ||

      v.d4cyanosis === true ||

      (v.spo2 != null && v.spo2 < 92);


    // Kiểm tra tính hợp lý huyết áp

    if (

      v.sbp != null &&

      v.dbp != null &&

      v.dbp > v.sbp

    ) {

      return {

        ...dxResult(

          urgent

            ? 'Có dấu hiệu nguy hiểm - cần đánh giá khẩn'

            : 'Huyết áp chưa hợp lệ',

          'Huyết áp tâm trương lớn hơn tâm thu. Kiểm tra lại dữ liệu; không trì hoãn cấp cứu.',

          urgent ? 'danger' : 'warn'

        ),

        valid: false

      };

    }


    // Hiệu áp

    const pulsePressure =

      v.sbp != null &&

      v.dbp != null

        ? v.sbp - v.dbp

        : null;


    // Tụt huyết áp theo văn bản.
    // Mốc đúng 12 tháng không được
    // tự động suy diễn vì mục II.6.4
    // ghi <12 tháng và >12 tháng.

    let hypotension = null;


    if (

      v.ageMonths != null &&

      v.sbp != null

    ) {

      if (v.ageMonths < 12) {

        hypotension = v.sbp < 70;

      } else if (v.ageMonths > 12) {

        hypotension = v.sbp < 80;

      }

    }


    // Tăng huyết áp tâm thu độ 3

    let hypertension = null;


    if (

      v.ageMonths != null &&

      v.sbp != null

    ) {

      const threshold =

        v.ageMonths < 12 ? 100 :

        v.ageMonths < 24 ? 110 : 115;


      hypertension = v.sbp >= threshold;

    }


    // Ghi nhận dấu hiệu dương tính từ số liệu.
    // Không dùng số liệu âm tính để tự loại
    // bỏ dấu hiệu lâm sàng chưa đánh giá.

    if (

      hypotension === true ||

      (

        pulsePressure !== null &&

        pulsePressure <= 25

      )

    ) {

      v.d4shock = true;

    }


    if (hypertension === true) {

      v.d3bp = true;

    }


    if (v.spo2 != null) {

      if (v.spo2 < 92) {

        v.d4cyanosis = true;

      }

      if (v.spo2 < 94) {

        v.d3breath = true;

      }

    }


    if (v.gcs != null && v.gcs < 10) {

      v.d2b2gcs = true;

    }


    // Ngăn mâu thuẫn trong bệnh sử giật mình

    if (

      v.d2aJerk === true &&

      (

        v.d2b1exam === true ||

        v.d2b1freq === true

      )

    ) {

      // Giữ dấu hiệu nặng hơn.

      v.d2aJerk = false;

    }


    // Tính bằng thuật toán phân độ đã có

    const result = hfmdOld(v);


    const extras = [];


    if (pulsePressure !== null) {

      extras.push(

        'Hiệu áp: ' +

        dx72Format(pulsePressure) +

        ' mmHg.'

      );

    }


    if (v.spo2 != null) {

      extras.push(

        'SpO₂ ghi nhận: ' +

        v.spo2 +

        '%.'

      );

    }


    if (

      v.ageMonths === 12 &&

      v.sbp != null

    ) {

      extras.push(

        'Tuổi đúng 12 tháng: cần xác nhận tiêu chuẩn tụt HA theo hướng dẫn cơ sở vì văn bản chưa ghi rõ mốc này.'

      );

    }


    if (

      v.avpuU === true ||

      v.seizure === true

    ) {

      extras.push(

        'Có co giật hoặc hôn mê: cần đánh giá cấp cứu bất kể phân độ đang hiển thị.'

      );

    }


    if (

      original.d4shock === false &&

      v.d4shock === true

    ) {

      extras.push(

        'Thông số huyết áp gợi ý tiêu chí sốc mặc dù đã chọn Không; cần đo và xác nhận lại.'

      );

    }


    if (

      original.d4cyanosis === false &&

      v.d4cyanosis === true

    ) {

      extras.push(

        'SpO₂ đạt ngưỡng độ 4 mặc dù tiêu chí tương ứng được chọn Không.'

      );

    }


    if (

      original.d2aJerk === true &&

      (

        original.d2b1exam === true ||

        original.d2b1freq === true

      )

    ) {

      extras.push(

        'Bệnh sử giật mình chưa nhất quán; đang ưu tiên dấu hiệu mức độ cao hơn.'

      );

    }


    const danger =

      urgent ||

      v.d4shock === true ||

      result.level === 'danger';


    return {

      ...result,

      title:

        v.avpuU === true ||

        v.seizure === true

          ? 'Cảnh báo thần kinh nặng — ' + result.title

          : result.title,

      detail:

        result.detail +

        (

          extras.length

            ? '\n\n' + extras.join('\n')

            : ''

        ),

      level: danger

        ? 'danger'

        : result.level

    };

  };


  hfmd.note +=

    ' Sinh hiệu nhập thêm hỗ trợ nhận diện dấu hiệu dương tính; không tự loại trừ các dấu hiệu khác. Ưu tiên độ cao nhất. Co giật và hôn mê được cảnh báo độc lập với phân độ.';


  hfmd.references.push(

    dxRef(

      'Bộ Y tế. QĐ 292/QĐ-BYT ngày 06/02/2024. Bản hướng dẫn đầy đủ, mục II.6 và Phụ lục 1.',

      'https://www.benhviennhabe.vn/vnt_upload/news/02_2024/1359_SYT_NVY__trin_khai_Quyt_nh_s_292_Q_BYT__Hng_dn_chn_on_iu_tr_tay_chn_ming.pdf'

    )

  );


})();

// ==========================================
// KẾT THÚC v0.7.5.3b
// ==========================================

// ==========================================
// v0.7.5.3c - PARDS / PHẢN VỆ / PALF
// ==========================================

(() => {
  const get = id => {
    const item = DATA_CHAN_DOAN.find(x => x.id === id);
    if (!item) throw new Error('Missing diagnosis: ' + id);
    return item;
  };

  // ========================================
  // 1. PARDS - PALICC-2
  // ========================================

  const p = get('pards');

  p.sections[0].fields.push(
    dxYesNo(
      'specialPopulation',
      'Có tim bẩm sinh tím hoặc bệnh phổi mạn cần IMV từ trước đợt bệnh'
    ),
    dxYesNo(
      'airwayOnly',
      'Suy hô hấp chỉ do tắc nghẽn đường thở',
      'Ví dụ hen cấp hoặc co thắt phế quản đơn thuần.'
    )
  );

  const pOld = p.calculate;

  p.calculate = v => {

    // Giữ kết luận chẩn đoán nhưng tạm bỏ phân độ
    // khi chưa xác nhận nhóm bệnh nền.

    const canGrade = v.specialPopulation === false;

    const r = pOld({
      ...v,
      fourHours: canGrade ? v.fourHours : false
    });

    // Không phân loại Possible PARDS nếu
    // suy hô hấp chỉ do tắc nghẽn đường thở.

    if (r.title === 'Possible PARDS' &&
        v.airwayOnly !== false) {
      return dxResult(
        'Cần xác nhận điều kiện Possible PARDS',
        r.detail +
        '\nCần loại trừ suy hô hấp chỉ do tắc nghẽn đường thở.',
        'warn'
      );
    }

    if (r.title === 'Đạt tiêu chuẩn PARDS' &&
        !canGrade) {

      return dxResult(
        'Đạt tiêu chuẩn PARDS - chưa phân tầng mức độ',
        r.detail.split('\nChưa phân độ:')[0] +
        (v.specialPopulation === true
          ? '\nCó bệnh tim phổi nền thuộc nhóm đặc biệt. Không áp dụng phân tầng OI/OSI thông thường.'
          : '\nChưa xác nhận nhóm bệnh tim phổi nền.'),
        'warn'
      );
    }

    return r;
  };

  p.note +=
    ' Không áp dụng phân tầng OI/OSI thông thường cho tim bẩm sinh tím hoặc bệnh phổi mạn cần IMV từ trước.';

  // ========================================
  // 2. PHẢN VỆ - WAO / BỘ Y TẾ
  // ========================================

  const a = get('anaphylaxis');

  a.subtitle =
    'WAO 2020 và phân độ theo TT 51/2017/TT-BYT';

  a.note =
    'Không chờ đủ tiêu chuẩn để xử trí phản vệ nghi ngờ. WAO và phân độ Bộ Y tế là hai hệ thống đánh giá riêng. Mức độ có thể tiến triển rất nhanh.';

  a.sections.push(
    dxSection('3. Phân độ theo Bộ Y tế', [
      dxSelect(
        'mohGrade',
        'Mức độ phản vệ đã được bác sĩ đánh giá',
        [
          ['Chưa xác định', 0],
          ['Độ I: chỉ da, dưới da hoặc niêm mạc', 1],
          ['Độ II: từ hai biểu hiện ở nhiều cơ quan', 2],
          ['Độ III: biểu hiện nguy kịch', 3],
          ['Độ IV: ngừng hô hấp hoặc tuần hoàn', 4]
        ],
        'Đối chiếu đầy đủ Phụ lục II của TT 51/2017/TT-BYT.'
      ),
      dxYesNo(
        'arrest',
        'Có ngừng hô hấp hoặc ngừng tuần hoàn'
      ),
      dxYesNo(
        'critical',
        'Có dấu hiệu nguy kịch về đường thở, hô hấp, tuần hoàn hoặc thần kinh',
        'Ví dụ phù thanh quản, tím tái, sốc, hôn mê hoặc co giật.'
      )
    ])
  );

  const aOld = a.calculate;

  a.calculate = v => {
    const r = aOld(v);

    let grade = v.mohGrade ?? 0;
    const extras = [];

    if (v.arrest === true) {
      grade = 4;
      extras.push(
        'Có ngừng hô hấp hoặc tuần hoàn: cần hồi sức ngay.'
      );
    }

    if (v.critical === true && grade < 3) {
      extras.push(
        'Có dấu hiệu nguy kịch: cần đánh giá lại phân độ III–IV.'
      );
    }

    const danger =
      grade >= 3 ||
      v.arrest === true ||
      v.critical === true ||
      v.hypotension === true ||
      v.circulation === true ||
      v.larynx === true ||
      v.bronchospasm === true ||
      v.resp === true;

    const roman = ['', 'I', 'II', 'III', 'IV'];

    return {
      ...r,
      title: danger
        ? 'Cảnh báo nguy hiểm - đánh giá cấp cứu'
        : r.title,

      detail: [
        r.title,
        r.detail,
        grade > 0
          ? 'Phân độ Bộ Y tế: độ ' + roman[grade] + '.'
          : 'Chưa xác định phân độ Bộ Y tế.',
        ...extras,
        'Không trì hoãn xử trí phản vệ nghi ngờ để hoàn thành phiếu.'
      ].filter(Boolean).join('\n\n'),

      level: danger
        ? 'danger'
        : grade === 2
          ? 'warn'
          : r.level
    };
  };

  a.references.push(
    dxRef(
      'Bộ Y tế. Thông tư 51/2017/TT-BYT. Phụ lục II: Hướng dẫn chẩn đoán mức độ phản vệ.',
      'https://vbpl.moj.gov.vn/boyte/Pages/vbpq-toanvan.aspx?ItemID=128248'
    )
  );

  // ========================================
  // 3. SUY GAN CẤP NHI KHOA - PALF
  // ========================================

  const l = get('palf');

  const lOld = l.calculate;

  l.calculate = v => {
    const r = lOld(v);

    const highINR =
      v.inr != null && v.inr >= 2;

    const borderlineINR =
      v.inr != null &&
      v.inr >= 1.5 &&
      v.encephalopathy !== false;

    const suspected =
      v.acute !== false &&
      v.liverInjury !== false &&
      v.chronic !== true &&
      (highINR || borderlineINR);

    // Giữ kết luận nếu đã đủ tiêu chuẩn.

    if (r.title ===
        'Đạt tiêu chuẩn suy gan cấp nhi khoa') {
      return r;
    }

    // Không để dữ liệu vitamin K hoặc bệnh não
    // gan chưa rõ làm mất cảnh báo cấp cứu.

    if (suspected) {
      return dxResult(
        'Cảnh báo nghi suy gan cấp nhi khoa',
        r.detail +
        '\nCần đánh giá khẩn nguyên nhân rối loạn đông máu, đáp ứng vitamin K và bệnh não gan.' +
        '\nKhông trì hoãn hội chẩn chuyên khoa gan mật và hồi sức.',
        'danger'
      );
    }

    // Bệnh gan mạn không thuộc PALF cổ điển,
    // nhưng vẫn có thể là tình trạng nguy hiểm.

    if (highINR && v.chronic === true) {
      return dxResult(
        'Rối loạn đông máu nặng trên bệnh gan mạn',
        'Ngoài định nghĩa PALF cổ điển. Cần đánh giá chuyên khoa khẩn trương.',
        'danger'
      );
    }

    return r;
  };

  l.note +=
    ' INR đạt ngưỡng cần được cảnh báo ngay cả khi chưa hoàn tất đánh giá đáp ứng vitamin K.';

  l.references.push(
    dxRef(
      'ISPGHAN. Diagnosis and management of pediatric acute liver failure. Consensus recommendations, 2024.',
      'https://doi.org/10.1007/s12072-024-10720-3'
    )
  );

})();

// KẾT THÚC BẢN VÁ v0.7.5.3c

// ==========================================
// v0.7.5.3d - DKA / HHS / AKI
// ==========================================

(() => {
  const get = id => {
    const item = DATA_CHAN_DOAN.find(x => x.id === id);
    if (!item) throw new Error('Missing diagnosis: ' + id);
    return item;
  };

  const cmp = dxCompare;
  const fmt = dx72Format;
  const status = dx72Status;

  // ========================================
  // 1-2. DKA VÀ HHS - ISPAD 2022
  // ========================================

  function metabolic(v) {
    const ph = v.gasType === 'venous' ? v.ph : null;

    const glucose = cmp(v.glucose, n => n > 11);
    const highGlucose = cmp(v.glucose, n => n > 33.3);

    const acid = dxOr(
      cmp(ph, n => n < 7.3),
      cmp(v.hco3, n => n < 18)
    );

    const bloodKetone = cmp(v.ketone, n => n >= 3);
    const urineKetone = cmp(v.urineKetone, n => n >= 2);

    const ketosis = v.ketone != null
      ? bloodKetone
      : urineKetone;

    const discordant =
      bloodKetone !== null &&
      urineKetone !== null &&
      bloodKetone !== urineKetone;

    const osm = v.sodium != null && v.glucose != null
      ? 2 * v.sodium + v.glucose
      : null;

    const highOsm = cmp(osm, n => n > 320);
    const dka = dxAnd(glucose, acid, ketosis);
    const mixed = dxAnd(dka, highGlucose, highOsm);

    const hhsPH = v.gasType === 'venous'
      ? cmp(v.ph, n => n > 7.25)
      : v.gasType === 'arterial'
        ? cmp(v.ph, n => n > 7.30)
        : null;

    const mildKetosis = dxAnd(
      v.mildKetosisConfirmed,
      v.ketone != null
        ? cmp(v.ketone, n => n < 3)
        : nullIfAbsent(v.urineKetone),
      v.urineKetone != null
        ? cmp(v.urineKetone, n => n <= 1)
        : true
    );

    const hhs = dxAnd(
      highGlucose,
      highOsm,
      hhsPH,
      cmp(v.hco3, n => n > 15),
      mildKetosis
    );

    // Phân độ toan theo mức nặng nhất
    const severity =
      (ph != null && ph < 7.1) ||
      (v.hco3 != null && v.hco3 < 5)
        ? 3
        : (ph != null && ph < 7.2) ||
          (v.hco3 != null && v.hco3 < 10)
          ? 2
          : acid === true ? 1 : 0;

    const severityText = [
      'Chưa xác định',
      'Nhẹ',
      'Trung bình',
      'Nặng'
    ][severity];

    const incompleteSeverity =
      severity < 3 &&
      (ph == null || v.hco3 == null);

    const summary = [
      'Glucose >11 mmol/L: ' + status(glucose),
      'Toan chuyển hóa theo ISPAD: ' + status(acid),
      'Tăng ceton đạt ngưỡng DKA: ' + status(ketosis),
      'Áp lực thẩm thấu hiệu dụng: ' +
        fmt(osm) + ' mOsm/kg.',
      'Tiêu chuẩn sinh hóa DKA: ' + status(dka),
      'Tiêu chuẩn sinh hóa HHS: ' + status(hhs),
      discordant
        ? 'CẢNH BÁO: Ceton máu và niệu không tương đồng. Kiểm tra thời điểm lấy mẫu và phương pháp xét nghiệm.'
        : ''
    ].filter(Boolean).join('\n');

    const acidText =
      '\nMức độ toan: ' + severityText +
      (incompleteSeverity
        ? ' (mức tối thiểu đã ghi nhận).'
        : '.');

    // Ưu tiên thể hỗn hợp
    if (mixed === true) {
      return dxResult(
        'Đạt tiêu chuẩn thể hỗn hợp DKA/HHS',
        summary + acidText +
        '\nCần đánh giá cấp cứu theo bệnh cảnh hỗn hợp.',
        'danger'
      );
    }

    if (dka === true) {
      return dxResult(
        'Đạt tiêu chuẩn DKA',
        summary + acidText +
        (mixed === null
          ? '\nChưa loại trừ thể hỗn hợp DKA/HHS.'
          : ''),
        'danger'
      );
    }

    // Không khẳng định HHS đơn thuần khi
    // còn nghi ngờ DKA hoặc ceton bất đồng
    if (hhs === true && dka === false && !discordant) {
      return dxResult(
        'Đạt tiêu chuẩn sinh hóa HHS',
        summary +
        '\nCần đánh giá cấp cứu.',
        'danger'
      );
    }

    // DKA không tăng glucose rõ hoặc
    // kết quả ceton chưa tương đồng
    if (acid === true &&
        dxOr(bloodKetone, urineKetone) === true) {
      return dxResult(
        'Cảnh báo nhiễm toan ceton',
        summary + acidText +
        '\nCần đánh giá DKA không tăng glucose rõ, DKA đã điều trị một phần hoặc căn nguyên khác.',
        'danger'
      );
    }

    if (highGlucose === true && highOsm === true) {
      return dxResult(
        'Tăng glucose và tăng áp lực thẩm thấu nặng',
        summary +
        '\nCần phân biệt HHS và thể hỗn hợp DKA/HHS.',
        'danger'
      );
    }

    if (severity === 3) {
      return dxResult(
        'Cảnh báo toan nặng',
        summary +
        '\nChưa xác định đầy đủ căn nguyên.',
        'danger'
      );
    }

    return dxResult(
      dka === null || hhs === null || discordant
        ? 'Chưa đủ dữ liệu phân loại DKA/HHS'
        : 'Chưa đạt nhóm tiêu chuẩn đã đánh giá',
      summary +
      '\nKhông loại trừ bệnh khi dữ liệu còn thiếu.',
      'warn'
    );
  }

  function nullIfAbsent(n) {
    return n == null ? null : n <= 1;
  }

  // Dùng chung thuật toán cho hai bệnh
  for (const id of ['dka', 'hhs']) {
    const item = get(id);

    item.sections[0].fields.push(
      dxYesNo(
        'mildKetosisConfirmed',
        'Đã xác nhận ceton không tăng hoặc chỉ tăng nhẹ theo tiêu chuẩn HHS',
        'Không mặc định mọi BOHB dưới 3 mmol/L đều là tăng nhẹ.'
      )
    );

    item.calculate = metabolic;

    item.note +=
      ' DKA và HHS dùng chung thuật toán. Ưu tiên BOHB máu; kết quả không tương đồng không được dùng để loại trừ cấp cứu chuyển hóa.';
  }

  // ========================================
  // 3. AKI - KDIGO 2012
  // ========================================

  const aki = get('aki');
  const akiOld = aki.calculate;

  aki.sections.push(
    dxSection('Xác nhận dữ liệu theo dõi', [
      dxYesNo(
        'urineReliable',
        'Lượng nước tiểu được ghi nhận đầy đủ trong khoảng theo dõi liên tục đã nhập'
      ),
      dxYesNo(
        'anuria12',
        'Đã xác nhận vô niệu liên tục ít nhất 12 giờ'
      )
    ])
  );

  aki.calculate = original => {
    const v = { ...original };

    // Giữ nguyên giới hạn không áp dụng
    // KDIGO thông thường cho sơ sinh
    if (v.neonatal !== false) {
      return akiOld(v);
    }

    // Không phân độ từ số liệu nước tiểu
    // không đầy đủ hoặc không đáng tin cậy
    if (v.urineReliable !== true) {
      v.urine = null;
    }

    const r = akiOld(v);

    if (v.anuria12 === true) {
      return dxResult(
        'AKI giai đoạn 3',
        r.detail +
        '\nĐạt tiêu chí vô niệu liên tục ≥12 giờ.',
        'danger'
      );
    }

    return {
      ...r,
      detail: [
        r.detail,
        original.urineReliable !== true
          ? 'Chưa xác nhận độ tin cậy của lượng nước tiểu; chưa sử dụng thông số này để phân giai đoạn.'
          : '',
        'Cần đánh giá riêng các cửa sổ 6, 12 và 24 giờ. Giá trị trung bình trong khoảng dài có thể che lấp thiểu niệu ở khoảng ngắn hơn.'
      ].filter(Boolean).join('\n')
    };
  };

  aki.note +=
    ' Chỉ sử dụng lượng nước tiểu khi xác nhận khoảng theo dõi liên tục và đầy đủ. Luôn đánh giá giai đoạn cao nhất từ các dữ liệu hợp lệ.';

})();

// KẾT THÚC v0.7.5.3d

// ==========================================
// v0.7.5.3e - BỆNH LÝ SƠ SINH
// ==========================================

(() => {
  const get = id => {
    const item = DATA_CHAN_DOAN.find(x => x.id === id);
    if (!item) throw new Error('Missing diagnosis: ' + id);
    return item;
  };

  const append = (r, detail) => ({
    ...r,
    detail: [r.detail, detail].filter(Boolean).join('\n\n')
  });

  // ========================================
  // 1. NHIỄM KHUẨN SƠ SINH - NICE
  // ========================================

  const s = get('neonatal-sepsis');
  const sOld = s.calculate;

  s.calculate = v => {
    const r = sOld(v);

    const redFlags = [
      ['Ngừng thở', v.apnea],
      ['Co giật', v.seizure],
      ['Cần hồi sức tim phổi', v.cpr],
      ['Cần thở máy', v.ventilation],
      ['Sốc', v.shock]
    ];

    const positive = redFlags
      .filter(x => x[1] === true)
      .map(x => x[0]);

    // Không phụ thuộc thời điểm khởi phát
    if (positive.length > 0) {
      return dxResult(
        'Có dấu hiệu nguy hiểm - đánh giá cấp cứu',
        [
          r.title,
          r.detail,
          'Dấu hiệu nguy hiểm: ' + positive.join(', '),
          'Cần đánh giá và ổn định bệnh nhân ngay.',
          'Không chờ CRP hoặc kết quả cấy máu để xử trí trẻ không ổn định.'
        ].filter(Boolean).join('\n'),
        'danger'
      );
    }

    return r;
  };

  s.note +=
    ' Cảnh báo nguy hiểm được ưu tiên ở cả nhiễm khuẩn khởi phát sớm, muộn và khi chưa rõ thời điểm.';

  // ========================================
  // 2. HIE - AAP 2026
  // ========================================

  const h = get('neonatal-hie');
  const hOld = h.calculate;

  h.calculate = v => {
    const r = hOld(v);

    const domains = [
      v.consciousness,
      v.activity,
      v.posture,
      v.tone,
      v.reflex,
      v.autonomic
    ];

    const significant = dxOr(
      v.seizure,
      dxAtLeast(
        domains.map(n => dxCompare(n, x => x >= 2)),
        3
      )
    );

    const urgent =
      v.seizure === true ||
      domains.some(n => n === 3) ||
      (v.examValid === true && significant === true);

    const age35 =
      v.gestation != null &&
      v.gestation >= 35 &&
      v.gestation < 36;

    const late =
      v.hours != null &&
      v.hours > 6 &&
      v.hours <= 24;

    // Tuổi thai dưới 35 tuần
    if (v.gestation != null && v.gestation < 35) {
      return dxResult(
        'Không thuộc nhóm hạ thân nhiệt khuyến nghị',
        r.detail +
        '\nAAP 2026 không khuyến nghị hạ thân nhiệt ở tuổi thai dưới 35 tuần.' +
        '\nVẫn cần đánh giá và điều trị bệnh não sơ sinh.',
        urgent ? 'danger' : 'warn'
      );
    }

    // Ngoài cửa sổ được xem xét
    if (v.hours != null && v.hours > 24) {
      return dxResult(
        'Ngoài cửa sổ xem xét hạ thân nhiệt 24 giờ',
        r.detail +
        '\nCần đánh giá chuyên khoa và điều trị hỗ trợ phù hợp.',
        urgent ? 'danger' : 'warn'
      );
    }

    // Nhóm cần hội chẩn cá thể hóa
    if (age35 || late) {
      return dxResult(
        urgent
          ? 'Bệnh não sơ sinh - cần hội chẩn khẩn'
          : 'Ngoài nhóm hạ thân nhiệt thường quy',
        [
          r.detail,
          age35 ? 'Tuổi thai 35 đến dưới 36 tuần.' : '',
          late ? 'Tuổi sau sinh trên 6 đến 24 giờ.' : '',
          'Chỉ cân nhắc cá thể hóa khi bệnh cảnh HIE trung bình/nặng phù hợp.',
          'Cần xác nhận căn nguyên, điều kiện loại trừ và khả năng điều trị.',
          'Không tự động chỉ định hạ thân nhiệt.'
        ].filter(Boolean).join('\n'),
        urgent ? 'danger' : 'warn'
      );
    }

    // Không để chống chỉ định hạ thân nhiệt
    // che mất cảnh báo thần kinh nguy hiểm
    if (urgent) {
      return {
        ...append(
          r,
          'Có dấu hiệu thần kinh đáng lo ngại; cần đánh giá chuyên khoa khẩn trương.'
        ),
        level: 'danger'
      };
    }

    return r;
  };

  h.note +=
    ' Các trường hợp 35 đến dưới 36 tuần hoặc trên 6 đến 24 giờ cần hội chẩn cá thể hóa, không phải chỉ định tự động.';

  // ========================================
  // 3. NEC - MODIFIED BELL
  // ========================================

  const n = get('nec');
  const nOld = n.calculate;

  n.calculate = v => {
    const r = nOld(v);

    const flags = [
      ['Hơi tự do trong ổ bụng', v.freeAir],
      ['Tụt huyết áp hoặc sốc', v.hypotension],
      ['Viêm phúc mạc', v.peritonitis],
      ['Ngừng thở nặng', v.severeApnea],
      ['Toan chuyển hóa kết hợp toan hô hấp',
        v.mixedAcidosis]
    ];

    const positive = flags
      .filter(x => x[1] === true)
      .map(x => x[0]);

    if (positive.length > 0) {
      return {
        ...r,
        title: 'Cảnh báo bệnh nặng - ' + r.title,
        detail: [
          r.detail,
          'Dấu hiệu nguy hiểm: ' + positive.join(', '),
          'Cần đánh giá hồi sức và hội chẩn ngoại khoa khẩn khi phù hợp.',
          'Không sử dụng giai đoạn Bell thấp để loại trừ bệnh lý ruột nặng.'
        ].filter(Boolean).join('\n'),
        level: 'danger'
      };
    }

    return r;
  };

  n.note +=
    ' Cảnh báo dấu hiệu nguy hiểm độc lập với phân giai đoạn Modified Bell.';

  // ========================================
  // 4. CMV BẨM SINH
  // ========================================

  const c = get('congenital-cmv');
  const cOld = c.calculate;

  c.sections[0].fields.push(
    dxYesNo(
      'salivaTimingValid',
      'Mẫu nước bọt được lấy trên 1 giờ sau bú mẹ',
      'Giúp hạn chế khả năng dương tính do nhiễm CMV từ sữa mẹ.'
    )
  );

  c.calculate = v => {
    const r = cOld(v);

    const earlySaliva =
      v.salivaPCR === 'positive' &&
      v.salivaAge != null &&
      v.salivaAge <= 21;

    const earlyUrineNegative =
      v.urinePCR === 'negative' &&
      v.urineAge != null &&
      v.urineAge <= 21;

    const earlyUrinePositive =
      v.urinePCR === 'positive' &&
      v.urineAge != null &&
      v.urineAge <= 21;

    const confirmed =
      earlyUrinePositive ||
      v.prenatal === true ||
      v.dbs === true;

    // Xét nghiệm nước bọt và nước tiểu bất đồng
    if (earlySaliva && earlyUrineNegative) {
      return dxResult(
        confirmed
          ? r.title
          : 'Kết quả CMV nước bọt và nước tiểu chưa tương đồng',
        r.detail +
        '\nCần kiểm tra chất lượng và thời điểm lấy mẫu.' +
        '\nCân nhắc xác nhận lại bằng PCR nước tiểu trong cửa sổ chẩn đoán nếu còn phù hợp.' +
        '\nKhông xác định cCMV chỉ từ PCR nước bọt dương tính.',
        r.level === 'danger' ? 'danger' : 'warn'
      );
    }

    if (earlySaliva && v.salivaTimingValid !== true) {
      return append(
        r,
        'Chưa xác nhận mẫu nước bọt được lấy trên 1 giờ sau bú mẹ. Cần lưu ý khả năng nhiễm CMV từ sữa mẹ và xác nhận bằng nước tiểu.'
      );
    }

    if (v.urinePCR === 'positive' &&
        v.urineAge > 21 &&
        !confirmed) {
      return append(
        r,
        'PCR nước tiểu dương tính sau 21 ngày không đủ để phân biệt nhiễm bẩm sinh và sau sinh.'
      );
    }

    return r;
  };

  c.note +=
    ' Ghi nhận thời điểm lấy bệnh phẩm, không phải ngày trả kết quả.';

})();

// KẾT THÚC v0.7.5.3e

// ==========================================
// v0.7.5.3f - HOÀN THIỆN CHẨN ĐOÁN
// ==========================================

(() => {
  const get = id => {
    const item = DATA_CHAN_DOAN.find(x => x.id === id);
    if (!item) throw new Error('Missing diagnosis: ' + id);
    return item;
  };

  const alert = (r, title, message) => ({
    ...r,
    title,
    detail: [
      r.title,
      r.detail,
      message
    ].filter(Boolean).join('\n\n'),
    level: 'danger'
  });

  // ========================================
  // 1. THẤP TIM CẤP - JONES 2015
  // ========================================

  const arf = get('acute-rheumatic-fever');
  const arfOld = arf.calculate;

  arf.sections.push(
    dxSection('Đánh giá biến chứng tim mạch', [
      dxYesNo(
        'heartFailure',
        'Có biểu hiện suy tim cấp'
      ),
      dxYesNo(
        'hemodynamicInstability',
        'Có rối loạn huyết động hoặc sốc'
      ),
      dxYesNo(
        'echoDone',
        'Đã đánh giá siêu âm tim Doppler'
      )
    ])
  );

  arf.calculate = v => {
    const r = arfOld(v);

    if (v.echoDone !== true) {
      r.detail +=
        '\nCần siêu âm tim Doppler khi nghi ngờ thấp tim cấp, kể cả khi không có tiếng thổi.';
    }

    if (v.heartFailure === true ||
        v.hemodynamicInstability === true) {
      return alert(
        r,
        'Cảnh báo biến chứng tim mạch nặng',
        'Cần đánh giá hồi sức và tim mạch khẩn, bất kể đã đủ tổ hợp Jones hay chưa.'
      );
    }

    return r;
  };

  arf.note +=
    ' Cảnh báo biến chứng tim mạch độc lập với tổ hợp Jones.';

  // ========================================
  // 2. VIÊM TỤY CẤP - INSPPIRE / NASPGHAN
  // ========================================

  const ap = get('acute-pancreatitis');
  const apOld = ap.calculate;

  ap.calculate = v => {
    const r = apOld(v);

    if (v.organFailure === true) {
      const persistent =
        v.failureHours != null &&
        v.failureHours > 48;

      return alert(
        r,
        'Cảnh báo suy cơ quan',
        persistent
          ? 'Suy cơ quan kéo dài trên 48 giờ. Nếu xác định viêm tụy cấp và suy cơ quan liên quan, phù hợp nhóm viêm tụy cấp nặng.'
          : 'Có suy cơ quan. Cần đánh giá hồi sức và theo dõi thời gian kéo dài trước khi xác lập phân độ.'
      );
    }

    return r;
  };

  ap.note +=
    ' Chưa đủ tiêu chuẩn chẩn đoán viêm tụy không phải lý do trì hoãn đánh giá suy cơ quan.';

  ap.references.push(
    dxRef(
      'NASPGHAN. Classification of Acute Pancreatitis in the Pediatric Population. 2017.',
      'https://pubmed.ncbi.nlm.nih.gov/28333771/'
    )
  );

  // ========================================
  // 3. HEN PHẾ QUẢN - GINA 2026
  // ========================================

  const asthma = get('asthma');
  const asthmaOld = asthma.calculate;

  asthma.sections.push(
    dxSection('Dấu hiệu cấp cứu hô hấp', [
      dxYesNo(
        'silentChest',
        'Phổi im lặng do thông khí rất kém'
      ),
      dxYesNo(
        'alteredConsciousness',
        'Lơ mơ, lú lẫn hoặc giảm ý thức'
      ),
      dxYesNo(
        'respiratoryFailure',
        'Có dấu hiệu suy hô hấp nặng hoặc kiệt sức'
      )
    ])
  );

  asthma.calculate = v => {
    const r = asthmaOld(v);

    if (v.silentChest === true ||
        v.alteredConsciousness === true ||
        v.respiratoryFailure === true) {
      return alert(
        r,
        'Cảnh báo cấp cứu hô hấp',
        'Có dấu hiệu hô hấp nguy hiểm. Cần đánh giá và xử trí ngay, không chờ xác nhận chẩn đoán hen hoặc thực hiện hô hấp ký.'
      );
    }

    if (v.spirometryValid !== true &&
        ['child', 'adolescent'].includes(v.ageGroup)) {
      r.detail +=
        '\nChưa xác nhận chất lượng hô hấp ký; không sử dụng nghiệm pháp này để xác định hoặc loại trừ hen.';
    }

    return r;
  };

  asthma.note +=
    ' Đánh giá kiểm soát triệu chứng không thay thế phân độ cơn hen cấp.';

  // ========================================
  // 4. VIÊM NÃO TỰ MIỄN - CELLUCCI 2020
  // ========================================

  const ae = get('autoimmune-encephalitis');
  const aeOld = ae.calculate;

  ae.sections.push(
    dxSection('Dấu hiệu thần kinh nguy hiểm', [
      dxYesNo(
        'statusEpilepticus',
        'Có trạng thái động kinh'
      ),
      dxYesNo(
        'severeDysautonomia',
        'Có rối loạn thần kinh tự chủ nặng'
      ),
      dxYesNo(
        'severeConsciousness',
        'Giảm ý thức nặng hoặc hôn mê'
      ),
      dxYesNo(
        'centralHypoventilation',
        'Giảm thông khí trung ương hoặc suy hô hấp'
      )
    ])
  );

  ae.calculate = v => {
    const r = aeOld(v);

    if (v.statusEpilepticus === true ||
        v.severeDysautonomia === true ||
        v.severeConsciousness === true ||
        v.centralHypoventilation === true) {
      return alert(
        r,
        'Cảnh báo bệnh não nặng',
        'Cần đánh giá thần kinh và hồi sức khẩn. Không chờ kết quả kháng thể để xử trí biến chứng cấp cứu.'
      );
    }

    return r;
  };

  ae.note +=
    ' Cửa sổ khởi phát theo Cellucci là dưới 3 tháng. Cảnh báo cấp cứu độc lập với kết quả phân loại miễn dịch.';

})();

// KẾT THÚC v0.7.5.3f

// v0.7.5.4 - Trạng thái nội dung
DATA_CHAN_DOAN.forEach(item => {
  item.quality = {
    development: item.planned ? 'planned' : 'implemented',
    evidence: 'preliminary',
    software: item.planned ? 'pending' : 'partial',
    clinical: 'unvalidated',
    testVersion: item.planned ? null : '0.7.5.3'
  };
});
// ==========================================
// v0.8.10a - SLE CLASSIFICATION ENGINE
// ==========================================
const SLE_EULAR_DOMAINS = [
  [['euFever', 2]],
  [['euLeukopenia', 3], ['euThrombocytopenia', 4], ['euHemolysis', 4]],
  [['euDelirium', 2], ['euPsychosis', 3], ['euSeizure', 5]],
  [['euAlopecia', 2], ['euOralUlcer', 2], ['euCutaneousChronic', 4], ['euCutaneousAcute', 6]],
  [['euEffusion', 5], ['euPericarditis', 6]],
  [['euJoint', 6]],
  [['euProteinuria', 4], ['euRenalII_V', 8], ['euRenalIII_IV', 10]],
  [['euAPL', 2]],
  [['euLowOneComplement', 3], ['euLowBothComplement', 4]],
  [['euSpecificAntibody', 6]]
];

const SLE_SLICC_CLINICAL = [
  'slAcuteSkin', 'slChronicSkin', 'slUlcer',
  'slAlopecia', 'slSynovitis', 'slSerositis',
  'slRenal', 'slNeurologic', 'slHemolysis',
  'slLeukopenia', 'slThrombocytopenia'
];

const SLE_SLICC_IMMUNE = [
  'slANA', 'slDsDNA', 'slSm',
  'slAPL', 'slLowComplement', 'slCoombs'
];

function dxSleUnknown(value) {
  return value !== true && value !== false;
}

function dxSleEular(v) {
  const domains = SLE_EULAR_DOMAINS.map(group => {
    const confirmed = Math.max(0, ...group
      .filter(([id]) => v[id] === true)
      .map(([, points]) => points));
    const possible = Math.max(0, ...group
      .filter(([id]) => v[id] !== false)
      .map(([, points]) => points));
    return {confirmed, possible};
  });
  const score = domains.reduce((sum, d) => sum + d.confirmed, 0);
  const maxScore = domains.reduce((sum, d) => sum + d.possible, 0);
  const clinical = domains.slice(0, 7).some(d => d.confirmed > 0);
  const clinicalPossible = domains.slice(0, 7).some(d => d.possible > 0);
  let status = null;
  if (v.euANA === false || maxScore < 10 || !clinicalPossible) {
    status = false;
  } else if (v.euANA === true && score >= 10 && clinical) {
    status = true;
  }
  return {status, score, maxScore, clinical};
}

function dxSleSlicc(v) {
  const clinical = SLE_SLICC_CLINICAL.map(id => v[id]);
  const immune = SLE_SLICC_IMMUNE.map(id => v[id]);
  const all = [...clinical, ...immune];
  const clinicalCount = clinical.filter(x => x === true).length;
  const immuneCount = immune.filter(x => x === true).length;
  const total = clinicalCount + immuneCount;
  const unknown = all.filter(dxSleUnknown).length;
  const standard = dxAnd(
    dxAtLeast(all, 4),
    dxAtLeast(clinical, 1),
    dxAtLeast(immune, 1)
  );
  const biopsy = dxAnd(
    v.slBiopsy,
    dxOr(v.slANA, v.slDsDNA)
  );
  return {
    status: dxOr(standard, biopsy),
    standard, biopsy, clinicalCount,
    immuneCount, total, unknown
  };
}

function dxSleStatus(value) {
  if (value === true) return 'Đạt tiêu chuẩn phân loại';
  if (value === false) return 'Không đạt tiêu chuẩn phân loại';
  return 'Chưa đủ dữ liệu kết luận';
}
// ==========================================
// 23. LUPUS BAN ĐỎ HỆ THỐNG - cSLE
// EULAR/ACR 2019 - SLICC 2012
// ==========================================
DATA_CHAN_DOAN.push({
  id: 'sle',
  title: 'Lupus ban đỏ hệ thống (cSLE)',
  subtitle: 'Tiêu chuẩn phân loại EULAR/ACR 2019 và SLICC 2012',
  categories: ['immunology', 'nephrology', 'hematology'],
  keywords: 'lupus sle csle jsle lupus ban do he thong eular acr slicc ana dsdna sm c3 c4 viem than lupus',
  scope: 'Đối chiếu tiêu chuẩn phân loại lupus ban đỏ hệ thống ở trẻ em và thiếu niên.',
  note: 'Đây là công cụ đối chiếu tiêu chuẩn phân loại, không phải công cụ xác nhận hoặc loại trừ chẩn đoán lupus. Chỉ chọn Có khi tiêu chí đã được xác nhận theo đúng định nghĩa của bộ tiêu chuẩn và không có nguyên nhân khác giải thích phù hợp hơn. Hai bộ tiêu chuẩn được đánh giá độc lập. Không nhập lại máy móc kết quả từ bộ tiêu chuẩn này sang bộ tiêu chuẩn khác.',
  quality: {
    development: 'implemented',
    evidence: 'preliminary',
    software: 'pending',
    clinical: 'unvalidated'
  },
  sections: [
    // EULAR/ACR 2019
    dxSection('1. EULAR/ACR 2019 - Điều kiện đầu vào', [
      dxYesNo('euANA', 'ANA dương tính ít nhất một lần',
        'Hiệu giá từ 1:80 bằng HEp-2 hoặc xét nghiệm tương đương. ANA là điều kiện đầu vào, không được cộng điểm.')
    ]),
    dxSection('2. EULAR/ACR - Toàn thân', [
      dxYesNo('euFever', 'Sốt trên 38,3°C - 2 điểm',
        'Không có nguyên nhân khác giải thích phù hợp hơn.')
    ]),
    dxSection('3. EULAR/ACR - Huyết học', [
      dxYesNo('euLeukopenia', 'Giảm bạch cầu - 3 điểm',
        'Bạch cầu dưới 4 G/L.'),
      dxYesNo('euThrombocytopenia', 'Giảm tiểu cầu - 4 điểm',
        'Tiểu cầu dưới 100 G/L.'),
      dxYesNo('euHemolysis', 'Tan máu tự miễn - 4 điểm',
        'Có bằng chứng tan máu và xét nghiệm Coombs trực tiếp dương tính.')
    ]),
    dxSection('4. EULAR/ACR - Thần kinh tâm thần', [
      dxYesNo('euDelirium', 'Sảng - 2 điểm',
        'Đáp ứng định nghĩa delirium của tiêu chuẩn gốc.'),
      dxYesNo('euPsychosis', 'Loạn thần - 3 điểm',
        'Hoang tưởng hoặc ảo giác không giải thích phù hợp hơn bởi nguyên nhân khác.'),
      dxYesNo('euSeizure', 'Co giật - 5 điểm',
        'Co giật khu trú hoặc toàn thể.')
    ]),
    dxSection('5. EULAR/ACR - Da và niêm mạc', [
      dxYesNo('euAlopecia', 'Rụng tóc không sẹo - 2 điểm',
        'Được xác nhận qua khám lâm sàng.'),
      dxYesNo('euOralUlcer', 'Loét miệng - 2 điểm',
        'Được xác nhận qua khám lâm sàng.'),
      dxYesNo('euCutaneousChronic', 'Lupus da bán cấp hoặc dạng đĩa - 4 điểm'),
      dxYesNo('euCutaneousAcute', 'Lupus da cấp tính - 6 điểm',
        'Ban cánh bướm hoặc ban lupus da cấp tính lan tỏa phù hợp định nghĩa.')
    ]),
    dxSection('6. EULAR/ACR - Thanh mạc', [
      dxYesNo('euEffusion', 'Tràn dịch màng phổi hoặc màng tim - 5 điểm',
        'Có bằng chứng hình ảnh học phù hợp.'),
      dxYesNo('euPericarditis', 'Viêm màng ngoài tim cấp - 6 điểm',
        'Đáp ứng định nghĩa viêm màng ngoài tim cấp trong tiêu chuẩn gốc.')
    ]),
    dxSection('7. EULAR/ACR - Cơ xương khớp', [
      dxYesNo('euJoint', 'Tổn thương khớp - 6 điểm',
        'Viêm màng hoạt dịch ít nhất 2 khớp, hoặc đau ít nhất 2 khớp kèm cứng khớp buổi sáng từ 30 phút.')
    ]),
    dxSection('8. EULAR/ACR - Thận', [
      dxYesNo('euProteinuria', 'Protein niệu - 4 điểm',
        'Trên 0,5 g/24 giờ hoặc tỷ số protein/creatinine niệu tương đương.'),
      dxYesNo('euRenalII_V', 'Sinh thiết viêm thận lupus class II hoặc V - 8 điểm'),
      dxYesNo('euRenalIII_IV', 'Sinh thiết viêm thận lupus class III hoặc IV - 10 điểm')
    ]),
    dxSection('9. EULAR/ACR - Kháng thể kháng phospholipid', [
      dxYesNo('euAPL', 'Kháng thể kháng phospholipid - 2 điểm',
        'Lupus anticoagulant, anticardiolipin hoặc anti-beta2 glycoprotein I đáp ứng định nghĩa và ngưỡng của tiêu chuẩn gốc.')
    ]),
    dxSection('10. EULAR/ACR - Bổ thể', [
      dxYesNo('euLowOneComplement', 'Giảm C3 hoặc C4 - 3 điểm'),
      dxYesNo('euLowBothComplement', 'Giảm cả C3 và C4 - 4 điểm')
    ]),
    dxSection('11. EULAR/ACR - Kháng thể đặc hiệu SLE', [
      dxYesNo('euSpecificAntibody', 'Anti-dsDNA hoặc anti-Sm - 6 điểm',
        'Anti-dsDNA cần được xác định bằng phương pháp có độ đặc hiệu ít nhất 90% đối với SLE so với nhóm bệnh chứng phù hợp.')
    ]),
    // SLICC 2012
    dxSection('12. SLICC 2012 - 11 tiêu chí lâm sàng', [
      dxYesNo('slAcuteSkin', 'Lupus da cấp hoặc bán cấp',
        'Đáp ứng định nghĩa SLICC về tổn thương lupus da cấp hoặc bán cấp.'),
      dxYesNo('slChronicSkin', 'Lupus da mạn tính',
        'Bao gồm các kiểu tổn thương da mạn tính được SLICC công nhận.'),
      dxYesNo('slUlcer', 'Loét miệng hoặc mũi',
        'Loại trừ các nguyên nhân khác.'),
      dxYesNo('slAlopecia', 'Rụng tóc không sẹo',
        'Không do nguyên nhân khác.'),
      dxYesNo('slSynovitis', 'Viêm màng hoạt dịch hoặc tổn thương khớp',
        'Ít nhất 2 khớp theo định nghĩa SLICC.'),
      dxYesNo('slSerositis', 'Viêm thanh mạc',
        'Viêm màng phổi hoặc màng ngoài tim theo định nghĩa SLICC.'),
      dxYesNo('slRenal', 'Tổn thương thận',
        'Protein niệu tương đương từ 500 mg/24 giờ hoặc trụ hồng cầu.'),
      dxYesNo('slNeurologic', 'Tổn thương thần kinh',
        'Co giật, loạn thần, viêm tủy, bệnh thần kinh ngoại biên hoặc sọ não, mononeuritis multiplex hoặc trạng thái lú lẫn cấp theo định nghĩa SLICC.'),
      dxYesNo('slHemolysis', 'Thiếu máu tan máu'),
      dxYesNo('slLeukopenia', 'Giảm bạch cầu hoặc lymphocyte',
        'Bạch cầu dưới 4 G/L hoặc lymphocyte dưới 1 G/L ít nhất một lần, không do nguyên nhân khác.'),
      dxYesNo('slThrombocytopenia', 'Giảm tiểu cầu',
        'Tiểu cầu dưới 100 G/L ít nhất một lần, không do nguyên nhân khác.')
    ]),
    dxSection('13. SLICC 2012 - 6 tiêu chí miễn dịch', [
      dxYesNo('slANA', 'ANA trên giới hạn tham chiếu'),
      dxYesNo('slDsDNA', 'Anti-dsDNA dương tính',
        'Trên giới hạn tham chiếu; nếu dùng ELISA, cần trên 2 lần giới hạn tham chiếu.'),
      dxYesNo('slSm', 'Anti-Sm dương tính'),
      dxYesNo('slAPL', 'Kháng thể kháng phospholipid',
        'Đáp ứng định nghĩa riêng của SLICC 2012.'),
      dxYesNo('slLowComplement', 'Giảm bổ thể',
        'Giảm C3, C4 hoặc CH50.'),
      dxYesNo('slCoombs', 'Coombs trực tiếp dương tính',
        'Chỉ tính tiêu chí này khi không có thiếu máu tan máu.')
    ]),
    dxSection('14. SLICC 2012 - Sinh thiết thận', [
      dxYesNo('slBiopsy', 'Sinh thiết thận phù hợp viêm thận lupus',
        'Đánh giá theo phân loại mô bệnh học phù hợp. Nhánh này cần ANA hoặc anti-dsDNA dương tính.')
    ]),
    // CẢNH BÁO ĐỘC LẬP
    dxSection('15. Dấu hiệu tổn thương cơ quan nghiêm trọng', [
      dxYesNo('severeRenal', 'AKI, thiểu niệu hoặc tăng huyết áp nghiêm trọng'),
      dxYesNo('severeNeuro', 'Co giật cấp, giảm tri giác hoặc tổn thương thần kinh nặng'),
      dxYesNo('severePulmonary', 'Xuất huyết phế nang hoặc suy hô hấp'),
      dxYesNo('severeCardiac', 'Viêm cơ tim nặng hoặc nghi chèn ép tim'),
      dxYesNo('severeHematologic', 'Tan máu nặng hoặc xuất huyết nghiêm trọng'),
      dxYesNo('suspectedMAS', 'Nghi hội chứng hoạt hóa đại thực bào hoặc HLH'),
      dxYesNo('suspectedSepsis', 'Nghi nhiễm khuẩn huyết hoặc nhiễm khuẩn nặng')
    ])
  ],
  calculate(v) {
    const eu = dxSleEular(v);
    const sl = dxSleSlicc(v);
    const warnings = [
      ['severeRenal', 'Tổn thương thận nghiêm trọng'],
      ['severeNeuro', 'Tổn thương thần kinh nghiêm trọng'],
      ['severePulmonary', 'Tổn thương phổi nghiêm trọng'],
      ['severeCardiac', 'Tổn thương tim nghiêm trọng'],
      ['severeHematologic', 'Tổn thương huyết học nghiêm trọng'],
      ['suspectedMAS', 'Nghi MAS/HLH'],
      ['suspectedSepsis', 'Nghi nhiễm khuẩn nặng']
    ].filter(([id]) => v[id] === true).map(([, label]) => label);
    const lines = [
      'EULAR/ACR 2019: ' + dxSleStatus(eu.status),
      'Điểm đã xác nhận: ' + eu.score + '/51',
      'Khoảng điểm khả dĩ: ' + eu.score + '-' + eu.maxScore,
      'ANA đầu vào: ' + (v.euANA === true ? 'Đạt' :
        v.euANA === false ? 'Không đạt' : 'Chưa rõ'),
      'Có tiêu chí lâm sàng: ' + (eu.clinical ? 'Đã xác nhận' : 'Chưa xác nhận'),
      '',
      'SLICC 2012: ' + dxSleStatus(sl.status),
      'Tiêu chí lâm sàng: ' + sl.clinicalCount + '/11',
      'Tiêu chí miễn dịch: ' + sl.immuneCount + '/6',
      'Tổng tiêu chí xác nhận: ' + sl.total + '/17',
      'Tiêu chí chưa rõ: ' + sl.unknown,
      'Nhánh thông thường: ' + dxSleStatus(sl.standard),
      'Nhánh sinh thiết thận: ' + dxSleStatus(sl.biopsy),
      '',
      'Kết quả phân loại không thay thế chẩn đoán lâm sàng.'
    ];
    if (v.slCoombs === true && v.slHemolysis === true) {
      return dxResult(
        'Dữ liệu SLICC chưa nhất quán',
        'Không được tính Coombs trực tiếp là tiêu chí miễn dịch khi có thiếu máu tan máu. Kiểm tra lại dữ liệu.' +
        (warnings.length ? '\nCẢNH BÁO: ' + warnings.join('; ') +
        '. Cần đánh giá khẩn cấp.' : ''),
        warnings.length ? 'danger' : 'warn'
      );
    }
    if (warnings.length) {
      lines.push('', 'CẢNH BÁO: ' + warnings.join('; '));
      lines.push('Cần đánh giá chuyên khoa và xử trí khẩn theo bệnh cảnh, không chờ đủ tiêu chuẩn phân loại.');
      return dxResult('Cảnh báo tổn thương cơ quan nghiêm trọng', lines.join('\n'), 'danger');
    }
    if (eu.status === true || sl.status === true) {
      return dxResult('Đạt ít nhất một bộ tiêu chuẩn phân loại SLE',
        lines.join('\n'), 'ok');
    }
    if (eu.status === false && sl.status === false) {
      return dxResult('Chưa đạt cả hai bộ tiêu chuẩn phân loại',
        lines.join('\n'), 'neutral');
    }
    return dxResult('Chưa đủ dữ liệu phân loại SLE',
      lines.join('\n'), 'warn');
  },
  references: [
    dxRef(
      'Aringer M et al. 2019 EULAR/ACR Classification Criteria for Systemic Lupus Erythematosus.',
      'https://doi.org/10.1002/art.40930'
    ),
    dxRef(
      'Petri M et al. Derivation and Validation of the SLICC Classification Criteria for Systemic Lupus Erythematosus. 2012.',
      'https://pubmed.ncbi.nlm.nih.gov/22553077/'
    )
  ]
});

// KẾT THÚC v0.8.10a - SLE
// ==========================================
// v0.8.10b - STILL DISEASE ENGINE
// ==========================================
const STILL_ILAR_REQUIRED = [
  'ilarAge', 'ilarArthritis', 'ilarDuration',
  'ilarFever', 'ilarDailyFever', 'ilarOtherCausesExcluded'
];
const STILL_ILAR_FEATURES = [
  'ilarRash', 'ilarLymphNodes', 'ilarOrganomegaly', 'ilarSerositis'
];
const STILL_ILAR_EXCLUSIONS = [
  'ilarPsoriasis', 'ilarHlaB27', 'ilarSpondyloarthritis', 'ilarRF'
];
const STILL_MAS_FEATURES = [
  'masPlatelets', 'masAST', 'masTriglycerides', 'masFibrinogen'
];
const STILL_RED_FLAGS = [
  ['redFerritin', 'Ferritin tăng nhanh'],
  ['redCytopenia', 'Giảm các dòng tế bào máu'],
  ['redCoagulation', 'Rối loạn đông máu hoặc xuất huyết'],
  ['redLiver', 'Tổn thương gan tiến triển'],
  ['redNeurologic', 'Rối loạn thần kinh'],
  ['redShock', 'Sốc hoặc suy đa cơ quan'],
  ['redLung', 'Suy hô hấp hoặc giảm oxy máu'],
  ['redMAS', 'Nghi MAS/HLH trên lâm sàng']
];

function dxStillNot(value) {
  return value === true ? false : value === false ? true : null;
}

function dxStillIlar(v) {
  const required = STILL_ILAR_REQUIRED.map(id => v[id]);
  const features = STILL_ILAR_FEATURES.map(id => v[id]);
  const exclusions = STILL_ILAR_EXCLUSIONS.map(id => v[id]);
  const status = dxAnd(
    ...required,
    dxAtLeast(features, 1),
    ...exclusions.map(dxStillNot)
  );
  return {
    status,
    featureCount: features.filter(x => x === true).length,
    exclusionCount: exclusions.filter(x => x === true).length
  };
}

function dxStillMAS(v) {
  const features = STILL_MAS_FEATURES.map(id => v[id]);
  const confirmed = features.filter(x => x === true).length;
  const unknown = features.filter(x => x !== true && x !== false).length;
  const status = dxAnd(
    v.masContext,
    v.masFever,
    v.masFerritin,
    v.masAttribution,
    dxAtLeast(features, 2)
  );
  return {
    status,
    confirmed,
    unknown,
    possible: confirmed + unknown
  };
}

function dxStillStatus(value) {
  if (value === true) return 'Đạt tiêu chuẩn phân loại';
  if (value === false) return 'Không đạt tiêu chuẩn phân loại';
  return 'Chưa đủ dữ liệu kết luận';
}

function dxStillFeatureStatus(value) {
  if (value === true) return 'Có';
  if (value === false) return 'Không';
  return 'Chưa rõ';
}
// ==========================================
// 24. BỆNH STILL Ở TRẺ EM VÀ THIẾU NIÊN
// ILAR / EULAR-PReS 2024 / MAS 2016
// ==========================================
DATA_CHAN_DOAN.push({
  id: 'still-disease',
  title: 'Bệnh Still ở trẻ em và thiếu niên',
  subtitle: 'ILAR sJIA, định hướng EULAR/PReS 2024 và MAS 2016',
  categories: ['immunology', 'hematology', 'picu'],
  keywords: 'still sjia sojia aosd systemic juvenile idiopathic arthritis viem khop thieu nien tu phat the he thong mas hlh ferritin il1 il6 il18',
  scope: 'Đối chiếu tiêu chuẩn phân loại sJIA, nhận diện đặc điểm bệnh Still và đánh giá tiêu chuẩn MAS ở trẻ em và thiếu niên.',
  note: 'Công cụ hỗ trợ đối chiếu tiêu chuẩn, không xác nhận hoặc loại trừ chẩn đoán. ILAR, EULAR/PReS và MAS được đánh giá độc lập. Không chờ đủ tiêu chuẩn phân loại mới đánh giá và xử trí bệnh nhân nghi MAS hoặc suy cơ quan.',
  quality: {
    development: 'implemented',
    evidence: 'preliminary',
    software: 'pending',
    clinical: 'unvalidated'
  },
  sections: [
    // ILAR - ĐIỀU KIỆN CHUNG
    dxSection('1. ILAR - Điều kiện phân loại JIA', [
      dxYesNo('ilarAge', 'Khởi phát trước 16 tuổi'),
      dxYesNo('ilarArthritis', 'Viêm ít nhất một khớp',
        'Có bằng chứng viêm khớp thực sự, không chỉ đau khớp.'),
      dxYesNo('ilarDuration', 'Viêm khớp kéo dài ít nhất 6 tuần'),
      dxYesNo('ilarOtherCausesExcluded', 'Đã loại trừ các nguyên nhân viêm khớp khác',
        'Đánh giá nhiễm khuẩn, bệnh ác tính, bệnh tự miễn và các bệnh lý khác phù hợp bệnh cảnh.')
    ]),
    dxSection('2. ILAR - Đặc điểm sốt', [
      dxYesNo('ilarFever', 'Sốt kéo dài ít nhất 2 tuần',
        'Xuất hiện cùng hoặc trước viêm khớp.'),
      dxYesNo('ilarDailyFever', 'Sốt kiểu quotidian được ghi nhận ít nhất 3 ngày',
        'Sốt xuất hiện hằng ngày theo bệnh cảnh phù hợp.')
    ]),
    dxSection('3. ILAR - Tiêu chí phối hợp', [
      dxYesNo('ilarRash', 'Ban đỏ thoáng qua',
        'Ban thường xuất hiện hoặc rõ hơn trong cơn sốt.'),
      dxYesNo('ilarLymphNodes', 'Hạch to toàn thể'),
      dxYesNo('ilarOrganomegaly', 'Gan to hoặc lách to'),
      dxYesNo('ilarSerositis', 'Viêm thanh mạc',
        'Ví dụ viêm màng ngoài tim, màng phổi hoặc phúc mạc.')
    ]),
    dxSection('4. ILAR - Các điều kiện loại trừ', [
      dxYesNo('ilarPsoriasis', 'Vảy nến ở bệnh nhân hoặc người thân bậc một'),
      dxYesNo('ilarHlaB27', 'Trẻ nam HLA-B27 dương tính, viêm khớp khởi phát sau sinh nhật 6 tuổi'),
      dxYesNo('ilarSpondyloarthritis', 'Bệnh hoặc tiền sử gia đình thuộc nhóm viêm cột sống',
        'Viêm cột sống dính khớp, viêm khớp liên quan điểm bám gân, viêm khớp cùng chậu liên quan bệnh viêm ruột, viêm khớp phản ứng hoặc viêm màng bồ đào trước cấp ở bệnh nhân hay người thân bậc một.'),
      dxYesNo('ilarRF', 'IgM RF dương tính ít nhất 2 lần',
        'Hai lần xét nghiệm cách nhau ít nhất 3 tháng.')
    ]),
    // EULAR/PReS 2024
    dxSection('5. EULAR/PReS 2024 - Đặc điểm gợi ý bệnh Still', [
      dxYesNo('stillFever', 'Sốt vọt cao từ 39°C trong ít nhất 7 ngày',
        'Kiểu sốt điển hình, không phải điều kiện bắt buộc độc lập để chẩn đoán.'),
      dxYesNo('stillRash', 'Ban da thoáng qua',
        'Thường trùng với cơn sốt, màu hồng cá hồi, ưu thế thân mình. Có thể có dạng ban khác.'),
      dxYesNo('stillArthralgia', 'Đau khớp hoặc đau cơ'),
      dxYesNo('stillArthritis', 'Viêm khớp',
        'Hỗ trợ chẩn đoán nhưng không bắt buộc theo EULAR/PReS 2024.'),
      dxYesNo('stillInflammation', 'Phản ứng viêm hệ thống rõ',
        'Ví dụ tăng CRP, ESR, ferritin hoặc tăng bạch cầu trung tính trong bệnh cảnh phù hợp.')
    ]),
    dxSection('6. Các dấu ấn hỗ trợ', [
      dxYesNo('stillIL18', 'IL-18 huyết thanh tăng rõ',
        'Dấu ấn hỗ trợ nếu có xét nghiệm phù hợp; chưa có ngưỡng chung được xác nhận.'),
      dxYesNo('stillS100', 'Protein S100 huyết thanh tăng rõ',
        'Ví dụ S100A8/A9 hoặc S100A12; không sử dụng độc lập để xác nhận bệnh.')
    ]),
    dxSection('7. Rà soát chẩn đoán phân biệt', [
      dxYesNo('stillInfectionExcluded', 'Đã đánh giá và loại trừ hợp lý nhiễm trùng'),
      dxYesNo('stillMalignancyExcluded', 'Đã đánh giá và loại trừ hợp lý bệnh ác tính'),
      dxYesNo('stillImmuneExcluded', 'Đã đánh giá các bệnh miễn dịch khác',
        'Lupus, Kawasaki, MIS-C và các bệnh viêm hệ thống khác.'),
      dxYesNo('stillGeneticReviewed', 'Đã xem xét bệnh tự viêm đơn gene khi phù hợp')
    ]),
    // MAS 2016
    dxSection('8. MAS 2016 - Điều kiện áp dụng', [
      dxYesNo('masContext', 'Đã mắc hoặc đang nghi mắc sJIA/Still',
        'Không yêu cầu phải đạt tiêu chuẩn ILAR trước khi đánh giá MAS.'),
      dxYesNo('masFever', 'Bệnh nhân đang sốt'),
      dxYesNo('masAttribution', 'Các bất thường xét nghiệm không được giải thích tốt hơn bởi nguyên nhân khác',
        'Cần đánh giá nhiễm trùng, bệnh ác tính, độc tính thuốc và các nguyên nhân phối hợp.')
    ]),
    dxSection('9. MAS 2016 - Ferritin bắt buộc', [
      dxYesNo('masFerritin', 'Ferritin trên 684 ng/mL',
        '684 ng/mL chính xác không đạt điều kiện này. Ng/mL tương đương µg/L.')
    ]),
    dxSection('10. MAS 2016 - Bốn tiêu chí xét nghiệm', [
      dxYesNo('masPlatelets', 'Tiểu cầu ≤181 G/L',
        'Tương đương ≤181.000 tế bào/µL.'),
      dxYesNo('masAST', 'AST trên 48 U/L'),
      dxYesNo('masTriglycerides', 'Triglyceride trên 156 mg/dL',
        'Tương đương khoảng 1,76 mmol/L. Ưu tiên đối chiếu ngưỡng gốc, tránh sai số do làm tròn.'),
      dxYesNo('masFibrinogen', 'Fibrinogen ≤360 mg/dL',
        'Tương đương ≤3,6 g/L.')
    ]),
    // CẢNH BÁO ĐỘC LẬP
    dxSection('11. Dấu hiệu cảnh báo MAS và suy cơ quan', [
      dxYesNo('redFerritin', 'Ferritin tăng nhanh theo thời gian'),
      dxYesNo('redCytopenia', 'Tiểu cầu hoặc các dòng tế bào máu giảm tiến triển'),
      dxYesNo('redCoagulation', 'Fibrinogen giảm, rối loạn đông máu hoặc xuất huyết'),
      dxYesNo('redLiver', 'Tổn thương gan tiến triển'),
      dxYesNo('redNeurologic', 'Co giật, giảm tri giác hoặc rối loạn thần kinh mới'),
      dxYesNo('redShock', 'Sốc hoặc suy đa cơ quan'),
      dxYesNo('redLung', 'Suy hô hấp hoặc giảm oxy máu'),
      dxYesNo('redMAS', 'Nghi MAS/HLH trên lâm sàng',
        'Kể cả khi chưa đạt đầy đủ tiêu chuẩn MAS 2016.')
    ])
  ],
  calculate(v) {
    const ilar = dxStillIlar(v);
    const mas = dxStillMAS(v);
    const warnings = STILL_RED_FLAGS
      .filter(([id]) => v[id] === true)
      .map(([, label]) => label);
    const differential = [
      ['stillInfectionExcluded', 'Nhiễm trùng'],
      ['stillMalignancyExcluded', 'Bệnh ác tính'],
      ['stillImmuneExcluded', 'Bệnh miễn dịch khác'],
      ['stillGeneticReviewed', 'Bệnh tự viêm đơn gene']
    ];
    const pending = differential
      .filter(([id]) => v[id] !== true)
      .map(([, label]) => label);
    const lines = [
      'ILAR - sJIA: ' + dxStillStatus(ilar.status),
      'Tiêu chí phối hợp: ' + ilar.featureCount + '/4',
      'Điều kiện loại trừ hiện diện: ' + ilar.exclusionCount + '/4',
      '',
      'EULAR/PReS 2024 - Đặc điểm hỗ trợ:',
      'Sốt điển hình: ' + dxStillFeatureStatus(v.stillFever),
      'Ban da: ' + dxStillFeatureStatus(v.stillRash),
      'Đau khớp hoặc đau cơ: ' + dxStillFeatureStatus(v.stillArthralgia),
      'Viêm khớp: ' + dxStillFeatureStatus(v.stillArthritis),
      'Phản ứng viêm: ' + dxStillFeatureStatus(v.stillInflammation),
      'IL-18 tăng: ' + dxStillFeatureStatus(v.stillIL18),
      'S100 tăng: ' + dxStillFeatureStatus(v.stillS100),
      'Không bắt buộc có viêm khớp để chẩn đoán Still.',
      'Không có tổng điểm hoặc ngưỡng chẩn đoán EULAR/PReS tự tạo.',
      '',
      'Chẩn đoán phân biệt cần rà soát thêm: ' +
        (pending.length ? pending.join('; ') : 'Đã ghi nhận đánh giá tất cả nhóm'),
      '',
      'MAS 2016: ' + dxStillStatus(mas.status),
      'Ferritin >684 ng/mL: ' + dxStillFeatureStatus(v.masFerritin),
      'Tiêu chí xét nghiệm phối hợp: ' + mas.confirmed + '/4',
      'Khoảng tiêu chí khả dĩ: ' + mas.confirmed + '-' + mas.possible,
      'Tiêu chí xét nghiệm chưa rõ: ' + mas.unknown,
      '',
      'Không đạt MAS 2016 không loại trừ MAS sớm hoặc MAS có biểu hiện bị thay đổi bởi điều trị.'
    ];
    if (mas.status === true) {
      lines.push('', 'CẢNH BÁO: Đạt tiêu chuẩn phân loại MAS 2016.');
      if (warnings.length) lines.push(warnings.join('; '));
      lines.push('Cần đánh giá và xử trí chuyên khoa khẩn cấp.');
      return dxResult('Đạt tiêu chuẩn MAS 2016', lines.join('\n'), 'danger');
    }
    if (warnings.length) {
      lines.push('', 'CẢNH BÁO: ' + warnings.join('; '));
      lines.push('Không chờ đủ tiêu chuẩn MAS hoặc ILAR mới đánh giá và xử trí.');
      return dxResult('Cảnh báo MAS hoặc tổn thương cơ quan', lines.join('\n'), 'danger');
    }
    if (v.masContext === true && v.masFever === true &&
    v.masFerritin === true && mas.status === null) {
  lines.push('', 'Cần bổ sung dữ liệu và đánh giá sớm nguy cơ MAS.');
  return dxResult('Chưa đủ dữ liệu đánh giá MAS', lines.join('\n'), 'warn');
}
if (ilar.status === true) {
  return dxResult('Đạt tiêu chuẩn phân loại ILAR - sJIA', lines.join('\n'), 'ok');
}
    if (v.stillFever === true && v.stillInflammation === true &&
        [v.stillRash, v.stillArthralgia, v.stillArthritis]
          .some(value => value === true)) {
      return dxResult('Có đặc điểm gợi ý bệnh Still', lines.join('\n'), 'warn');
    }
    return dxResult(
      ilar.status === false
        ? 'Không đạt ILAR - vẫn cần đánh giá bệnh Still'
        : 'Chưa đủ dữ liệu phân loại Still',
      lines.join('\n'), 'warn'
    );
  },
  references: [
    dxRef(
      'Petty RE et al. International League of Associations for Rheumatology classification of juvenile idiopathic arthritis: second revision, Edmonton, 2001.',
      'https://pubmed.ncbi.nlm.nih.gov/14760812/'
    ),
    dxRef(
      'EULAR/PReS recommendations for the diagnosis and management of Still disease, comprising systemic juvenile idiopathic arthritis and adult-onset Still disease. 2024.',
      'https://doi.org/10.1136/ard-2024-225851'
    ),
    dxRef(
      'Ravelli A et al. 2016 Classification Criteria for Macrophage Activation Syndrome Complicating Systemic Juvenile Idiopathic Arthritis.',
      'https://doi.org/10.1002/art.39332'
    )
  ]
});

// KẾT THÚC v0.8.10b - STILL DISEASE