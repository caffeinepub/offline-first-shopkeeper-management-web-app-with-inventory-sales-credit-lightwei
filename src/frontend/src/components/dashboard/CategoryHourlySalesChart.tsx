import { useMemo } from 'react';
import type { CategoryBreakdown } from '../../backend';

interface CategoryHourlySalesChartProps {
  categoryBreakdown: CategoryBreakdown | null;
}

export default function CategoryHourlySalesChart({ categoryBreakdown }: CategoryHourlySalesChartProps) {
  const chartData = useMemo(() => {
    if (!categoryBreakdown || categoryBreakdown.hourlyBreakdown.length === 0) {
      return null;
    }

    const data = categoryBreakdown.hourlyBreakdown.map(([hour, amount]) => ({
      hour: Number(hour),
      amount: Number(amount),
    }));

    // Sort by hour
    data.sort((a, b) => a.hour - b.hour);

    const maxAmount = Math.max(...data.map(d => d.amount));

    return { data, maxAmount };
  }, [categoryBreakdown]);

  if (!categoryBreakdown) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Select a category to view hourly sales
      </div>
    );
  }

  if (!chartData || chartData.data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No data available for this category
      </div>
    );
  }

  const { data, maxAmount } = chartData;

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between h-64 gap-2 px-4">
        {data.map(({ hour, amount }) => {
          const heightPercent = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
          
          return (
            <div key={hour} className="flex flex-col items-center flex-1 gap-2">
              <div className="relative w-full flex items-end justify-center" style={{ height: '200px' }}>
                <div
                  className="w-full bg-primary rounded-t transition-all hover:opacity-80"
                  style={{ height: `${heightPercent}%`, minHeight: amount > 0 ? '4px' : '0' }}
                  title={`Hour ${hour}: ₹${amount.toLocaleString()}`}
                />
              </div>
              <div className="text-xs text-muted-foreground font-medium">
                {hour}h
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="flex items-center justify-between px-4 pt-4 border-t">
        <div className="text-sm text-muted-foreground">
          Hours since shop opened
        </div>
        <div className="text-sm font-medium">
          Total: ₹{categoryBreakdown.totalAmount.toLocaleString()}
        </div>
      </div>
    </div>
  );
}
