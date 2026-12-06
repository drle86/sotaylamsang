
// ==========================================
// SCORE ENGINE - SỔ TAY LÂM SÀNG v0.6
// ==========================================

function scoreEscape(value) {

  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

}


function scoreFormat(value) {

  if (typeof value !== 'number') {
    return String(value ?? 'Chưa rõ');
  }

  if (!Number.isFinite(value)) {
    return 'Không hợp lệ';
  }

  return new Intl.NumberFormat('vi-VN', {
    maximumSignificantDigits: 8
  }).format(value);

}


// ==========================================
// HIỂN THỊ TÀI LIỆU THAM KHẢO
// ==========================================

function renderScoreReferences(item) {

  const refs = item.references ||
    (item.source ? [
      { text: item.source }
    ] : []);

  return `

    <div class="ref-note"
         style="font-size:12px;line-height:1.6">

      ${item.scope ? `
        <strong>Phạm vi áp dụng</strong>
        <div>${scoreEscape(item.scope)}</div>
      ` : ''}

      ${item.note ? `
        <br>
        <strong>Lưu ý lâm sàng</strong>
        <div>${scoreEscape(item.note)}</div>
      ` : ''}

      <br>

      <strong>Tài liệu tham khảo</strong>

      ${refs.map((ref, i) => `

        <div style="margin-top:6px">

          ${i + 1}. ${scoreEscape(ref.text)}

          ${ref.url &&
            /^https:\/\//i.test(ref.url) ? `

            <br>

            <a href="${scoreEscape(ref.url)}"
               target="_blank"
               rel="noopener noreferrer"
               style="color:var(--primary)">
              Xem tài liệu gốc ↗
            </a>

          ` : ''}

        </div>

      `).join('')}

      <br>

      Công cụ hỗ trợ đánh giá;
      không thay thế nhận định lâm sàng.

    </div>

  `;

}


// ==========================================
// HIỂN THỊ BẢNG ĐIỂM
// ==========================================

function renderScoreV6(id) {

  const item =
    DATA_BANG_DIEM.find(x => x.id === id);

  if (!item) return;

  document.getElementById('headerTitle')
    .textContent = item.title;

  const main =
    document.getElementById('appMain');

  // Công cụ chưa hoàn tất kiểm định
  if (item.planned) {

    main.innerHTML = `
      <div class="card">
        <h3 class="card-title">
          Chưa kích hoạt tính điểm
        </h3>
        <p class="step-body">
          ${scoreEscape(item.subtitle)}
        </p>
      </div>
      ${renderScoreReferences(item)}
    `;

    return;

  }


  // Tương thích cấu trúc bảng điểm cũ

  const fields = item.fields ||
    item.groups.map(g => ({
      id: g.id,
      label: g.name,
      note: g.note,
      type: 'score',
      options: g.options.map(o => ({
        label: o.label,
        value: o.score
      }))
    }));


  main.innerHTML = `

    <div class="card">

      <div class="card-title">
        ${scoreEscape(item.title)}
      </div>

      <div class="card-sub">
        ${scoreEscape(item.subtitle)}
      </div>

    </div>

    ${fields.map(f => `

      <div class="card">

        <label class="card-title"
               for="score_${f.id}">

          ${scoreEscape(f.label)}

          ${f.unit ?
            '(' + scoreEscape(f.unit) + ')' :
            ''}

        </label>

        ${f.note ? `
          <div class="card-sub">
            ${scoreEscape(f.note)}
          </div>
        ` : ''}

        ${f.options ? `

          <select
            id="score_${f.id}"
            class="search-input"
            style="margin-top:10px;font-size:16px">

            <option value="">
              — Chưa đánh giá —
            </option>

            ${f.options.map((o, i) => `

              <option value="${i}">
                ${scoreEscape(o.label)}
                ${f.type === 'score' && o.value !== -1 ?
  ' — ' + o.value + ' đ' :
  ''}
              </option>

            `).join('')}

          </select>

        ` : `

          <input
            id="score_${f.id}"
            class="search-input"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder="Nhập số liệu"
            style="margin-top:10px;font-size:16px"
          />

        `}

      </div>

    `).join('')}

    <div id="scoreV6Result"
         class="result-box"
         aria-live="polite">
    </div>

    <div class="action-row"
         style="margin-top:10px">

      <button id="scoreV6Copy"
              class="btn-action"
              disabled>
        Sao chép kết quả
      </button>

      <button id="scoreV6Reset"
              class="btn-action">
        Đặt lại
      </button>

    </div>

    ${renderScoreReferences(item)}

  `;


  fields.forEach(f => {

    document
      .getElementById('score_' + f.id)
      .addEventListener('input', () => {
        updateScoreV6(item, fields);
      });

  });


  document.getElementById('scoreV6Reset')
    .onclick = () => renderScoreV6(id);

  updateScoreV6(item, fields);

}


// ==========================================
// TÍNH TOÁN KẾT QUẢ
// ==========================================

function updateScoreV6(item, fields) {

  const box =
    document.getElementById('scoreV6Result');

  const copy =
    document.getElementById('scoreV6Copy');

  copy.disabled = true;
  copy.onclick = null;

  box.className = 'result-box';

  const values = {};
  const labels = [];

  let completed = 0;

  for (const f of fields) {

    const raw = document
      .getElementById('score_' + f.id)
      .value.trim();

    if (raw === '') {

  if (f.optional === true) {

    values[f.id] = null;

    labels.push(
      f.label + ': Chưa có dữ liệu'
    );

  }

  continue;

}

    if (f.options) {

      const option = f.options[Number(raw)];

      if (!option) continue;

      values[f.id] = option.value;

      labels.push(
        f.label + ': ' + option.label +
        (f.type === 'score' && option.value !== -1 ?
  ' (' + option.value + ' đ)' : '')
      );

    } else {

      const normalized =
        raw.replace(',', '.');

      const n = Number(normalized);

      if (
        !/^-?(?:\d+(?:\.\d*)?|\.\d+)$/
          .test(normalized) ||
        !Number.isFinite(n) ||
        (f.min !== undefined && n < f.min) ||
        (f.max !== undefined && n > f.max) ||
        (f.integer && !Number.isInteger(n))
      ) {

        box.textContent =
          'Thông số không hợp lệ: ' + f.label;

        return;

      }

      values[f.id] = n;

      labels.push(
        f.label + ': ' +
        scoreFormat(n) + ' ' +
        (f.unit || '')
      );

    }

    completed++;

  }


  // Không tự mặc định thông số chưa nhập = 0

  if (fields.some(f =>

  f.optional !== true &&

  !Object.prototype.hasOwnProperty.call(
    values, f.id
  )

)) {

    box.innerHTML = `

      <div class="res-title">
        Chưa đủ thông số
      </div>

      <div class="res-detail"
     style="white-space:pre-line">
  ${scoreEscape(result.detail || '')}
</div>

    `;

    return;

  }


  try {

    let result;

    if (typeof item.calculate === 'function') {

      result = item.calculate(values);

    } else {

      const total = Object.values(values)
        .reduce((a, b) => a + b, 0);

      result = item.evaluate
        ? item.evaluate(values, total)
        : {
            title: 'Tổng điểm: ' + total
          };

    }

    if (!result || !result.title) {
      throw new Error('Invalid result');
    }


    const level = ['ok', 'warn', 'danger']
      .includes(result.level)
        ? result.level
        : '';

    box.className =
      'result-box ' + level;

    box.innerHTML = `

      <div class="res-title">
        ${scoreEscape(result.title)}
      </div>

      <div class="res-detail">
        ${scoreEscape(result.detail || '')}
      </div>

    `;

    if (result.valid === false) return;


    const copyText = [

  'SỔ TAY LÂM SÀNG v' + APP_VERSION,

  'Bản phát triển - chưa kiểm định lâm sàng.',

  'Thời điểm đánh giá: ' +
    new Date().toLocaleString('vi-VN'),

  '',

  item.title,

  item.scope
    ? 'Phạm vi: ' + item.scope
    : '',

  ...labels,

  result.title,

  result.detail || '',

  item.note || '',

  'Tài liệu tham khảo:',

  ...(item.references || [])
    .map(ref => [
      ref.text,
      ref.url || ''
    ].filter(Boolean).join('\n'))

].filter(Boolean).join('\n');


    copy.disabled = false;

    copy.onclick = async () => {

      try {

        await navigator.clipboard
          .writeText(copyText);

        copy.textContent = 'Đã sao chép ✓';

        setTimeout(() => {

          copy.textContent =
            'Sao chép kết quả';

        }, 1500);

      } catch {

        copy.textContent =
          'Không sao chép được';

      }

    };

  } catch (error) {

    console.error(error);

    box.textContent =
      'Không tính được kết quả. ' +
      'Kiểm tra lại thông số.';

  }

}
