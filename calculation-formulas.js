// CALCULATION FORMULAS - v0.8.11c
const CALC_LAB_FACTORS = Object.freeze({
  glucose: 1 / 18.0156,
  creatinine: 88.4,
  bilirubin: 17.1,
  ureaBun: 2.801,
  albumin: 10,
  hemoglobin: 10
});
const CALC_FORMULAS = Object.freeze({
  bsa(weight, height) {
    if (![weight, height].every(v => Number.isFinite(v) && v > 0)) {
      throw new RangeError('Invalid BSA inputs');
    }
    return Math.sqrt(weight * height / 3600);
  },
  bmi(weight, height) {
    if (![weight, height].every(v => Number.isFinite(v) && v > 0)) {
      throw new RangeError('Invalid BMI inputs');
    }
    return weight / Math.pow(height / 100, 2);
  },
  labConvert(value, analyte, reverse = false) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError('Invalid laboratory value');
    }
    if (!Object.prototype.hasOwnProperty.call(CALC_LAB_FACTORS, analyte)) {
      throw new RangeError('Unknown analyte');
    }
    if (typeof reverse !== 'boolean') {
      throw new TypeError('Invalid conversion direction');
    }
    const factor = CALC_LAB_FACTORS[analyte];
    return reverse ? value / factor : value * factor;
  }
});