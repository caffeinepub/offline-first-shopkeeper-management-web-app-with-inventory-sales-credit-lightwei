import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';

export default function DocsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold">Documentation</h1>
        <p className="text-muted-foreground">Learn how to use ShopKeeper effectively</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Features Overview</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <ul className="space-y-2">
            <li><strong>Product & Category Management:</strong> Organize your inventory with custom categories and products</li>
            <li><strong>Sales Tracking:</strong> Record transactions with multiple payment modes (Cash, UPI, Credit)</li>
            <li><strong>Inventory Insights:</strong> Get AI-powered predictions for stock management</li>
            <li><strong>Customer Credit:</strong> Track udhaar (credit) and manage customer payments</li>
            <li><strong>Voice Commands:</strong> Use voice to quickly record sales and manage stock</li>
            <li><strong>Offline-First:</strong> Works without internet; syncs when online</li>
            <li><strong>Data Export:</strong> Download your data as CSV or PDF reports</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>How do inventory predictions work?</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                <p>ShopKeeper uses simple, explainable statistical methods:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Moving Average:</strong> Calculates average daily sales over recent periods</li>
                  <li><strong>Stock Velocity:</strong> Measures units sold per day</li>
                  <li><strong>Stock-out Prediction:</strong> Days Remaining = Current Stock ÷ Average Daily Sales</li>
                  <li><strong>Reorder Quantity:</strong> (Avg Daily Sales × Lead Time) + Safety Stock − Current Stock</li>
                  <li><strong>Dead Stock:</strong> Flags items with no sales in 30+ days and age &gt; 60 days</li>
                </ul>
                <p className="mt-2">All predictions include plain-English explanations showing the exact numbers used.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger>How does offline mode work?</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                <p>ShopKeeper is designed to work offline-first:</p>
                <ul className="list-disc pl-6 space-y-1 mt-2">
                  <li>All data is stored locally on your device</li>
                  <li>You can record sales, manage inventory, and view reports without internet</li>
                  <li>When you go online, changes sync automatically to the cloud</li>
                  <li>The sync status bar shows your connection status and last sync time</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger>What are the supported voice commands?</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                <p>Voice commands support natural language for common tasks:</p>
                <ul className="list-disc pl-6 space-y-1 mt-2">
                  <li>"Sold 2 chips and 1 cigarette to Ramesh on credit"</li>
                  <li>"Add 20 packets of biscuit"</li>
                  <li>"How much stock of cola do I have?"</li>
                </ul>
                <p className="mt-2">The app will show a confirmation screen before saving any changes from voice commands.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger>How is customer credit risk calculated?</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                <p>Risk score uses a simple formula:</p>
                <p className="font-mono text-xs mt-2 p-2 bg-muted rounded">
                  Risk Score = (Late Payments × weight1) + (Outstanding Days × weight2) + (Credit Frequency × weight3)
                </p>
                <p className="mt-2">Customers are classified as:</p>
                <ul className="list-disc pl-6 space-y-1 mt-2">
                  <li><strong>Low Risk:</strong> Pays on time, low outstanding balance</li>
                  <li><strong>Medium Risk:</strong> Occasional delays, moderate outstanding</li>
                  <li><strong>High Risk:</strong> Frequent delays, high outstanding balance</li>
                </ul>
                <p className="mt-2">You can configure the weights and thresholds in Settings.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5">
              <AccordionTrigger>Is my data secure?</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                <p>Yes, ShopKeeper uses Internet Identity for secure authentication:</p>
                <ul className="list-disc pl-6 space-y-1 mt-2">
                  <li>Your data is encrypted and stored on the Internet Computer blockchain</li>
                  <li>Only you can access your shop data</li>
                  <li>No passwords to remember - uses biometric or device authentication</li>
                  <li>All data syncs are encrypted end-to-end</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Future Enhancements</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <p className="text-muted-foreground">Planned features for future releases:</p>
          <ul className="space-y-2 mt-4">
            <li>Multi-device sync with conflict resolution</li>
            <li>Advanced analytics and charts</li>
            <li>Barcode scanning for faster product entry</li>
            <li>SMS notifications for low stock and credit reminders</li>
            <li>Multi-language support</li>
            <li>Employee management with role-based access</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
