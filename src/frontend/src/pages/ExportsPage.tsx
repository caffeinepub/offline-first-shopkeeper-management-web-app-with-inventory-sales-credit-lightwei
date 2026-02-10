import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { FileDown, FileText, FileSpreadsheet } from 'lucide-react';

export default function ExportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Export Data</h1>
        <p className="text-muted-foreground">Download your business data</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              CSV Exports
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <FileDown className="mr-2 h-4 w-4" />
              Export Products & Inventory
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <FileDown className="mr-2 h-4 w-4" />
              Export Sales History
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <FileDown className="mr-2 h-4 w-4" />
              Export Customer Credit Summary
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              PDF Reports
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <FileDown className="mr-2 h-4 w-4" />
              Sales Summary Report
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <FileDown className="mr-2 h-4 w-4" />
              Credit Summary Report
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <FileDown className="mr-2 h-4 w-4" />
              Inventory Report
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="py-6">
          <p className="text-sm text-muted-foreground text-center">
            Export functionality uses free, open-source libraries. All data is processed locally on your device.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
