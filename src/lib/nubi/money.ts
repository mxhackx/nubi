/* -------------------------------------------------------------------------- */
/*                          UNE SEULE ÉCRITURE DU PRIX                        */
/* -------------------------------------------------------------------------- */
/*
 * Le prix d'une table est devenu une donnée (`Space.depositAmount`, réglée
 * dans la console) et non plus un chiffre écrit dans le markup d'une page.
 * Il se montre à deux endroits — le site public qui le réclame avant de
 * payer, la console qui l'aligne case par case — et ces deux endroits
 * doivent dire le même nombre. L'écriture est donc unique, ici :
 * « 10 000 F CFA ».
 */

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
