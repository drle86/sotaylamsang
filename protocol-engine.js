
// ==========================================
// PROTOCOL ENGINE - v0.8.1e
// SỔ TAY LÂM SÀNG
// ==========================================


// ==========================================
// 1. AN TOÀN HIỂN THỊ
// ==========================================

function ptEscape(value) {

  return String(value ?? '')

    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

}


// ==========================================
// 2. HIỂN THỊ KHỐI KIẾN THỨC
// ==========================================


// Hiển thị danh sách nội dung có đánh số phân cấp

function ptRenderBlocks(
  blocks,
  depth = 0,
  parentNumber = ''
) {

  let sectionIndex = 0;

  return blocks.map(block => {

    let number = '';

    if (
      block.type === 'group' ||
      block.type === 'heading'
    ) {

      sectionIndex++;

      number = parentNumber
        ? parentNumber + '.' + sectionIndex
        : String(sectionIndex);

    }

    return ptRenderBlock(
      block,
      depth,
      number
    );

  }).join('');

}


// Hiển thị từng khối nội dung

function ptRenderBlock(
  block,
  depth = 0,
  number = ''
) {


  if (!block || depth > 32) return '';

  switch (block.type) {

    case 'paragraph':

      return `
        <p class="pt-paragraph">
          ${ptEscape(block.text)}
        </p>
      `;


    case 'heading':

  return `
    <h4 class="pt-heading">

      ${number ? ptEscape(number) + '. ' : ''}

      ${ptEscape(block.text)}

    </h4>
  `;


    case 'list':

      return `
        <ul class="pt-list">
          ${block.items.map(item => `
            <li>${ptEscape(item)}</li>
          `).join('')}
        </ul>
      `;


    case 'ordered-list':

      return `
        <ol class="pt-list">
          ${block.items.map(item => `
            <li>${ptEscape(item)}</li>
          `).join('')}
        </ol>
      `;


    case 'note':

      return `
        <div class="pt-note">
          <strong>Ghi chú:</strong>
          ${ptEscape(block.text)}
        </div>
      `;


    case 'warning':

      return `
        <div class="pt-warning">
          <strong>Lưu ý:</strong>
          ${ptEscape(block.text)}
        </div>
      `;


    case 'algorithm':

      return `
        <ol class="pt-algorithm">

          ${block.steps.map(step => `

            <li>
              ${ptEscape(step)}
            </li>

          `).join('')}

        </ol>
      `;


    case 'table':

      return `
        <div class="pt-table-wrap">

          <table class="pt-table">

            <thead>
              <tr>

                ${block.headers.map(header => `
                  <th scope="col">
                    ${ptEscape(header)}
                  </th>
                `).join('')}

              </tr>
            </thead>

            <tbody>

              ${block.rows.map(row => `

                <tr>

                  ${row.map(cell => `
                    <td>${ptEscape(cell)}</td>
                  `).join('')}

                </tr>

              `).join('')}

            </tbody>

          </table>

        </div>
      `;


    
case 'group':

  return `
    <section class="pt-group">

      <h4 class="pt-heading">

        ${number ? ptEscape(number) + '. ' : ''}

        ${ptEscape(block.title)}

      </h4>

      ${ptRenderBlocks(
        block.blocks,
        depth + 1,
        number
      )}

    </section>
  `;



    default:

      return '';

  }

}


// ==========================================
// 3. HIỂN THỊ CHƯƠNG KIẾN THỨC
// ==========================================


function ptRenderChapter(chapter, index) {

  const number = String(index + 1);

  return `
    <details
      class="card pt-chapter"
      id="pt-chapter-${ptEscape(chapter.id)}"
      ${index === 0 ? 'open' : ''}
    >

      <summary class="pt-chapter-summary">

        <span class="pt-chapter-number">
          ${number.padStart(2, '0')}
        </span>

        <span class="pt-chapter-title">
          ${ptEscape(chapter.title)}
        </span>

        <span
          class="pt-chevron"
          aria-hidden="true"
        ></span>

      </summary>

      <div class="pt-chapter-content">

  ${ptRenderBlocks(
    chapter.blocks,
    0,
    number
  )}

  <div class="pt-chapter-footer">

    <button
      type="button"
      class="pt-back-toc"
      data-pt-target="pt-toc"
    >

      ↑ Về mục lục

    </button>

  </div>

</div>

    </details>
  `;

}



// ==========================================
// 4. HIỂN THỊ TOÀN BỘ BÀI VIẾT
// ==========================================

// ==========================================
// MỤC LỤC TỰ ĐỘNG - v0.8.2b
// ==========================================

function ptRenderTOC(chapters, hasReferences = false) {

  if (!Array.isArray(chapters)) return '';

  const items = chapters.map((chapter, index) => `

    <button
      type="button"
      class="pt-toc-item"
      data-pt-target="pt-chapter-${ptEscape(chapter.id)}"
    >

      <span class="pt-toc-number">

        ${String(index + 1).padStart(2, '0')}

      </span>

      <span class="pt-toc-title">

        ${ptEscape(chapter.title)}

      </span>

      <span
        class="pt-toc-arrow"
        aria-hidden="true"
      >
        ›
      </span>

    </button>

  `).join('');


  const references = hasReferences ? `

    <button
      type="button"
      class="pt-toc-item"
      data-pt-target="pt-references"
    >

      <span class="pt-toc-number">

        ${String(chapters.length + 1).padStart(2, '0')}

      </span>

      <span class="pt-toc-title">

        Tài liệu tham khảo

      </span>

      <span
        class="pt-toc-arrow"
        aria-hidden="true"
      >
        ›
      </span>

    </button>

  ` : '';


  return `

    <details
      class="card pt-toc"
      id="pt-toc"
      open
    >

      <summary class="pt-toc-summary">

        <span>Mục lục bài viết</span>

        <span
          class="pt-chevron"
          aria-hidden="true"
        ></span>

      </summary>

      <nav
        class="pt-toc-content"
        aria-label="Mục lục bài viết"
      >

        ${items}

        ${references}

      </nav>

    </details>

  `;

}

function ptRenderArticle(article) {

  const report = ptValidateArticle(article);

  if (!report.valid) {

    return `
      <div class="card">

        <h3 class="card-title">
          Dữ liệu chưa hợp lệ
        </h3>

        <p>
          Bài viết cần được kiểm tra
          trước khi hiển thị.
        </p>

      </div>
    `;

  }


  const intro = `
    <div class="card">

      <h3 class="card-title">
        ${ptEscape(article.title)}
      </h3>

      <div class="card-sub">
        Thư viện kiến thức lâm sàng
      </div>

      ${article.updatedAt ? `

        <p class="pt-paragraph">

          Cập nhật:
          ${ptEscape(article.updatedAt)}

        </p>

      ` : ''}

    </div>
  `;


  // Bài đang chờ biên soạn

  if (!ptHasContent(article)) {

    return intro + `

      <div class="card">

        <h3 class="card-title">
          Đang chờ biên soạn
        </h3>

        <p class="pt-paragraph">

          Bài viết đã được đưa vào danh mục
          thư viện kiến thức nhưng chưa hoàn
          thiện nội dung chuyên môn.

        </p>

        <p class="pt-paragraph">

          Chưa sử dụng làm hướng dẫn điều trị.

        </p>

      </div>

    ` + renderItemQuality(
      'phacdo', article
    );

  }


  // Hiển thị các chương theo thứ tự

  const sortedChapters = [...article.chapters]

  .sort((a, b) => a.order - b.order);


const chapters = sortedChapters

  .map((chapter, index) =>

    ptRenderChapter(chapter, index)

  ).join('');


const hasReferences =

  Array.isArray(article.references) &&

  article.references.length > 0;


const toc = ptRenderTOC(
  sortedChapters,
  hasReferences
);

return intro +

  toc +

  `
    <div class="card pt-toolbar">

      <button
        type="button"
        class="pt-toolbar-btn"
        data-pt-action="expand"
      >
        Mở tất cả
      </button>

      <button
        type="button"
        class="pt-toolbar-btn"
        data-pt-action="collapse"
      >
        Thu gọn tất cả
      </button>

    </div>
  ` +

  chapters +

  renderItemQuality('phacdo', article) +

  `
    <section id="pt-references">

      ${renderItemReferences(article)}

    </section>
  `;
}


// ==========================================
// 5. MỞ CHI TIẾT BÀI PHÁC ĐỒ
// ==========================================

function renderProtocolV8(id) {

  const article = ptFindArticle(
    id,
    DATA_PHAC_DO
  );

  const main =
    document.getElementById('appMain');

  if (!main) return;


  if (!article) {

    main.innerHTML = `
      <div class="card">
        Không tìm thấy bài phác đồ.
      </div>
    `;

    return;

  }


  document.getElementById('headerTitle')
    .textContent = article.title;


  main.innerHTML =
  ptRenderArticle(article);

ptBindReadingControls(main);

ptBindNavigation(main);
}


// ==========================================
// KẾT THÚC PROTOCOL ENGINE
// ==========================================

// ==========================================
// ĐIỀU KHIỂN MỞ / THU GỌN CHƯƠNG
// ==========================================

function ptBindReadingControls(container) {

  if (!container) return;

  container
    .querySelectorAll('[data-pt-action]')
    .forEach(button => {

      button.addEventListener('click', () => {

        const expand =
          button.dataset.ptAction === 'expand';

        container
          .querySelectorAll('details.pt-chapter')
          .forEach(chapter => {

            chapter.open = expand;

          });

      });

    });

}

// ==========================================
// ĐIỀU HƯỚNG MỤC LỤC - v0.8.2b
// ==========================================

function ptNavigateTo(container, targetId) {

  if (
    !container ||
    typeof targetId !== 'string' ||
    !/^pt-[a-z0-9-]+$/.test(targetId)
  ) {

    return false;

  }


  const target = container.querySelector(

    '#' + targetId

  );


  if (!target) return false;


  // Tự động mở chương được chọn

  if (target.tagName === 'DETAILS') {

    target.open = true;

  }


  const reduceMotion =

    typeof window !== 'undefined' &&

    typeof window.matchMedia === 'function' &&

    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;


  if (
    typeof target.scrollIntoView === 'function'
  ) {

    target.scrollIntoView({

      behavior: reduceMotion
        ? 'auto'
        : 'smooth',

      block: 'start'

    });

  }


  return true;

}


// ==========================================
// KÍCH HOẠT ĐIỀU HƯỚNG
// ==========================================

function ptBindNavigation(container) {

  if (!container) return;


  container

    .querySelectorAll('[data-pt-target]')

    .forEach(button => {

      button.addEventListener('click', () => {

        ptNavigateTo(

          container,

          button.dataset.ptTarget

        );

      });

    });

}

// ==========================================
// PROTOCOL CROSS-LINK - v0.8.2c
// LIÊN KẾT CHẨN ĐOÁN VÀ PHÁC ĐỒ
// ==========================================


// Tìm các bài kiến thức có thể đọc

function ptGetRelatedArticles(
  diagnosisId,
  articles
) {

  if (!Array.isArray(articles)) return [];

  return ptFindReadableByDiagnosis(

    diagnosisId,

    articles

  ).filter(article =>

    ptValidateArticle(article).valid

  );

}


// ==========================================
// TỪ CHẨN ĐOÁN SANG PHÁC ĐỒ
// ==========================================

function ptRenderRelatedArticles(
  diagnosisId,
  articles
) {

  const related = ptGetRelatedArticles(

    diagnosisId,

    articles

  );


  if (related.length === 0) return '';


  return `

    <section class="card pt-related">

      <h3 class="card-title">
        Kiến thức và phác đồ liên quan
      </h3>

      <p class="pt-related-description">

        Đọc thêm kiến thức bệnh học,
        tiếp cận và điều trị.

      </p>

      ${related.map(article => `

        <button

          type="button"

          class="pt-related-link"

          data-pt-project="phacdo"

          data-pt-item="${ptEscape(article.id)}"

        >

          <span class="pt-related-icon">
            📖
          </span>

          <span class="pt-related-title">

            ${ptEscape(article.title)}

          </span>

          <span
            class="pt-related-arrow"
            aria-hidden="true"
          >
            ›
          </span>

        </button>

      `).join('')}

    </section>

  `;

}


// ==========================================
// TỪ PHÁC ĐỒ SANG CHẨN ĐOÁN
// ==========================================

function ptRenderRelatedDiagnosis(
  article,
  diagnoses
) {

  const diagnosis = ptFindDiagnosis(

    article,

    diagnoses

  );


  if (
    !diagnosis ||
    diagnosis.planned ||
    !ptIsId(diagnosis.id)
  ) {

    return '';

  }


  return `

    <section class="card pt-related">

      <h3 class="card-title">
        Công cụ chẩn đoán liên quan
      </h3>

      <p class="pt-related-description">

        Mở công cụ đánh giá tiêu chuẩn
        chẩn đoán riêng biệt.

      </p>

      <button

        type="button"

        class="pt-related-link"

        data-pt-project="chandoan"

        data-pt-item="${ptEscape(diagnosis.id)}"

      >

        <span class="pt-related-icon">
          📋
        </span>

        <span class="pt-related-title">

          ${ptEscape(diagnosis.title)}

        </span>

        <span
          class="pt-related-arrow"
          aria-hidden="true"
        >
          ›
        </span>

      </button>

    </section>

  `;

}

// ==========================================
// ĐIỀU HƯỚNG GIỮA HAI THƯ VIỆN
// ==========================================

function ptOpenRelatedItem(
  project,
  id,
  actions
) {

  // Chỉ cho phép hai thư viện liên kết

  if (
    project !== 'chandoan' &&
    project !== 'phacdo'
  ) {

    return false;

  }


  if (!ptIsId(id)) return false;


  if (

    !actions ||

    typeof actions.getItems !== 'function' ||

    typeof actions.switchProject !== 'function' ||

    typeof actions.openItem !== 'function'

  ) {

    return false;

  }


  const items = actions.getItems(project);


  if (!Array.isArray(items)) return false;


  const target = items.find(

    item => item.id === id

  );


  if (!target) return false;


  // Không mở phác đồ chưa biên soạn

  if (project === 'phacdo') {

    if (

      !ptHasContent(target) ||

      !ptValidateArticle(target).valid

    ) {

      return false;

    }

  }


  // Không mở công cụ chẩn đoán đang khóa

  if (

    project === 'chandoan' &&

    target.planned

  ) {

    return false;

  }


  actions.switchProject(project);

  actions.openItem(id);


  return true;

}


// ==========================================
// GẮN SỰ KIỆN CHO LIÊN KẾT
// ==========================================

function ptBindCrossLinks(
  container,
  actions
) {

  if (!container) return;


  container

    .querySelectorAll(
      '[data-pt-project][data-pt-item]'
    )

    .forEach(button => {

      button.addEventListener('click', () => {

        ptOpenRelatedItem(

          button.dataset.ptProject,

          button.dataset.ptItem,

          actions

        );

      });

    });

}
