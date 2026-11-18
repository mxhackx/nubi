/*                          UNE SEULE ÉCRITURE DU PRIX                        */

const francsFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
});

export function formatAmount(
  amount: number | null | undefined,
  currency = "XOF"
) {
  if (amount === null || amount === undefined) {
    return "—";
  }

  return `${francsFormatter.format(amount)} ${
    currency === "XOF" ? "F CFA" : currency
  }`;
}
