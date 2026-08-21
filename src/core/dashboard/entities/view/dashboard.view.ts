export interface IncomeExpensePointResponse {
  period: string
  income: string | number
  expense: string | number
}

export interface StatusCountResponse {
  status: string
  count: number
}

export interface TopProductResponse {
  product_id: number
  product_name: string
  quantity: number
}

export interface LowStockProductResponse {
  id: number
  name: string
  sku: string
  stock: number
}

export interface DashboardKpisResponse {
  income: string | number
  expense: string | number
  net: string | number
  open_orders: number
  low_stock_count: number
}

export interface DashboardSummaryResponse {
  kpis: DashboardKpisResponse
  income_vs_expense: IncomeExpensePointResponse[]
  orders_by_status: StatusCountResponse[]
  purchases_by_status: StatusCountResponse[]
  top_selling_products: TopProductResponse[]
  low_stock_products: LowStockProductResponse[]
  billing?: BillingSummaryResponse | null
}

export interface BillingSummaryResponse {
  issued: number | null
  accepted: number | null
  rejected: number | null
  pending: number | null
  unavailable?: boolean
}

export interface BillingSummary {
  issued: number | null
  accepted: number | null
  rejected: number | null
  pending: number | null
  unavailable: boolean
}

export interface IncomeExpensePoint {
  period: string
  income: number
  expense: number
}

export interface StatusCount {
  status: string
  count: number
}

export interface TopProduct {
  productId: number
  productName: string
  quantity: number
}

export interface LowStockProduct {
  id: number
  name: string
  sku: string
  stock: number
}

export interface DashboardKpis {
  income: number
  expense: number
  net: number
  openOrders: number
  lowStockCount: number
}

export interface DashboardSummary {
  kpis: DashboardKpis
  incomeVsExpense: IncomeExpensePoint[]
  ordersByStatus: StatusCount[]
  purchasesByStatus: StatusCount[]
  topSellingProducts: TopProduct[]
  lowStockProducts: LowStockProduct[]
  billing: BillingSummary | null
}

export function toDashboardSummary(
  response: DashboardSummaryResponse,
): DashboardSummary {
  return {
    kpis: {
      income: Number(response.kpis.income),
      expense: Number(response.kpis.expense),
      net: Number(response.kpis.net),
      openOrders: Number(response.kpis.open_orders),
      lowStockCount: Number(response.kpis.low_stock_count),
    },
    incomeVsExpense: (response.income_vs_expense ?? []).map((item) => ({
      period: item.period,
      income: Number(item.income),
      expense: Number(item.expense),
    })),
    ordersByStatus: (response.orders_by_status ?? []).map((item) => ({
      status: item.status,
      count: Number(item.count),
    })),
    purchasesByStatus: (response.purchases_by_status ?? []).map((item) => ({
      status: item.status,
      count: Number(item.count),
    })),
    topSellingProducts: (response.top_selling_products ?? []).map((item) => ({
      productId: item.product_id,
      productName: item.product_name,
      quantity: Number(item.quantity),
    })),
    lowStockProducts: (response.low_stock_products ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      stock: Number(item.stock),
    })),
    billing: response.billing
      ? {
          issued:
            response.billing.issued != null
              ? Number(response.billing.issued)
              : null,
          accepted:
            response.billing.accepted != null
              ? Number(response.billing.accepted)
              : null,
          rejected:
            response.billing.rejected != null
              ? Number(response.billing.rejected)
              : null,
          pending:
            response.billing.pending != null
              ? Number(response.billing.pending)
              : null,
          unavailable: Boolean(response.billing.unavailable),
        }
      : null,
  }
}
