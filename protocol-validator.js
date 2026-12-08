
// ==========================================
// PROTOCOL VALIDATOR - v0.8.1b
// SỔ TAY LÂM SÀNG
// ==========================================


// ==========================================
// 1. CÁC HÀM KIỂM TRA CƠ BẢN
// ==========================================

function ptIsObject(value) {

  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );

}


function ptIsText(value) {

  return (
    typeof value === 'string' &&
    value.trim().length > 0
  );

}


function ptIsId(value) {

  return (
    typeof value === 'string' &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
  );

}


function ptIsHttps(value) {

  if (!ptIsText(value)) return false;

  try {

    const url = new URL(value);

    return (
      url.protocol === 'https:' &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );

  } catch {

    return false;

  }

}


function ptIsDate(value) {

  if (typeof value !== 'string') {

    return false;

  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {

    return false;

  }

  const date = new Date(value + 'T00:00:00Z');

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );

}


function ptIsTextArray(value) {

  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(ptIsText)
  );

}


// ==========================================
// 2. KIỂM TRA KHỐI NỘI DUNG
// ==========================================

function ptValidateBlock(
  block,
  path,
  report,
  depth = 0,
  ancestors = new Set()
) {

  const error = message => {

    report.errors.push(
      `${path}: ${message}`
    );

  };


  if (!ptIsObject(block)) {

    error('Khối nội dung không hợp lệ.');
    return;

  }


  // Bảo vệ trước dữ liệu lồng quá sâu
  if (depth > 32) {

    error('Nội dung vượt quá độ sâu an toàn.');
    return;

  }


  // Phát hiện tham chiếu vòng
  if (ancestors.has(block)) {

    error('Phát hiện tham chiếu vòng.');
    return;

  }


  if (!PROTOCOL_BLOCK_TYPES.includes(block.type)) {

    error(
      `Kiểu nội dung không được hỗ trợ: ${block.type}`
    );

    return;

  }


  const nextAncestors = new Set(ancestors);

  nextAncestors.add(block);


  switch (block.type) {


    // Nội dung văn bản
    case 'paragraph':
    case 'heading':
    case 'note':
    case 'warning':

      if (!ptIsText(block.text)) {

        error('Thiếu nội dung văn bản.');

      }

      break;


    // Danh sách kiến thức
    case 'list':
    case 'ordered-list':

      if (!ptIsTextArray(block.items)) {

        error('Danh sách nội dung không hợp lệ.');

      }

      break;


    // Trình tự tiếp cận
    case 'algorithm':

      if (!ptIsTextArray(block.steps)) {

        error('Các bước tiếp cận không hợp lệ.');

      }

      break;


    // Bảng kiến thức
    case 'table':

      if (!ptIsTextArray(block.headers)) {

        error('Tiêu đề bảng không hợp lệ.');

        break;

      }

      if (
        !Array.isArray(block.rows) ||
        block.rows.length === 0
      ) {

        error('Bảng chưa có dữ liệu.');

        break;

      }

      block.rows.forEach((row, index) => {

        if (
          !Array.isArray(row) ||
          row.length !== block.headers.length
        ) {

          error(
            `Dòng ${index + 1}: số cột không phù hợp.`
          );

          return;

        }

        if (!row.every(ptIsText)) {

          error(
            `Dòng ${index + 1}: ô dữ liệu không hợp lệ.`
          );

        }

      });

      break;


    // Nhóm kiến thức nhiều cấp
    case 'group':

      if (!ptIsText(block.title)) {

        error('Nhóm nội dung thiếu tiêu đề.');

      }

      if (
        !Array.isArray(block.blocks) ||
        block.blocks.length === 0
      ) {

        error('Nhóm chưa có nội dung.');

        break;

      }

      block.blocks.forEach((child, index) => {

        ptValidateBlock(

          child,

          `${path}.blocks[${index}]`,

          report,

          depth + 1,

          nextAncestors

        );

      });

      break;

  }

}


// ==========================================
// 3. KIỂM TRA TÀI LIỆU THAM KHẢO
// ==========================================

function ptValidateReference(
  reference,
  path,
  report
) {

  const error = message => {

    report.errors.push(
      `${path}: ${message}`
    );

  };


  const warning = message => {

    report.warnings.push(
      `${path}: ${message}`
    );

  };


  if (!ptIsObject(reference)) {

    error('Tài liệu tham khảo không hợp lệ.');
    return;

  }


  if (!ptIsText(reference.text)) {

    error('Thiếu tên tài liệu.');

  }


  if (!reference.url) {

    warning('Chưa có đường dẫn tài liệu.');

  } else if (!ptIsHttps(reference.url)) {

    error('Đường dẫn tài liệu không hợp lệ.');

  }


  if (reference.year != null) {

    if (
      !Number.isInteger(reference.year) ||
      reference.year < 1800 ||
      reference.year > new Date().getFullYear()
    ) {

      error('Năm xuất bản không hợp lệ.');

    }

  } else {

    warning('Chưa khai báo năm xuất bản.');

  }


  if (reference.checkedAt != null) {

    if (!ptIsDate(reference.checkedAt)) {

      error('Ngày rà soát không hợp lệ.');

    }

  } else {

    warning('Chưa ghi nhận ngày rà soát nguồn.');

  }

}


// ==========================================
// 4. KIỂM TRA MỘT BÀI PHÁC ĐỒ
// ==========================================

function ptValidateArticle(
  article,
  options = {}
) {

  const report = {

    id: article?.id || null,

    errors: [],

    warnings: [],

    valid: false

  };


  const error = message => {

    report.errors.push(message);

  };


  const warning = message => {

    report.warnings.push(message);

  };


  if (!ptIsObject(article)) {

    error('Bài phác đồ không hợp lệ.');
    return report;

  }


  // Phiên bản cấu trúc
  if (
    article.schemaVersion !==
    PROTOCOL_SCHEMA_VERSION
  ) {

    error('Phiên bản schema không tương thích.');

  }


  // ID bài viết
  if (!ptIsId(article.id)) {

    error('ID bài phác đồ không hợp lệ.');

  }


  // Tên bệnh
  if (!ptIsText(article.title)) {

    error('Thiếu tên bài phác đồ.');

  }


  // Liên kết với mục Chẩn đoán
  // Không bắt buộc phải có
  if (article.diagnosisId != null) {

    if (!ptIsId(article.diagnosisId)) {

      error('diagnosisId không hợp lệ.');

    } else if (
      Array.isArray(options.diagnosisIds) &&
      !options.diagnosisIds.includes(
        article.diagnosisId
      )
    ) {

      error('Không tìm thấy bệnh được liên kết.');

    }

  }


  // Chuyên khoa
  if (!ptIsTextArray(article.categories)) {

    error('Chưa khai báo chuyên khoa hợp lệ.');

  } else {

    const categories =
      new Set(article.categories);

    if (
      categories.size !== article.categories.length
    ) {

      error('Trùng chuyên khoa.');

    }

    article.categories.forEach(category => {

      if (!ptIsId(category)) {

        error(
          `ID chuyên khoa không hợp lệ: ${category}`
        );

      }

      if (
        Array.isArray(options.categoryIds) &&
        !options.categoryIds.includes(category)
      ) {

        error(
          `Chuyên khoa không tồn tại: ${category}`
        );

      }

    });

  }


  // Từ khóa tìm kiếm
  if (!ptIsText(article.keywords)) {

    warning('Chưa bổ sung từ khóa tìm kiếm.');

  }


  // Phạm vi áp dụng
  if (!ptIsText(article.scope)) {

    warning('Chưa xác định phạm vi áp dụng.');

  }


  // Ngày cập nhật
  if (article.updatedAt != null) {

    if (!ptIsDate(article.updatedAt)) {

      error('Ngày cập nhật không hợp lệ.');

    }

  } else {

    warning('Chưa khai báo ngày cập nhật.');

  }


  // Kiểm tra trạng thái chất lượng
  if (!ptIsObject(article.quality)) {

    error('Thiếu thông tin quản lý chất lượng.');

  } else if (
    article.quality.clinical !== 'unvalidated'
  ) {

    error(
      'Không được tự động công nhận kiểm định lâm sàng.'
    );

  }


  const planned =
    article.quality?.development === 'planned';


  // Kiểm tra chương kiến thức
  if (!Array.isArray(article.chapters)) {

    error('Danh sách chương không hợp lệ.');

  } else {

    const chapterIds = new Set();

    if (article.chapters.length === 0) {

      if (planned) {

        warning('Bài viết đang chờ biên soạn.');

      } else {

        error('Bài viết chưa có chương kiến thức.');

      }

    }


    article.chapters.forEach((chapter, index) => {

      const path = `chapters[${index}]`;


      if (!ptIsObject(chapter)) {

        error(`${path}: chương không hợp lệ.`);
        return;

      }


      if (!ptIsId(chapter.id)) {

        error(`${path}: ID chương không hợp lệ.`);

      }


      if (chapterIds.has(chapter.id)) {

        error(`${path}: trùng ID chương.`);

      }

      chapterIds.add(chapter.id);


      if (!ptIsText(chapter.title)) {

        error(`${path}: thiếu tên chương.`);

      }


      if (
        !Number.isFinite(chapter.order) ||
        chapter.order < 0
      ) {

        error(`${path}: thứ tự chương không hợp lệ.`);

      }


      if (
        !Array.isArray(chapter.blocks) ||
        chapter.blocks.length === 0
      ) {

        error(`${path}: chương chưa có nội dung.`);

        return;

      }


      chapter.blocks.forEach((block, blockIndex) => {

        ptValidateBlock(

          block,

          `${path}.blocks[${blockIndex}]`,

          report

        );

      });

    });

  }


  // Kiểm tra tài liệu tham khảo
  if (!Array.isArray(article.references)) {

    error('Danh sách tài liệu không hợp lệ.');

  } else {

    if (article.references.length === 0) {

      warning('Chưa bổ sung tài liệu tham khảo.');

    }

    article.references.forEach((reference, index) => {

      ptValidateReference(

        reference,

        `references[${index}]`,

        report

      );

    });

  }


  report.valid = report.errors.length === 0;

  return report;

}


// ==========================================
// 5. KIỂM TRA TOÀN BỘ THƯ VIỆN
// ==========================================

function ptValidateLibrary(
  articles,
  options = {}
) {

  const result = {

    valid: false,

    total: 0,

    validArticles: 0,

    invalidArticles: 0,

    errorCount: 0,

    warningCount: 0,

    errors: [],

    warnings: [],

    reports: []

  };


  if (!Array.isArray(articles)) {

    result.errors.push(
      'Thư viện phác đồ không hợp lệ.'
    );

    result.errorCount = 1;

    return result;

  }


  result.total = articles.length;


  const ids = new Set();


  articles.forEach((article, index) => {

    const report = ptValidateArticle(

      article,

      options

    );


    if (ptIsId(article?.id)) {

      if (ids.has(article.id)) {

        report.errors.push(
          `Trùng ID bài phác đồ: ${article.id}`
        );

      }

      ids.add(article.id);

    }


    report.valid = report.errors.length === 0;


    const name = report.id || `article[${index}]`;


    result.errors.push(

      ...report.errors.map(
        message => `${name}: ${message}`
      )

    );


    result.warnings.push(

      ...report.warnings.map(
        message => `${name}: ${message}`
      )

    );


    result.reports.push(report);


    if (report.valid) {

      result.validArticles++;

    } else {

      result.invalidArticles++;

    }

  });


  result.errorCount = result.errors.length;

  result.warningCount = result.warnings.length;

  result.valid = result.errorCount === 0;


  return result;

}


// ==========================================
// KẾT THÚC PROTOCOL VALIDATOR
// ==========================================
