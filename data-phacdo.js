const DATA_PHAC_DO = [
  {
    id: 'phacdo-kawasaki',
    title: 'Phác đồ xử trí Kawasaki giai đoạn cấp',
    subtitle: 'Tóm tắt các bước điều trị chuẩn & theo dõi',
    keywords: 'phac do kawasaki ivig aspirin dieu tri mach vanh',
    source: 'Hướng dẫn điều trị Kawasaki - Nhi khoa',
    steps: [
      {
        step: 'Bước 1: Đánh giá cận lâm sàng & Siêu âm tim nền',
        content: 'Công thức máu, CRP, máu lắng, albumin, men gan (AST/ALT), điện giải đồ, tổng phân tích nước tiểu. Siêu âm tim Doppler đánh giá kích thước động mạch vành (tính Z-score) ngay khi nghi ngờ, không chờ kết quả mới trì hoãn điều trị nếu đã đủ tiêu chuẩn.'
      },
      {
        step: 'Bước 2: Liệu pháp Immunoglobulin tĩnh mạch (IVIG)',
        content: 'Liều chuẩn: 2 g/kg truyền tĩnh mạch duy nhất trong 10–12 giờ. Tốt nhất trong vòng 10 ngày đầu kể từ khi khởi phát sốt (hoặc sau ngày 10 nếu trẻ vẫn còn sốt hoặc còn dấu hiệu viêm hệ thống/tổn thương mạch vành).'
      },
      {
        step: 'Bước 3: Aspirin',
        content: '• Giai đoạn cấp (chống viêm): 30–50 mg/kg/ngày (hoặc 80–100 mg/kg/ngày tùy phác đồ đơn vị), chia 4 lần uống cho đến khi hết sốt 48–72 giờ.\n• Giai đoạn bán cấp (chống kết tập tiểu cầu): Giảm xuống 3–5 mg/kg/ngày, uống 1 lần duy nhất trong 6–8 tuần (duy trì lâu hơn nếu có giãn/phình động mạch vành).'
      },
      {
        step: 'Bước 4: Đánh giá đáp ứng & Kawasaki kháng IVIG',
        content: 'Nếu sốt tái phát hoặc kéo dài ≥ 36 giờ sau khi kết thúc truyền IVIG liều đầu: Xem xét truyền IVIG liều 2 (2 g/kg) và/hoặc phối hợp Corticosteroid (Methylprednisolone) theo phác đồ kháng trị.'
      }
    ]
  },
  {
    id: 'phacdo-hcth',
    title: 'Phác đồ xử trí Hội chứng thận hư tiên phát (Trẻ em)',
    subtitle: 'Chế độ ăn/dịch, xử trí phù, biến chứng & điều trị đặc hiệu',
    keywords: 'phac do hcth hoi chung than hu prednisolon albumin furosemid tai phat khang corticoid',
    source: 'Bộ Y tế Việt Nam / KDIGO Guidelines',
    steps: [
      {
        step: '1. Chế độ ăn, dịch & Xử trí phù',
        content: 'Ăn nhạt tương đối khi còn phù (< 1–2 g muối/ngày), trở lại bình thường khi hết phù; đủ đạm (1,5–2 g/kg/ngày), hạn chế mỡ bão hòa; chỉ hạn chế dịch khi hạ Natri máu nặng hoặc phù kháng trị. <br><br>' +
                'Lợi tiểu Furosemid 1–2 mg/kg/lần (uống/TM) chỉ dùng khi phù nhiều và chắc chắn không giảm thể tích tuần hoàn. <br><br>' +
                'Albumin người 20% liều 0,5–1 g/kg/lần truyền TM chậm 2–4 giờ khi phù nặng kháng lợi tiểu, tràn dịch gây suy hô hấp, giảm thể tích tuần hoàn nặng hoặc Albumin < 15 g/L (cân nhắc tiêm Furosemid 1 mg/kg TM giữa/cuối buổi truyền nếu huyết động ổn).'
      },
      {
        step: '2. Xử trí biến chứng & Hỗ trợ',
        content: 'Nhiễm trùng: không kháng sinh dự phòng thường quy; nghi ngờ viêm phúc mạc tiên phát (S. pneumoniae, E. coli) hoặc nhiễm khuẩn nặng dùng sớm Cefotaxim hoặc Ceftriaxon TM. <br><br>' +
                 'Huyết khối tắc mạch: vận động nhẹ nhàng, hạn chế đặt catheter tĩnh mạch trung tâm; cân nhắc Enoxaparin dự phòng nếu có tiền sử huyết khối hoặc nguy cơ rất cao (Albumin < 20 g/L kèm Fibrinogen > 6 g/L, D-dimer tăng cao). <br><br>' +
                 'Hỗ trợ: bổ sung Calci + Vitamin D khi dùng Corticoid, cân nhắc PPI nếu kích ứng dạ dày.'
      },
      {
        step: '3. Điều trị đặc hiệu - Đợt đầu (Thể điển hình)',
        content: 'Tấn công: Prednisolon 60 mg/m²/ngày hoặc 2 mg/kg/ngày (tối đa 60 mg/ngày) uống 1 lần buổi sáng sau ăn trong 4–6 tuần. Củng cố: 40 mg/m²/cách ngày hoặc 1,5 mg/kg/cách ngày (tối đa 40 mg) trong 4–6 tuần, sau đó giảm liều dần và ngừng (tổng thời gian khoảng 8–12 tuần).'
      },
      {
        step: '4. Điều trị đặc hiệu - Tái phát, Phụ thuộc & Kháng Corticoid',
        content: '• Tái phát không thường xuyên: tấn công Prednisolon 60 mg/m²/ngày (hoặc 2 mg/kg/ngày, tối đa 60 mg/ngày) đến khi protein niệu âm tính/vết 3 ngày liên tiếp, sau đó chuyển 40 mg/m²/cách ngày (hoặc 1,5 mg/kg/cách ngày) trong 4 tuần rồi giảm liều.<br><br>' +
          '• Tái phát thường xuyên / Phụ thuộc Corticoid: giảm về liều cách ngày thấp nhất duy trì lui bệnh (thường ≤ 0,5 mg/kg/cách ngày) trong 6–12 tháng; nếu ngộ độc Corticoid hoặc liều duy trì > 0,5 mg/kg/cách ngày, hội chẩn/chuyển chuyên khoa Thận nhi cân nhắc Levamisol, MMF, Cyclophosphamid, Tacrolimus/Cyclosporin A hoặc Rituximab.<br><br>' +
          '• Kháng Corticoid: hội chẩn/chuyển chuyên khoa Thận nhi sinh thiết thận và xét nghiệm gen (nếu < 1 tuổi hoặc kháng trị); phối hợp ức chế Calcineurin, Prednisolon liều thấp cách ngày và ức chế men chuyển (Enalapril/Captopril).'
      }
    ]
  }
];