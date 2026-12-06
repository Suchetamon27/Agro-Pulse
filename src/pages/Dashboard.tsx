import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ClimateWidget } from '@/components/dashboard/ClimateWidget';
import { SoilHealthMap } from '@/components/dashboard/SoilHealthMap';
import { AIAdvisor } from '@/components/dashboard/AIAdvisor';
import { CarbonShield } from '@/components/dashboard/CarbonShield';
import { AlertPanel } from '@/components/dashboard/AlertPanel';
import { PlantDoctor } from '@/components/dashboard/PlantDoctor';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sprout, Sun, Activity, CloudRain, TrendingUp, Loader2 } from 'lucide-react';
import { simulateSensor } from '@/db/api';
import { getClimateState, getSettings, ClimateState } from '@/lib/agroStore';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

export const Dashboard: React.FC = () => {
  const { toast } = useToast();
  const { t, ready } = useTranslation();
  const [simulating, setSimulating] = useState(false);
  const [climate, setClimate] = useState<ClimateState>(() => getClimateState());
  const settings = getSettings();

  useEffect(() => {
    const handleClimateUpdate = (e: Event) => {
      const custom = e as CustomEvent<ClimateState>;
      if (custom.detail) setClimate(custom.detail);
      else setClimate(getClimateState());
    };
    window.addEventListener('agropulse:climate-updated', handleClimateUpdate);
    return () => window.removeEventListener('agropulse:climate-updated', handleClimateUpdate);
  }, []);

  const handleSimulateSensor = async () => {
    setSimulating(true);
    try {
      const result = await simulateSensor('mock-user-id', 'ravi-valley');
      if (result?.climate) {
        setClimate(result.climate);
      }
      toast({
        title: '📡 Sensor Telemetry Updated',
        description:
          'Generated fresh soil moisture, temperature & humidity readings across 6 Punjab village sensors.',
      });
    } finally {
      setSimulating(false);
    }
  };

  const isCritical = climate.soilMoisture < 25;

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Hero Banner Card */}
        <div className="relative overflow-hidden rounded-2xl bg-primary text-primary-foreground p-8 md:p-10 shadow-xl">
          <div className="absolute inset-0 pointer-events-none">
            <img
              src="/images/hero_farmland.jpg"
              alt="Aerial misty green farmland"
              className="w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/95 to-primary/25" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <Badge
              className={`mb-4 border-none text-xs px-3 py-1 font-semibold ${
                isCritical
                  ? 'bg-destructive text-destructive-foreground'
                  : 'bg-accent text-accent-foreground'
              }`}
            >
              {ready ? t('farmStatus') : 'Farm Status'}:{' '}
              {isCritical ? (ready ? t('critical') : 'Critical') : ready ? t('optimal') : 'Optimal'}
            </Badge>

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3 text-white">
              AgroPulse Dashboard
            </h1>

            <p className="text-sm md:text-base text-white/85 leading-relaxed mb-6">
              {ready
                ? isCritical
                  ? t('welcomeCritical')
                  : t('welcomeMessage')
                : `Welcome back, ${settings.farmerName}. All systems are performing within normal parameters. Your wheat yield projection is up 12% this season.`}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 text-sm font-medium">
                <Sprout className="w-4 h-4 text-accent" />
                <span>{ready ? t('healthyCrops') : 'Healthy Crops'}</span>
              </div>

              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 text-sm font-medium">
                <Sun className="w-4 h-4 text-amber-400" />
                <span>{ready ? t('optimalSunlight') : 'Optimal Sunlight'}</span>
              </div>

              <Button
                onClick={handleSimulateSensor}
                disabled={simulating}
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 px-5 h-10 rounded-xl shadow-md"
              >
                {simulating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {ready ? t('simulating') : 'Simulating...'}
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4" />
                    {ready ? t('simulateSensor') : 'Simulate Sensor'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Real-Time Micro-Climate Section */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            <CloudRain className="w-5 h-5 text-primary" />
            {ready ? t('realTimeMicroClimate') : 'Real-Time Micro-Climate - Punjab Region'}
          </h2>
          <ClimateWidget />
        </section>

        {/* Soil Health Monitor */}
        <section>
          <SoilHealthMap />
        </section>

        {/* AI Advisor & Carbon Shield */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AIAdvisor
            soilMoisture={climate.soilMoisture}
            temperature={climate.temp}
            humidity={climate.humidity}
            cropType={settings.primaryCrop}
          />
          <CarbonShield />
        </section>

        {/* Yield Guardian AI */}
        <section>
          <AlertPanel />
        </section>

        {/* 2-Column Metrics Row */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-none shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Yield Forecast
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary mb-1">124 Quintals</div>
              <p className="text-xs text-muted-foreground mb-3">
                Projected wheat harvest for this season
              </p>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-accent">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12% from last season</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Sun Exposure
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary mb-1">9.2 hrs</div>
              <p className="text-xs text-muted-foreground mb-3">
                Daily solar radiation across sectors
              </p>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                <Sun className="w-3.5 h-3.5" />
                <span>Optimal photosynthetic window</span>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Plant Health Diagnostics */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-primary">Plant Health Diagnostics</h2>
          <PlantDoctor />
        </section>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
