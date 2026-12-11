import React, { useState } from 'react';
import {
  Send,
  Image as ImageIcon,
  Mic,
  Coffee,
  ShieldCheck,
  MessageCircle,
  UserX,
  Flag,
  Play,
  CheckCheck,
  Landmark,
  Upload,
} from 'lucide-react';
import { ChatMessage, Conversation, UserProfile } from '../types/roomie';
import { readAndCompressImageFile } from '../lib/imageUpload';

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

const CONVERSATION_STARTERS = [
  'How do you prefer splitting monthly groceries and cooking essentials?',
  'What does a clean kitchen look like to you after dinner?',
  'How much advance notice works best before having friends or guests over?',
  'Are you free to grab a quick coffee nearby this weekend to chat?',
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
  const [imageUrl, setImageUrl] = useState('');
  const [recordingVoice, setRecordingVoice] = useState(false);

  const activeConv =
    conversations.find((c) => c.partnerId === activePartnerId) || conversations[0] || null;
  const activePartner = activeConv
    ? allProfiles.find((p) => p.id === activeConv.partnerId) || null
    : null;

  const handleScheduleCafeMeet = () => {
    if (!activePartner) return;
    onSendMessage(activePartner.id, {
      senderId: currentUser.id,
      type: 'meeting_invite',
      content: `Suggested catching up over coffee at a public cafe in ${activePartner.preferredLocality.split('/')[0].trim()} this weekend.`,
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
    setImageUrl('');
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
      content: 'Voice note (0:18) — Shared my move-in dates and daily schedule.',
      voiceDurationSec: 18,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[72vh]">
      {/* Left Sidebar: Matches & Conversations */}
      <div className="lg:col-span-4 rounded-3xl border border-cream-200 bg-white p-4 shadow-soft flex flex-col justify-between">
        <div className="space-y-4">
          <div className="px-2 pt-1">
            <h2 className="text-lg font-extrabold text-charcoal-900">Messages</h2>
            <p className="text-xs text-charcoal-600">
              Chat directly with people you matched with. Share details at your own pace.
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
                      {lastMsg ? lastMsg.content : 'Matched — say hi!'}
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

        {/* Friendly Meetup Reminder */}
        <div className="mt-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3 text-[11px] text-emerald-900 space-y-1">
          <p className="font-bold flex items-center gap-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Safe Meetup Reminder
          </p>
          <p>
            Meet at a busy public cafe first before visiting a flat or paying any security deposit.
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
                  onClick={handleScheduleCafeMeet}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cream-100 border border-cream-300 px-3 py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-200 transition"
                >
                  <Coffee className="h-3.5 w-3.5 text-coral-500" />
                  Suggest Coffee Meetup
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
                        msg.type === 'meeting_invite' || msg.type === 'call_invite'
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

            {/* Quick Conversation Starters */}
            <div className="border-t border-cream-200 bg-cream-50/70 px-4 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-charcoal-700 mb-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-lavender-600" />
                <span>Quick questions to break the ice:</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {CONVERSATION_STARTERS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setMessageText(prompt)}
                    className="shrink-0 rounded-full border border-cream-300 bg-white px-3 py-1 text-[11px] font-semibold text-charcoal-700 hover:border-lavender-500 hover:text-lavender-700 transition"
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
    </div>
  );
};
