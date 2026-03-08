import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { TopBar } from './TopBar';
import { Users, MessageCircle, Heart, Share2, TrendingUp, Clock, MoreVertical, Search, Plus, Sparkles, Award, Calendar } from 'lucide-react';
import { Input } from './ui/input';
import { useApp } from '../contexts/AppContext';

interface CommunityPost {
  id: number; author: { name: string; avatar: string; badge?: string; streak?: number; };
  content: string; timestamp: string; likes: number; comments: number; isLiked: boolean; tags?: string[];
}

const mockPosts: CommunityPost[] = [
  { id: 1, author: { name: 'Priya Sharma', avatar: '👩', badge: '🌟', streak: 15 }, content: 'Just completed my 15-day streak! 🎉 The diet plan has been amazing. Lost 2kg this month and feeling more energetic! 💪', timestamp: '2 hours ago', likes: 24, comments: 8, isLiked: false, tags: ['Success Story', 'Diet'] },
  { id: 2, author: { name: 'Ananya Reddy', avatar: '👧', streak: 7 }, content: "Anyone else struggling with irregular periods? Would love to hear what worked for you. Started tracking my cycle and it's been really helpful! 🌸", timestamp: '5 hours ago', likes: 18, comments: 12, isLiked: true, tags: ['Question', 'Cycle Tracking'] },
  { id: 3, author: { name: 'Kavita Mehta', avatar: '👩‍💼', badge: '💎', streak: 30 }, content: "Hit my 30-day streak today! 🔥 Remember, small consistent steps make a big difference. Don't give up! ❤️", timestamp: '1 day ago', likes: 45, comments: 15, isLiked: true, tags: ['Motivation', 'Milestone'] },
  { id: 4, author: { name: 'Sneha Gupta', avatar: '👱‍♀️', streak: 3 }, content: 'Just had my first consultation with a PCOS specialist through Herlyy. The doctor was amazing! Highly recommend! 🙏', timestamp: '2 days ago', likes: 32, comments: 6, isLiked: false, tags: ['Doctor', 'Treatment'] },
  { id: 5, author: { name: 'Meera Iyer', avatar: '👩‍🦰', badge: '🏆', streak: 45 }, content: 'Morning yoga has been a game-changer for managing my PCOS symptoms! 🧘‍♀️ Who else is into yoga? ☀️', timestamp: '3 days ago', likes: 38, comments: 11, isLiked: false, tags: ['Yoga', 'Wellness'] },
];

const topContributors = [
  { name: 'Kavita Mehta', avatar: '👩‍💼', posts: 45, badge: '💎' },
  { name: 'Meera Iyer', avatar: '👩‍🦰', posts: 38, badge: '🏆' },
  { name: 'Priya Sharma', avatar: '👩', posts: 32, badge: '🌟' },
];

export function CommunityScreen() {
  const { user } = useApp();
  const [posts, setPosts] = useState(mockPosts);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'trending'>('feed');

  const handleLike = (postId: number) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p));
  };

  const filteredPosts = posts.filter(p =>
    !searchQuery || p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="pb-32 min-h-screen bg-background">
      <TopBar title="Community" subtitle={`${posts.length} active members 🌸`}
        rightContent={
          <motion.div whileTap={{ scale: 0.9 }}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg cursor-pointer">
            <Plus className="w-5 h-5 text-primary-foreground" />
          </motion.div>
        } />

      <div className="px-5 space-y-5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input type="text" placeholder="Search posts, topics..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-4 py-6 rounded-2xl bg-card border-0 shadow-md text-base" />
        </div>

        <div className="flex gap-2">
          {(['feed', 'trending'] as const).map(tab => (
            <motion.button key={tab} onClick={() => setActiveTab(tab)} whileTap={{ scale: 0.95 }}
              className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                activeTab === tab ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg' : 'bg-card text-muted-foreground'
              }`}>
              {tab === 'feed' ? <MessageCircle className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
              <span className="capitalize">{tab}</span>
            </motion.button>
          ))}
        </div>

        {activeTab === 'trending' && (
          <Card className="p-5 bg-card border-0 shadow-md">
            <div className="flex items-center gap-2 mb-4"><Award className="w-5 h-5 text-primary" /><h3 className="font-bold text-foreground">Top Contributors</h3></div>
            <div className="space-y-3">
              {topContributors.map((c, i) => (
                <div key={c.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">{c.avatar}</div>
                      <span className="absolute -top-1 -right-1 text-xs">{c.badge}</span>
                    </div>
                    <div><p className="font-medium text-foreground text-sm">{c.name}</p><p className="text-xs text-muted-foreground">{c.posts} posts</p></div>
                  </div>
                  <div className="text-xl font-bold text-muted-foreground">#{i + 1}</div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="grid grid-cols-3 gap-3">
          <Card className="p-4 bg-card border-0 shadow-md text-center"><Users className="w-5 h-5 text-primary mx-auto mb-2" /><p className="text-xl font-bold text-foreground">1.2K</p><p className="text-xs text-muted-foreground">Members</p></Card>
          <Card className="p-4 bg-card border-0 shadow-md text-center"><MessageCircle className="w-5 h-5 text-secondary mx-auto mb-2" /><p className="text-xl font-bold text-foreground">342</p><p className="text-xs text-muted-foreground">Posts</p></Card>
          <Card className="p-4 bg-card border-0 shadow-md text-center"><Sparkles className="w-5 h-5 text-accent-foreground mx-auto mb-2" /><p className="text-xl font-bold text-foreground">89</p><p className="text-xs text-muted-foreground">Today</p></Card>
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {filteredPosts.map((post, i) => (
              <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.05 * i }}>
                <Card className="p-5 bg-card border-0 shadow-md">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-xl">{post.author.avatar}</div>
                        {post.author.badge && <span className="absolute -bottom-1 -right-1 text-sm">{post.author.badge}</span>}
                      </div>
                      <div>
                        <p className="font-bold text-foreground text-sm">{post.author.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" /><span>{post.timestamp}</span>
                          {post.author.streak && <><span>·</span><Calendar className="w-3 h-3" /><span>{post.author.streak}d streak</span></>}
                        </div>
                      </div>
                    </div>
                    <button className="w-8 h-8 rounded-full hover:bg-muted/50 flex items-center justify-center"><MoreVertical className="w-4 h-4 text-muted-foreground" /></button>
                  </div>
                  <p className="text-foreground text-sm leading-relaxed mb-3">{post.content}</p>
                  {post.tags && (
                    <div className="flex flex-wrap gap-2 mb-3">{post.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">#{tag}</span>
                    ))}</div>
                  )}
                  <div className="flex items-center justify-between pt-3 border-t border-border/50">
                    <button onClick={() => handleLike(post.id)} className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-muted/30 transition-colors">
                      <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
                      <span className={`text-sm font-medium ${post.isLiked ? 'text-primary' : 'text-muted-foreground'}`}>{post.likes}</span>
                    </button>
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-muted/30 transition-colors">
                      <MessageCircle className="w-4 h-4 text-muted-foreground" /><span className="text-sm font-medium text-muted-foreground">{post.comments}</span>
                    </button>
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-muted/30 transition-colors">
                      <Share2 className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
