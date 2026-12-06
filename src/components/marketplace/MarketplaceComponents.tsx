import React, { useEffect, useState } from 'react';
import { MapPin, Share2, DollarSign, Clock, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getMarketplaceData, getRecentTransactions, Transaction } from '@/db/api';
import {
  DataStreamItem,
  getMarketplaceWallet,
  getWalletBalance,
  recordLocalTransaction,
  setMarketplaceWallet,
  setWalletBalance,
} from '@/lib/agroStore';
import { useToast } from '@/hooks/use-toast';

interface FarmerListProps {
  searchQuery?: string;
  selectedCategory?: string | null;
  onlineOnly?: boolean;
}

export const FarmerList: React.FC<FarmerListProps> = ({
  searchQuery = '',
  selectedCategory = null,
  onlineOnly = false,
}) => {
  const { toast } = useToast();
  const [dataStreams, setDataStreams] = useState<DataStreamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasedStream, setPurchasedStream] = useState<DataStreamItem | null>(null);

  const loadMarketplace = async () => {
    setLoading(true);
    const data = await getMarketplaceData();
    if (data?.data_streams) {
      setDataStreams(data.data_streams);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMarketplace();
    const handleUpdate = () => loadMarketplace();
    window.addEventListener('agropulse:marketplace-updated', handleUpdate);
    return () => window.removeEventListener('agropulse:marketplace-updated', handleUpdate);
  }, []);

  const filtered = dataStreams.filter((stream) => {
    if (onlineOnly && stream.status !== 'online') return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchesText =
        stream.farm_name.toLowerCase().includes(q) ||
        stream.location.district.toLowerCase().includes(q) ||
        stream.location.state.toLowerCase().includes(q);
      if (!matchesText) return false;
    }

    if (selectedCategory) {
      if (selectedCategory === 'Soil Health' && !stream.available_data.soil_health) return false;
      if (selectedCategory === 'Pest Monitoring' && !stream.available_data.pest_monitoring)
        return false;
      if (selectedCategory === 'Irrigation Efficiency' && !stream.available_data.irrigation)
        return false;
      if (selectedCategory === 'Yield History' && !stream.available_data.yield_history)
        return false;
    }

    return true;
  });

  const handleBuyData = (stream: DataStreamItem) => {
    const balance = getWalletBalance();
    if (balance < stream.price_per_request) {
      toast({
        title: 'Insufficient Wallet Balance',
        description: `Need ₹${stream.price_per_request} to access ${stream.farm_name} stream.`,
        variant: 'destructive',
      });
      return;
    }

    setWalletBalance(balance - stream.price_per_request);
    recordLocalTransaction(
      stream.price_per_request,
      'Soil Health Data',
      `Data stream access from ${stream.farm_name}`
    );
    setPurchasedStream(stream);
    toast({
      title: 'Verified Data Purchased',
      description: `Accessed live telemetry from ${stream.farm_name} for ₹${stream.price_per_request}.`,
    });
  };

  if (loading) {
    return (
      <Card className="border-none shadow-md bg-card">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-none shadow-md bg-card">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Share2 className="w-5 h-5 text-accent" />
            Nearby Data Providers
          </CardTitle>
          <CardDescription>
            Micro-climate and soil data shared by local agricultural partners across India
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No matching data providers found for your filter.
            </p>
          ) : (
            filtered.map((stream) => {
              const initials =
                stream.farm_name
                  ?.split(' ')
                  .map((w: string) => w[0])
                  .join('')
                  .slice(0, 2) || 'FA';

              return (
                <div
                  key={stream.farmer_id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-border hover:border-accent/50 hover:bg-accent/5 transition-all group"
                >
                  <Avatar className="h-12 w-12 border-2 border-background shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold truncate">{stream.farm_name}</h4>
                      <div
                        className={`w-2 h-2 rounded-full ${
                          stream.status === 'online' ? 'bg-green-500' : 'bg-slate-300'
                        }`}
                      />
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <MapPin className="w-3 h-3" />
                      <span>
                        {stream.location.district}, {stream.location.state}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {stream.available_data.soil_health && (
                        <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                          Soil Health
                        </Badge>
                      )}
                      {stream.available_data.temperature && (
                        <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                          Temperature
                        </Badge>
                      )}
                      {stream.available_data.pest_monitoring && (
                        <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                          Pest Monitoring
                        </Badge>
                      )}
                      {stream.available_data.irrigation && (
                        <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                          Irrigation
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-sm font-bold text-primary mb-1">
                      ₹{stream.price_per_request}/req
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBuyData(stream)}
                      className="h-8 text-xs group-hover:bg-accent group-hover:text-accent-foreground"
                    >
                      Buy Data
                      <ArrowRight className="ml-1 w-3 h-3" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Purchased Stream Telemetry Preview Dialog */}
      <Dialog open={Boolean(purchasedStream)} onOpenChange={() => setPurchasedStream(null)}>
        <DialogContent>
          {purchasedStream && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                  Verified Data Payload Unlocked
                </DialogTitle>
                <DialogDescription>
                  {purchasedStream.farm_name} • {purchasedStream.location.district},{' '}
                  {purchasedStream.location.state}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-3 py-3">
                <div className="p-3 rounded-lg bg-muted text-center">
                  <p className="text-xs text-muted-foreground">Soil Moisture</p>
                  <p className="text-lg font-bold text-primary">
                    {purchasedStream.latest_reading.soil_moisture}%
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted text-center">
                  <p className="text-xs text-muted-foreground">Temperature</p>
                  <p className="text-lg font-bold text-primary">
                    {purchasedStream.latest_reading.temperature}°C
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted text-center">
                  <p className="text-xs text-muted-foreground">Humidity</p>
                  <p className="text-lg font-bold text-primary">
                    {purchasedStream.latest_reading.humidity}%
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setPurchasedStream(null)}
                className="w-full bg-primary text-primary-foreground"
              >
                Done
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export const WalletCard: React.FC = () => {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState<number>(() => getMarketplaceWallet());
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [upiId, setUpiId] = useState('farmersingh@upi');

  const loadTransactions = async () => {
    const data = await getRecentTransactions();
    setTransactions(data.slice(0, 3));
    setEarnings(getMarketplaceWallet());
    setLoading(false);
  };

  useEffect(() => {
    loadTransactions();
    const handleUpdate = () => loadTransactions();
    window.addEventListener('agropulse:marketplace-updated', handleUpdate);
    return () => window.removeEventListener('agropulse:marketplace-updated', handleUpdate);
  }, []);

  const handleWithdraw = () => {
    const amt = parseFloat(withdrawAmount);
    if (Number.isNaN(amt) || amt <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Enter a valid withdrawal amount.',
        variant: 'destructive',
      });
      return;
    }
    if (amt > earnings) {
      toast({
        title: 'Insufficient Earnings',
        description: `Available balance is ₹${earnings.toLocaleString('en-IN')}.`,
        variant: 'destructive',
      });
      return;
    }

    const remaining = setMarketplaceWallet(earnings - amt);
    setEarnings(remaining);
    recordLocalTransaction(amt, 'Withdrawal', `Transferred to ${upiId}`);
    toast({
      title: 'Withdrawal Initiated',
      description: `₹${amt.toFixed(2)} sent to ${upiId}.`,
    });
    setWithdrawAmount('');
    setWithdrawOpen(false);
  };

  return (
    <>
      <Card className="border-none shadow-md bg-primary text-primary-foreground">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <CardTitle className="text-lg font-medium opacity-85">Wallet Balance</CardTitle>
            <div className="p-2 bg-white/10 rounded-full">
              <DollarSign className="w-5 h-5 text-accent" />
            </div>
          </div>
          <div className="text-4xl font-bold tracking-tight">
            ₹{earnings.toLocaleString('en-IN')}
          </div>
          <CardDescription className="text-primary-foreground/70">
            Accumulated earnings from data sharing
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <h5 className="text-xs font-semibold uppercase tracking-wider mb-3 opacity-60">
            Recent Activity
          </h5>
          {loading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between text-sm py-2 border-b border-white/10 last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 rounded-full bg-green-500/20 shrink-0">
                      <Clock className="w-3 h-3" />
                    </div>
                    <span className="truncate">{tx.data_type}</span>
                  </div>
                  <span className="font-mono font-bold text-accent shrink-0">
                    {tx.data_type === 'Withdrawal' ? '-' : '+'}₹
                    {Math.abs(parseFloat(tx.amount.toString()))}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Button
            onClick={() => setWithdrawOpen(true)}
            className="w-full mt-6 bg-accent text-accent-foreground hover:bg-accent/90"
          >
            Withdraw Funds
          </Button>
        </CardContent>
      </Card>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Withdraw Marketplace Earnings</DialogTitle>
            <DialogDescription>
              Available to withdraw: ₹{earnings.toLocaleString('en-IN')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Amount (₹)</Label>
              <Input
                type="number"
                min="1"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="e.g., 1000"
              />
            </div>
            <div className="space-y-2">
              <Label>UPI ID / Bank Reference</Label>
              <Input value={upiId} onChange={(e) => setUpiId(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setWithdrawOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleWithdraw}
              className="flex-1 bg-primary text-primary-foreground"
            >
              Confirm Withdrawal
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
