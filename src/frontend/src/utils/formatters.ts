/**
 * Formats a bigint amount as currency with ₹ symbol
 */
export function formatCurrency(amount: bigint): string {
  return `₹${amount.toLocaleString()}`;
}

/**
 * Formats a timestamp (nanoseconds) to a readable date/time string
 * Returns "No sales yet" if timestamp is null/undefined
 */
export function formatLastSaleTime(timestamp: bigint | null | undefined): string {
  if (!timestamp) {
    return 'No sales yet';
  }
  
  // Convert nanoseconds to milliseconds
  const milliseconds = Number(timestamp / 1_000_000n);
  const date = new Date(milliseconds);
  
  // Format as readable date and time
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
