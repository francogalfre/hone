const DECIMAL_BASE = 10;
const LARGEST_SINGLE_DIGIT = 9;
const DOUBLING_PERIOD = 2;
const DOUBLING_FACTOR = 2;

export function isLuhnValid(digits: string): boolean {
  let sum = 0;

  for (let index = 0; index < digits.length; index += 1) {
    const positionFromRight = digits.length - 1 - index;

    sum += readContribution(Number(digits[index]), positionFromRight % DOUBLING_PERIOD === 1);
  }

  return sum % DECIMAL_BASE === 0;
}

function readContribution(digit: number, shouldDouble: boolean): number {
  if (!shouldDouble) return digit;

  const doubled = digit * DOUBLING_FACTOR;

  return doubled > LARGEST_SINGLE_DIGIT ? doubled - LARGEST_SINGLE_DIGIT : doubled;
}
