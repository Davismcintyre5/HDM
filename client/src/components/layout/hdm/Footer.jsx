import { Link } from 'react-router-dom';
import {
  HiArrowRight,
  HiGlobeAlt,
  HiLocationMarker,
  HiMail,
  HiPhone,
} from 'react-icons/hi';
import {
  FaDiscord,
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaStackOverflow,
  FaTwitter,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa';
import { useHdm } from '../../../context/HdmContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/apps', label: 'Apps' },
  { to: '/projects', label: 'Projects' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/reviews', label: 'Client reviews' },
  { to: '/review', label: 'Leave a review' },
  { to: '/contact', label: 'Contact' },
];

const SOCIAL_LINKS = [
  { key: 'facebook', label: 'Facebook', Icon: FaFacebookF },
  { key: 'twitter', label: 'Twitter', Icon: FaTwitter },
  { key: 'instagram', label: 'Instagram', Icon: FaInstagram },
  { key: 'linkedin', label: 'LinkedIn', Icon: FaLinkedinIn },
  { key: 'github', label: 'GitHub', Icon: FaGithub },
  { key: 'youtube', label: 'YouTube', Icon: FaYoutube },
  { key: 'discord', label: 'Discord', Icon: FaDiscord },
  { key: 'stackoverflow', label: 'Stack Overflow', Icon: FaStackOverflow },
];

const webUrl = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';

  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};

export default function Footer() {
  const { company } = useHdm();
  const c = company || {};
  const socialLinks = SOCIAL_LINKS.flatMap(({ key, label, Icon }) => {
    const entry = c.social?.[key];
    const rawUrl = typeof entry === 'string' ? entry : entry?.url;
    const enabled = typeof entry === 'string' ? Boolean(rawUrl) : entry?.show !== false;
    const href = enabled ? webUrl(rawUrl) : '';
    return href ? [{ key, label, Icon, href }] : [];
  });
  const email = String(c.email || '').trim();
  const phone = String(c.phone || '').trim();
  const phoneHref = phone.replace(/[^\d+]/g, '');
  const whatsappNumber = String(c.whatsapp || '').replace(/\D/g, '');
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}${
      c.whatsappMessage ? `?text=${encodeURIComponent(c.whatsappMessage)}` : ''
    }`
    : '';
  const website = webUrl(c.website);
  const address = String(c.address || '').trim();
  const contactLinks = [
    email && {
      label: email,
      href: `mailto:${email}`,
      Icon: HiMail,
    },
    phoneHref && {
      label: phone,
      href: `tel:${phoneHref}`,
      Icon: HiPhone,
    },
    whatsappHref && {
      label: 'Chat on WhatsApp',
      href: whatsappHref,
      Icon: FaWhatsapp,
    },
    address && {
      label: address,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
      Icon: HiLocationMarker,
    },
    website && {
      label: website.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      href: website,
      Icon: HiGlobeAlt,
    },
  ].filter(Boolean);

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-white/10 bg-[#071326] text-slate-200">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[38rem] -translate-x-1/2 rounded-full bg-[var(--accent)]/10 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:gap-16 lg:px-8">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-lg font-bold text-white shadow-lg shadow-black/20">
              {(c.name || 'HDM').trim().charAt(0).toUpperCase()}
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              {c.name || 'HDM Technologies'}
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
            {c.tagline || 'Building digital solutions for Africa.'}
          </p>

          {socialLinks.length > 0 && (
            <nav aria-label="Social media" className="mt-6 flex flex-wrap gap-2">
              {socialLinks.map(({ key, label, Icon, href }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:bg-[var(--accent)]/15 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white">
            Explore
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
            {NAV_LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="text-sm text-slate-400 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white">
            Get in touch
          </h2>
          {contactLinks.length > 0 ? (
            <ul className="mt-5 space-y-3">
              {contactLinks.map(({ label, href, Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group inline-flex max-w-full items-start gap-3 text-sm text-slate-400 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span className="break-all">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-slate-500">
              Contact details will be available soon.
            </p>
          )}

          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Contact us <HiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {c.name || 'HDM Technologies'}. All rights reserved.
          </p>
          {website && (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-slate-300"
            >
              {website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
