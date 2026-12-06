import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, RotateCcw, User, MapPin, Bell } from 'lucide-react';
import {
  FarmSettings,
  getSettings,
  resetAllDemoData,
  saveSettings,
} from '@/lib/agroStore';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

const Settings: React.FC = () => {
  const { toast } = useToast();
  const { t, ready } = useTranslation();
  const [form, setForm] = useState<FarmSettings>(() => getSettings());

  const handleSave = () => {
    saveSettings({
      ...form,
      farmerName: form.farmerName.trim().slice(0, 80) || 'Farmer Singh',
      farmName: form.farmName.trim().slice(0, 100) || 'Ravi Valley Farm',
      district: form.district.trim().slice(0, 60) || 'Ludhiana',
      state: form.state.trim().slice(0, 60) || 'Punjab',
      farmAreaAcres: Number.isFinite(form.farmAreaAcres) && form.farmAreaAcres > 0 ? form.farmAreaAcres : 10,
    });
    toast({
      title: 'Settings Saved',
      description: 'Your farm profile and alert preferences have been updated.',
    });
  };

  const handleReset = () => {
    resetAllDemoData();
    setForm(getSettings());
    toast({
      title: 'Demo Data Reset',
      description: 'Wallets, sensors, shop listings, and Q&A threads restored to defaults.',
    });
  };

  return (
    <AppLayout>
      <div className="space-y-8 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            {ready ? t('settings') : 'Settings'}
          </h1>
          <p className="text-muted-foreground">
            Manage your farm profile, sensor sync intervals, and notification preferences
          </p>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5 text-accent" aria-hidden="true" />
              Farmer &amp; Farm Profile
            </CardTitle>
            <CardDescription>Displayed on dashboard greetings and community threads</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="settings-farmer-name">Farmer Name</Label>
                <Input
                  id="settings-farmer-name"
                  value={form.farmerName}
                  onChange={(e) => setForm({ ...form, farmerName: e.target.value })}
                  maxLength={80}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="settings-farm-name">Farm Name</Label>
                <Input
                  id="settings-farm-name"
                  value={form.farmName}
                  onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="settings-primary-crop">Primary Crop</Label>
                <Select
                  value={form.primaryCrop}
                  onValueChange={(v) => setForm({ ...form, primaryCrop: v })}
                >
                  <SelectTrigger id="settings-primary-crop">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Wheat">Wheat</SelectItem>
                    <SelectItem value="Rice">Basmati Rice</SelectItem>
                    <SelectItem value="Corn">Corn (Maize)</SelectItem>
                    <SelectItem value="Cotton">Cotton</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="settings-farm-area">Total Farm Area (Acres)</Label>
                <Input
                  id="settings-farm-area"
                  type="number"
                  min="1"
                  value={form.farmAreaAcres}
                  onChange={(e) =>
                    setForm({ ...form, farmAreaAcres: parseFloat(e.target.value) || 10 })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="w-5 h-5 text-accent" aria-hidden="true" />
              Region &amp; Telemetry
            </CardTitle>
            <CardDescription>Micro-climate coordinates and sensor polling</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="settings-district">District</Label>
              <Input
                id="settings-district"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                maxLength={60}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-state">State</Label>
              <Input
                id="settings-state"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                maxLength={60}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="w-5 h-5 text-accent" aria-hidden="true" />
              Alerts &amp; Automation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="switch-sms-alerts" className="font-medium text-sm">
                  Weather &amp; Frost SMS Alerts
                </Label>
                <p className="text-xs text-muted-foreground">
                  Receive instant warnings when temperature drops or heatwave hits
                </p>
              </div>
              <Switch
                id="switch-sms-alerts"
                checked={form.smsAlerts}
                onCheckedChange={(checked) => setForm({ ...form, smsAlerts: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="switch-irrigation-alerts" className="font-medium text-sm">
                  Auto Irrigation Advisories
                </Label>
                <p className="text-xs text-muted-foreground">
                  Trigger AI Advisor notifications when soil moisture drops below 35%
                </p>
              </div>
              <Switch
                id="switch-irrigation-alerts"
                checked={form.autoIrrigationAlerts}
                onCheckedChange={(checked) => setForm({ ...form, autoIrrigationAlerts: checked })}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            onClick={handleSave}
            className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            Save Settings
          </Button>
          <Button type="button" variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reset Demo Data
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Settings;
