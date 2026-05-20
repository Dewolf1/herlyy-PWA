import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  increment,
  DocumentData,
  QueryDocumentSnapshot,
  getDocs,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { User } from '../contexts/AppContext';

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
  isAnonymous?: boolean;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  commentCount: number;
  likedBy: string[];
  isAnonymous: boolean;
  status: 'active' | 'flagged' | 'removed';
  reportCount: number;
  tags?: string[];
  image?: string;
  // This will not be stored in the document root natively, but we attach it on the frontend for rendering
  comments?: Comment[];
}

export const communityService = {
  /**
   * Subscribe to community posts with pagination
   */
  subscribeToPosts(
    queryLimit: number,
    onUpdate: (posts: CommunityPost[]) => void,
    tagFilter: string = 'All'
  ) {
    let q = query(
      collection(db, 'communityPosts'),
      orderBy('createdAt', 'desc'),
      limit(queryLimit)
    );

    return onSnapshot(q, (snapshot) => {
      let posts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Format timestamp safely
        createdAt: doc.data().createdAt?.toDate().toISOString() || new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate().toISOString() || new Date().toISOString(),
        comments: [], // Comments loaded separately or eagerly
      })) as CommunityPost[];

      // In a real production app with Algolia, we'd filter on backend. Here we filter locally for simple tags.
      if (tagFilter !== 'All') {
        posts = posts.filter(p => p.tags?.some(t => t.toLowerCase().includes(tagFilter.toLowerCase())));
      }

      onUpdate(posts);
    }, (error) => {
      console.error('Error fetching community posts:', error);
    });
  },

  /**
   * Subscribe to comments for a specific post
   */
  subscribeToComments(
    postId: string,
    onUpdate: (comments: Comment[]) => void
  ) {
    const q = query(
      collection(db, 'communityPosts', postId, 'comments'),
      orderBy('createdAt', 'asc')
    );

    return onSnapshot(q, (snapshot) => {
      const comments = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate().toISOString() || new Date().toISOString(),
      })) as Comment[];
      onUpdate(comments);
    });
  },

  /**
   * Create a new community post
   */
  async createPost(user: User, content: string, tags: string[], isAnonymous: boolean): Promise<string> {
    const postRef = doc(collection(db, 'communityPosts'));
    
    await setDoc(postRef, {
      authorId: user.uid,
      authorName: user.name,
      authorAvatar: user.avatar || '💁‍♀️',
      content,
      tags,
      isAnonymous,
      likeCount: 0,
      commentCount: 0,
      likedBy: [],
      status: 'active',
      reportCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return postRef.id;
  },

  /**
   * Toggle a like on a post
   */
  async toggleLike(postId: string, userId: string, isCurrentlyLiked: boolean): Promise<void> {
    const postRef = doc(db, 'communityPosts', postId);
    
    if (isCurrentlyLiked) {
      await updateDoc(postRef, {
        likedBy: arrayRemove(userId),
        likeCount: increment(-1),
      });
    } else {
      await updateDoc(postRef, {
        likedBy: arrayUnion(userId),
        likeCount: increment(1),
      });
    }
  },

  /**
   * Add a comment to a post
   */
  async addComment(postId: string, user: User, text: string, isAnonymous: boolean = false): Promise<void> {
    const commentRef = doc(collection(db, 'communityPosts', postId, 'comments'));
    
    await setDoc(commentRef, {
      authorId: user.uid,
      authorName: user.name,
      authorAvatar: user.avatar || '💁‍♀️',
      text,
      isAnonymous,
      createdAt: serverTimestamp(),
    });

    // Increment comment count on the parent post
    const postRef = doc(db, 'communityPosts', postId);
    await updateDoc(postRef, {
      commentCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Delete a post (only allowed for author)
   */
  async deletePost(postId: string): Promise<void> {
    // Delete all comments first (subcollections aren't deleted automatically)
    const commentsSnapshot = await getDocs(collection(db, 'communityPosts', postId, 'comments'));
    const deletePromises = commentsSnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);

    // Delete the post
    await deleteDoc(doc(db, 'communityPosts', postId));
  },

  /**
   * Report a post for moderation
   */
  async reportPost(postId: string, userId: string, reason: string = 'Inappropriate content'): Promise<void> {
    const reportRef = doc(collection(db, 'reports'));
    
    await setDoc(reportRef, {
      targetPostId: postId,
      reporterId: userId,
      reason,
      status: 'pending',
      createdAt: serverTimestamp(),
    });

    // Increment report count on the post
    const postRef = doc(db, 'communityPosts', postId);
    await updateDoc(postRef, {
      reportCount: increment(1),
    });
  }
};
