'use client';

import { useState } from 'react';
import { Button } from './ui';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SubscribeButtonProps {
  orgId: string;
  platform?: string;
  initialIsSubscribed: boolean;
  className?: string;
}

export function SubscribeButton({ 
  orgId, 
  platform, 
  initialIsSubscribed,
  className 
}: SubscribeButtonProps) {
  const [isSubscribed, setIsSubscribed] = useState(initialIsSubscribed);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      if (isSubscribed) {
        await fetch('/api/subscriptions', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ org_id: orgId, platform })
        });
      } else {
        await fetch('/api/subscriptions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ org_id: orgId, platform })
        });
      }
      setIsSubscribed(!isSubscribed);
      router.refresh();
    } catch (error) {
      console.error('Subscription error:', error);
      // Let the user know they need to login maybe?
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      variant={isSubscribed ? "outline" : "default"} 
      size="sm" 
      onClick={handleToggle}
      disabled={isLoading}
      className={className}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : isSubscribed ? (
        <BellOff className="w-4 h-4 mr-2" />
      ) : (
        <Bell className="w-4 h-4 mr-2" />
      )}
      {isSubscribed ? 'Unsubscribe' : 'Subscribe'}
    </Button>
  );
}
