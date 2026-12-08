
// v0.8.11d - Calculation Engine
function calcParse(raw, field) {
  if (raw === null || raw === undefined ||
      (typeof raw === 'string' && !raw.trim())) {
    return {status:'missing'};
  }
  if (field.type === 'select') {
    return typeof raw === 'string' &&
      Array.isArray(field.options) &&
      field.options.some(o => o.value === raw)
      ? {status:'ok',value:raw}
      : {status:'invalid'};
  }
  if (typeof raw !== 'string' && typeof raw !== 'number') {
    return {status:'invalid'};
  }
  const text = String(raw).trim().replace(',', '.');
  const value = Number(text);
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ||
      !Number.isFinite(value) ||
      (field.integer === true && !Number.isInteger(value)) ||
      (field.min !== undefined && value < field.min) ||
      (field.max !== undefined && value > field.max) ||
      (field.allowZero !== true && value === 0) ||
      (field.allowNegative !== true && value < 0)) {
    return {status:'invalid'};
  }
  return {status:'ok',value};
}

function calcRun(item, rawValues) {
  if (!item || item.planned || !Array.isArray(item.fields) ||
      typeof item.calculate !== 'function') {
    return {status:'unavailable'};
  }
  const values = Object.create(null);
  for (const field of item.fields) {
    const parsed = calcParse(rawValues?.[field.id],field);
    if (parsed.status !== 'ok') {
      return {status:parsed.status,field:field.label};
    }
    values[field.id] = parsed.value;
  }
  try {
    const results = item.calculate(values);
    if (!Array.isArray(results) || !results.length ||
        !results.every(r =>
          r && typeof r.label === 'string' &&
          typeof r.unit === 'string' &&
          Number.isFinite(r.value) &&
          (r.value > 0 ||
            (r.value === 0 && item.allowZeroResult === true) ||
            (r.value < 0 && item.allowNegativeResult === true))
        )) {
      return {status:'error'};
    }
    return {status:'ok',values,results};
  } catch {
    return {status:'error'};
  }
}
