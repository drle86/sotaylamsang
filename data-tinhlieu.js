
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
