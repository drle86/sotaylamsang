const DATA_CHAN_DOAN = [
  {
    id: 'kawasaki',
    title: 'Tiêu chuẩn chẩn đoán Kawasaki',
    subtitle: 'Tiêu chuẩn lâm sàng của Hiệp hội Tim mạch Hoa Kỳ (AHA)',
    keywords: 'kawasaki sot phat ban mach vanh chan doan aha',
    source: 'American Heart Association (AHA) Guidelines',
    mandatory: {
      title: 'Sốt cao liên tục ≥ 5 ngày',
      note: 'Có thể chẩn đoán sớm ở ngày thứ 4 nếu có ≥ 4 tiêu chuẩn chính (đặc biệt khi có đỏ/phù nề bàn tay, bàn chân).'
    },
    criteria: [
      { title: '1. Biến đổi ở đầu chi', note: 'Cấp: ban đỏ lòng bàn tay/chân, phù nề mu tay/chân. Bán cấp: bong da quanh móng ngón tay/chân (tuần 2–3).' },
      { title: '2. Phát ban đa hình thái', note: 'Ban dạng sởi, tinh hồng nhiệt hoặc dát sẩn lan tỏa (không có mụn nước/bọng nước).' },
      { title: '3. Sung huyết kết mạc hai bên', note: 'Đỏ mắt cả 2 bên, không có tiết dịch mủ (thường chừa vùng quanh rìa giác mạc).' },
      { title: '4. Biến đổi môi và khoang miệng', note: 'Môi đỏ, nứt nẻ, chảy máu; lưỡi dâu tây; sung huyết lan tỏa niêm mạc hầu họng.' },
      { title: '5. Hạch cổ cấp tính', note: 'Thường một bên, không hóa mủ, có ít nhất 1 hạch đường kính ≥ 1.5 cm.' }
    ],
    evaluate: function(hasMandatory, checkedCount) {
      if (hasMandatory && checkedCount >= 4) {
        return {
          level: 'danger',
          title: `KAWASAKI ĐIỂN HÌNH (Sốt + ${checkedCount}/5 tiêu chuẩn)`,
          detail: 'Đủ tiêu chuẩn chẩn đoán xác định. Chỉ định siêu âm tim kiểm tra động mạch vành và xem xét điều trị sớm.'
        };
      }
      if (hasMandatory && (checkedCount === 2 || checkedCount === 3)) {
        return {
          level: 'warn',
          title: `NGHI NGỜ KAWASAKI KHÔNG ĐIỂN HÌNH (Sốt + ${checkedCount}/5 tiêu chuẩn)`,
          detail: 'Đánh giá CRP (≥ 3.0 mg/dL) / máu lắng (≥ 40 mm/h), các tiêu chí cận lâm sàng hỗ trợ và siêu âm tim theo lưu đồ AHA.'
        };
      }
      if (!hasMandatory && checkedCount >= 4) {
        return {
          level: 'warn',
          title: `Có ${checkedCount}/5 tiêu chuẩn chính nhưng chưa đủ số ngày sốt`,
          detail: 'Theo dõi sát diễn biến sốt (có thể chẩn đoán ở ngày sốt thứ 4 nếu đủ ≥ 4 tiêu chuẩn) và loại trừ bệnh lý tương tự.'
        };
      }
      return {
        level: 'ok',
        title: `Chưa đủ tiêu chuẩn Kawasaki (${checkedCount}/5 tiêu chuẩn)`,
        detail: 'Cần sốt ≥ 5 ngày kèm ≥ 4/5 tiêu chuẩn chính (hoặc đánh giá thể không điển hình nếu sốt kéo dài không rõ nguyên nhân).'
      };
    }
  },
  {
    id: 'hcth',
    title: 'Hội chứng thận hư tiên phát (Trẻ em)',
    subtitle: 'Tiêu chuẩn chẩn đoán xác định & Phân loại đáp ứng điều trị',
    keywords: 'hoi chung than hu hcth phu protein nieu albumin khang corticoid tai phat',
    source: 'Bộ Y tế Việt Nam / KDIGO Guidelines',
    criteria: [
      {
        title: '[Bắt buộc] Protein niệu ngưỡng thận hư',
        note: '≥ 50 mg/kg/24 giờ (hoặc ≥ 40 mg/m²/giờ; uPCR mẫu bất kỳ ≥ 200 mg/mmol [≥ 2 mg/mg]; que thử nước tiểu ≥ 3+ trong 3 ngày liên tiếp).'
      },
      {
        title: '[Bắt buộc] Giảm Albumin máu',
        note: '< 25 g/L (thường kèm giảm Protein máu toàn phần < 55 g/L).'
      },
      {
        title: 'Phù',
        note: 'Thường phù trắng, mềm, ấn lõm, xuất hiện nhanh quanh mắt/chi dưới hoặc phù toàn thân/tràn dịch đa màng.'
      },
      {
        title: 'Rối loạn lipid máu',
        note: 'Tăng Cholesterol máu (> 5,2 mmol/L), có thể kèm tăng Triglycerid và LDL-C.'
      },
      {
        title: 'Đáp ứng: Lui bệnh hoàn toàn',
        note: 'Que thử protein niệu âm tính hoặc vết (< 1+) hoặc uPCR < 20 mg/mmol trong 3 ngày liên tiếp.'
      },
      {
        title: 'Đáp ứng: Tái phát',
        note: 'Que thử protein niệu ≥ 3+ hoặc uPCR ≥ 200 mg/mmol trong 3 ngày liên tiếp sau khi đã lui bệnh hoàn toàn.'
      },
      {
        title: 'Đáp ứng: Tái phát thường xuyên',
        note: 'Tái phát ≥ 2 lần trong 6 tháng đầu hoặc ≥ 4 lần trong bất kỳ 12 tháng nào.'
      },
      {
        title: 'Đáp ứng: Phụ thuộc Corticoid',
        note: 'Tái phát 2 lần liên tiếp khi đang giảm liều Corticoid hoặc trong vòng 14 ngày sau khi ngừng Corticoid.'
      },
      {
        title: 'Đáp ứng: Kháng Corticoid',
        note: 'Không đạt lui bệnh hoàn toàn sau 4–6 tuần điều trị Prednisolon liều tấn công (60 mg/m²/ngày hoặc 2 mg/kg/ngày).'
      }
    ]
  }
];
