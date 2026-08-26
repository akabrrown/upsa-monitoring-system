'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input } from '@/components/ui';
import { Save, Loader2, Bell, Mail, Send, MessageSquare } from 'lucide-react';
import type { UserPreferences } from '@/types';

export default function SettingsPage() {
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);

  useEffect(() => {
    fetch('/api/user/preferences')
      .then(res => res.json())
      .then(data => {
        setPrefs(data.preferences);
        setLoading(false);
      })
      .catch(() => setLoading(false));
      
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window) {
      setPushSupported(true);
    }
  }, []);

  const handleSave = async () => {
    if (!prefs) return;
    setSaving(true);
    try {
      await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs)
      });
      // Show success toast here
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const enablePush = async () => {
    if (!pushSupported) return;
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      });
      
      // Save token to server (abstracted for brevity)
      alert('Push enabled!');
      setPrefs({ ...prefs!, push_enabled: true });
    } catch (error) {
      console.error('Push error', error);
      alert('Failed to enable push notifications');
    }
  };

  if (loading) {
    return (
      <>
        <main className="flex-1 bg-gray-50 p-8 flex justify-center items-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-900" />
        </main>
      </>
    );
  }

  if (!prefs) return null;

  return (
    <>
      <main className="flex-1 bg-gray-50 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Notification Preferences</h1>
            <p className="text-gray-500 mt-2">Control how and when you receive updates.</p>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary-900" />
                  <CardTitle>Email Notifications</CardTitle>
                </div>
                <CardDescription>Receive new posts directly in your inbox.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    id="email_enabled" 
                    checked={prefs.email_enabled}
                    onChange={(e) => setPrefs({...prefs, email_enabled: e.target.checked})}
                    className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-900"
                  />
                  <label htmlFor="email_enabled" className="text-sm font-medium text-gray-700">Enable email notifications</label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary-900" />
                  <CardTitle>Push Notifications</CardTitle>
                </div>
                <CardDescription>Get browser push notifications on your devices.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      id="push_enabled" 
                      checked={prefs.push_enabled}
                      onChange={(e) => setPrefs({...prefs, push_enabled: e.target.checked})}
                      className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-900"
                    />
                    <label htmlFor="push_enabled" className="text-sm font-medium text-gray-700">Enable push notifications</label>
                  </div>
                  {pushSupported && !prefs.push_enabled && (
                    <Button variant="outline" size="sm" onClick={enablePush}>Allow in Browser</Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Send className="w-5 h-5 text-primary-900" />
                  <CardTitle>Telegram</CardTitle>
                </div>
                <CardDescription>Get updates via our Telegram bot.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    id="telegram_enabled" 
                    checked={prefs.telegram_enabled}
                    onChange={(e) => setPrefs({...prefs, telegram_enabled: e.target.checked})}
                    className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-900"
                  />
                  <label htmlFor="telegram_enabled" className="text-sm font-medium text-gray-700">Enable Telegram notifications</label>
                </div>
                {prefs.telegram_enabled && (
                  <div className="pl-7">
                    <label className="text-sm font-medium text-gray-700 block mb-1">Chat ID</label>
                    <Input 
                      value={prefs.telegram_chat_id || ''}
                      onChange={(e) => setPrefs({...prefs, telegram_chat_id: e.target.value})}
                      placeholder="e.g. 123456789"
                      className="max-w-md"
                    />
                    <p className="text-xs text-gray-500 mt-2">Message @UPSASocialBot to get your ID</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary-900" />
                  <CardTitle>Discord</CardTitle>
                </div>
                <CardDescription>Receive rich embeds in your Discord server.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    id="discord_enabled" 
                    checked={prefs.discord_enabled}
                    onChange={(e) => setPrefs({...prefs, discord_enabled: e.target.checked})}
                    className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-900"
                  />
                  <label htmlFor="discord_enabled" className="text-sm font-medium text-gray-700">Enable Discord Webhooks</label>
                </div>
                {prefs.discord_enabled && (
                  <div className="pl-7">
                    <label className="text-sm font-medium text-gray-700 block mb-1">Webhook URL</label>
                    <Input 
                      value={prefs.discord_webhook_url || ''}
                      onChange={(e) => setPrefs({...prefs, discord_webhook_url: e.target.value})}
                      placeholder="https://discord.com/api/webhooks/..."
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-end pt-4">
              <Button onClick={handleSave} disabled={saving} size="lg" className="w-full sm:w-auto px-8">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Preferences
              </Button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
