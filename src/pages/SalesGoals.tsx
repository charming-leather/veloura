
import { useEffect, useMemo, useState } from 'react'
import {
  Target,
  Plus,
  Wallet,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  X,
  History,
  PiggyBank,
  Store as StoreIcon,
} from 'lucide-react'
import { useVeloura } from '../context/VelouraContext'
import type { SavingsGoal } from '../types'
import './SalesGoals.css'

const STORAGE_KEY = 'veloura-savings-goals'

type GoalFilter = 'all' | 'general' | string

function loadGoals(): SavingsGoal[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) as SavingsGoal[] : []
  } catch {
    return []
  }
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function getToday(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 10)
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getSavedAmount(goal: SavingsGoal): number {
  return goal.contributions.reduce(
    (total, contribution) => total + contribution.amount,
    0,
  )
}

function SalesGoals() {
  const { stores } = useVeloura()

  const [goals, setGoals] = useState<SavingsGoal[]>(loadGoals)
  const [filter, setFilter] = useState<GoalFilter>('all')

  const [showGoalForm, setShowGoalForm] = useState(false)
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null)
  const [goalName, setGoalName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [goalStoreId, setGoalStoreId] = useState('')

  const [contributionGoalId, setContributionGoalId] = useState<string | null>(null)
  const [contributionAmount, setContributionAmount] = useState('')
  const [contributionDate, setContributionDate] = useState(getToday)
  const [contributionTitle, setContributionTitle] = useState('')

  const [expandedHistory, setExpandedHistory] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals))
  }, [goals])

  const filteredGoals = useMemo(() => {
    if (filter === 'all') return goals
    if (filter === 'general') {
      return goals.filter((goal) => !goal.storeId)
    }
    return goals.filter((goal) => goal.storeId === filter)
  }, [goals, filter])

  const totalSaved = goals.reduce(
    (total, goal) => total + getSavedAmount(goal),
    0,
  )

  const completedGoals = goals.filter(
    (goal) => getSavedAmount(goal) >= goal.targetAmount,
  ).length

  const totalTarget = goals.reduce(
    (total, goal) => total + goal.targetAmount,
    0,
  )

  function openCreateForm() {
    setEditingGoalId(null)
    setGoalName('')
    setTargetAmount('')
    setGoalStoreId('')
    setShowGoalForm(true)
  }

  function openEditForm(goal: SavingsGoal) {
    setEditingGoalId(goal.id)
    setGoalName(goal.name)
    setTargetAmount(String(goal.targetAmount))
    setGoalStoreId(goal.storeId ?? '')
    setShowGoalForm(true)
  }

  function saveGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const amount = Number(targetAmount)

    if (!goalName.trim() || !Number.isFinite(amount) || amount <= 0) {
      return
    }

    const now = new Date().toISOString()

    if (editingGoalId) {
      setGoals((current) =>
        current.map((goal) =>
          goal.id === editingGoalId
            ? {
                ...goal,
                name: goalName.trim(),
                targetAmount: amount,
                storeId: goalStoreId || undefined,
                updatedAt: now,
              }
            : goal,
        ),
      )
    } else {
      const newGoal: SavingsGoal = {
        id: createId(),
        name: goalName.trim(),
        targetAmount: amount,
        storeId: goalStoreId || undefined,
        contributions: [],
        createdAt: now,
        updatedAt: now,
      }

      setGoals((current) => [newGoal, ...current])
    }

    setShowGoalForm(false)
  }

  function deleteGoal(goalId: string) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this goal and its contribution history?',
    )

    if (!confirmed) return

    setGoals((current) => current.filter((goal) => goal.id !== goalId))
  }

  function openContributionForm(goalId: string) {
    setContributionGoalId(goalId)
    setContributionAmount('')
    setContributionDate(getToday())
    setContributionTitle('')
  }

  function saveContribution(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const amount = Number(contributionAmount)

    if (
      !contributionGoalId ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !contributionDate
    ) {
      return
    }

    setGoals((current) =>
      current.map((goal) =>
        goal.id === contributionGoalId
          ? {
              ...goal,
              contributions: [
                ...goal.contributions,
                {
                  id: createId(),
                  amount,
                  date: contributionDate,
                  title: contributionTitle.trim() || undefined,
                },
              ],
              updatedAt: new Date().toISOString(),
            }
          : goal,
      ),
    )

    setContributionGoalId(null)
    setContributionTitle('')
  }

  function getStoreName(storeId?: string): string {
    if (!storeId) return 'General goal'
    return stores.find((store) => store.id === storeId)?.name ?? 'Store unavailable'
  }

  return (
    <section className="sales-goals-page">
      <header className="sales-goals-header">
        <div>
          <p className="sales-goals-eyebrow">YOUR MONEY, YOUR MILESTONES</p>
          <h1>Savings Goals</h1>
          <p>Create goals, add money whenever you can and watch your progress grow.</p>
        </div>

        <div className="sales-goals-header-icon">
          <Target size={27} />
        </div>
      </header>

      <div className="sales-goals-summary">
        <div className="sales-goals-summary-card">
          <div className="sales-goals-summary-icon">
            <Wallet size={20} />
          </div>
          <span>Total saved</span>
          <strong>{formatCurrency(totalSaved)}</strong>
        </div>

        <div className="sales-goals-summary-card">
          <div className="sales-goals-summary-icon">
            <Target size={20} />
          </div>
          <span>Total targets</span>
          <strong>{formatCurrency(totalTarget)}</strong>
        </div>

        <div className="sales-goals-summary-card">
          <div className="sales-goals-summary-icon">
            <CheckCircle2 size={20} />
          </div>
          <span>Goals completed</span>
          <strong>{completedGoals} of {goals.length}</strong>
        </div>
      </div>

      <div className="sales-goals-toolbar">
        <div>
          <h2>Your goals</h2>
          <p>Keep track of what you're saving towards.</p>
        </div>

        <button
          type="button"
          className="sales-goals-create-button"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          <span>Create goal</span>
        </button>
      </div>

      <div className="sales-goals-filters">
        <button
          type="button"
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          All goals
        </button>

        <button
          type="button"
          className={filter === 'general' ? 'active' : ''}
          onClick={() => setFilter('general')}
        >
          General
        </button>

        {stores.map((store) => (
          <button
            key={store.id}
            type="button"
            className={filter === store.id ? 'active' : ''}
            style={{ '--store-color': store.color } as React.CSSProperties}
            onClick={() => setFilter(store.id)}
          >
            <span className="sales-goals-filter-dot" />
            {store.name}
          </button>
        ))}
      </div>

      {filteredGoals.length > 0 ? (
        <div className="sales-goals-list">
          {filteredGoals.map((goal) => {
            const saved = getSavedAmount(goal)
            const remaining = Math.max(goal.targetAmount - saved, 0)
            const progress = goal.targetAmount > 0
              ? Math.min((saved / goal.targetAmount) * 100, 100)
              : 0
            const completed = saved >= goal.targetAmount
            const store = stores.find((item) => item.id === goal.storeId)
            const goalColor = store?.color ?? '#c32a79'
            const historyOpen = expandedHistory === goal.id

            return (
              <article
                className="sales-goals-card"
                key={goal.id}
                style={{ '--goal-color': goalColor } as React.CSSProperties}
              >
                <div className="sales-goals-card-top">
                  <div className="sales-goals-card-title">
                    <div className="sales-goals-card-icon">
                      {goal.storeId ? <StoreIcon size={21} /> : <PiggyBank size={21} />}
                    </div>

                    <div>
                      <h3>{goal.name}</h3>
                      <span className="sales-goals-category-label">
                        {getStoreName(goal.storeId)}
                      </span>
                    </div>
                  </div>

                  <div className="sales-goals-card-actions">
                    <button
                      type="button"
                      aria-label={`Edit ${goal.name}`}
                      title="Edit goal"
                      onClick={() => openEditForm(goal)}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${goal.name}`}
                      title="Delete goal"
                      onClick={() => deleteGoal(goal.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="sales-goals-amounts">
                  <div>
                    <span>Saved so far</span>
                    <strong>{formatCurrency(saved)}</strong>
                  </div>

                  <div className="sales-goals-target-amount">
                    <span>Target amount</span>
                    <strong>{formatCurrency(goal.targetAmount)}</strong>
                  </div>
                </div>

                <div className="sales-goals-progress-heading">
                  <span>Progress</span>
                  <strong>{progress.toFixed(1)}%</strong>
                </div>

                <div
                  className="sales-goals-progress-track"
                  role="progressbar"
                  aria-label={`${goal.name} progress`}
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="sales-goals-progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="sales-goals-progress-footer">
                  {completed ? (
                    <span className="sales-goals-completed">
                      <CheckCircle2 size={15} />
                      Target reached!
                      {saved > goal.targetAmount &&
                        ` ${formatCurrency(saved - goal.targetAmount)} over target`}
                    </span>
                  ) : (
                    <span>
                      <Clock size={15} />
                      {formatCurrency(remaining)} remaining
                    </span>
                  )}

                  <span>{goal.contributions.length} contribution{goal.contributions.length === 1 ? '' : 's'}</span>
                </div>

                <div className="sales-goals-card-bottom">
                  <button
                    type="button"
                    className="sales-goals-add-button"
                    onClick={() => openContributionForm(goal.id)}
                  >
                    <Plus size={17} />
                    Add money
                  </button>

                  <button
                    type="button"
                    className="sales-goals-history-button"
                    onClick={() =>
                      setExpandedHistory(historyOpen ? null : goal.id)
                    }
                  >
                    <History size={17} />
                    {historyOpen ? 'Hide history' : 'History'}
                  </button>
                </div>

                {historyOpen && (
                  <div className="sales-goals-history">
                    <h4>Contribution history</h4>

                    {goal.contributions.length > 0 ? (
                      [...goal.contributions]
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .map((contribution) => (
                          <div
                            className="sales-goals-history-row"
                            key={contribution.id}
                          >
                            <div>
                              <span>{formatDate(contribution.date)}</span>
                              {contribution.title && (
                                <small>{contribution.title}</small>
                              )}
                            </div>
                            <strong>+{formatCurrency(contribution.amount)}</strong>
                          </div>
                        ))
                    ) : (
                      <p>No contributions yet. Add your first amount to get started.</p>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="sales-goals-empty">
          <div className="sales-goals-empty-icon">
            <Target size={34} />
          </div>
          <h3>{goals.length === 0 ? 'Start with your first goal' : 'No goals in this section'}</h3>
          <p>
            {goals.length === 0
              ? 'Whether it is rent, new stock or something personal, give your money a goal.'
              : 'Create a goal in this section or select another filter to see your goals.'}
          </p>

          {goals.length === 0 && (
            <button
              type="button"
              className="sales-goals-create-button"
              onClick={openCreateForm}
            >
              <Plus size={18} />
              Create your first goal
            </button>
          )}
        </div>
      )}

      {showGoalForm && (
        <div
          className="sales-goals-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowGoalForm(false)
            }
          }}
        >
          <div className="sales-goals-modal">
            <div className="sales-goals-modal-header">
              <div>
                <p className="sales-goals-eyebrow">
                  {editingGoalId ? 'UPDATE YOUR TARGET' : 'NEW SAVINGS TARGET'}
                </p>
                <h2>{editingGoalId ? 'Edit goal' : 'Create a goal'}</h2>
              </div>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowGoalForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveGoal}>
              <label>
                Goal name
                <input
                  type="text"
                  value={goalName}
                  onChange={(event) => setGoalName(event.target.value)}
                  placeholder="e.g. Rent Money"
                  maxLength={60}
                  required
                  autoFocus
                />
              </label>

              <label>
                Target amount (R)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={targetAmount}
                  onChange={(event) => setTargetAmount(event.target.value)}
                  placeholder="e.g. 5000"
                  required
                />
              </label>

              <label>
                Where does this goal belong?
                <select
                  value={goalStoreId}
                  onChange={(event) => setGoalStoreId(event.target.value)}
                >
                  <option value="">General goal</option>
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="sales-goals-modal-actions">
                <button
                  type="button"
                  className="sales-goals-cancel-button"
                  onClick={() => setShowGoalForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="sales-goals-save-button">
                  {editingGoalId ? 'Save changes' : 'Create goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {contributionGoalId && (
        <div
          className="sales-goals-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setContributionGoalId(null)
            }
          }}
        >
          <div className="sales-goals-modal">
            <div className="sales-goals-modal-header">
              <div>
                <p className="sales-goals-eyebrow">KEEP MAKING PROGRESS</p>
                <h2>Add money</h2>
              </div>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setContributionGoalId(null)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveContribution}>
              <label>
                Amount added (R)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={contributionAmount}
                  onChange={(event) => setContributionAmount(event.target.value)}
                  placeholder="e.g. 500"
                  required
                  autoFocus
                />
              </label>

              <label>
                Contribution title (optional)
                <input
                  type="text"
                  value={contributionTitle}
                  onChange={(event) => setContributionTitle(event.target.value)}
                  placeholder="e.g. December savings"
                  maxLength={60}
                />
              </label>

              <label>
                Contribution date
                <input
                  type="date"
                  value={contributionDate}
                  onChange={(event) => setContributionDate(event.target.value)}
                  required
                />
              </label>

              <div className="sales-goals-modal-actions">
                <button
                  type="button"
                  className="sales-goals-cancel-button"
                  onClick={() => setContributionGoalId(null)}
                >
                  Cancel
                </button>

                <button type="submit" className="sales-goals-save-button">
                  Save contribution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default SalesGoals
