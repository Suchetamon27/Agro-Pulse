import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Plus, MessageSquare, ThumbsUp, Bot, User, Clock, Sparkles, Send } from 'lucide-react';
import {
  addLocalCommunityAnswer,
  CommunityPostItem,
  createLocalCommunityPost,
  getLocalCommunityPosts,
  upvoteLocalCommunityPost,
} from '@/lib/agroStore';
import { useToast } from '@/hooks/use-toast';

const renderFormattedText = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
};

const Community: React.FC = () => {
  const { toast } = useToast();
  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [generatingAI, setGeneratingAI] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = () => {
    setLoading(true);
    setPosts(getLocalCommunityPosts());
    setLoading(false);
  };

  const generateAIAnswer = async (post: CommunityPostItem) => {
    setGeneratingAI(post.id);
    await new Promise((resolve) => setTimeout(resolve, 2500));

    let aiAnswer = '';
    if (post.category === 'pest') {
      aiAnswer = `Based on your description, here are my recommendations for pest control:\n\n1. **Identification**: The symptoms you describe are typical of ${
        post.content.toLowerCase().includes('aphid') ? 'aphid' : 'common sucking/chewing pest'
      } infestation.\n\n2. **Organic Solution**: Apply neem oil spray (5ml per liter of water) early morning or evening. Repeat every 7 days.\n\n3. **Biological Control**: Preserve natural predators like ladybugs along field edges.\n\n4. **Cultural Practices**: Remove heavily affected lower leaves and maintain balanced nitrogen application.`;
    } else if (post.category === 'irrigation') {
      aiAnswer = `Here is my advice on irrigation management:\n\n1. **Timing**: Water early morning (6-8 AM) or late evening (6-8 PM) to minimize evaporation.\n\n2. **Soil Moisture Target**: Maintain 50-65% moisture during vegetative growth and flowering.\n\n3. **Efficiency**: Drip or furrow scheduling based on your Soil Health Monitor can cut water use by 30-40%.`;
    } else if (post.category === 'fertilizer') {
      aiAnswer = `Fertilizer recommendations:\n\n1. **Soil Testing**: Match doses to soil NPK status.\n\n2. **Split Application**: Apply base dose at sowing, top-dress at 30 days and 60 days.\n\n3. **Organic + Micronutrients**: Combine vermicompost with foliar Zinc/Boron if leaf chlorosis appears.`;
    } else if (
      post.content.toLowerCase().includes('transplant') ||
      post.content.toLowerCase().includes('rice')
    ) {
      aiAnswer = `Regarding rice management in Punjab:\n\n1. **Optimal Timing**: Mid-June to early July aligns well with monsoon onset.\n\n2. **Spacing & Depth**: Maintain 20cm x 15cm spacing with 2-3 cm standing water for the first 2 weeks.\n\n3. **Field Preparation**: Ensure proper puddling and leveling before transplanting.`;
    } else {
      aiAnswer = `Thank you for your question. Here is my analysis:\n\n1. **Assessment**: "${post.title}" requires checking local micro-climate and soil moisture alongside daily visual scouting.\n\n2. **Best Practices**:\n   - Use certified seeds and maintain balanced nutrition\n   - Run Plant Doctor leaf scans if discoloration appears\n   - Coordinate with your local Krishi Vigyan Kendra (KVK) for region-specific varieties.`;
    }

    const updated = addLocalCommunityAnswer(post.id, aiAnswer, true, 'AI Expert');
    setPosts(updated);
    setGeneratingAI(null);
    toast({
      title: '🤖 AI Expert Answer Generated',
      description: 'The AI has provided a detailed response to this question',
    });
  };

  const createPost = () => {
    if (!title || !content) {
      toast({
        title: 'Missing Information',
        description: 'Please provide both title and content',
        variant: 'destructive',
      });
      return;
    }

    const created = createLocalCommunityPost(title, content, category);
    toast({
      title: 'Question Posted',
      description: 'Your question has been posted. AI Expert will answer shortly!',
    });

    setTitle('');
    setContent('');
    setCategory('general');
    setDialogOpen(false);
    loadPosts();

    setTimeout(() => {
      generateAIAnswer(created);
    }, 3000);
  };

  const handleUpvote = (postId: string) => {
    const updated = upvoteLocalCommunityPost(postId);
    setPosts(updated);
  };

  const handleReplySubmit = (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    const updated = addLocalCommunityAnswer(postId, text, false);
    setPosts(updated);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    toast({
      title: 'Reply Posted',
      description: 'Your answer has been shared with the community.',
    });
  };

  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      general: 'bg-blue-100 text-blue-800',
      pest: 'bg-red-100 text-red-800',
      irrigation: 'bg-cyan-100 text-cyan-800',
      fertilizer: 'bg-purple-100 text-purple-800',
      harvest: 'bg-green-100 text-green-800',
      equipment: 'bg-orange-100 text-orange-800',
      weather: 'bg-yellow-100 text-yellow-800',
    };
    return colors[cat] || colors.general;
  };

  const getCategoryIcon = (cat: string) => {
    const icons: Record<string, string> = {
      general: '💬',
      pest: '🐛',
      irrigation: '💧',
      fertilizer: '🧪',
      harvest: '🌾',
      equipment: '🚜',
      weather: '🌤️',
    };
    return icons[cat] || '💬';
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">Community Q&amp;A</h1>
            <p className="text-muted-foreground">
              Ask questions and get expert answers from AI and fellow farmers
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                <Plus className="w-4 h-4" />
                Ask Question
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Ask the Community</DialogTitle>
                <DialogDescription>
                  Post your farming question and get answers from AI Expert and community members
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Question Title *</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., How to control aphids on wheat crop?"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">💬 General</SelectItem>
                      <SelectItem value="pest">🐛 Pest Control</SelectItem>
                      <SelectItem value="irrigation">💧 Irrigation</SelectItem>
                      <SelectItem value="fertilizer">🧪 Fertilizer</SelectItem>
                      <SelectItem value="harvest">🌾 Harvest</SelectItem>
                      <SelectItem value="equipment">🚜 Equipment</SelectItem>
                      <SelectItem value="weather">🌤️ Weather</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Question Details *</Label>
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Describe your farming challenge in detail..."
                    rows={5}
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-900">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p>AI Expert will automatically answer your question within 3 seconds!</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button
                  onClick={createPost}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Post Question
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Posts Feed */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading community posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <Card className="border-none shadow-md">
            <CardContent className="py-12 text-center">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-lg font-semibold mb-2">No Questions Yet</p>
              <p className="text-sm text-muted-foreground">Be the first to ask a question!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.id} className="border-none shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            <User className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-semibold">
                            {post.author_name || 'Farmer Singh'}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {new Date(post.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <CardTitle className="text-xl mb-2">{post.title}</CardTitle>
                      <CardDescription className="text-base whitespace-pre-wrap text-foreground/80">
                        {post.content}
                      </CardDescription>
                    </div>
                    <Badge className={getCategoryColor(post.category)}>
                      {getCategoryIcon(post.category)} {post.category}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 pt-2 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUpvote(post.id)}
                      className="gap-2"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      {post.upvotes} Helpful
                    </Button>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MessageSquare className="w-4 h-4" />
                      {post.answers?.length || 0} Answers
                    </div>
                  </div>

                  {post.answers && post.answers.length > 0 ? (
                    <div className="space-y-3 pl-4 border-l-2 border-primary/20">
                      {post.answers.map((answer) => (
                        <div
                          key={answer.id}
                          className={`p-4 rounded-lg ${
                            answer.is_ai_answer
                              ? 'bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200'
                              : 'bg-muted/60'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback
                                className={
                                  answer.is_ai_answer
                                    ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white'
                                    : 'bg-secondary text-secondary-foreground'
                                }
                              >
                                {answer.is_ai_answer ? (
                                  <Bot className="w-4 h-4" />
                                ) : (
                                  <User className="w-4 h-4" />
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <p className="text-sm font-semibold">
                                  {answer.author_name ||
                                    (answer.is_ai_answer ? 'AI Expert' : 'Community Member')}
                                </p>
                                {answer.is_ai_answer && (
                                  <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs">
                                    <Sparkles className="w-3 h-3 mr-1" />
                                    AI Powered
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm whitespace-pre-wrap">
                                {renderFormattedText(answer.content)}
                              </p>
                              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {new Date(answer.created_at).toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="pl-4 border-l-2 border-primary/20">
                      <Button
                        onClick={() => generateAIAnswer(post)}
                        disabled={generatingAI === post.id}
                        variant="outline"
                        className="gap-2"
                      >
                        {generatingAI === post.id ? (
                          <>
                            <Bot className="w-4 h-4 animate-pulse" />
                            AI is thinking...
                          </>
                        ) : (
                          <>
                            <Bot className="w-4 h-4" />
                            Get AI Expert Answer
                          </>
                        )}
                      </Button>
                    </div>
                  )}

                  {/* Quick Community Reply */}
                  <div className="flex gap-2 pt-2">
                    <Input
                      value={replyDrafts[post.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      aria-label={`Reply to ${post.title}`}
                      placeholder="Write a helpful reply to fellow farmers..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleReplySubmit(post.id);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Send reply"
                      onClick={() => handleReplySubmit(post.id)}
                      title="Send Reply"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Community;
