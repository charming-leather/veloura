
export interface Store {
  id: string
  name: string
  color: string
  dateCreated: string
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
