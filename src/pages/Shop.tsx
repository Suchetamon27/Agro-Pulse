import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, ShoppingCart, MapPin, Package, Search, Wallet } from 'lucide-react';
import { supabase } from '@/db/supabase';
import {
  addLocalProduceListing,
  buyLocalProduceListing,
  getLocalProduceListings,
  getWalletBalance,
  ProduceListingItem,
  setWalletBalance,
} from '@/lib/agroStore';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

const Shop: React.FC = () => {
  const { toast } = useToast();
  const [listings, setListings] = useState<ProduceListingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [walletBalance, setLocalWalletBalance] = useState<number>(() => getWalletBalance());

  const [cropType, setCropType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    loadListings();
    const handleWallet = () => setLocalWalletBalance(getWalletBalance());
    window.addEventListener('agropulse:wallet-updated', handleWallet);
    return () => window.removeEventListener('agropulse:wallet-updated', handleWallet);
  }, []);

  const loadListings = async () => {
    setLoading(true);
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('produce_listings')
          .select('*')
          .eq('status', 'available')
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          setListings(data as ProduceListingItem[]);
          setLoading(false);
          return;
        }
      } catch {
        // fallback below
      }
    }
    setListings(getLocalProduceListings());
    setLoading(false);
  };

  const addListing = async () => {
    if (!cropType || !quantity || !pricePerUnit || !location) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    const price = parseFloat(pricePerUnit);
    const quantityNum = parseFloat(quantity);
    if (Number.isNaN(price) || price <= 0 || Number.isNaN(quantityNum) || quantityNum <= 0) {
      toast({
        title: 'Invalid Input',
        description: 'Please enter valid numbers for quantity and price',
        variant: 'destructive',
      });
      return;
    }

    const totalPrice = price * quantityNum;

    if (supabase) {
      try {
        const table = supabase.from('produce_listings') as unknown as {
          insert: (rows: Array<Record<string, unknown>>) => Promise<{ error: Error | null }>;
        };
        const { error } = await table.insert([
          {
            user_id: 'mock-user-id',
            crop_type: cropType,
            quantity: `${quantity} quintals`,
            price_per_unit: price,
            total_price: totalPrice,
            location: location.trim().slice(0, 120),
            status: 'available',
          },
        ]);
        if (!error) {
          toast({
            title: 'Listing Created',
            description: `Your ${cropType} listing has been posted successfully!`,
          });
          setCropType('');
          setQuantity('');
          setPricePerUnit('');
          setLocation('');
          setDialogOpen(false);
          loadListings();
          return;
        }
      } catch {
        // fallback below
      }
    }

    addLocalProduceListing({
      user_id: 'mock-user-id',
      crop_type: cropType,
      quantity: `${quantity} quintals`,
      price_per_unit: price,
      total_price: totalPrice,
      location,
    });

    toast({
      title: 'Listing Created',
      description: `Your ${cropType} listing has been posted successfully!`,
    });

    setCropType('');
    setQuantity('');
    setPricePerUnit('');
    setLocation('');
    setDialogOpen(false);
    loadListings();
  };

  const handleBuyNow = async (listing: ProduceListingItem) => {
    if (walletBalance < listing.total_price) {
      toast({
        title: 'Insufficient Balance',
        description: `You need ₹${listing.total_price.toFixed(2)} but only have ₹${walletBalance.toFixed(
          2
        )}`,
        variant: 'destructive',
      });
      return;
    }

    buyLocalProduceListing(listing.id);
    const nextBalance = setWalletBalance(walletBalance - listing.total_price);
    setLocalWalletBalance(nextBalance);

    toast({
      title: 'Purchase Successful! 🎉',
      description: `You bought ${listing.quantity} of ${listing.crop_type} for ₹${listing.total_price.toFixed(
        2
      )}`,
    });

    loadListings();
  };

  const filteredListings = listings.filter(
    (listing) =>
      listing.crop_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cropTypes = [
    'Wheat',
    'Rice',
    'Corn',
    'Cotton',
    'Sugarcane',
    'Potato',
    'Tomato',
    'Onion',
    'Mustard',
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">Produce Shop</h1>
            <p className="text-muted-foreground">Buy and sell harvested crops directly</p>
          </div>
          <div className="flex items-center gap-3">
            <Card className="border-none shadow-md bg-gradient-to-br from-primary to-primary/80">
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-primary-foreground" />
                  <div>
                    <p className="text-xs text-primary-foreground/80">Balance</p>
                    <p className="text-lg font-bold text-primary-foreground">
                      ₹{walletBalance.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                  <Plus className="w-4 h-4" />
                  Sell Produce
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>List Your Produce</DialogTitle>
                  <DialogDescription>
                    Create a listing to sell your harvested crops
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="shop-crop-type">Crop Type *</Label>
                    <Select value={cropType} onValueChange={setCropType}>
                      <SelectTrigger id="shop-crop-type">
                        <SelectValue placeholder="Select crop" />
                      </SelectTrigger>
                      <SelectContent>
                        {cropTypes.map((crop) => (
                          <SelectItem key={crop} value={crop}>
                            {crop}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shop-quantity">Quantity (quintals) *</Label>
                    <Input
                      id="shop-quantity"
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g., 50"
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shop-price">Price per Quintal (₹) *</Label>
                    <Input
                      id="shop-price"
                      type="number"
                      value={pricePerUnit}
                      onChange={(e) => setPricePerUnit(e.target.value)}
                      placeholder="e.g., 2150"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shop-location">Location *</Label>
                    <Input
                      id="shop-location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Ludhiana, Punjab"
                      maxLength={120}
                    />
                  </div>

                  {quantity && pricePerUnit && (
                    <Alert className="bg-green-50 border-green-200">
                      <AlertDescription className="text-green-900">
                        Total Price:{' '}
                        <strong>
                          ₹{(parseFloat(quantity) * parseFloat(pricePerUnit)).toFixed(2)}
                        </strong>
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={addListing}
                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    Create Listing
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search */}
        <Card className="border-none shadow-md">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by crop type or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Listings Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading listings...</p>
          </div>
        ) : filteredListings.length === 0 ? (
          <Card className="border-none shadow-md">
            <CardContent className="py-12 text-center">
              <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-lg font-semibold mb-2">No Produce Available</p>
              <p className="text-sm text-muted-foreground">Be the first to list your harvest!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <Card
                key={listing.id}
                className="border-none shadow-md hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="h-44 bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                  <span className="text-6xl">
                    {listing.crop_type === 'Wheat' && '🌾'}
                    {listing.crop_type === 'Rice' && '🌾'}
                    {listing.crop_type === 'Corn' && '🌽'}
                    {listing.crop_type === 'Cotton' && '🌸'}
                    {listing.crop_type === 'Sugarcane' && '🎋'}
                    {listing.crop_type === 'Potato' && '🥔'}
                    {listing.crop_type === 'Tomato' && '🍅'}
                    {listing.crop_type === 'Onion' && '🧅'}
                    {listing.crop_type === 'Mustard' && '🌼'}
                    {![
                      'Wheat',
                      'Rice',
                      'Corn',
                      'Cotton',
                      'Sugarcane',
                      'Potato',
                      'Tomato',
                      'Onion',
                      'Mustard',
                    ].includes(listing.crop_type) && '🌱'}
                  </span>
                </div>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl">{listing.crop_type}</CardTitle>
                    <Badge className="bg-green-600 text-white">Available</Badge>
                  </div>
                  <CardDescription className="flex items-center gap-1 text-sm">
                    <MapPin className="w-3 h-3" />
                    {listing.location}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Quantity:</span>
                      <span className="font-semibold">{listing.quantity}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Price/Quintal:</span>
                      <span className="font-semibold">₹{listing.price_per_unit.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="font-semibold">Total Price:</span>
                      <span className="text-xl font-bold text-primary">
                        ₹{listing.total_price.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleBuyNow(listing)}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Buy Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Shop;
