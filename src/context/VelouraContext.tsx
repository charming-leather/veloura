
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import type {
  DailyLogbook,
  DailySale,
  NotebookNote,
  Product,
  Store,
} from '../types'

interface VelouraData {
  stores: Store[]
  products: Product[]
  dailyLogbooks: DailyLogbook[]
  notebookNotes: NotebookNote[]
}

interface VelouraContextType extends VelouraData {
  addStore: (store: Store) => void
  updateStore: (store: Store) => void
  saveProduct: (product: Product) => void
  deleteProduct: (productId: string) => void
  addDailyLogbook: (logbook: DailyLogbook) => void
  addDailySale: (logbookId: string, sale: DailySale) => void
  updateDailySale: (logbookId: string, sale: DailySale) => void
  deleteDailySale: (logbookId: string, saleId: string) => void
  closeDailyLogbook: (logbookId: string, lock: boolean) => void
  reopenDailyLogbook: (logbookId: string) => void
  addNotebookNote: (note: NotebookNote) => void
  updateNotebookNote: (note: NotebookNote) => void
  deleteNotebookNote: (noteId: string) => void
  toggleNotebookNotePin: (noteId: string) => void
}

const sampleStores: Store[] = [
  {
    id: 'store-1',
    name: 'Charming Leather',
    color: '#8D315F',
    dateCreated: '2026-12-20',
    categories: ['Shoes', 'Bags'],
  },
  {
    id: 'store-2',
    name: 'Everyday Boutique',
    color: '#596C91',
    dateCreated: '2026-12-21',
    categories: ['Jewellery'],
  },
  {
    id: 'store-3',
    name: 'Wooden Creations',
    color: '#486C63',
    dateCreated: '2026-12-22',
    categories: ['Wooden Items'],
  },
]

const sampleProducts: Product[] = [
  {
    id: '1',
    storeId: 'store-1',
    name: 'Classic Leather Heels',
    description: 'Elegant heels for everyday and special occasions.',
    category: 'Shoes',
    sellingPrice: 899,
    costPrice: 450,
    dateAdded: '2026-12-20',
    status: 'active',
  },
  {
    id: '2',
    storeId: 'store-1',
    name: 'Everyday Handbag',
    description: 'A stylish handbag with plenty of storage space.',
    category: 'Bags',
    sellingPrice: 650,
    costPrice: 320,
    dateAdded: '2026-12-21',
    status: 'active',
  },
  {
    id: '3',
    storeId: 'store-2',
    name: 'Gold Pendant Necklace',
    description: 'A simple and elegant jewellery piece.',
    category: 'Jewellery',
    sellingPrice: 350,
    costPrice: 150,
    dateAdded: '2026-12-22',
    status: 'active',
  },
  {
    id: '4',
    storeId: 'store-3',
    name: 'Handcrafted Wooden Bowl',
    description: 'A decorative handcrafted wooden bowl.',
    category: 'Wooden Items',
    sellingPrice: 280,
    costPrice: 120,
    dateAdded: '2026-12-23',
    status: 'inactive',
  },
]

const STORAGE_KEY = 'veloura-data'

const VelouraContext = createContext<VelouraContextType | undefined>(
  undefined,
)

/**
 * Loads saved Veloura data and supplies defaults for new features.
 */
function loadInitialData(): VelouraData {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY)

    if (savedData) {
      const parsedData = JSON.parse(savedData) as Partial<VelouraData>

      return {
        stores: (parsedData.stores ?? sampleStores).map((store) => ({
          ...store,
          categories: store.categories ?? [],
        })),
        products: parsedData.products ?? sampleProducts,
        dailyLogbooks: parsedData.dailyLogbooks ?? [],
        notebookNotes: parsedData.notebookNotes ?? [],
      }
    }
  } catch {
    console.error('Unable to load saved Veloura data.')
  }

  return {
    stores: sampleStores,
    products: sampleProducts,
    dailyLogbooks: [],
    notebookNotes: [],
  }
}

interface VelouraProviderProps {
  children: ReactNode
}

export function VelouraProvider({ children }: VelouraProviderProps) {
  const [data, setData] = useState<VelouraData>(loadInitialData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  function addStore(store: Store) {
    setData((current) => ({
      ...current,
      stores: [store, ...current.stores],
    }))
  }

  function updateStore(store: Store) {
    setData((current) => ({
      ...current,
      stores: current.stores.map((item) =>
        item.id === store.id ? store : item,
      ),
    }))
  }

  function saveProduct(product: Product) {
    setData((current) => {
      const exists = current.products.some(
        (item) => item.id === product.id,
      )

      return {
        ...current,
        products: exists
          ? current.products.map((item) =>
              item.id === product.id ? product : item,
            )
          : [product, ...current.products],
      }
    })
  }

  function deleteProduct(productId: string) {
    setData((current) => ({
      ...current,
      products: current.products.filter(
        (product) => product.id !== productId,
      ),
    }))
  }

  function addDailyLogbook(logbook: DailyLogbook) {
    setData((current) => {
      const alreadyExists = current.dailyLogbooks.some(
        (item) =>
          item.storeId === logbook.storeId &&
          item.date === logbook.date,
      )

      if (alreadyExists) return current

      return {
        ...current,
        dailyLogbooks: [logbook, ...current.dailyLogbooks],
      }
    })
  }

  function addDailySale(logbookId: string, sale: DailySale) {
    setData((current) => ({
      ...current,
      dailyLogbooks: current.dailyLogbooks.map((logbook) =>
        logbook.id === logbookId && logbook.status === 'open'
          ? {
              ...logbook,
              sales: [...logbook.sales, sale],
            }
          : logbook,
      ),
    }))
  }

  function updateDailySale(logbookId: string, sale: DailySale) {
    setData((current) => ({
      ...current,
      dailyLogbooks: current.dailyLogbooks.map((logbook) =>
        logbook.id === logbookId && logbook.status === 'open'
          ? {
              ...logbook,
              sales: logbook.sales.map((item) =>
                item.id === sale.id ? sale : item,
              ),
            }
          : logbook,
      ),
    }))
  }

  function deleteDailySale(logbookId: string, saleId: string) {
    setData((current) => ({
      ...current,
      dailyLogbooks: current.dailyLogbooks.map((logbook) =>
        logbook.id === logbookId && logbook.status === 'open'
          ? {
              ...logbook,
              sales: logbook.sales.filter(
                (sale) => sale.id !== saleId,
              ),
            }
          : logbook,
      ),
    }))
  }

  function closeDailyLogbook(logbookId: string, lock: boolean) {
    setData((current) => ({
      ...current,
      dailyLogbooks: current.dailyLogbooks.map((logbook) => {
        if (
          logbook.id !== logbookId ||
          logbook.status !== 'open'
        ) {
          return logbook
        }

        const now = new Date().toISOString()

        return {
          ...logbook,
          status: lock ? 'locked' : 'closed',
          closedAt: now,
          lockedAt: lock ? now : undefined,
        }
      }),
    }))
  }

  function reopenDailyLogbook(logbookId: string) {
    setData((current) => ({
      ...current,
      dailyLogbooks: current.dailyLogbooks.map((logbook) => {
        if (
          logbook.id !== logbookId ||
          logbook.status !== 'closed'
        ) {
          return logbook
        }

        return {
          ...logbook,
          status: 'open',
          closedAt: undefined,
          reopenedAt: new Date().toISOString(),
        }
      }),
    }))
  }

  /**
   * Adds a new notebook note.
   */
  function addNotebookNote(note: NotebookNote) {
    setData((current) => ({
      ...current,
      notebookNotes: [note, ...current.notebookNotes],
    }))
  }

  /**
   * Updates an existing notebook note.
   */
  function updateNotebookNote(note: NotebookNote) {
    setData((current) => ({
      ...current,
      notebookNotes: current.notebookNotes.map((item) =>
        item.id === note.id ? note : item,
      ),
    }))
  }

  /**
   * Deletes a notebook note.
   */
  function deleteNotebookNote(noteId: string) {
    setData((current) => ({
      ...current,
      notebookNotes: current.notebookNotes.filter(
        (note) => note.id !== noteId,
      ),
    }))
  }

  /**
   * Toggles the pinned status of a notebook note.
   */
  function toggleNotebookNotePin(noteId: string) {
    setData((current) => ({
      ...current,
      notebookNotes: current.notebookNotes.map((note) =>
        note.id === noteId
          ? { ...note, isPinned: !note.isPinned, updatedAt: new Date().toISOString() }
          : note,
      ),
    }))
  }

  return (
    <VelouraContext.Provider
      value={{
        stores: data.stores,
        products: data.products,
        dailyLogbooks: data.dailyLogbooks,
        notebookNotes: data.notebookNotes,
        addStore,
        updateStore,
        saveProduct,
        deleteProduct,
        addDailyLogbook,
        addDailySale,
        updateDailySale,
        deleteDailySale,
        closeDailyLogbook,
        reopenDailyLogbook,
        addNotebookNote,
        updateNotebookNote,
        deleteNotebookNote,
        toggleNotebookNotePin,
      }}
    >
      {children}
    </VelouraContext.Provider>
  )
}

export function useVeloura() {
  const context = useContext(VelouraContext)

  if (!context) {
    throw new Error(
      'useVeloura must be used inside VelouraProvider.',
    )
  }

  return context
}
