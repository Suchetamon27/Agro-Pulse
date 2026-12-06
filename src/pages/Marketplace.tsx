import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { FarmerList, WalletCard } from '@/components/marketplace/MarketplaceComponents';
import { ShoppingCart, Search, Filter, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { addLocalDataStream, getLocalMarketplaceData } from '@/lib/agroStore';
import { useToast } from '@/hooks/use-toast';

const CATEGORIES = ['Soil Health', 'Pest Monitoring', 'Irrigation Efficiency', 'Yield History'];

const Marketplace: React.FC = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [listDialogOpen, setListDialogOpen] = useState(false);

  const [farmName, setFarmName] = useState('');
  const [district, setDistrict] = useState('Ludhiana');
  const [stateName, setStateName] = useState('Punjab');
  const [pricePerReq, setPricePerReq] = useState('6');
  const [selectedCats, setSelectedCats] = useState<string[]>(['Soil Health']);

  const stats = getLocalMarketplaceData().marketplace_stats;

  const toggleCat = (cat: string) => {
    setSelectedCategory((prev) => (prev === cat ? null : cat));
  };

  const toggleFormCategory = (cat: string) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handlePublishStream = () => {
    if (!farmName.trim()) {
      toast({
        title: 'Farm Name Required',
        description: 'Enter your farm name to publish a data stream.',
        variant: 'destructive',
      });
      return;
    }

    addLocalDataStream({
      farm_name: farmName.trim(),
      district: district.trim() || 'Ludhiana',
      state: stateName.trim() || 'Punjab',
      price_per_request: Math.max(1, parseFloat(pricePerReq) || 6),
      categories: selectedCats.length > 0 ? selectedCats : ['Soil Health'],
    });

    toast({
      title: 'Data Stream Published!',
      description: `${farmName} is now listed on the AgroPulse Data Marketplace.`,
    });

    setFarmName('');
    setListDialogOpen(false);
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">Data Marketplace</h1>
            <p className="text-muted-foreground">
              Exchange agricultural insights with your community and earn.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-4 py-2 rounded-full border border-border">
            <ShieldCheck className="w-4 h-4 text-accent" />
            Verified Blockchain Transactions
          </div>
        </div>

        {/* Search & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-card border-none shadow-sm h-11"
                  placeholder="Search for specific crop data or locations..."
                />
              </div>
              <Button
                variant={onlineOnly ? 'default' : 'outline'}
                onClick={() => setOnlineOnly((v) => !v)}
                className="h-11 px-4 gap-2"
              >
                <Filter className="w-4 h-4" />
                {onlineOnly ? 'Online Only' : 'Filters'}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by data category">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCat(cat)}
                    className={`inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      active
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <FarmerList
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onlineOnly={onlineOnly}
            />

            <div className="relative overflow-hidden rounded-2xl bg-secondary text-secondary-foreground p-8">
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-3">Maximize Your Farm&apos;s Potential</h3>
                  <p className="opacity-85 mb-6">
                    Join our network of 500+ local farmers sharing real-time soil and pest data. Gain
                    insights you can&apos;t get anywhere else.
                  </p>
                  <Button
                    onClick={() => setListDialogOpen(true)}
                    className="bg-white text-secondary hover:bg-white/90"
                  >
                    Get Started Today
                  </Button>
                </div>
                <div className="w-48 h-48 rounded-2xl overflow-hidden shadow-2xl rotate-3 shrink-0">
                  <img
                    src="/images/farmer_tablet.jpg"
                    alt="Farmer using tablet"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <WalletCard />

            <div className="bg-card p-6 rounded-2xl shadow-md border-none space-y-4">
              <h4 className="font-bold flex items-center gap-2">
                <ArrowUpRight className="w-4 h-4 text-accent" />
                Market Trends
              </h4>
              <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-border pb-3">
                  <span className="text-xs text-muted-foreground uppercase">Total Providers</span>
                  <span className="font-bold">{stats.total_providers}</span>
                </div>
                <div className="flex justify-between items-end border-b border-border pb-3">
                  <span className="text-xs text-muted-foreground uppercase">Avg Price</span>
                  <span className="font-bold">₹{stats.avg_price} / req</span>
                </div>
                <div className="flex justify-between items-end border-b border-border pb-3">
                  <span className="text-xs text-muted-foreground uppercase">Demand Index</span>
                  <span className="font-bold text-accent">{stats.demand_index}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xs text-muted-foreground uppercase">Top Demand</span>
                  <span className="font-bold">{stats.top_data_type}</span>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => setListDialogOpen(true)}
              className="w-full border-dashed border-2 py-8 flex flex-col gap-2 h-auto text-muted-foreground hover:text-accent hover:border-accent"
            >
              <ShoppingCart className="w-6 h-6" />
              <span>List Your Own Data</span>
            </Button>
          </div>
        </div>

        {/* List Your Own Data Dialog */}
        <Dialog open={listDialogOpen} onOpenChange={setListDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>List Your Farm Data Stream</DialogTitle>
              <DialogDescription>
                Share anonymized sensor &amp; soil telemetry and earn per API request.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Farm Name *</Label>
                <Input
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="e.g., Singh Precision Farm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>District</Label>
                  <Input value={district} onChange={(e) => setDistrict(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>State</Label>
                  <Input value={stateName} onChange={(e) => setStateName(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Price per Request (₹)</Label>
                <Input
                  type="number"
                  min="1"
                  value={pricePerReq}
                  onChange={(e) => setPricePerReq(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Data Categories</Label>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Select data categories">
                  {CATEGORIES.map((cat) => {
                    const selected = selectedCats.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleFormCategory(cat)}
                        className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          selected
                            ? 'bg-primary text-primary-foreground border-transparent'
                            : 'border-border text-foreground hover:bg-muted'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setListDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handlePublishStream}
                className="flex-1 bg-primary text-primary-foreground"
              >
                Publish Stream
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Marketplace;
