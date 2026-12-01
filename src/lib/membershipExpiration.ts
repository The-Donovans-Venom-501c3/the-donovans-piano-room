/**
 * Timestamp expiration values expire at their exact instant. Legacy date-only
 * values remain valid through the named calendar day.
 */
export function isMembershipDateExpired(
  expiration: string | Date | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!expiration) return false;

  const value =
    expiration instanceof Date ? expiration.toISOString() : expiration;
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (dateOnly) {
    const expiresAt = Date.UTC(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]) + 1,
    );
    return expiresAt <= now.getTime();
  }

  const expiresAt = new Date(value).getTime();
  return !Number.isNaN(expiresAt) && expiresAt < now.getTime();
}

export function isMembershipRestricted(
  membership:
    | {
        status?: string | null;
        membershipType?: string | null;
        nextRenewalAt?: string | Date | null;
      }
    | null
    | undefined,
): boolean {
  return (
    !membership ||
    membership.status?.trim().toLowerCase() !== "active" ||
    membership.membershipType?.trim().toLowerCase() === "basic-access" ||
    isMembershipDateExpired(membership.nextRenewalAt)
  );
}
