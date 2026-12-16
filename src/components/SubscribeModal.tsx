import { useState, type FormEvent } from 'react';
import { Bell, Check, Copy, Mail, Rss, Webhook, X } from 'lucide-react';

interface SubscribeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ChannelTab = 'email' | 'webhook' | 'rss';

export function SubscribeModal({ isOpen, onClose }: SubscribeModalProps) {
  const [tab, setTab] = useState<ChannelTab>('email');
  const [email, setEmail] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookKind, setWebhookKind] = useState<'discord' | 'slack'>('discord');
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [copiedRss, setCopiedRss] = useState(false);

  if (!isOpen) return null;

  const rssUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/status/feed.rss`
      : 'https://status.penpro.app/feed.rss';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (tab === 'email' && email.trim()) {
      setSubmittedMsg(`Subscribed ${email.trim()} to PenPro incident & maintenance alerts.`);
      setEmail('');
    } else if (tab === 'webhook' && webhookUrl.trim()) {
      setSubmittedMsg(
        `${webhookKind === 'discord' ? 'Discord' : 'Slack'} webhook registered for real-time state transitions.`
      );
      setWebhookUrl('');
    }
  };

  const handleCopyRss = async () => {
    try {
      await navigator.clipboard.writeText(rssUrl);
      setCopiedRss(true);
      setTimeout(() => setCopiedRss(false), 2000);
    } catch {
      setCopiedRss(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscribe-modal-title"
    >
      <div className="w-full max-w-md bg-[#181B1F] border border-[#2C3235] rounded-[4px] shadow-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#2C3235] flex items-center justify-between bg-[#1A1D23]">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#5794F2]" />
            <h2
              id="subscribe-modal-title"
              className="text-[14px] font-semibold text-[#F0F2F5]"
            >
              Subscribe to PenPro Status Updates
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-[#8E8E9E] hover:text-[#F0F2F5] p-1 rounded-[3px] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Channel Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-[#111217] border border-[#2C3235] p-1 rounded-[4px]">
            <TabButton
              active={tab === 'email'}
              onClick={() => {
                setTab('email');
                setSubmittedMsg(null);
              }}
              icon={<Mail className="w-3.5 h-3.5" />}
              label="Email"
            />
            <TabButton
              active={tab === 'webhook'}
              onClick={() => {
                setTab('webhook');
                setSubmittedMsg(null);
              }}
              icon={<Webhook className="w-3.5 h-3.5" />}
              label="Webhook"
            />
            <TabButton
              active={tab === 'rss'}
              onClick={() => {
                setTab('rss');
                setSubmittedMsg(null);
              }}
              icon={<Rss className="w-3.5 h-3.5" />}
              label="RSS"
            />
          </div>

          {tab === 'email' && (
            <form onSubmit={handleSubmit} className="space-y-3">
              <p className="text-[12px] text-[#8E8E9E]">
                Receive notifications when PenPro creates, updates, or resolves an incident.
              </p>
              <div>
                <label className="block text-[11px] font-medium text-[#CCCCDC] mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pendik-ops@penpro.ac.id"
                  className="w-full px-3 py-2 text-[13px] bg-[#111217] border border-[#2C3235] rounded-[4px] text-[#F0F2F5] placeholder-[#6E7180] focus:outline-none focus:border-[#5794F2]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-[4px] bg-[#5794F2] hover:bg-[#4A85E0] text-[#111217] font-semibold text-[12px] transition-colors cursor-pointer"
              >
                Subscribe via Email
              </button>
            </form>
          )}

          {tab === 'webhook' && (
            <form onSubmit={handleSubmit} className="space-y-3">
              <p className="text-[12px] text-[#8E8E9E]">
                Stream component state transitions directly to a Discord or Slack channel.
              </p>
              <div className="flex gap-2">
                {(['discord', 'slack'] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setWebhookKind(kind)}
                    className={`flex-1 py-1.5 text-[12px] font-medium rounded-[4px] border capitalize cursor-pointer ${
                      webhookKind === kind
                        ? 'bg-[#22262C] border-[#5794F2] text-[#F0F2F5]'
                        : 'bg-[#111217] border-[#2C3235] text-[#8E8E9E]'
                    }`}
                  >
                    {kind}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#CCCCDC] mb-1">
                  Webhook URL
                </label>
                <input
                  type="url"
                  required
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder={
                    webhookKind === 'discord'
                      ? 'https://discord.com/api/webhooks/...'
                      : 'https://hooks.slack.com/services/...'
                  }
                  className="w-full px-3 py-2 text-[12px] font-mono-tabular bg-[#111217] border border-[#2C3235] rounded-[4px] text-[#F0F2F5] placeholder-[#6E7180] focus:outline-none focus:border-[#5794F2]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-[4px] bg-[#5794F2] hover:bg-[#4A85E0] text-[#111217] font-semibold text-[12px] transition-colors cursor-pointer"
              >
                Register Webhook
              </button>
            </form>
          )}

          {tab === 'rss' && (
            <div className="space-y-3">
              <p className="text-[12px] text-[#8E8E9E]">
                Subscribe to the Atom/RSS incident feed in any feed reader or monitoring bot.
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={rssUrl}
                  className="flex-1 px-3 py-2 text-[12px] font-mono-tabular bg-[#111217] border border-[#2C3235] rounded-[4px] text-[#CCCCDC]"
                />
                <button
                  type="button"
                  onClick={handleCopyRss}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] bg-[#22262C] hover:bg-[#2C3235] border border-[#2C3235] text-[12px] text-[#F0F2F5] cursor-pointer"
                >
                  {copiedRss ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#73BF69]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {submittedMsg && (
            <div className="p-2.5 rounded-[4px] bg-[#73BF69]/12 border border-[#73BF69]/40 text-[12px] text-[#73BF69]">
              {submittedMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-[3px] text-[12px] font-medium transition-colors cursor-pointer ${
        active
          ? 'bg-[#2C3235] text-[#F0F2F5]'
          : 'text-[#8E8E9E] hover:text-[#CCCCDC]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
