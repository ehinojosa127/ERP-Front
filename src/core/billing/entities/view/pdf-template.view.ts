export interface BillingPdfTemplateOption {
  code: string
  name: string
  selected: boolean
}

export function toBillingPdfTemplateOption(
  raw: Record<string, unknown>,
): BillingPdfTemplateOption {
  return {
    code: String(raw.code ?? raw.Code ?? ''),
    name: String(raw.name ?? raw.Name ?? ''),
    selected: Boolean(raw.selected ?? raw.Selected),
  }
}
