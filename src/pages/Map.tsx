import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Droplets, Thermometer, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface FieldSector {
  id: string;
  name: string;
  ndvi: number;
  moisture: number;
  temperature: number;
  cropType: string;
  recommendations: string[];
}

export const Map: React.FC = () => {
  const [selectedSector, setSelectedSector] = useState<FieldSector | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fieldSectors: FieldSector[] = [
    {
      id: 'A1',
      name: 'North Field A1',
      ndvi: 0.85,
      moisture: 62,
      temperature: 26,
      cropType: 'Wheat (HD-2967)',
      recommendations: [
        'Excellent conditions - maintain current practices',
        'Monitor for pest activity in this sector',
      ],
    },
    {
      id: 'A2',
      name: 'North Field A2',
      ndvi: 0.78,
      moisture: 58,
      temperature: 27,
      cropType: 'Wheat (HD-2967)',
      recommendations: [
        'Good canopy density - continue scheduled irrigation',
        'Top-dress balanced micronutrients at next growth stage',
      ],
    },
    {
      id: 'B1',
      name: 'South Field B1',
      ndvi: 0.92,
      moisture: 67,
      temperature: 25,
      cropType: 'Basmati Rice',
      recommendations: [
        'Peak chlorophyll index observed in this sector',
        'Maintain current water table and drainage schedule',
      ],
    },
    {
      id: 'B2',
      name: 'Central Field B2',
      ndvi: 0.65,
      moisture: 45,
      temperature: 29,
      cropType: 'Maize',
      recommendations: [
        'Moderate vegetation stress detected - schedule 25mm irrigation',
        'Inspect lower leaves for early nitrogen deficiency or aphids',
        'Apply organic foliar booster during early morning hours',
      ],
    },
  ];

  const getNDVIColorClass = (ndvi: number): string => {
    if (ndvi >= 0.8) return 'bg-[#1a8a1a] hover:bg-[#167616]';
    if (ndvi >= 0.7) return 'bg-[#2bbd1e] hover:bg-[#24a319]';
    if (ndvi >= 0.6) return 'bg-[#8ec91c] hover:bg-[#7eb317]';
    if (ndvi >= 0.5) return 'bg-[#facc15] hover:bg-[#eab308]';
    return 'bg-[#f97316] hover:bg-[#ea580c]';
  };

  const getNDVIStatus = (ndvi: number): string => {
    if (ndvi >= 0.8) return 'Excellent';
    if (ndvi >= 0.7) return 'Good';
    if (ndvi >= 0.6) return 'Moderate';
    if (ndvi >= 0.5) return 'Fair';
    return 'Poor';
  };

  const getNDVIBadgeClass = (ndvi: number): string => {
    if (ndvi >= 0.8) return 'bg-[#1a8a1a] text-white';
    if (ndvi >= 0.7) return 'bg-[#2bbd1e] text-white';
    if (ndvi >= 0.6) return 'bg-[#8ec91c] text-white';
    return 'bg-amber-500 text-white';
  };

  const getMoistureStatus = (m: number): string => {
    if (m >= 60) return 'Optimal';
    if (m >= 45) return 'Adequate';
    return 'Low';
  };

  const handleSectorClick = (sector: FieldSector) => {
    setSelectedSector(sector);
    setDialogOpen(true);
  };

  const avgNDVI = fieldSectors.reduce((acc, s) => acc + s.ndvi, 0) / fieldSectors.length;
  const avgMoisture = Math.round(
    fieldSectors.reduce((acc, s) => acc + s.moisture, 0) / fieldSectors.length
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Field Map</h1>
          <p className="text-muted-foreground">
            NDVI satellite view and crop health monitoring
          </p>
        </div>

        {/* 3 Summary KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-none shadow-md">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">Average NDVI</p>
                <p className="text-3xl font-bold text-primary">{avgNDVI.toFixed(2)}</p>
                <Badge className="bg-accent text-accent-foreground border-none">Good</Badge>
              </div>
              <div className="w-12 h-12 rounded-full bg-[#38c71d] flex items-center justify-center text-2xl shadow-sm">
                🌾
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">Average Moisture</p>
                <p className="text-3xl font-bold text-primary">{avgMoisture}%</p>
                <Badge variant="outline" className="text-xs">
                  Adequate
                </Badge>
              </div>
              <Droplets className="w-10 h-10 text-blue-500" />
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">Total Area</p>
                <p className="text-2xl font-bold text-primary leading-tight">
                  {fieldSectors.length} Sectors
                </p>
                <Badge variant="outline" className="text-xs">
                  10 Acres
                </Badge>
              </div>
              <MapPin className="w-10 h-10 text-primary" />
            </CardContent>
          </Card>
        </div>

        {/* NDVI Health Index Legend */}
        <Card className="border-none shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold">NDVI Health Index</CardTitle>
            <CardDescription>
              Normalized Difference Vegetation Index - Click on sectors for details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#1a8a1a] inline-block" />
                <span>Excellent (0.8-1.0)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#2bbd1e] inline-block" />
                <span>Good (0.7-0.8)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#8ec91c] inline-block" />
                <span>Moderate (0.6-0.7)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#facc15] inline-block" />
                <span>Fair (0.5-0.6)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#f97316] inline-block" />
                <span>Poor (&lt;0.5)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Satellite Field View */}
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Satellite Field View</CardTitle>
            <CardDescription>
              Interactive NDVI heatmap - Click sectors for moisture data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="relative rounded-2xl border border-border p-6 md:p-10 min-h-[420px] flex items-center justify-center overflow-hidden"
              style={{
                backgroundColor: '#d7e3db',
                backgroundImage:
                  'linear-gradient(to right, rgba(25, 65, 40, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(25, 65, 40, 0.06) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            >
              {/* Compass */}
              <div className="absolute top-4 left-4 w-12 h-12 rounded-full bg-white shadow-md flex flex-col items-center justify-center z-10">
                <span className="text-[10px] font-bold text-primary leading-none mb-0.5">N</span>
                <span className="w-0.5 h-3.5 bg-red-600 rounded-full" />
              </div>

              {/* 2x2 Sector Grid */}
              <div className="grid grid-cols-2 gap-4 md:gap-6 w-full max-w-2xl">
                {fieldSectors.map((sector) => (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => handleSectorClick(sector)}
                    className={`relative rounded-xl p-6 md:p-10 text-white shadow-lg transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-accent ${getNDVIColorClass(
                      sector.ndvi
                    )}`}
                  >
                    <span className="absolute top-3 right-3 w-3 h-3 rounded-full bg-white/90" />
                    <div className="text-2xl font-bold mb-1">{sector.id}</div>
                    <div className="text-xs md:text-sm opacity-95 font-medium">
                      NDVI: {sector.ndvi.toFixed(2)}
                    </div>
                  </button>
                ))}
              </div>

              {/* Scale Bar */}
              <div className="absolute bottom-4 right-4 bg-white px-4 py-2 rounded-lg shadow-md flex items-center gap-3 text-xs font-medium text-primary">
                <span className="w-16 h-1 bg-black inline-block rounded-full" />
                <span>100m</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interactive Sector Detail Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            {selectedSector && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="w-5 h-5 text-primary" />
                    {selectedSector.name}
                  </DialogTitle>
                  <DialogDescription>
                    Sector {selectedSector.id} - Detailed Analysis ({selectedSector.cropType})
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 py-2">
                  {/* NDVI Index Box */}
                  <div className="flex items-center justify-between p-4 rounded-xl border bg-card">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">NDVI Index</p>
                      <p className="text-2xl font-bold text-primary">
                        {selectedSector.ndvi.toFixed(2)}
                      </p>
                    </div>
                    <Badge className={getNDVIBadgeClass(selectedSector.ndvi)}>
                      {getNDVIStatus(selectedSector.ndvi)}
                    </Badge>
                  </div>

                  {/* Soil Moisture Box */}
                  <div className="flex items-center justify-between p-4 rounded-xl border border-blue-100 bg-blue-50/70">
                    <div className="flex items-center gap-3">
                      <Droplets className="w-6 h-6 text-blue-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Soil Moisture</p>
                        <p className="text-2xl font-bold text-primary">
                          {selectedSector.moisture}%
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-white">
                      {getMoistureStatus(selectedSector.moisture)}
                    </Badge>
                  </div>

                  {/* Temperature Box */}
                  <div className="flex items-center justify-between p-4 rounded-xl border border-orange-100 bg-orange-50/70">
                    <div className="flex items-center gap-3">
                      <Thermometer className="w-6 h-6 text-orange-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Temperature</p>
                        <p className="text-2xl font-bold text-primary">
                          {selectedSector.temperature}°C
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-white">
                      Normal
                    </Badge>
                  </div>

                  {/* Recommendations Box */}
                  <div className="p-4 rounded-xl bg-emerald-100/70 border border-emerald-200 text-emerald-950">
                    <h4 className="font-semibold text-sm flex items-center gap-2 mb-2">
                      <Info className="w-4 h-4 text-emerald-700" />
                      Recommendations
                    </h4>
                    <ul className="space-y-1 text-xs md:text-sm text-emerald-900">
                      {selectedSector.recommendations.map((rec, i) => (
                        <li key={i}>• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Button
                  onClick={() => setDialogOpen(false)}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Close
                </Button>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Map;
