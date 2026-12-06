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

const Settings: React.FC = () => {
  const { toast } = useToast();
  const [form, setForm] = useState<FarmSettings>(() => getSettings());

  const handleSave = () => {
    saveSettings(form);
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
          <h1 className="text-3xl font-bold tracking-tight text-primary">Settings</h1>
          <p className="text-muted-foreground">
            Manage your farm profile, sensor sync intervals, and notification preferences
          </p>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5 text-accent" />
              Farmer &amp; Farm Profile
            </CardTitle>
            <CardDescription>Displayed on dashboard greetings and community threads</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Farmer Name</Label>
                <Input
                  value={form.farmerName}
                  onChange={(e) => setForm({ ...form, farmerName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Farm Name</Label>
                <Input
                  value={form.farmName}
                  onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Primary Crop</Label>
                <Select
                  value={form.primaryCrop}
                  onValueChange={(v) => setForm({ ...form, primaryCrop: v })}
                >
                  <SelectTrigger>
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
                <Label>Total Farm Area (Acres)</Label>
                <Input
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
              <MapPin className="w-5 h-5 text-accent" />
              Region &amp; Telemetry
            </CardTitle>
            <CardDescription>Micro-climate coordinates and sensor polling</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>District</Label>
              <Input
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="w-5 h-5 text-accent" />
              Alerts &amp; Automation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Weather &amp; Frost SMS Alerts</p>
                <p className="text-xs text-muted-foreground">
                  Receive instant warnings when temperature drops or heatwave hits
                </p>
              </div>
              <Switch
                checked={form.smsAlerts}
                onCheckedChange={(checked) => setForm({ ...form, smsAlerts: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Auto Irrigation Advisories</p>
                <p className="text-xs text-muted-foreground">
                  Trigger AI Advisor notifications when soil moisture drops below 35%
                </p>
              </div>
              <Switch
                checked={form.autoIrrigationAlerts}
                onCheckedChange={(checked) => setForm({ ...form, autoIrrigationAlerts: checked })}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleSave}
            className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </Button>
          <Button variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Settings;
