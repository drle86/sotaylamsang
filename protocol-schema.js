
// ==========================================
// PROTOCOL SCHEMA - v0.8.1a
// SỔ TAY LÂM SÀNG
// ==========================================

// Phiên bản cấu trúc dữ liệu
const PROTOCOL_SCHEMA_VERSION = 1;


// ==========================================
// 1. DANH MỤC CHƯƠNG KIẾN THỨC
// ==========================================

const PROTOCOL_CHAPTERS = {

  overview: {
    title: 'Tổng quan',
    order: 10
  },

  pathophysiology: {
    title: 'Sinh lý bệnh',
    order: 20
  },

  clinical: {
    title: 'Tiếp cận lâm sàng',
    order: 30
  },

  investigations: {
    title: 'Tiếp cận cận lâm sàng',
    order: 40
  },

  differential: {
    title: 'Chẩn đoán phân biệt',
    order: 50
  },

  classification: {
    title: 'Phân tầng bệnh',
    order: 60
  },

  treatment: {
    title: 'Điều trị',
    order: 70
  },

  complications: {
    title: 'Biến chứng',
    order: 80
  },

  monitoring: {
    title: 'Theo dõi và đánh giá đáp ứng',
    order: 90
  },

  prognosis: {
    title: 'Tiên lượng và dự phòng',
    order: 100
  },

  pearls: {
    title: 'Điểm cần nhớ',
    order: 110
  }

};


// ==========================================
// 2. CÁC KIỂU NỘI DUNG
// ==========================================

const PROTOCOL_BLOCK_TYPES = Object.freeze([

  'paragraph',
  'heading',
  'list',
  'ordered-list',
  'table',
  'note',
  'warning',
  'algorithm',
  'group'

]);


// ==========================================
// 3. HÀM TẠO NỘI DUNG
// ==========================================

// Đoạn văn
function ptText(text) {

  return {
    type: 'paragraph',
    text
  };

}


// Tiêu đề phụ
function ptHeading(text) {

  return {
    type: 'heading',
    text
  };

}


// Danh sách
function ptList(items) {

  return {
    type: 'list',
    items
  };

}


// Danh sách theo thứ tự
function ptOrdered(items) {

  return {
    type: 'ordered-list',
    items
  };

}


// Bảng kiến thức
function ptTable(headers, rows) {

  return {
    type: 'table',
    headers,
    rows
  };

}


// Ghi chú chuyên môn
function ptNote(text) {

  return {
    type: 'note',
    text
  };

}


// Cảnh báo
function ptWarning(text) {

  return {
    type: 'warning',
    text
  };

}


// Trình tự tiếp cận bệnh
// Chỉ hiển thị kiến thức, không tự tính toán
function ptAlgorithm(steps) {

  return {
    type: 'algorithm',
    steps
  };

}


// Nhóm nội dung nhiều cấp
function ptGroup(title, blocks) {

  return {
    type: 'group',
    title,
    blocks
  };

}


// ==========================================
// 4. HÀM TẠO CHƯƠNG
// ==========================================

function ptChapter(id, blocks, options = {}) {

  const standard = PROTOCOL_CHAPTERS[id];

  return {

    id,

    title:
      options.title ||
      standard?.title ||
      id,

    order:
      options.order ??
      standard?.order ??
      1000,

    blocks

  };

}


// ==========================================
// 5. TÀI LIỆU THAM KHẢO
// ==========================================

function ptRef(text, url = '', options = {}) {

  return {

    text,
    url,

    organization:
      options.organization || '',

    year:
      options.year || null,

    section:
      options.section || '',

    checkedAt:
      options.checkedAt || null

  };

}


// ==========================================
// 6. HÀM TẠO BÀI PHÁC ĐỒ
// ==========================================

function ptArticle(data) {

  return {

    schemaVersion: PROTOCOL_SCHEMA_VERSION,

    id: data.id,

    diagnosisId:
      data.diagnosisId || null,

    title: data.title,

    subtitle:
      data.subtitle ||
      'Tiếp cận và điều trị',

    categories:
      [...(data.categories || [])],

    keywords:
      data.keywords || '',

    scope:
      data.scope || '',

    note:
      data.note || '',

    chapters:
      [...(data.chapters || [])]
        .sort((a, b) => a.order - b.order),

    references:
      [...(data.references || [])],

    updatedAt:
      data.updatedAt || null,

    quality: {

      development: 'planned',

      evidence: 'pending',

      software: 'pending',

      reviewDate: null,

      testVersion: null,

      validationDate: null,

      reviewer: null,

      ...(data.quality || {}),

      clinical: 'unvalidated'

    }

  };

}


// ==========================================
// KẾT THÚC PROTOCOL SCHEMA
// ==========================================
