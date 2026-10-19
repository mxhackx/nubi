/* -------------------------------------------------------------------------- */
/*                          UN SEUL ACOMPTE, UNE SEULE RÈGLE                  */
/* -------------------------------------------------------------------------- */
/*
 * Le montant demandé à la réservation est une donnée de la maison, pas une
 * fantaisie du navigateur. Il naît ici, est stocké sur `Space.depositAmount`,
 * est recopié sur `Reservation.depositAmount` à la création, et c'est lui —
 * et uniquement lui — que FedaPay est autorisé à encaisser.
 *
 * Zéro est une valeur légale : elle veut dire « aucune avance demandée ».
 * Ce n'est donc pas la même chose que « rien n'a été saisi », que les
 * parseurs rendent par `null` pour que l'appelant garde le défaut.
 */

export const DEPOSIT_DEFAULT = 10_000;

/* Un zéro de trop ne doit pas transformer une table en villa : dix millions
   de francs sont le plafond accepté par les saisies de la console. */
export const DEPOSIT_CEILING = 10_000_000;

export const DEPOSIT_MESSAGE =
  "L'acompte doit être un nombre entier de francs CFA, entre 0 et 10 000 000";

/* `null` = rien de saisissable fourni. L'appelant décide s'il applique le
   défaut de la base ou s'il refuse la requête. */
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
