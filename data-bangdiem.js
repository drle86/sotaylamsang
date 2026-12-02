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