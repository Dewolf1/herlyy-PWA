import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import {
  Users, MessageCircle, Heart, Share2, TrendingUp, Clock, MoreVertical,
  Search, Plus, Sparkles, Award, Calendar, Send, X, Bookmark, Flag,
  ThumbsUp, Image, Smile, ChevronRight, BookOpen
} from 'lucide-react';
import { Input } from './ui/input';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';
import { communityService, CommunityPost, Comment } from '../services/communityService';

// Subgroup definitions
const subgroups = [
  { id: 'all', label: 'All', emoji: '🌏', category: undefined },
  { id: 'pcos', label: 'PCOS Warriors', emoji: '💪', category: 'pcos' as const },
  { id: 'pregnant', label: 'Expecting Moms', emoji: '🤰', category: 'pregnant' as const },
  { id: 'fertility', label: 'Trying to Conceive', emoji: '🌸', category: 'fertility' as const },
  { id: 'general', label: 'General Wellness', emoji: '✨', category: 'regular' as const },
];

const initialPosts: CommunityPost[] = [];

const topContributors = [
  { name: 'Kavita Mehta', avatar: '👩‍💼', posts: 45, badge: '💎' },
  { name: 'Meera Iyer', avatar: '👩‍🦰', posts: 38, badge: '🏆' },
  { name: 'Priya Sharma', avatar: '👩', posts: 32, badge: '🌟' },
];

const trendingTopics = [
  { tag: 'PCOS Diet', count: 128, emoji: '🥗' },
  { tag: 'Cycle Tracking', count: 95, emoji: '📅' },
  { tag: 'Yoga', count: 87, emoji: '🧘‍♀️' },
  { tag: 'Weight Loss', count: 76, emoji: '⚖️' },
  { tag: 'Mental Health', count: 64, emoji: '🧠' },
  { tag: 'Pregnancy', count: 55, emoji: '🤰' },
  { tag: 'Fertility', count: 42, emoji: '🌸' },
];

const tagFilter = ['All', 'Questions', 'Tips', 'Success Story', 'Motivation', 'Diet', 'Yoga', 'PCOS', 'Pregnancy', 'Fertility'];

// Map subgroup IDs to tag keywords for filtering
const subgroupTagMap: Record<string, string[]> = {
  all: [],
  pcos: ['PCOS', 'Diet', 'Treatment'],
  pregnant: ['Pregnancy'],
  fertility: ['Fertility', 'Cycle Tracking'],
  general: ['Motivation', 'Wellness', 'Yoga', 'Mental Health'],
};

export function CommunityScreen() {
  const { user, healthProfile } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [queryLimit, setQueryLimit] = useState(20);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'trending' | 'saved'>('feed');
  const [selectedTag, setSelectedTag] = useState('All');
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTags, setNewPostTags] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [viewingPost, setViewingPost] = useState<CommunityPost | null>(null);
  const [viewingComments, setViewingComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [showPostMenu, setShowPostMenu] = useState<string | null>(null);

  const renderAvatar = (avatarStr: string | undefined, name: string | undefined, isAnon: boolean) => {
    if (isAnon) return <span className="text-xl">👤</span>;
    if (!avatarStr || avatarStr === '💁‍♀️') return <span className="text-xl">💁‍♀️</span>;
    if (avatarStr.startsWith('http') || avatarStr.startsWith('data:')) {
      return <img src={avatarStr} alt={name || 'Avatar'} className="w-full h-full object-cover rounded-full" />;
    }
    if (avatarStr.length > 5) {
      return <span className="text-lg font-bold">{name?.charAt(0)?.toUpperCase() || 'U'}</span>;
    }
    return <span className="text-xl">{avatarStr}</span>;
  };

  // Auto-select subgroup based on user category
  const [selectedSubgroup, setSelectedSubgroup] = useState('all');

  React.useEffect(() => {
    if (healthProfile?.userCategory) {
      setSelectedSubgroup(
        healthProfile.userCategory === 'pcos' ? 'pcos'
        : healthProfile.userCategory === 'pregnant' ? 'pregnant'
        : healthProfile.userCategory === 'fertility' ? 'fertility'
        : 'all'
      );
    }
  }, [healthProfile?.userCategory]);

  React.useEffect(() => {
    setIsLoading(true);
    const unsubscribe = communityService.subscribeToPosts(queryLimit, (newPosts) => {
      setPosts(newPosts);
      setIsLoading(false);
    }, selectedSubgroup === 'all' ? 'All' : subgroups.find(s => s.id === selectedSubgroup)?.label || 'All');
    
    return () => unsubscribe();
  }, [queryLimit, selectedSubgroup]);

  React.useEffect(() => {
    if (!viewingPost) return;
    const unsubscribe = communityService.subscribeToComments(viewingPost.id, (comments) => {
      setViewingComments(comments);
    });
    return () => unsubscribe();
  }, [viewingPost?.id]);

  const handleLike = async (post: CommunityPost) => {
    if (!user?.uid) return;
    const isLiked = post.likedBy?.includes(user.uid);
    // Optimistic UI update
    setPosts(prev => prev.map(p => p.id === post.id
      ? { ...p, likedBy: isLiked ? p.likedBy.filter(id => id !== user.uid) : [...(p.likedBy || []), user.uid], likeCount: isLiked ? p.likeCount - 1 : p.likeCount + 1 }
      : p
    ));
    await communityService.toggleLike(post.id, user.uid, isLiked);
  };

  const handleSave = (postId: string) => {
    // Basic local state for saving (would normally sync to user profile)
    toast.success('Post saved! 📌');
  };

  const handleShare = (post: CommunityPost) => {
    if (navigator.share) {
      navigator.share({ title: 'Herlyy Community', text: post.content }).catch(() => {});
    } else {
      navigator.clipboard.writeText(post.content);
      toast.success('Post copied to clipboard! 📋');
    }
  };

  const handleNewPost = async () => {
    if (!newPostContent.trim() || !user) return;
    const autoTags = selectedSubgroup !== 'all' ? [subgroups.find(s => s.id === selectedSubgroup)?.label || ''] : [];
    const tags = [...new Set([...(newPostTags.length > 0 ? newPostTags : ['General']), ...autoTags])];
    
    await communityService.createPost(user, newPostContent, tags, isAnonymous);
    
    setNewPostContent('');
    setNewPostTags([]);
    setIsAnonymous(false);
    setShowNewPost(false);
    toast.success('Post published! 🎉');
  };

  const handleComment = async () => {
    if (!commentText.trim() || !viewingPost || !user) return;
    await communityService.addComment(viewingPost.id, user, commentText, isAnonymous);
    setCommentText('');
    toast.success('Comment posted! 💬');
  };

  const handleReport = async (postId: string) => {
    if (!user?.uid) return;
    setShowPostMenu(null);
    await communityService.reportPost(postId, user.uid);
    toast.success('Post reported. We\'ll review it soon. 🛡️');
  };

  const filteredPosts = posts.filter(p => {
    const matchesSearch = !searchQuery ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTag = selectedTag === 'All' || p.tags?.some(t => t.toLowerCase().includes(selectedTag.toLowerCase()));
    return matchesSearch && matchesTag;
  });

  return (
    <div className="pb-32 min-h-screen bg-background">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <div className="flex items-center justify-between">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl font-bold text-foreground">Community</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Connect with your wellness community 💕</p>
          </motion.div>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowNewPost(true)}
            className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
            <Plus className="w-5 h-5 text-primary-foreground" />
          </motion.button>
        </div>
      </div>

      <div className="px-5 space-y-4">
        {/* Search */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type="text" placeholder="Search posts, topics..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11 pr-4 py-5 rounded-2xl bg-card border-0 shadow-sm text-sm" />
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(['feed', 'trending', 'saved'] as const).map(tab => (
            <motion.button key={tab} onClick={() => setActiveTab(tab)} whileTap={{ scale: 0.95 }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5
                ${activeTab === tab ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-md' : 'bg-card text-muted-foreground'}`}>
              {tab === 'feed' ? <MessageCircle className="w-3.5 h-3.5" /> : tab === 'trending' ? <TrendingUp className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span className="capitalize">{tab}</span>
            </motion.button>
          ))}
        </div>

        {/* Subgroup Selector */}
        {activeTab === 'feed' && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground px-1">🏘️ Subgroups</p>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {subgroups.map(sg => (
                <motion.button key={sg.id} whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedSubgroup(sg.id)}
                  className={`px-3.5 py-2 rounded-2xl text-[11px] font-medium whitespace-nowrap transition-all flex items-center gap-1.5
                    ${selectedSubgroup === sg.id
                      ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-md'
                      : 'bg-card text-muted-foreground border border-border/50'}`}>
                  <span>{sg.emoji}</span>
                  <span>{sg.label}</span>
                  {selectedSubgroup === sg.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-foreground/80 animate-pulse" />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tag Filters */}
        {activeTab === 'feed' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {tagFilter.map(tag => (
              <motion.button key={tag} whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all
                  ${selectedTag === tag ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted/50 text-muted-foreground'}`}>
                {tag}
              </motion.button>
            ))}
          </motion.div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          <Card className="p-3 bg-card border-0 shadow-sm text-center rounded-2xl">
            <Users className="w-4 h-4 text-primary mx-auto mb-1" />
            <p className="text-base font-bold text-foreground">1.2K</p>
            <p className="text-[9px] text-muted-foreground">Members</p>
          </Card>
          <Card className="p-3 bg-card border-0 shadow-sm text-center rounded-2xl">
            <MessageCircle className="w-4 h-4 text-secondary mx-auto mb-1" />
            <p className="text-base font-bold text-foreground">{posts.length}</p>
            <p className="text-[9px] text-muted-foreground">Posts</p>
          </Card>
          <Card className="p-3 bg-card border-0 shadow-sm text-center rounded-2xl">
            <Sparkles className="w-4 h-4 text-accent mx-auto mb-1" />
            <p className="text-base font-bold text-foreground">89</p>
            <p className="text-[9px] text-muted-foreground">Today</p>
          </Card>
        </div>

        {/* Trending Tab Content */}
        {activeTab === 'trending' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card className="p-4 bg-card border-0 shadow-sm rounded-2xl">
              <h3 className="font-bold text-foreground text-sm mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" /> Trending Topics
              </h3>
              <div className="space-y-2.5">
                {trendingTopics.map((topic, i) => (
                  <motion.button key={topic.tag} whileTap={{ scale: 0.97 }}
                    onClick={() => { setSearchQuery(topic.tag); setActiveTab('feed'); setSelectedTag('All'); }}
                    className="w-full flex items-center justify-between p-3 bg-muted/40 rounded-xl hover:bg-muted/60 transition-all">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{topic.emoji}</span>
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">#{topic.tag}</p>
                        <p className="text-[10px] text-muted-foreground">{topic.count} posts</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </motion.button>
                ))}
              </div>
            </Card>

            <Card className="p-4 bg-card border-0 shadow-sm rounded-2xl">
              <h3 className="font-bold text-foreground text-sm mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-accent" /> Top Contributors
              </h3>
              <div className="space-y-3">
                {topContributors.map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg">{c.avatar}</div>
                        <span className="absolute -top-1 -right-1 text-xs">{c.badge}</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{c.name}</p>
                        <p className="text-[10px] text-muted-foreground">{c.posts} posts</p>
                      </div>
                    </div>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                      ${i === 0 ? 'bg-yellow-400/20 text-yellow-600' : i === 1 ? 'bg-gray-300/20 text-gray-500' : 'bg-orange-300/20 text-orange-500'}`}>
                      {i + 1}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Posts Feed */}
        {(activeTab === 'feed' || activeTab === 'saved') && (
          <div className="space-y-3.5">
            {filteredPosts.length === 0 && (
              <div className="text-center py-12">
                <p className="text-4xl mb-3">{activeTab === 'saved' ? '📌' : '🔍'}</p>
                <p className="text-sm text-muted-foreground font-medium">
                  {activeTab === 'saved' ? 'No saved posts yet' : 'No posts found'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeTab === 'saved' ? 'Bookmark posts to see them here' : 'Try a different search or filter'}
                </p>
              </div>
            )}
            <AnimatePresence>
              {filteredPosts.map((post, i) => (
                <motion.div key={post.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }} transition={{ delay: 0.03 * i }}>
                  <Card className="p-4 bg-card border-0 shadow-sm rounded-2xl">
                    {/* Author */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden shrink-0">
                            {renderAvatar(post.authorAvatar, post.authorName, post.isAnonymous)}
                          </div>
                        </div>
                        <div>
                          <p className="font-bold text-foreground text-sm">{post.isAnonymous ? 'Anonymous User' : post.authorName}</p>
                          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <Clock className="w-3 h-3" /><span>{new Date(post.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="relative">
                        <motion.button whileTap={{ scale: 0.9 }}
                          onClick={() => setShowPostMenu(showPostMenu === post.id ? null : post.id)}
                          className="w-8 h-8 rounded-full hover:bg-muted/50 flex items-center justify-center">
                          <MoreVertical className="w-4 h-4 text-muted-foreground" />
                        </motion.button>
                        {showPostMenu === post.id && (
                          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className="absolute right-0 top-9 w-36 bg-card border border-border rounded-xl shadow-lg z-10 overflow-hidden">
                            <button onClick={() => { handleSave(post.id); setShowPostMenu(null); }}
                              className="w-full px-4 py-2.5 text-left text-xs font-medium text-foreground hover:bg-muted/50 flex items-center gap-2">
                              <Bookmark className="w-3.5 h-3.5" /> {post.isSaved ? 'Unsave' : 'Save'}
                            </button>
                            <button onClick={() => handleReport(post.id)}
                              className="w-full px-4 py-2.5 text-left text-xs font-medium text-accent hover:bg-muted/50 flex items-center gap-2">
                              <Flag className="w-3.5 h-3.5" /> Report
                            </button>
                          </motion.div>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <p className="text-foreground text-sm leading-relaxed mb-3 whitespace-pre-line">{post.content}</p>

                    {/* Tags */}
                    {post.tags && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {post.tags.map(tag => (
                          <motion.button key={tag} whileTap={{ scale: 0.9 }}
                            onClick={() => { setSearchQuery(tag); setSelectedTag('All'); }}
                            className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-medium">
                            #{tag}
                          </motion.button>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-border/30">
                      <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleLike(post)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-muted/30 transition-colors">
                        <Heart className={`w-4 h-4 transition-all ${post.likedBy?.includes(user?.uid || '') ? 'fill-primary text-primary scale-110' : 'text-muted-foreground'}`} />
                        <span className={`text-xs font-medium ${post.likedBy?.includes(user?.uid || '') ? 'text-primary' : 'text-muted-foreground'}`}>{post.likeCount}</span>
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.85 }} onClick={() => setViewingPost(post)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-muted/30 transition-colors">
                        <MessageCircle className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">{post.commentCount}</span>
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleSave(post.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-muted/30 transition-colors">
                        <Bookmark className="w-4 h-4 text-muted-foreground" />
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.85 }} onClick={() => handleShare(post)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-muted/30 transition-colors">
                        <Share2 className="w-4 h-4 text-muted-foreground" />
                      </motion.button>
                    </div>

                    {/* View Comments Link */}
                    {post.commentCount > 0 && (
                      <motion.button whileTap={{ scale: 0.98 }} onClick={() => setViewingPost(post)}
                        className="mt-3 w-full p-3 bg-muted/30 hover:bg-muted/50 transition-colors rounded-xl text-left">
                        <p className="text-[11px] text-primary font-medium">View all {post.commentCount} comments</p>
                      </motion.button>
                    )}
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {/* Load More Button */}
            {posts.length >= queryLimit && (
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setQueryLimit(queryLimit + 20)}
                className="w-full py-3 mt-4 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:bg-muted/50 transition-colors">
                Load More Posts
              </motion.button>
            )}
          </div>
        )}
      </div>

      {/* New Post Modal */}
      <AnimatePresence>
        {showNewPost && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[200]" onClick={() => setShowNewPost(false)} />
            <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed inset-x-0 bottom-0 z-[201] max-w-md mx-auto">
              <div className="bg-card rounded-t-[2.5rem] p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-foreground">New Post</h3>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowNewPost(false)}
                    className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </motion.button>
                </div>

                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-bold overflow-hidden shrink-0">
                    {renderAvatar(user?.avatar, user?.name, isAnonymous)}
                  </div>
                  <textarea value={newPostContent} onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Share your experience, ask a question, or spread some positivity... ✨"
                    className="flex-1 h-28 bg-transparent text-sm text-foreground placeholder:text-muted-foreground resize-none outline-none"
                    autoFocus />
                </div>
                
                {/* Anonymous Toggle */}
                <div className="mb-4 flex items-center gap-2">
                  <input type="checkbox" id="isAnonymous" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary" />
                  <label htmlFor="isAnonymous" className="text-xs font-medium text-foreground">Post anonymously</label>
                </div>

                {/* Tag Selection */}
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Add tags:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Question', 'Tips', 'Success Story', 'Motivation', 'Diet', 'Yoga', 'Mental Health'].map(tag => (
                      <motion.button key={tag} whileTap={{ scale: 0.9 }}
                        onClick={() => setNewPostTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-all
                          ${newPostTags.includes(tag) ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground'}`}>
                        #{tag}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <motion.button whileTap={{ scale: 0.97 }} onClick={handleNewPost}
                  disabled={!newPostContent.trim()}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium text-sm shadow-md disabled:opacity-50">
                  <Send className="w-4 h-4 inline mr-2" /> Post to Community
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Post Detail / Comments Modal */}
      <AnimatePresence>
        {viewingPost && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[200]" onClick={() => setViewingPost(null)} />
            <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed inset-x-0 bottom-0 z-[201] max-w-md mx-auto">
              <div className="bg-card rounded-t-[2.5rem] p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-2xl max-h-[80vh] flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-foreground">Comments ({viewingPost.commentCount})</h3>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => setViewingPost(null)}
                    className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </motion.button>
                </div>

                {/* Original Post Summary */}
                <div className="p-3 bg-muted/30 rounded-xl mb-4">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full overflow-hidden inline-flex items-center justify-center bg-primary/10 shrink-0">
                      {renderAvatar(viewingPost.authorAvatar, viewingPost.authorName, viewingPost.isAnonymous)}
                    </span>
                    <span className="text-xs font-bold text-foreground">{viewingPost.isAnonymous ? 'Anonymous User' : viewingPost.authorName}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">{viewingPost.content}</p>
                </div>

                {/* Comments List */}
                <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                  {viewingComments.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-3xl mb-2">💬</p>
                      <p className="text-sm text-muted-foreground">No comments yet. Be the first!</p>
                    </div>
                  )}
                  {viewingComments.map(comment => (
                    <div key={comment.id} className="flex gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {renderAvatar(comment.authorAvatar, comment.authorName, comment.isAnonymous || false)}
                      </div>
                      <div className="flex-1">
                        <div className="bg-muted/40 rounded-2xl rounded-tl-sm p-3">
                          <p className="text-xs font-bold text-foreground">{comment.isAnonymous ? 'Anonymous User' : comment.authorName}</p>
                          <p className="text-xs text-foreground mt-0.5">{comment.text}</p>
                        </div>
                        <div className="flex items-center gap-3 mt-1 px-1">
                          <span className="text-[10px] text-muted-foreground">{new Date(comment.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Comment Input */}
                <div className="flex items-center gap-2 pt-3 border-t border-border/30">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xs font-bold flex-shrink-0 overflow-hidden">
                    {renderAvatar(user?.avatar, user?.name, false)}
                  </div>
                  <div className="flex-1 flex items-center bg-muted/40 rounded-2xl px-4 py-2">
                    <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                      placeholder="Write a comment..."
                      className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none" />
                    <motion.button whileTap={{ scale: 0.85 }} onClick={handleComment}
                      disabled={!commentText.trim()}
                      className="ml-2 w-8 h-8 rounded-full bg-primary flex items-center justify-center disabled:opacity-40">
                      <Send className="w-3.5 h-3.5 text-primary-foreground" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
