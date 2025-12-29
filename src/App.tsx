import { useState, useEffect, useMemo, useCallback } from "react";

interface OrderItem {
  id: string;
  name: string;
  cost: number;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: OrderItem[];
}

interface OrdersResponse {
  orders: Order[];
}

interface AggregatedItem {
  id: string;
  name: string;
  totalCost: number;
  mostRecentOrder: {
    id: string;
    date: string;
  };
}

const API_URL = "https://codechallenge.monterosa.cloud/orders-aggregation/orders.json";

const formatCurrency = (amount: number): string => `$${amount.toFixed(2)}`;

const formatDate = (dateString: string): string => {
  try {
    return new Date(dateString).toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "Invalid date";
  }
};

export const aggregateOrderItems = (orders: Order[]): AggregatedItem[] => {
  if (!orders || orders.length === 0) return [];

  const itemsMap = new Map<string, AggregatedItem>();

  orders.forEach((order) => {
    if (!order.items || order.items.length === 0) return;

    order.items.forEach((item) => {
      if (!item.id) return;

      if (!itemsMap.has(item.id)) {
        itemsMap.set(item.id, {
          id: item.id,
          name: item.name || "Unknown Item",
          totalCost: 0,
          mostRecentOrder: { id: order.id, date: order.date },
        });
      }

      const aggregated = itemsMap.get(item.id)!;
      aggregated.totalCost += (item.cost || 0) * (item.quantity || 0);

      // check if this order is more recent
      if (new Date(order.date) > new Date(aggregated.mostRecentOrder.date)) {
        aggregated.mostRecentOrder = { id: order.id, date: order.date };
      }
    });
  });

  return Array.from(itemsMap.values());
};

const LoadingState = () => (
  <div style={{ padding: "20px", textAlign: "center" }}>
    <p>Loading orders...</p>
  </div>
);

const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div style={{ padding: "20px", color: "#d32f2f" }}>
    <p>Error: {message}</p>
    <button
      onClick={onRetry}
      style={{
        marginTop: "10px",
        padding: "8px 16px",
        cursor: "pointer",
        border: "1px solid #d32f2f",
        borderRadius: "4px",
        backgroundColor: "white",
        color: "#d32f2f",
      }}
    >
      Retry
    </button>
  </div>
);

function App() {
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }
      const json = await response.json();
      if (!json.orders) {
        throw new Error("Invalid data format");
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const aggregatedItems = useMemo(() => {
    if (!data || !data.orders) return [];
    const aggregated = aggregateOrderItems(data.orders);
    return aggregated.sort(
      (a, b) =>
        new Date(b.mostRecentOrder.date).getTime() -
        new Date(a.mostRecentOrder.date).getTime()
    );
  }, [data]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={fetchOrders} />;

  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif" }}>
      <header>
        <h1 style={{ margin: "0 0 8px 0" }}>Orders Aggregation</h1>
        <p style={{ margin: "0 0 20px 0", color: "#666" }}>
          Total unique items: {aggregatedItems.length}
        </p>
      </header>

      <div
        style={{
          maxHeight: "600px",
          overflow: "auto",
          border: "1px solid #ddd",
          borderRadius: "4px",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead
            style={{
              position: "sticky",
              top: 0,
              backgroundColor: "#f8f9fa",
              borderBottom: "2px solid #dee2e6",
            }}
          >
            <tr>
              <th
                style={{
                  padding: "12px",
                  textAlign: "left",
                  fontWeight: "600",
                }}
              >
                Item ID
              </th>
              <th
                style={{
                  padding: "12px",
                  textAlign: "left",
                  fontWeight: "600",
                }}
              >
                Item Name
              </th>
              <th
                style={{
                  padding: "12px",
                  textAlign: "left",
                  fontWeight: "600",
                }}
              >
                Most Recent Order
              </th>
              <th
                style={{
                  padding: "12px",
                  textAlign: "left",
                  fontWeight: "600",
                }}
              >
                Order Date
              </th>
              <th
                style={{
                  padding: "12px",
                  textAlign: "right",
                  fontWeight: "600",
                }}
              >
                Total Cost
              </th>
            </tr>
          </thead>
          <tbody>
            {aggregatedItems.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: "20px", textAlign: "center", color: "#666" }}>
                  No items found
                </td>
              </tr>
            ) : (
              aggregatedItems.map((item) => (
                <tr key={item.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "12px" }}>{item.id}</td>
                  <td style={{ padding: "12px" }}>{item.name}</td>
                  <td style={{ padding: "12px" }}>{item.mostRecentOrder.id}</td>
                  <td style={{ padding: "12px" }}>{formatDate(item.mostRecentOrder.date)}</td>
                  <td style={{ padding: "12px", textAlign: "right", fontWeight: "500" }}>
                    {formatCurrency(item.totalCost)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
