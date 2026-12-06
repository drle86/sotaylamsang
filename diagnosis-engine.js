
// ==========================================
// DIAGNOSIS ENGINE - v0.7.0
// ==========================================

// Tạo tiêu chí Có / Không / Chưa rõ

function dxYesNo(id, label, note = '') {

  return {
    id,
    label,
    note,
    type: 'boolean'
  };

}


// Tạo trường nhập số

function dxNumber(id, label, unit,
                  min = 0, max = undefined,
                  integer = false) {

  return {
    id,
    label,
    unit,
    min,
    max,
    integer,
    type: 'number'
  };

}


// Tạo danh sách lựa chọn

function dxSelect(id, label, options, note = '') {

  return {
    id,
    label,
    note,
    type: 'select',

    options: options.map(([label, value]) => ({
      label,
      value
    }))
  };

}


// Tạo nhóm tiêu chí

function dxSection(title, fields) {

  return { title, fields };

}


// Tạo tài liệu tham khảo

function dxRef(text, url) {

  return { text, url };

}


// Tạo kết quả chẩn đoán

function dxResult(title, detail = '',
                  level = 'neutral') {

  return {
    title,
    detail,
    level
  };

}


// ==========================================
// HÀM XỬ LÝ LOGIC BA TRẠNG THÁI
// ==========================================

// AND: đúng / sai / chưa xác định

function dxAnd(...values) {

  if (values.length === 0) {
    return null;
  }

  if (values.some(v => v === false)) {
    return false;
  }

  if (values.every(v => v === true)) {
    return true;
  }

  return null;

}


// OR: đúng / sai / chưa xác định

function dxOr(...values) {

  if (values.length === 0) {
    return null;
  }

  if (values.some(v => v === true)) {
    return true;
  }

  if (values.every(v => v === false)) {
    return false;
  }

  return null;

}


// So sánh giá trị số

function dxCompare(value, condition) {

  if (value === null || value === undefined) {
    return null;
  }

  return condition(value);

}


// Kiểm tra đạt ít nhất N tiêu chí

function dxAtLeast(values, threshold) {

  if (

    !Array.isArray(values) ||

    !Number.isInteger(threshold) ||

    threshold < 0 ||

    threshold > values.length

  ) {

    throw new Error(
      'Invalid diagnostic threshold'
    );

  }

  const yes = values.filter(
    v => v === true
  ).length;

  const unknown = values.filter(
    v => v !== true && v !== false
  ).length;

  if (yes >= threshold) return true;

  if (yes + unknown < threshold) return false;

  return null;

}


// ==========================================
// AN TOÀN KHI HIỂN THỊ
// ==========================================

function dxEscape(value) {

  return String(value ?? '')

    .replace(/&/g, '&amp;')

    .replace(/</g, '&lt;')

    .replace(/>/g, '&gt;')

    .replace(/"/g, '&quot;')

    .replace(/'/g, '&#39;');

}


// ==========================================
// HIỂN THỊ TÀI LIỆU THAM KHẢO
// ==========================================

function renderDxReferences(item) {

  const refs = item.references || [];

  return `

    <div class="ref-note"
         style="font-size:12px;line-height:1.6">

      ${item.scope ? `

        <strong>Phạm vi áp dụng</strong>

        <div>${dxEscape(item.scope)}</div>

        <br>

      ` : ''}

      ${item.note ? `

        <strong>Lưu ý lâm sàng</strong>

        <div>${dxEscape(item.note)}</div>

        <br>

      ` : ''}

      <strong>Tài liệu tham khảo</strong>

      ${refs.map((ref, i) => `

        <div style="margin-top:8px">

          ${i + 1}. ${dxEscape(ref.text)}

          ${ref.url &&
            /^https:\/\//i.test(ref.url) ? `

            <br>

            <a
              href="${dxEscape(ref.url)}"
              target="_blank"
              rel="noopener noreferrer"
              style="color:var(--primary)"
            >

              Xem tài liệu gốc ↗

            </a>

          ` : ''}

        </div>

      `).join('')}

      <br>

      Công cụ hỗ trợ đánh giá tiêu chuẩn;
      không thay thế chẩn đoán lâm sàng.

    </div>

  `;

}


// ==========================================
// TẠO GIAO DIỆN TRƯỜNG NHẬP
// ==========================================

function renderDxField(f) {

  let control = '';

  if (f.type === 'boolean') {

    control = `

      <div class="dx-segment">

        ${[
          ['unknown', 'Chưa rõ'],
          ['no', 'Không'],
          ['yes', 'Có']
        ].map(([value, label]) => `

          <label>

            <input

              type="radio"

              name="dx_${dxEscape(f.id)}"

              value="${value}"

              ${value === 'unknown' ?
                'checked' : ''}

            />

            <span>${label}</span>

          </label>

        `).join('')}

      </div>

    `;

  } else if (f.type === 'select') {

    control = `

      <select
        id="dx_${dxEscape(f.id)}"
        class="search-input"
        style="font-size:16px"
      >

        <option value="">— Chưa rõ —</option>

        ${f.options.map((o, i) => `

          <option value="${i}">

            ${dxEscape(o.label)}

          </option>

        `).join('')}

      </select>

    `;

  } else {

    control = `

      <input
        id="dx_${dxEscape(f.id)}"
        class="search-input"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="Nhập số liệu"
        style="font-size:16px"
      />

    `;

  }

  return `

    <div class="dx-field">

      <div class="dx-label">

        ${dxEscape(f.label)}

        ${f.unit ?
          '(' + dxEscape(f.unit) + ')' : ''}

      </div>

      ${f.note ? `

        <div class="dx-note">

          ${dxEscape(f.note)}

        </div>

      ` : ''}

      ${control}

    </div>

  `;

}


// ==========================================
// HIỂN THỊ BỆNH
// ==========================================

function renderDiagnosisV7(id) {

  const item =
    DATA_CHAN_DOAN.find(x => x.id === id);

  if (!item) return;

  document.getElementById('headerTitle')
    .textContent = item.title;

  const main =
    document.getElementById('appMain');

  // Không sử dụng thuật toán chưa hoàn thiện

  if (!item.sections ||
      typeof item.calculate !== 'function') {

    main.innerHTML = `

      <div class="card">

        <h3 class="card-title">
          Chưa tích hợp thuật toán mới
        </h3>

        <p class="step-body">
          ${dxEscape(item.subtitle)}
        </p>

      </div>

      ${renderDxReferences(item)}

    `;

    return;

  }

  const fields = item.sections
    .flatMap(section => section.fields);

  main.innerHTML = `

    <div class="card">

      <h3 class="card-title">

        ${dxEscape(item.title)}

      </h3>

      <div class="card-sub">

        ${dxEscape(item.subtitle)}

      </div>

    </div>

    ${item.sections.map(section => `

      <div class="card">

        <h3 class="card-title">

          ${dxEscape(section.title)}

        </h3>

        ${section.fields
          .map(renderDxField).join('')}

      </div>

    `).join('')}

    <div
      id="dxResult"
      class="result-box"
      aria-live="polite"
    ></div>

    <div class="action-row"
         style="margin-top:10px">

      <button
        id="dxCopy"
        class="btn-action"
        disabled
      >
        Sao chép kết quả
      </button>

      <button
        id="dxReset"
        class="btn-action"
      >
        Đặt lại
      </button>

    </div>

    ${renderDxReferences(item)}

  `;

  main.querySelectorAll('input, select')
    .forEach(el => {

      el.addEventListener('input', () => {

        updateDiagnosisV7(item, fields);

      });

      el.addEventListener('change', () => {

        updateDiagnosisV7(item, fields);

      });

    });

  document.getElementById('dxReset')
    .onclick = () => renderDiagnosisV7(id);

  updateDiagnosisV7(item, fields);

}


// ==========================================
// ĐỌC THÔNG SỐ VÀ TÍNH KẾT QUẢ
// ==========================================

function updateDiagnosisV7(item, fields) {

  const box =
    document.getElementById('dxResult');

  const copy =
    document.getElementById('dxCopy');

  copy.disabled = true;
  copy.onclick = null;

  box.className = 'result-box';

  const values = {};

  const labels = [];

  let completed = 0;

  for (const f of fields) {

    let value = null;

    let label = 'Chưa rõ';

    if (f.type === 'boolean') {

      const selected = document.querySelector(

        `input[name="dx_${f.id}"]:checked`

      );

      if (selected?.value === 'yes') {

        value = true;
        label = 'Có';

      } else if (selected?.value === 'no') {

        value = false;
        label = 'Không';

      }

    } else {

      const raw = document

        .getElementById('dx_' + f.id)

        .value.trim();

      if (raw !== '') {

        if (f.type === 'select') {

          const option = f.options[Number(raw)];

          if (option) {

            value = option.value;
            label = option.label;

          }

        } else {

          const normalized =
            raw.replace(',', '.');

          const number = Number(normalized);

          if (

            !/^-?(?:\d+(?:\.\d*)?|\.\d+)$/
              .test(normalized) ||

            !Number.isFinite(number) ||

            (f.min !== undefined &&
              number < f.min) ||

            (f.max !== undefined &&
              number > f.max) ||

            (f.integer &&
              !Number.isInteger(number))

          ) {

            box.textContent =
              'Thông số không hợp lệ: ' + f.label;

            return;

          }

          value = number;

          label =
            number + ' ' + (f.unit || '');

        }

      }

    }

    values[f.id] = value;

    if (value !== null) completed++;

    labels.push(f.label + ': ' + label);

  }


  // Mỗi bệnh có thuật toán riêng,
  // không mặc định dữ liệu thiếu = âm tính.

  try {

    const result = item.calculate(values);

    if (!result || !result.title) {

      throw new Error('Invalid result');

    }

    const level =
      ['ok', 'warn', 'danger']
        .includes(result.level)
        ? result.level : '';

    box.className = 'result-box ' + level;

    box.innerHTML = `

      <div class="res-title">

        ${dxEscape(result.title)}

      </div>

      <div class="res-detail"
           style="white-space:pre-line">

        ${dxEscape(result.detail || '')}

      </div>

      <div style="font-size:12px">

        Đã nhập ${completed}/${fields.length}
        thông số.

      </div>

    `;

    if (!completed || result.valid === false) {

      return;

    }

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

  'KẾT QUẢ ĐÁNH GIÁ',

  result.title,

  result.detail || '',

  `Đã nhập ${completed}/${fields.length} thông số.`,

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

          copy.textContent = 'Sao chép kết quả';

        }, 1500);

      } catch {

        copy.textContent =
          'Không sao chép được';

      }

    };

  } catch (error) {

    console.error(error);

    box.textContent =
      'Không thể đánh giá. Kiểm tra lại dữ liệu.';

  }

}
