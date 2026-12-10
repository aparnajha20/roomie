import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Image as ImageIcon,
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Home,
  Coffee,
  ShieldCheck,
  Sparkles,
  UserX,
  Flag,
  Play,
  Calendar,
  CheckCheck,
  Landmark,
  Upload,
} from 'lucide-react';
import { ChatMessage, Conversation, UserProfile } from '../types/roomie';
import { readAndCompressImageFile } from '../lib/imageUpload';
import { LightDismissDialog } from './LightDismissDialog';

interface MessagesViewProps {
  currentUser: UserProfile;
  allProfiles: UserProfile[];
  conversations: Conversation[];
  activePartnerId: string | null;
  onSelectPartner: (partnerId: string) => void;
  onSendMessage: (
    partnerId: string,
    msg: Omit<ChatMessage, 'id' | 'conversationId' | 'timestamp' | 'isRead'>
  ) => void;
  onUnmatchPartner: (partnerId: string) => void;
  onOpenReportModal: (targetId: string, targetName: string, type: 'profile' | 'property') => void;
  onOpenSplitAccountForPartner: (partner: UserProfile) => void;
}

const AI_ICEBREAKERS = [
  'How do you prefer splitting monthly groceries and cooking essentials?',
  'What does a clean kitchen and sink mean to you after dinner?',
  'How much advance notice do you prefer before inviting friends or overnight guests?',
  'Are you free for a quick 10-minute video call or coffee in Indiranagar this weekend?',
];

export const MessagesView: React.FC<MessagesViewProps> = ({
  currentUser,
  allProfiles,
  conversations,
  activePartnerId,
  onSelectPartner,
  onSendMessage,
  onUnmatchPartner,
  onOpenReportModal,
  onOpenSplitAccountForPartner,
}) => {
  const [messageText, setMessageText] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80'
  );
  const [recordingVoice, setRecordingVoice] = useState(false);

  // Live Video Call State
  const [videoCallOpen, setVideoCallOpen] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [showingRoomTour, setShowingRoomTour] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [hasCameraStream, setHasCameraStream] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const activeConv =
    conversations.find((c) => c.partnerId === activePartnerId) || conversations[0] || null;
  const activePartner = activeConv
    ? allProfiles.find((p) => p.id === activeConv.partnerId) || null
    : null;

  // Start/Stop real webcam preview and call timer when Video Call Modal is open
  useEffect(() => {
    if (!videoCallOpen) {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      setHasCameraStream(false);
      setCallSeconds(0);
      setShowingRoomTour(false);
      return;
    }

    const timer = window.setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);

    let cancelled = false;
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          mediaStreamRef.current = stream;
          setHasCameraStream(true);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          setHasCameraStream(false);
        });
    }

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
    };
  }, [videoCallOpen]);

  const toggleMic = () => {
    const next = !micEnabled;
    setMicEnabled(next);
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = next;
      });
    }
  };

  const toggleCam = () => {
    const next = !camEnabled;
    setCamEnabled(next);
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = next;
      });
    }
  };

  const formatCallTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const rem = (secs % 60).toString().padStart(2, '0');
    return `${mins}:${rem}`;
  };

  const handleStartLiveVideoCall = () => {
    if (!activePartner) return;
    setMicEnabled(true);
    setCamEnabled(true);
    setVideoCallOpen(true);
  };

  const handleEndVideoCall = () => {
    if (activePartner && callSeconds > 0) {
      onSendMessage(activePartner.id, {
        senderId: currentUser.id,
        type: 'call_invite',
        content: `Completed a live Roomie Video Call (${formatCallTime(callSeconds)}) with ${activePartner.fullName.split(' ')[0]}`,
      });
    }
    setVideoCallOpen(false);
  };

  const handleScheduleVideoCall = () => {
    if (!activePartner) return;
    onSendMessage(activePartner.id, {
      senderId: currentUser.id,
      type: 'call_invite',
      content: 'Scheduled a 15-min Roomie Video Intro Call for Tomorrow at 7:30 PM IST',
    });
    setVideoCallOpen(true);
  };

  const handleScheduleCafeMeet = () => {
    if (!activePartner) return;
    onSendMessage(activePartner.id, {
      senderId: currentUser.id,
      type: 'meeting_invite',
      content: `Suggested a public cafe meetup at Third Wave Coffee (${activePartner.preferredLocality.split('/')[0].trim()}) this Saturday at 11:00 AM`,
    });
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePartner || !messageText.trim()) return;
    onSendMessage(activePartner.id, {
      senderId: currentUser.id,
      type: 'text',
      content: messageText.trim(),
    });
    setMessageText('');
  };

  const handleSendImage = () => {
    if (!activePartner || !imageUrl.trim()) return;
    onSendMessage(activePartner.id, {
      senderId: currentUser.id,
      type: 'image',
      content: 'Shared a room / apartment photo',
      attachmentUrl: imageUrl.trim(),
    });
    setShowImageInput(false);
  };

  const handleSendVoiceNote = () => {
    if (!activePartner) return;
    if (!recordingVoice) {
      setRecordingVoice(true);
      return;
    }
    setRecordingVoice(false);
    onSendMessage(activePartner.id, {
      senderId: currentUser.id,
      type: 'voice_note',
      content: 'Voice note (0:18) — Hi! Shared my move-in dates and work schedule.',
      voiceDurationSec: 18,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[72vh]">
      {/* Left Sidebar: Matched Conversations List */}
      <div className="lg:col-span-4 rounded-3xl border border-cream-200 bg-white p-4 shadow-soft flex flex-col justify-between">
        <div className="space-y-4">
          <div className="px-2 pt-1">
            <h2 className="text-lg font-extrabold text-charcoal-900">Matches & Conversations</h2>
            <p className="text-xs text-charcoal-600">
              Private, consent-first messaging. Personal phone numbers are never exposed automatically.
            </p>
          </div>

          <div className="space-y-2">
            {conversations.map((conv) => {
              const partner = allProfiles.find((p) => p.id === conv.partnerId);
              if (!partner) return null;
              const lastMsg = conv.messages[conv.messages.length - 1];
              const isSelected = activeConv?.id === conv.id;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => onSelectPartner(partner.id)}
                  className={`w-full rounded-2xl p-3 text-left transition flex items-start gap-3 border ${
                    isSelected
                      ? 'bg-lavender-50 border-lavender-300 shadow-sm'
                      : 'bg-cream-50/40 border-transparent hover:bg-cream-100'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={partner.photos[0]}
                      alt={partner.fullName}
                      loading="lazy"
                      className="h-12 w-12 rounded-2xl object-cover"
                    />
                    {partner.online && !partner.privacy.hideLastSeen && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-bold text-charcoal-900 truncate">
                        {partner.fullName}
                      </span>
                      <span className="shrink-0 rounded-full bg-lavender-100 px-2 py-0.5 text-[10px] font-extrabold text-lavender-700">
                        {conv.compatibilityScore}%
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-600 truncate mt-0.5">
                      {lastMsg ? lastMsg.content : 'Matched! Say hello 👋'}
                    </p>
                    <span className="text-[10px] text-charcoal-400">
                      {partner.privacy.hideLastSeen ? 'Last seen private' : partner.lastSeen}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Safety Guidance Banner */}
        <div className="mt-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3 text-[11px] text-emerald-900 space-y-1">
          <p className="font-bold flex items-center gap-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Roomie Safe Meetup Guidance
          </p>
          <p>
            Always schedule an in-app video call or meet in a public cafe before visiting an apartment or transferring
            any rent deposit.
          </p>
        </div>
      </div>

      {/* Right Column: Active Chat Window */}
      <div className="lg:col-span-8 rounded-3xl border border-cream-200 bg-white shadow-soft flex flex-col overflow-hidden">
        {activeConv && activePartner ? (
          <>
            {/* Chat Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-cream-50/70 px-6 py-4">
              <div className="flex items-center gap-3">
                <img
                  src={activePartner.photos[0]}
                  alt={activePartner.fullName}
                  className="h-11 w-11 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-charcoal-900">
                      {activePartner.fullName}, {activePartner.age}
                    </h3>
                    <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-[11px] font-bold text-lavender-700">
                      {activeConv.compatibilityScore}% Match
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-600">
                    {activePartner.occupation} • {activePartner.preferredLocality}, {activePartner.currentCity} •{' '}
                    {activePartner.privacy.hideLastSeen ? 'Status private' : activePartner.lastSeen}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSplitAccountForPartner(activePartner)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                >
                  <Landmark className="h-3.5 w-3.5" />
                  Create Split Account
                </button>
                <button
                  type="button"
                  onClick={handleStartLiveVideoCall}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-lavender-700 transition"
                >
                  <Video className="h-3.5 w-3.5" />
                  Live Video Call
                </button>
                <button
                  type="button"
                  onClick={handleScheduleVideoCall}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-lavender-50 border border-lavender-200 px-3 py-2 text-xs font-bold text-lavender-700 hover:bg-lavender-100 transition"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Schedule Video Call
                </button>
                <button
                  type="button"
                  onClick={handleScheduleCafeMeet}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cream-100 border border-cream-300 px-3 py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-200 transition"
                >
                  <Coffee className="h-3.5 w-3.5 text-coral-500" />
                  Public Cafe Meetup
                </button>
                <button
                  type="button"
                  onClick={() => onUnmatchPartner(activePartner.id)}
                  title="Unmatch user"
                  className="rounded-xl border border-cream-300 p-2 text-charcoal-500 hover:text-coral-600"
                >
                  <UserX className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenReportModal(activePartner.id, activePartner.fullName, 'profile')
                  }
                  title="Report or Block user"
                  className="rounded-xl border border-cream-300 p-2 text-charcoal-500 hover:text-coral-600"
                >
                  <Flag className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scheduled Call Banner if present */}
            {activeConv.scheduledCall && (
              <div className="bg-lavender-600/10 border-b border-lavender-200 px-6 py-2 text-xs font-bold text-lavender-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-lavender-600" />
                  Upcoming: {activeConv.scheduledCall}
                </span>
                <button
                  type="button"
                  onClick={handleStartLiveVideoCall}
                  className="rounded-lg bg-lavender-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-lavender-700 transition"
                >
                  Join Video Call Now →
                </button>
              </div>
            )}

            {/* Message History Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[420px]">
              {activeConv.messages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-md rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                        msg.type === 'call_invite' || msg.type === 'meeting_invite'
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-950 font-semibold'
                          : isMe
                          ? 'bg-charcoal-900 text-white rounded-br-none'
                          : 'bg-cream-100 text-charcoal-900 rounded-bl-none'
                      }`}
                    >
                      {msg.type === 'image' && msg.attachmentUrl && (
                        <img
                          src={msg.attachmentUrl}
                          alt="Shared attachment"
                          loading="lazy"
                          className="mb-2 h-44 w-full object-cover rounded-xl"
                        />
                      )}
                      {msg.type === 'voice_note' && (
                        <div className="flex items-center gap-2.5 py-1">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lavender-500 text-white">
                            <Play className="h-3.5 w-3.5 fill-current" />
                          </span>
                          <div className="h-1.5 w-32 rounded-full bg-white/30 overflow-hidden">
                            <div className="h-full w-2/3 bg-coral-400 rounded-full" />
                          </div>
                          <span className="text-[10px] font-bold">0:{msg.voiceDurationSec || 18}</span>
                        </div>
                      )}
                      <p>{msg.content}</p>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-charcoal-500">
                      <span>{msg.timestamp}</span>
                      {isMe && <CheckCheck className="h-3 w-3 text-emerald-600" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Roomie AI Icebreaker Suggestions Bar */}
            <div className="border-t border-cream-200 bg-cream-50/70 px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-lavender-700 mb-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Roomie AI Conversation Starters (Click to insert):</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {AI_ICEBREAKERS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setMessageText(prompt)}
                    className="shrink-0 rounded-full border border-lavender-200 bg-white px-3 py-1 text-[11px] font-semibold text-charcoal-700 hover:border-lavender-500 hover:text-lavender-700 transition"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Attachment Drawer */}
            {showImageInput && (
              <div className="border-t border-cream-200 bg-cream-100 px-5 py-3 flex flex-wrap items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-lavender-700 transition">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Photo from Device</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file && activePartner) {
                        const dataUrl = await readAndCompressImageFile(file);
                        onSendMessage(activePartner.id, {
                          senderId: currentUser.id,
                          type: 'image',
                          content: 'Shared a photo from device',
                          attachmentUrl: dataUrl,
                        });
                        setShowImageInput(false);
                      }
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste room/flat image URL..."
                  className="flex-1 rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleSendImage}
                  className="rounded-xl bg-charcoal-900 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  Send URL
                </button>
              </div>
            )}

            {/* Chat Input Box */}
            <form onSubmit={handleSendText} className="border-t border-cream-200 p-4 flex items-center gap-2.5 bg-white">
              <button
                type="button"
                onClick={() => setShowImageInput((s) => !s)}
                aria-label="Share image"
                className="rounded-xl border border-cream-300 p-2.5 text-charcoal-600 hover:bg-cream-100"
              >
                <ImageIcon className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleSendVoiceNote}
                aria-label="Record voice note"
                className={`rounded-xl border p-2.5 transition ${
                  recordingVoice
                    ? 'border-coral-500 bg-coral-500 text-white animate-pulse'
                    : 'border-cream-300 text-charcoal-600 hover:bg-cream-100'
                }`}
              >
                <Mic className="h-4 w-4" />
              </button>

              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={
                  recordingVoice
                    ? 'Recording voice note... click Mic button again to send!'
                    : `Message ${activePartner.fullName.split(' ')[0]}...`
                }
                className="flex-1 rounded-2xl border border-cream-300 bg-cream-50/60 px-4 py-2.5 text-xs font-medium focus:border-lavender-500 focus:bg-white focus:outline-none"
              />

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-lavender-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-lavender-700 transition"
              >
                <span>Send</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </>
        ) : (
          <div className="p-12 text-center text-xs text-charcoal-600">
            Select a matched roommate on the left or Like someone in Discover to start chatting!
          </div>
        )}
      </div>

      {/* IN-APP LIVE VIDEO CALL MODAL */}
      {activePartner && (
        <LightDismissDialog
          open={videoCallOpen}
          onClose={handleEndVideoCall}
          title={`Roomie Live Video Call with ${activePartner.fullName}`}
          subtitle={`${activePartner.preferredLocality}, ${activePartner.currentCity} • Protected In-App Video Room`}
          maxWidthClass="max-w-3xl"
        >
          <div className="space-y-4">
            {/* Main Video Stage */}
            <div className="relative h-80 sm:h-96 w-full rounded-3xl overflow-hidden bg-charcoal-900 border border-charcoal-800 shadow-xl">
              <img
                src={
                  showingRoomTour
                    ? 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1100&q=80'
                    : activePartner.photos[0]
                }
                alt={activePartner.fullName}
                className="h-full w-full object-cover opacity-95 transition-all duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/85 via-transparent to-charcoal-900/40" />

              {/* Top Call Status Pill */}
              <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-charcoal-900/80 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Live • {formatCallTime(callSeconds)}</span>
                <span className="text-cream-200">
                  • {showingRoomTour ? 'Showing Flat / Living Room Tour' : 'Face-to-Face Intro'}
                </span>
              </div>

              {/* Partner Identity & Speaking Caption */}
              <div className="absolute bottom-4 left-4 max-w-xs sm:max-w-md rounded-2xl bg-charcoal-900/80 p-3 text-white backdrop-blur-md space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold">{activePartner.fullName}</span>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    Verified Roommate
                  </span>
                </div>
                <p className="text-xs text-cream-100">
                  {showingRoomTour
                    ? '“Here is the sunlit living room and balcony — kitchen is right on the left!”'
                    : `“Hey ${currentUser.fullName.split(' ')[0]}! Great to meet you on video. Let’s chat about move-in dates and house routines!”`}
                </p>
              </div>

              {/* Picture-in-Picture (Your Local Webcam or Avatar) */}
              <div className="absolute bottom-4 right-4 h-32 w-24 sm:h-36 sm:w-28 rounded-2xl overflow-hidden border-2 border-white/80 bg-charcoal-800 shadow-2xl">
                {camEnabled && hasCameraStream ? (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : camEnabled ? (
                  <img
                    src={currentUser.photos[0]}
                    alt={currentUser.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-charcoal-900 text-cream-200 p-2 text-center">
                    <VideoOff className="h-5 w-5 text-coral-400 mb-1" />
                    <span className="text-[10px] font-bold">Camera Off</span>
                  </div>
                )}
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-charcoal-900/80 px-1.5 py-0.5 text-[9px] font-bold text-white">
                  You {!micEnabled ? '(Muted)' : ''}
                </span>
              </div>
            </div>

            {/* Interactive Video Call Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-100 p-3.5 border border-cream-200">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    micEnabled
                      ? 'bg-white text-charcoal-900 border border-cream-300 hover:bg-cream-50'
                      : 'bg-coral-500 text-white'
                  }`}
                >
                  {micEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  <span>{micEnabled ? 'Mute Mic' : 'Unmute Mic'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCam}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    camEnabled
                      ? 'bg-white text-charcoal-900 border border-cream-300 hover:bg-cream-50'
                      : 'bg-coral-500 text-white'
                  }`}
                >
                  {camEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  <span>{camEnabled ? 'Camera On' : 'Camera Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowingRoomTour((s) => !s)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    showingRoomTour
                      ? 'bg-lavender-600 text-white'
                      : 'bg-white text-lavender-700 border border-lavender-200 hover:bg-lavender-50'
                  }`}
                >
                  <Home className="h-4 w-4" />
                  <span>{showingRoomTour ? 'Back to Face View' : 'View Flat / Room Tour'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleEndVideoCall}
                className="inline-flex items-center gap-1.5 rounded-xl bg-coral-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-coral-700 transition"
              >
                <PhoneOff className="h-4 w-4" />
                <span>End Call</span>
              </button>
            </div>
          </div>
        </LightDismissDialog>
      )}
    </div>
  );
};
