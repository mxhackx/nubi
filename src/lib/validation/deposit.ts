

const DEPOSIT_CEILING = 10_000_000;

export const DEPOSIT_MESSAGE =
  "L'acompte doit être un nombre entier de francs CFA, entre 0 et 10 000 000";

export function parseDeposit(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const deposit = Number(value);

  if (
    !Number.isInteger(deposit) ||
    deposit < 0 ||
    deposit > DEPOSIT_CEILING
  ) {
    return null;
  }

  return deposit;
}
