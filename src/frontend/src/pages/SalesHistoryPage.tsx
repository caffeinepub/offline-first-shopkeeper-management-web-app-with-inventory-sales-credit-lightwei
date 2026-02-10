import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

export default function SalesHistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Sales History</h1>
        <p className="text-muted-foreground">View past transactions</p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">Sales history feature coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
}
