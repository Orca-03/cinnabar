/**
 * Data (Shared). The statuses an entity can have in a batch.
 *
 * @remarks
 * `ENTITY_STATUSES` is the single list of statuses, and `EntityStatus` is derived from it, so adding a status means changing one line. Both the Import page and the Projects page use these labels, and the Python engine output must use them too.
 *
 * @packageDocumentation
 */

/** The entity statuses, in the order the Projects page shows them. The Output panel sorts by its own significance ranking and does not use this order. */
export const ENTITY_STATUSES = ["New", "Updated", "Merged"] as const;

/** How an entity changed in a batch: `"New"`, `"Updated"` or `"Merged"`. Derived from `ENTITY_STATUSES`. */
export type EntityStatus = (typeof ENTITY_STATUSES)[number];
