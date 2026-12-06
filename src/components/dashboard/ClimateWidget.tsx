import React, { useState, useEffect } from 'react';
import { Thermometer, Droplets, Waves, TrendingUp, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getWeatherData } from '@/db/api';
import { getClimateState, setClimateState, ClimateState } from '@/lib/agroStore';
import { useTranslation } from 'react-i18next';

export const ClimateWidget: React.FC = () => {
  const { t, ready } = useTranslation();
  const [data, setData] = useState<ClimateState>(() => getClimateState());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      const weatherData = await getWeatherData(30.901, 75.8573);
      if (weatherData?.current) {
        const next: ClimateState = {
          temp: Math.round(weatherData.current.temp * 10) / 10,
          humidity: Math.round(weatherData.current.humidity),
          soilMoisture: getClimateState().soilMoisture,
          updatedAt: new Date().toISOString(),
        };
        setData(next);
        setClimateState(next);
      }
      setLoading(false);
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 600000);

    const handleClimateUpdate = (e: Event) => {
      const custom = e as CustomEvent<ClimateState>;
      if (custom.detail) {
        setData(custom.detail);
      } else {
        setData(getClimateState());
      }
    };

    window.addEventListener('agropulse:climate-updated', handleClimateUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('agropulse:climate-updated', handleClimateUpdate);
    };
  }, []);

  const stats = [
    {
      label: ready ? t('temperature') : 'Temperature',
      value: `${data.temp}°C`,
      icon: Thermometer,
      color: 'text-orange-500',
      bg: 'bg-orange-50',
      trend: '+0.5° from last hour',
      trendIcon: TrendingUp,
      percentage: Math.min(100, (data.temp / 45) * 100),
    },
    {
      label: ready ? t('humidity') : 'Air Humidity',
      value: `${data.humidity}%`,
      icon: Droplets,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      trend: 'Monsoon season levels',
      trendIcon: TrendingUp,
      percentage: data.humidity,
    },
    {
      label: ready ? t('soilMoisture') : 'Soil Moisture',
      value: `${Math.round(data.soilMoisture)}%`,
      icon: Waves,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50',
      trend: data.soilMoisture < 30 ? 'Irrigation recommended' : 'Optimal for crops',
      trendIcon: TrendingUp,
      percentage: data.soilMoisture,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat, i) => (
        <Card
          key={i}
          className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-card"
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.bg}`}>
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              ) : (
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4 text-primary">{stat.value}</div>
            <Progress value={stat.percentage} className="h-2 mb-4" />
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <stat.trendIcon className="w-3 h-3" />
              <span>{stat.trend}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
