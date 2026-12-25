import { FOOTER_LINKS } from '@/lib/navigation';

export default function Footer() {
  return (
    <footer className="ed-footer" data-theme-zone="ink" data-rail-theme="dark">
      <div className="ed-frame">
        <div className="ed-colophon-bar">
          <span>© {new Date().getFullYear()} SMARTWORKLAB · PARK JUIM</span>
          <nav className="ed-footer-nav" aria-label="하단 메뉴">
            {FOOTER_LINKS.map((link) => (
              <a href={`/#${link.id}`} key={link.id}>
                {link.label}
              </a>
            ))}
          </nav>
          <a href="#intro" style={{ color: '#F7F5F0' }}>
            BACK TO TOP ↑
          </a>
        </div>
      </div>

      <div className="ed-giant-watermark" aria-hidden="true">
        SMARTWORKLAB
      </div>
    </footer>
  );
}
