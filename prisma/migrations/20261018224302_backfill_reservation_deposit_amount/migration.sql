-- L'acompte d'une table est une donnée, pas un affichage.
--
-- La loi du 2026-10-19 (`20261018220317_add_space_deposit_amount`) pose le
-- prix sur l'espace et `POST /api/reservations` le recopie sur la réservation.
-- Les lignes nées avant ce changement portent donc `depositAmount = 0` : le
-- site affichait « 10 000 FCFA », la base écrivait zéro, et aucune caisse
-- n'aurait accepté ce montant.
--
-- Ici chaque réservation reprend le prix de SON espace, en se rattachant par
-- `spaceId` — jamais par la position d'une ligne. Une réservation sans espace
-- rattaché reste à ce qu'elle est : elle restera à 0 et `POST
-- /api/payments/create` le dira au lieu d'inventer un prix.

UPDATE "Reservation" r
SET "depositAmount" = s."depositAmount"
FROM "Space" s
WHERE r."spaceId" = s."id"
  AND r."depositAmount" = 0
  AND s."depositAmount" > 0;
