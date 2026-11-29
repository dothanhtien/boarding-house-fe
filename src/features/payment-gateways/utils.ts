const TXN_REF_PATTERN = /^[0-9a-f]{32}$/i;

/**
 * VNPay echoes `vnp_TxnRef`, which the backend sets to the payment id without
 * dashes (`Guid.ToString("N")`). Returns the dashed, lower-case id, or null.
 */
export function paymentIdFromVnPayTxnRef(txnRef: string | null | undefined) {
  if (!txnRef || !TXN_REF_PATTERN.test(txnRef)) return null;
  const hex = txnRef.toLowerCase();
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}
