import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure app preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory Prediction Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="leadTime">Lead Time (days)</Label>
            <Input id="leadTime" type="number" defaultValue="7" />
            <p className="text-xs text-muted-foreground">
              Time between ordering and receiving stock
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="safetyStock">Safety Stock (units)</Label>
            <Input id="safetyStock" type="number" defaultValue="10" />
            <p className="text-xs text-muted-foreground">
              Extra buffer stock to prevent stock-outs
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="deadStockDays">Dead Stock Threshold (days)</Label>
            <Input id="deadStockDays" type="number" defaultValue="30" />
            <p className="text-xs text-muted-foreground">
              Flag products with no sales for this many days
            </p>
          </div>
          <Button>Save Settings</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Credit Risk Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="latePaymentWeight">Late Payment Weight</Label>
            <Input id="latePaymentWeight" type="number" step="0.1" defaultValue="1.0" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="outstandingWeight">Outstanding Days Weight</Label>
            <Input id="outstandingWeight" type="number" step="0.1" defaultValue="0.5" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="frequencyWeight">Credit Frequency Weight</Label>
            <Input id="frequencyWeight" type="number" step="0.1" defaultValue="0.3" />
          </div>
          <Button>Save Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}
