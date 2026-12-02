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
  }
];