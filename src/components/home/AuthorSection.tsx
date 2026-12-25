import { ExternalLink, Globe, Mail, MapPin } from 'lucide-react';
import { GitHubIcon } from '@/components/icons/BrandIcons';
import { siteConfig, type SocialLinkConfig } from '@/config/site';

function SocialIcon({ icon }: { icon: SocialLinkConfig['icon'] }) {
  if (icon === 'github') return <GitHubIcon className="h-4 w-4" />;
  if (icon === 'mail') return <Mail className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
}

export function AuthorSection() {
  const { author } = siteConfig;

  return (
    <section id="tac-gia" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-10">
        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="flex flex-col items-start gap-4 md:col-span-4">
            {author.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={author.avatarUrl}
                alt={author.name}
                className="h-24 w-24 rounded-3xl object-cover ring-2 ring-accent/40"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-lime-300 via-lime-400 to-lime-600 text-3xl font-extrabold tracking-tight text-lime-950 shadow-md shadow-lime-900/10">
                {author.initials}
              </div>
            )}

            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-text">
                Người xây dựng
              </p>
              <h2 className="mt-1 text-2xl font-bold text-ink">{author.name}</h2>
              <p className="text-sm font-medium text-ink-muted">{author.role}</p>
              {author.location ? (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-ink-subtle">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  {author.location}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-5 md:col-span-8">
            <p className="text-base leading-relaxed text-ink-muted">{author.bio}</p>

            <div className="flex flex-wrap gap-2">
              {author.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent-text"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {author.socials.map((social) => (
                <a
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full border border-line-strong bg-canvas px-4 py-2 text-sm font-medium text-ink transition-all hover:border-accent hover:bg-accent-soft hover:text-accent-text"
                >
                  <SocialIcon icon={social.icon} />
                  <span>{social.handle}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-ink-subtle transition-colors group-hover:text-accent-text" />
                </a>
              ))}
            </div>

            <p className="text-xs text-ink-subtle">
              Bạn có thể cập nhật tên, ảnh đại diện, giới thiệu và liên kết cá nhân tại tệp{' '}
              <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-ink">
                src/config/site.ts
              </code>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
