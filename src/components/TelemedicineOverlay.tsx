import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../contexts/AppContext';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { ChevronLeft, Send, Video, MessageSquare, Phone, X, AlertTriangle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { toast } from 'sonner';
import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt';

interface Props {
  appointment: {
    id: string;
    doctorId: string;
    doctorName: string;
    specialty: string;
    date: string;
    time: string;
    type: string;
    fee: string;
  };
  onClose: () => void;
}

interface Message {
  id: string;
  text: string;
  senderId: string;
  time: any;
}

export function TelemedicineOverlay({ appointment, onClose }: Props) {
  const { user } = useApp();
  const [mode, setMode] = useState<'chat' | 'video'>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [videoJoined, setVideoJoined] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const zegoContainerRef = useRef<HTMLDivElement>(null);

  const chatId = `${appointment.doctorId}_${user?.uid || 'guest'}`;

  // 1. Listen for Chat Messages
  useEffect(() => {
    if (!user?.uid || mode !== 'chat') return;

    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('time', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        msgs.push({
          id: docSnap.id,
          text: data.text,
          senderId: data.senderId,
          time: data.time?.toDate() || new Date(),
        });
      });
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [chatId, user?.uid, mode]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (mode === 'chat') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, mode]);

  // Send Message
  const handleSend = async () => {
    if (!input.trim() || !user?.uid) return;
    const text = input.trim();
    setInput('');

    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        text,
        senderId: user.uid,
        time: serverTimestamp(),
      });
    } catch (err) {
      console.error('Error sending message:', err);
      toast.error('Failed to send message');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 2. Setup ZegoCloud Video Meeting
  const joinVideoMeeting = async (element: HTMLDivElement) => {
    try {
      // REPLACE THESE WITH REAL ZEGOCLOUD CREDENTIALS
      const appID = 0; // your App ID (Number)
      const serverSecret = "YOUR_SERVER_SECRET";

      if (appID === 0) {
        // Mock fallback or clear warning
        toast.error("ZegoCloud AppID/Secret not configured. Mocking video workspace.");
        setVideoJoined(true);
        return;
      }

      const roomID = chatId;
      const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        appID,
        serverSecret,
        roomID,
        user?.uid || 'patient',
        user?.name || 'Patient'
      );

      const zp = ZegoUIKitPrebuilt.create(kitToken);
      zp.joinRoom({
        container: element,
        scenario: {
          mode: ZegoUIKitPrebuilt.OneONoneCall,
        },
        showPreJoinView: false,
        onLeaveRoom: () => {
          setVideoJoined(false);
          setMode('chat');
        },
      });
      setVideoJoined(true);
    } catch (error) {
      console.error("ZegoCloud loading error:", error);
      toast.error("Failed to load video call environment.");
    }
  };

  useEffect(() => {
    if (mode === 'video' && zegoContainerRef.current && !videoJoined) {
      joinVideoMeeting(zegoContainerRef.current);
    }
  }, [mode, videoJoined]);

  const formatMsgTime = (d: Date) => {
    if (!d) return '';
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: '10%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '10%' }}
      className="fixed inset-0 bg-background z-[250] flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] pb-safe"
    >
      {/* Top Header */}
      <div className="flex items-center gap-3 px-5 pb-4 border-b border-border/50">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-foreground text-base truncate">{appointment.doctorName}</h3>
          <p className="text-xs text-muted-foreground">{appointment.specialty}</p>
        </div>

        {/* Mode Switcher Buttons */}
        <div className="flex bg-muted p-1 rounded-xl">
          <button
            onClick={() => setMode('chat')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              mode === 'chat' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Chat
          </button>
          <button
            onClick={() => setMode('video')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              mode === 'video' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            Video
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        {mode === 'chat' ? (
          <>
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              <div className="text-center">
                <span className="text-[10px] text-muted-foreground bg-muted/50 px-3 py-1 rounded-full font-medium">
                  This chat is secured with your gynecologist
                </span>
              </div>

              {messages.map((msg) => {
                const isMe = msg.senderId === user?.uid;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
                        isMe
                          ? 'bg-primary text-primary-foreground rounded-tr-none'
                          : 'bg-muted text-foreground rounded-tl-none'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <span
                        className={`text-[9px] block text-right mt-1 opacity-70`}
                      >
                        {formatMsgTime(msg.time)}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Message Input Bar */}
            <div className="p-4 border-t border-border/50 bg-card">
              <div className="flex gap-2 items-center">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a question or type a message..."
                  className="rounded-2xl bg-muted/50 border-0 h-12 focus-visible:ring-1 focus-visible:ring-primary text-sm pl-4"
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="h-12 w-12 rounded-2xl shrink-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 bg-black flex flex-col relative">
            <div ref={zegoContainerRef} className="w-full h-full flex-1" />

            {/* Fallback mock UI when Zego ID is 0 */}
            {!videoJoined && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-zinc-950/95 space-y-4">
                <div className="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">ZegoCloud Sandbox Mode</h4>
                  <p className="text-sm text-zinc-400 max-w-sm mt-1">
                    To start a live video call, configure ZegoCloud credentials in <code>TelemedicineOverlay.tsx</code>
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      setVideoJoined(true);
                      toast.success("Joined simulated video call");
                    }}
                    className="bg-primary hover:bg-primary/95 text-white rounded-xl"
                  >
                    Start Simulated Call
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setMode('chat')}
                    className="border-zinc-800 text-zinc-300 hover:bg-zinc-900 rounded-xl"
                  >
                    Back to Chat
                  </Button>
                </div>
              </div>
            )}

            {videoJoined && (
              <div className="absolute top-4 left-4 z-50 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-white font-medium">Live consultation</span>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
