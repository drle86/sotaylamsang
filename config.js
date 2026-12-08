
// ==========================================
// CẤU HÌNH CHUNG - SỔ TAY LÂM SÀNG v0.7.5.5
// ==========================================

const APP_VERSION = '0.8.10d';

// ==========================================
// DANH MỤC CHUYÊN KHOA
// ==========================================

const SPECIALTIES = {
  general: 'Nhi khoa chung',
  emergency: 'Cấp cứu',
  picu: 'Hồi sức tích cực',
  neonatal: 'Sơ sinh',
  infectious: 'Truyền nhiễm',
  respiratory: 'Hô hấp',
  cardiology: 'Tim mạch',
  nephrology: 'Thận – Tiết niệu',
  neurology: 'Thần kinh',
  gastroenterology: 'Tiêu hóa – Gan mật',
  hematology: 'Huyết học',
  endocrinology: 'Nội tiết – Chuyển hóa',
  immunology: 'Dị ứng – Miễn dịch',
  nutrition: 'Dinh dưỡng',
  toxicology: 'Chống độc',
  other: 'Khác'
};


// ==========================================
// PHÂN LOẠI CÁC NỘI DUNG HIỆN CÓ
// ==========================================

const ITEM_CATEGORIES = {

  bangdiem: {

    phoenix: [
      'picu',
      'infectious',
      'emergency'
    ],

    sofa: [
      'picu'
    ]

  },

  chandoan: {

    kawasaki: [
      'cardiology',
      'infectious'
    ],

    hcth: [
      'nephrology'
    ]

  },

  phacdo: {

    'phacdo-kawasaki': [
      'cardiology',
      'infectious'
    ],

    'phacdo-hcth': [
      'nephrology'
    ]

  },

  tinhlieu: {

    bsa: [
      'general'
    ],

    'dose-bsa': [
      'general'
    ],

    'dose-weight': [
      'general'
    ],

    'fluid-rate': [
      'emergency',
      'picu',
      'neonatal'
    ],

    insulin: [
      'endocrinology',
      'picu'
    ],

    'renal-dose': [
      'nephrology',
      'picu'
    ]

  }

};


// ==========================================
// XÁC ĐỊNH CHUYÊN KHOA CỦA NỘI DUNG
// ==========================================

function getItemCategories(project, item) {

  const categories =
    item.categories ||
    ITEM_CATEGORIES[project]?.[item.id] ||
    ['other'];

  const valid = [...new Set(categories)]
    .filter(c => SPECIALTIES[c]);

  return valid.length ? valid : ['other'];

}


// ==========================================
// TÌM KIẾM TIẾNG VIỆT KHÔNG DẤU
// ==========================================

function normalizeSearch(text) {

  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

}


// ==========================================
// QUẢN LÝ NỘI DUNG YÊU THÍCH
// ==========================================

const FAVORITES_KEY = 'lam-sang-favorites';

function loadFavorites() {

  try {

    const data = JSON.parse(
      localStorage.getItem(FAVORITES_KEY) || '[]'
    );

    return Array.isArray(data) ? data : [];

  } catch {

    return [];

  }

}

let favorites = loadFavorites();

function saveFavorites() {

  try {

    localStorage.setItem(
      FAVORITES_KEY,
      JSON.stringify(favorites)
    );

  } catch (error) {

    console.warn('Không lưu được yêu thích:', error);

  }

}

function favoriteKey(project, id) {

  return project + ':' + id;

}

function isFavorite(project, id) {

  return favorites.includes(
    favoriteKey(project, id)
  );

}

function toggleFavorite(project, id) {

  const key = favoriteKey(project, id);

  if (favorites.includes(key)) {

    favorites = favorites.filter(x => x !== key);

  } else {

    favorites.push(key);

  }

  saveFavorites();

}

// v0.7.5.4 - Quản lý chất lượng
const QUALITY_LABELS = {
  development: {planned:'Đang phát triển', implemented:'Đã tích hợp'},
  evidence: {pending:'Chờ đối chiếu tài liệu', preliminary:'Đã rà soát bước đầu', verified:'Đã xác minh tài liệu'},
  software: {pending:'Chờ kiểm thử', partial:'Đã kiểm thử một phần', tested:'Đã kiểm thử theo bộ test xác định'},
  clinical: {unvalidated:'Chưa kiểm định lâm sàng', validated:'Đã kiểm định lâm sàng'}
};
function getItemQuality(project, item) {
  return {
    development: item.planned ? 'planned' : 'implemented',
    evidence:'pending', software:'pending', clinical:'unvalidated',
    reviewDate:null, testVersion:null, validationDate:null, reviewer:null,
    ...(item.quality || {}),
    // Không cấp trạng thái kiểm định khi chưa có quy trình phê duyệt.
    clinical:'unvalidated',
    ...(item.planned ? {development:'planned', software:'pending', testVersion:null} : {})
  };
}
function getItemReferences(item) {
  const refs = Array.isArray(item.references) ? item.references : item.source ? [{text:item.source}] : [];
  const seen = new Set();
  return refs.filter(r => r && typeof r.text === 'string' && r.text.trim()).map(r => ({
    text:r.text.trim(),
    url:typeof r.url === 'string' && /^https:\/\//i.test(r.url.trim()) ? r.url.trim() : '',
    section:r.section || '', checkedAt:r.checkedAt || null
  })).filter(r => {
    const key = JSON.stringify([r.url,r.text,r.section]);
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}
function qualityLines(project,item) {
  const q = getItemQuality(project,item);
  const keys = ['development','evidence','software','clinical'];
  const labels = ['Phát triển','Tài liệu','Phần mềm','Lâm sàng'];
  return keys.map((k,i) => labels[i]+': '+(QUALITY_LABELS[k][q[k]] || 'Chưa xác định'))
    .concat(q.testVersion ? ['Bộ test tham chiếu: v'+q.testVersion] : []);
}
function renderItemQuality(project,item) {
  return `<div class="card" style="font-size:12px;line-height:1.6">
    <strong>Trạng thái nội dung</strong>
    ${qualityLines(project,item).map(s=>`<div>${scoreEscape(s)}</div>`).join('')}
  </div>`;
}
function renderItemReferences(item) {
  const refs = getItemReferences(item);
  return `<div class="ref-note" style="line-height:1.6">
    ${item.scope ? `<strong>Phạm vi áp dụng</strong><div>${scoreEscape(item.scope)}</div>` : ''}
    ${item.note ? `<strong>Lưu ý lâm sàng</strong><div>${scoreEscape(item.note)}</div>` : ''}
    <strong>Tài liệu tham khảo</strong>
    ${refs.length ? refs.map((r,i)=>`<div style="margin-top:8px">${i+1}. ${scoreEscape(r.text)}
      ${r.section ? `<div>${scoreEscape(r.section)}</div>` : ''}
      ${r.url ? `<a href="${scoreEscape(r.url)}" target="_blank" rel="noopener noreferrer">Xem tài liệu gốc ↗</a>` : ''}
    </div>`).join('') : '<div>Chưa bổ sung tài liệu tham khảo.</div>'}
    <p>Chưa kiểm định lâm sàng; không thay thế nhận định chuyên môn.</p>
  </div>`;
}

