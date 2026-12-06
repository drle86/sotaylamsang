
// ==========================================
// CẤU HÌNH CHUNG - SỔ TAY LÂM SÀNG v0.7.5.3
// ==========================================

const APP_VERSION = '0.7.5.3';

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
