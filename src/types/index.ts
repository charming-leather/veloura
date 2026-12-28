
export interface Store {
  id: string
  name: string
  color: string
  dateCreated: string
  categories: string[]
}

export interface Product {
  id: string
  storeId: string
  name: string
  description?: string
  category: string
  sellingPrice: number
  costPrice?: number
  imageUrl?: string
  dateAdded: string
  status: 'active' | 'inactive'
}

export interface ProductCategory {
  id: string
  name: string
  icon: string
}

export type PaymentMethod = 'cash' | 'card'

export type LogbookStatus = 'open' | 'closed' | 'locked'

export interface DailySale {
  id: string
  itemName: string
  category: string
  sellingPrice: number
  costPrice?: number
  paymentMethod: PaymentMethod
  note?: string
  createdAt: string
}

export interface DailyLogbook {
  id: string
  storeId: string
  date: string
  sales: DailySale[]
  status: LogbookStatus
  closedAt?: string
  lockedAt?: string
  reopenedAt?: string
}

export interface NotebookNote {
  id: string
  title: string
  content: string
  storeId?: string
  isPinned: boolean
  createdAt: string
  updatedAt: string
}

export interface GoalContribution {
  id: string
  amount: number
  date: string
  title?: string
}

export interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  storeId?: string
  contributions: GoalContribution[]
  createdAt: string
  updatedAt: string
}
