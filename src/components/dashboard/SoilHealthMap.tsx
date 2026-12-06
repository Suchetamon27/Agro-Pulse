import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/db/supabase';
import { getLocalSensorReadings, SensorReadingItem } from '@/lib/agroStore';
import { Loader2, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const SoilHealthMap: React.FC = () => {
  const { t, ready } = useTranslation();
  const [sensorReadings, setSensorReadings] = useState<SensorReadingItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSensorData = async () => {
    if (supabase) {
      try {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        const { data, error } = await supabase
          .from('sensor_data')
          .select('id, user_id, latitude, longitude, soil_moisture, temperature, humidity, timestamp')
          .gte('timestamp', oneHourAgo)
          .order('timestamp', { ascending: false })
          .limit(10);

        if (!error && data && data.length > 0) {
          const locationMap = new Map<string, SensorReadingItem>();
          data.forEach((reading: SensorReadingItem) => {
            const key = `${reading.latitude.toFixed(4)},${reading.longitude.toFixed(4)}`;
            if (!locationMap.has(key)) {
              locationMap.set(key, reading);
            }
          });
          setSensorReadings(Array.from(locationMap.values()));
          setLoading(false);
          return;
        }
      } catch {
        // fall through to local readings
      }
    }

    setSensorReadings(getLocalSensorReadings());
    setLoading(false);
  };

  useEffect(() => {
    loadSensorData();
    const handleUpdate = () => {
      setSensorReadings(getLocalSensorReadings());
    };
    window.addEventListener('agropulse:sensors-updated', handleUpdate);
    return () => window.removeEventListener('agropulse:sensors-updated', handleUpdate);
  }, []);

  const getColorForMoisture = (moisture: number) => {
    if (moisture < 20) return 'bg-red-500';
    if (moisture < 35) return 'bg-orange-500';
    if (moisture < 50) return 'bg-yellow-500';
    if (moisture < 70) return 'bg-green-500';
    return 'bg-emerald-700';
  };

  const getStatusText = (moisture: number) => {
    if (moisture < 20) return ready ? t('criticalStatus') : 'Critical';
    if (moisture < 35) return ready ? t('lowStatus') : 'Low';
    if (moisture < 50) return ready ? t('mediumStatus') : 'Medium';
    if (moisture < 70) return ready ? t('goodStatus') : 'Good';
    return ready ? t('excellentStatus') : 'Excellent';
  };

  return (
    <Card className="border-none shadow-md">
      <CardHeader>
        <CardTitle className="text-lg font-bold">
          {ready ? t('soilHealthMonitor') : 'Soil Health Monitor - Local Village'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-60 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {sensorReadings.length === 0 ? (
                <div className="col-span-full text-center py-8 text-muted-foreground">
                  <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>{ready ? t('noSensorData') : 'No sensor data available in the last hour'}</p>
                  <p className="text-sm">
                    {ready ? t('clickSimulate') : 'Click "Simulate Sensor" to generate data'}
                  </p>
                </div>
              ) : (
                sensorReadings.slice(0, 6).map((reading) => (
                  <Card key={reading.id} className="border shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-3 h-3 rounded-full ${getColorForMoisture(
                              reading.soil_moisture
                            )}`}
                          />
                          <span className="font-semibold text-sm">
                            {reading.farm_name || getStatusText(reading.soil_moisture)}
                          </span>
                        </div>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {getStatusText(reading.soil_moisture)}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Soil Moisture:</span>
                          <span className="font-bold">{reading.soil_moisture.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Temperature:</span>
                          <span className="font-bold">{reading.temperature.toFixed(1)}°C</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Location:</span>
                          <span>
                            {reading.latitude.toFixed(4)}, {reading.longitude.toFixed(4)}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground pt-2 border-t">
                          {new Date(reading.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap gap-4 justify-center text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-red-500" />
                <span>Critical (&lt;20%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-orange-500" />
                <span>Low (20-35%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-yellow-500" />
                <span>Medium (35-50%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-green-500" />
                <span>Good (50-70%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-700" />
                <span>Excellent (&gt;70%)</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
