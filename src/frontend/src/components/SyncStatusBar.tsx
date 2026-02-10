import { useEffect, useState } from 'react';
import { Wifi, WifiOff, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

export default function SyncStatusBar() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { identity } = useInternetIdentity();
  const [lastSync, setLastSync] = useState<Date | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (isOnline && identity) {
      setLastSync(new Date());
    }
  }, [isOnline, identity]);

  if (!identity) return null;

  return (
    <div className={`border-b py-1 px-4 text-xs ${isOnline ? 'bg-muted/50' : 'bg-destructive/10'}`}>
      <div className="container flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isOnline ? (
            <>
              <Wifi className="h-3 w-3 text-green-600" />
              <span className="text-muted-foreground">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3 w-3 text-destructive" />
              <span className="text-destructive">Offline - Changes saved locally</span>
            </>
          )}
        </div>
        {lastSync && (
          <div className="flex items-center gap-1 text-muted-foreground">
            <Cloud className="h-3 w-3" />
            <span>Last sync: {lastSync.toLocaleTimeString()}</span>
          </div>
        )}
      </div>
    </div>
  );
}
