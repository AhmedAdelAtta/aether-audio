const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export function formatPrice(amountInCents: number): string {
  return currencyFormatter.format(amountInCents / 100)
}
