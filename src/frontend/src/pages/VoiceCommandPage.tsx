import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { useVoice } from '../voice/VoiceProvider';
import { Alert, AlertDescription } from '../components/ui/alert';

export default function VoiceCommandPage() {
  const { listeningStatus, lastTranscript, lastError, stopListening } = useVoice();

  const isListening = listeningStatus === 'listening';
  const isError = listeningStatus === 'error';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Voice Commands</h1>
        <p className="text-muted-foreground">Use voice to fill forms and manage your shop</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Voice Input Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className={`h-24 w-24 rounded-full flex items-center justify-center ${
              isListening ? 'bg-primary animate-pulse' : isError ? 'bg-destructive' : 'bg-muted'
            }`}>
              {isListening ? <Mic className="h-8 w-8 text-primary-foreground" /> : <MicOff className="h-8 w-8" />}
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-lg font-medium">
                {listeningStatus === 'requesting-permission' && 'Requesting microphone permission...'}
                {listeningStatus === 'listening' && 'Listening...'}
                {listeningStatus === 'stopped' && 'Voice recognition stopped'}
                {listeningStatus === 'idle' && 'Click Voice in the nav bar to start'}
                {listeningStatus === 'error' && 'Error occurred'}
              </p>
              
              {isListening && (
                <Button onClick={stopListening} variant="destructive" size="sm">
                  Stop Listening
                </Button>
              )}
            </div>
          </div>

          {lastTranscript && (
            <div className="p-4 rounded-lg border bg-muted/50">
              <p className="text-sm font-medium mb-2">Last heard:</p>
              <p className="text-sm">{lastTranscript}</p>
            </div>
          )}

          {isError && lastError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{lastError.userMessage}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <h3 className="font-medium">How Voice Autofill Works:</h3>
            <div className="space-y-2 text-sm">
              <div className="p-3 rounded-lg bg-muted">
                <p className="font-medium">Categories:</p>
                <p className="text-muted-foreground">Say the category name while the dialog is open</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="font-medium">Products:</p>
                <p className="text-muted-foreground">Say product name, prices, units, supplier while adding/editing</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="font-medium">New Sale:</p>
                <p className="text-muted-foreground">Say category, product, quantity, payment mode (cash/upi/credit)</p>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <p className="font-medium">Customer:</p>
                <p className="text-muted-foreground">Say customer name and 10-digit phone number</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg border bg-card">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> Voice recognition uses your browser's built-in speech recognition.
              Works best with Chrome, Edge, or Safari. Microphone permission is required.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
