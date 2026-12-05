export const platforms = {
  facebook: ['Facebook', ['facebook.com', 'fb.com']],
  instagram: ['Instagram', ['instagram.com']],
  tiktok: ['TikTok', ['tiktok.com']],
  x: ['X', ['x.com', 'twitter.com']],
  youtube: ['YouTube', ['youtube.com', 'youtu.be']],
  github: ['GitHub', ['github.com']],
  linkedin: ['LinkedIn', ['linkedin.com']],
  discord: ['Discord', ['discord.com', 'discord.gg']],
  telegram: ['Telegram', ['t.me', 'telegram.me']],
  whatsapp: ['WhatsApp', ['wa.me', 'whatsapp.com']],
  messenger: ['Messenger', ['m.me', 'messenger.com']],
  twitch: ['Twitch', ['twitch.tv']],
  spotify: ['Spotify', ['spotify.com']],
  reddit: ['Reddit', ['reddit.com']],
  pinterest: ['Pinterest', ['pinterest.com', 'pin.it']],
  snapchat: ['Snapchat', ['snapchat.com']],
  threads: ['Threads', ['threads.net', 'threads.com']],
  email: ['Email', []],
  phone: ['Phone', []],
  custom: ['Custom', []]
}

export function detectPlatform(url) {
  const v = url.trim().toLowerCase()
  if (v.startsWith('mailto:')) return 'email'
  if (v.startsWith('tel:')) return 'phone'
  try {
    const host = new URL(v).hostname
    const hit = Object.entries(platforms).find(([, [, hosts]]) =>
      hosts.some(h => host === h || host.endsWith('.' + h)))
    return hit ? hit[0] : null
  } catch { return null }
}
