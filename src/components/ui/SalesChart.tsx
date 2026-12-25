
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface SalesChartProps {
  data: {
    month: string
    revenue: number
  }[]
}

function SalesChart({ data }: SalesChartProps) {
  return (
    <section className="dashboard-panel sales-chart-panel">
      <div className="panel-heading">
        <div>
          <h2>Sales performance</h2>
          <p>Revenue for your selected period</p>
        </div>

        <span className="chart-period">
          {data.length} {data.length === 1 ? 'period' : 'periods'}
        </span>
      </div>

      <div className="sales-chart">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 15, right: 10, left: -15, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="revenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#c32a79"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="#c32a79"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#302630"
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#a99ba7', fontSize: 11 }}
                tickMargin={12}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#a99ba7', fontSize: 11 }}
                tickFormatter={(value) => `R${value / 1000}k`}
              />

              <Tooltip
                contentStyle={{
                  background: '#241b25',
                  border: '1px solid #493445',
                  borderRadius: '10px',
                  color: '#ffffff',
                }}
                formatter={(value) => [
                  `R${Number(value).toLocaleString('en-ZA')}`,
                  'Revenue',
                ]}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#ed78b5"
                strokeWidth={3}
                fill="url(#revenueGradient)"
                activeDot={{
                  r: 5,
                  fill: '#ed78b5',
                  stroke: '#ffffff',
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="chart-empty">
            No sales data available for this period.
          </div>
        )}
      </div>
    </section>
  )
}

export default SalesChart
