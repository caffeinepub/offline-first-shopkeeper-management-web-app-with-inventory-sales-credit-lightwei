import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Mic, MicOff } from 'lucide-react';
import { useState } from 'react';

export default function VoiceCommandPage() {
  const [isListening, setIsListening] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Voice Commands</h1>
        <p className="text-muted-foreground">Use voice to record sales and manage inventory</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Voice Input</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Button
              size="lg"
              variant={isListening ? 'destructive' : 'default'}
              className="h-24 w-24 rounded-full"
              onClick={() => setIsListening(!isListening)}
            >
              {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
            </Button>
            <p className="text-sm text-muted-foreground">
              {isListening ? 'Listening...' : 'Tap to start voice input'}
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Supported Commands:</h3>
            <div className="space-y-2 text-sm">
              <div className="p-3 rounded-lg bg-muted">
                <p className="font-medium">Record a Sale:</p>
                <p className="text-muted-foreground">"Sold 2 chips and 1 cigarette to Ramesh on credit"</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="font-medium">Add Stock:</p>
                <p className="text-muted-foreground">"Add 20 packets of biscuit"</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="font-medium">Check Stock:</p>
                <p className="text-muted-foreground">"How much stock of cola do I have?"</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg border bg-card">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> Voice recognition uses your device's built-in speech recognition.
              Make sure you have an internet connection for the best results, though basic functionality works offline.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
