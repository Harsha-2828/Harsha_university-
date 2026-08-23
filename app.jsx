// ============================================================
// APEX UNIVERSITY - React Navigation System
// Uses React (CDN) with full component architecture,
// custom hash-based router (simulating React Router),
// props, JSX, hooks, and event handling.
// ============================================================

const { useState, useEffect, useRef, useCallback } = React;

// ============================================================
// ROUTER CONTEXT (simulates React Router)
// ============================================================
const RouterContext = React.createContext(null);

function useRouter() {
  return React.useContext(RouterContext);
}

function Router({ children }) {
  const [currentPath, setCurrentPath] = useState(window.location.hash || '#/');

  useEffect(() => {
    const handleHashChange = () => setCurrentPath(window.location.hash || '#/');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((path) => {
    window.location.hash = path;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isActive = useCallback((path) => {
    if (path === '#/') return currentPath === '#/' || currentPath === '';
    return currentPath.startsWith(path);
  }, [currentPath]);

  return (
    <RouterContext.Provider value={{ currentPath, navigate, isActive }}>
      {children}
    </RouterContext.Provider>
  );
}

// ============================================================
// NAV CONFIG with dropdown items (props-driven)
// ============================================================
const NAV_CONFIG = [
  { label: 'Home', path: '#/', id: 'nav-home' },
  { label: 'About Us', path: '#/about', id: 'nav-about' },
  {
    label: 'Academics',
    path: '#/academics',
    id: 'nav-academics',
    dropdown: [
      { label: 'Undergraduate', path: '#/academics/undergraduate', icon: '🎓', id: 'dd-ug' },
      { label: 'Postgraduate', path: '#/academics/postgraduate', icon: '📚', id: 'dd-pg' },
      { label: 'PhD Programs', path: '#/academics/phd', icon: '🔬', id: 'dd-phd' },
    ],
  },
  {
    label: 'Admissions',
    path: '#/admissions',
    id: 'nav-admissions',
    dropdown: [
      { label: 'Eligibility', path: '#/admissions/eligibility', icon: '✅', id: 'dd-elig' },
      { label: 'Application Process', path: '#/admissions/apply', icon: '📝', id: 'dd-apply' },
      { label: 'Important Dates', path: '#/admissions/dates', icon: '📅', id: 'dd-dates' },
    ],
  },
  {
    label: 'Research',
    path: '#/research',
    id: 'nav-research',
    dropdown: [
      { label: 'Research Areas', path: '#/research/areas', icon: '🧪', id: 'dd-areas' },
      { label: 'Publications', path: '#/research/publications', icon: '📄', id: 'dd-pubs' },
    ],
  },
  { label: 'Campus Life', path: '#/campus', id: 'nav-campus' },
  { label: 'Placements', path: '#/placements', id: 'nav-placements' },
  { label: 'Contact Us', path: '#/contact', id: 'nav-contact' },
];

// ============================================================
// DROPDOWN MENU COMPONENT
// Props: items, isOpen, onItemClick
// ============================================================
function DropdownMenu({ items, isOpen, onItemClick }) {
  return (
    <div className={`dropdown`} role="menu" aria-hidden={!isOpen}>
      {items.map((item) => (
        <button
          key={item.id}
          id={item.id}
          className="dropdown-item"
          role="menuitem"
          onClick={() => onItemClick(item.path)}
        >
          <span className="item-icon">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </div>
  );
}

// ============================================================
// NAV ITEM COMPONENT
// Props: config, isActive, onNavigate
// ============================================================
function NavItem({ config, isActive, onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const itemRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (itemRef.current && !itemRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClick = () => {
    if (config.dropdown) {
      setIsOpen((prev) => !prev);
    } else {
      onNavigate(config.path);
    }
  };

  const handleDropdownItemClick = (path) => {
    onNavigate(path);
    setIsOpen(false);
  };

  return (
    <li
      className={`nav-item ${isOpen ? 'open' : ''}`}
      ref={itemRef}
      onMouseEnter={() => config.dropdown && setIsOpen(true)}
      onMouseLeave={() => config.dropdown && setIsOpen(false)}
    >
      <button
        id={config.id}
        className={`nav-link ${isActive ? 'active' : ''}`}
        onClick={handleClick}
        aria-haspopup={config.dropdown ? 'true' : undefined}
        aria-expanded={config.dropdown ? isOpen : undefined}
      >
        {config.label}
        {config.dropdown && <span className="chevron">▾</span>}
      </button>

      {config.dropdown && (
        <DropdownMenu
          items={config.dropdown}
          isOpen={isOpen}
          onItemClick={handleDropdownItemClick}
        />
      )}
    </li>
  );
}

// ============================================================
// MOBILE NAV ITEM COMPONENT
// Props: config, currentPath, onNavigate, isActive
// ============================================================
function MobileNavItem({ config, onNavigate, isActive }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = () => {
    if (config.dropdown) {
      setIsExpanded((prev) => !prev);
    } else {
      onNavigate(config.path);
    }
  };

  return (
    <div>
      <button
        className={`mobile-nav-link ${isActive ? 'active' : ''}`}
        onClick={handleClick}
        aria-expanded={config.dropdown ? isExpanded : undefined}
      >
        {config.label}
        {config.dropdown && (
          <span style={{ fontSize: '0.7rem', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>▾</span>
        )}
      </button>
      {config.dropdown && isExpanded && (
        <div className="mobile-dropdown">
          {config.dropdown.map((item) => (
            <button
              key={item.id}
              className="mobile-dropdown-item"
              onClick={() => onNavigate(item.path)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// NAVBAR COMPONENT
// ============================================================
function Navbar() {
  const { navigate, isActive, currentPath } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [currentPath]);

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} role="navigation" aria-label="Main navigation">
        {/* Logo */}
        <button className="nav-logo" id="nav-logo" onClick={() => navigate('#/')} aria-label="Harsha University home">
          <div className="nav-logo-icon">A</div>
          <div className="nav-logo-text">
            <span>Harsha University</span>
            <span>Est. 1952 · Excellence in Education</span>
          </div>
        </button>

        {/* Desktop Links */}
        <ul className="nav-links" role="menubar">
          {NAV_CONFIG.map((item) => (
            <NavItem
              key={item.id}
              config={item}
              isActive={isActive(item.path)}
              onNavigate={navigate}
            />
          ))}
        </ul>

        {/* Hamburger */}
        <button
          id="hamburger-btn"
          className={`hamburger ${mobileOpen ? 'open' : ''}`}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle mobile menu"
          aria-expanded={mobileOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </nav>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileOpen ? 'open' : ''}`} role="navigation" aria-label="Mobile navigation">
        {NAV_CONFIG.map((item) => (
          <MobileNavItem
            key={item.id}
            config={item}
            onNavigate={navigate}
            isActive={isActive(item.path)}
          />
        ))}
      </div>
    </>
  );
}

// ============================================================
// FOOTER COMPONENT
// ============================================================
function Footer() {
  const { navigate } = useRouter();
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="logo-text">🏛️ Harsha University</div>
          <div style={{ color: 'var(--gold-light)', fontSize: '0.72rem', letterSpacing: '2px', textTransform: 'uppercase', marginTop: '2px' }}>
            Ranked #1 in Research Excellence
          </div>
          <p className="tagline">
            Shaping future leaders through world-class education, cutting-edge research, and a vibrant campus experience since 1952.
          </p>
          <div className="social-links">
            {['🐦','💼','📘','📸','▶️'].map((icon, i) => (
              <button key={i} className="social-btn" aria-label={`Social link ${i+1}`}>{icon}</button>
            ))}
          </div>
        </div>
        <div className="footer-col">
          <h4>Academics</h4>
          <ul>
            {['Undergraduate Programs','Postgraduate Programs','PhD Programs','Online Courses','Faculty Directory'].map(l => (
              <li key={l} onClick={() => navigate('#/academics')}>{l}</li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            {[['About Us','#/about'],['Admissions','#/admissions'],['Research','#/research'],['Campus Life','#/campus'],['Placements','#/placements']].map(([l,p]) => (
              <li key={l} onClick={() => navigate(p)}>{l}</li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h4>Contact</h4>
          <ul>
            <li>📍 123 University Ave, Knowledge City</li>
            <li>📞 +1 (800) APEX-UNI</li>
            <li>📧 info@apexuniversity.edu</li>
            <li>🕘 Mon–Fri: 9AM – 5PM</li>
          </ul>
        </div>
      </div>
      <hr className="footer-divider" />
      <div className="footer-bottom">
        <span>© 2025 Harsha University. All rights reserved.</span>
        <span>
          <a href="#">Privacy Policy</a> · <a href="#">Terms of Use</a> · <a href="#">Accessibility</a>
        </span>
      </div>
    </footer>
  );
}

// ============================================================
// PAGE: HOME
// ============================================================
function HomePage() {
  const { navigate } = useRouter();
  const cards = [
    { icon: '🎓', title: 'World-Class Faculty', desc: 'Over 500 distinguished professors and researchers from 60+ countries shaping the next generation.' },
    { icon: '🔬', title: 'Research Excellence', desc: 'More than 300 active research projects annually, with $150M+ in funded grants and partnerships.' },
    { icon: '🌍', title: 'Global Network', desc: 'Partnerships with 200+ universities worldwide and a thriving alumni network of 120,000+ professionals.' },
    { icon: '💼', title: '98% Placement Rate', desc: 'Our graduates are sought by top Fortune 500 companies, startups, and government organizations.' },
    { icon: '🏆', title: 'Award Winning', desc: 'Ranked among the top 50 universities globally, with consistent recognition for academic excellence.' },
    { icon: '🌱', title: 'Sustainable Campus', desc: 'A LEED-certified green campus with solar energy, zero-waste initiatives, and urban biodiversity zones.' },
  ];

  return (
    <div className="page-wrapper">
      {/* Hero */}
      <section className="hero" aria-label="Hero section">
        <div className="hero-bg-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
        <div className="hero-grid"></div>
        <div className="hero-content">
          <div className="hero-badge">🏛️ Ranked #1 in Research — QS World Rankings 2025</div>
          <h1>
            Shape Your Future at<br />
            <span className="highlight">Harsha University</span>
          </h1>
          <p className="hero-subtitle">
            A premier institution blending academic rigor with innovation. Join 25,000+ students across 150+ programs and discover your potential.
          </p>
          <div className="hero-actions">
            <button id="cta-apply" className="btn-primary" onClick={() => navigate('#/admissions')}>
              Apply Now →
            </button>
            <button id="cta-explore" className="btn-secondary" onClick={() => navigate('#/academics')}>
              Explore Programs
            </button>
          </div>
        </div>
        <div className="scroll-indicator">Scroll</div>
      </section>

      {/* Stats Bar */}
      <div className="stats-bar">
        {[
          { value: '25K+', label: 'Students Enrolled' },
          { value: '500+', label: 'Expert Faculty' },
          { value: '150+', label: 'Programs Offered' },
          { value: '98%', label: 'Placement Rate' },
          { value: '72', label: 'Years of Excellence' },
        ].map((s) => (
          <div key={s.label} className="stat-item">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Why Apex */}
      <section className="section">
        <div className="section-inner">
          <div className="section-header">
            <span className="section-eyebrow">Why Choose Us</span>
            <h2 className="section-title">Excellence in Every Dimension</h2>
            <p className="section-desc">
              From world-class faculty to vibrant campus life, Harsha University delivers an unmatched educational experience.
            </p>
          </div>
          <div className="cards-grid">
            {cards.map((c, i) => (
              <div key={i} className={`card animate-in`}>
                <div className="card-icon">{c.icon}</div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// PAGE: ABOUT US
// ============================================================
function AboutPage() {
  const { navigate } = useRouter();
  const faculty = [
    { avatar: '👩‍🏫', name: 'Dr. Amelia Watson', role: 'Dean of Sciences', dept: 'Sciences' },
    { avatar: '👨‍💻', name: 'Prof. Ravi Kumar', role: 'HOD Computer Science', dept: 'Engineering' },
    { avatar: '👩‍🔬', name: 'Dr. Sarah Lin', role: 'Research Director', dept: 'Research' },
    { avatar: '👨‍⚕️', name: 'Prof. James Okafor', role: 'Dean of Medicine', dept: 'Medicine' },
    { avatar: '👩‍💼', name: 'Dr. Priya Sharma', role: 'Provost & VP', dept: 'Administration' },
    { avatar: '👨‍🎨', name: 'Prof. Leo Martinez', role: 'Dean of Fine Arts', dept: 'Arts' },
  ];

  return (
    <div className="page-wrapper">
      <div className="page-hero">
        <div className="page-hero-content">
          <div className="page-hero-badge">🏛️ Since 1952</div>
          <h1>About Harsha University</h1>
          <p>A legacy of excellence, innovation, and global impact spanning over seven decades.</p>
          <div className="breadcrumb">
            <span onClick={() => navigate('#/')}>Home</span>
            <span className="sep">›</span>
            <span className="current">About Us</span>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          <div className="about-grid">
            <div className="about-image-placeholder">
              <span className="about-image-emoji">🏛️</span>
              <span className="about-image-label">Historic Main Campus Building</span>
            </div>
            <div className="about-text">
              <span className="section-eyebrow">Our Story</span>
              <h2>A Legacy Built on Knowledge</h2>
              <p>Founded in 1952, Harsha University has grown from a small liberal arts college to one of the world's most respected research universities. Our journey is defined by an unwavering commitment to academic excellence and social responsibility.</p>
              <p>Today, with 25,000+ students, 500+ faculty members, and partnerships across 60 countries, Harsha University stands as a beacon of intellectual achievement and cultural diversity.</p>
              <ul className="values-list">
                <li>Academic excellence and intellectual curiosity</li>
                <li>Diversity, equity, and inclusion</li>
                <li>Ethical leadership and civic responsibility</li>
                <li>Innovation and entrepreneurship</li>
                <li>Sustainability and global citizenship</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-inner">
          <div className="section-header">
            <span className="section-eyebrow">Leadership</span>
            <h2 className="section-title">Distinguished Faculty</h2>
            <p className="section-desc">Meet the brilliant minds leading research and shaping the next generation.</p>
          </div>
          <div className="faculty-grid">
            {faculty.map((f, i) => (
              <div key={i} className="faculty-card animate-in">
                <div className="faculty-avatar">{f.avatar}</div>
                <h4>{f.name}</h4>
                <p>{f.role}</p>
                <span className="dept-tag">{f.dept}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// SHARED: Program Card Component
// Props: level, title, description, duration, intake
// ============================================================
function ProgramCard({ level, title, description, duration, intake }) {
  return (
    <div className="program-card">
      <div className="program-card-header">
        <span className="level-badge">{level}</span>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="program-card-footer">
        <div className="program-meta">
          Duration: <strong>{duration}</strong> &nbsp;|&nbsp; Intake: <strong>{intake}</strong>
        </div>
        <button className="btn-link">Learn More →</button>
      </div>
    </div>
  );
}

// ============================================================
// PAGE: ACADEMICS
// ============================================================
function AcademicsPage({ subPath }) {
  const { navigate } = useRouter();

  const tabs = [
    { label: 'Overview', path: '#/academics' },
    { label: 'Undergraduate', path: '#/academics/undergraduate' },
    { label: 'Postgraduate', path: '#/academics/postgraduate' },
    { label: 'PhD Programs', path: '#/academics/phd' },
  ];

  const ugPrograms = [
    { level: 'B.Tech', title: 'Computer Science & Engineering', description: 'Learn algorithms, AI, software engineering, and systems design in one of the top-ranked CS programs globally.', duration: '4 Years', intake: '120 seats' },
    { level: 'B.Sc', title: 'Physics & Mathematics', description: 'A rigorous double major exploring classical and quantum physics alongside pure and applied mathematics.', duration: '3 Years', intake: '60 seats' },
    { level: 'B.Com', title: 'Business Administration', description: 'Develop strategic thinking, financial acumen, and leadership skills through real-world case studies and internships.', duration: '3 Years', intake: '90 seats' },
    { level: 'B.A', title: 'Humanities & Social Sciences', description: 'Interdisciplinary study of history, philosophy, sociology, and political science to understand the human condition.', duration: '3 Years', intake: '75 seats' },
    { level: 'B.Arch', title: 'Architecture & Urban Design', description: 'Studio-based learning in sustainable design, urban planning, and architectural history with global study tours.', duration: '5 Years', intake: '40 seats' },
    { level: 'B.Tech', title: 'Electrical & Electronics Engg.', description: 'Covers circuits, embedded systems, power electronics, and renewable energy solutions for a sustainable future.', duration: '4 Years', intake: '100 seats' },
  ];

  const pgPrograms = [
    { level: 'M.Tech', title: 'Artificial Intelligence & ML', description: 'Advanced study in deep learning, NLP, computer vision, and AI ethics with industry collaborations.', duration: '2 Years', intake: '60 seats' },
    { level: 'MBA', title: 'Business Administration', description: 'Executive-focused curriculum with specializations in Finance, Marketing, HR, and Supply Chain Management.', duration: '2 Years', intake: '80 seats' },
    { level: 'M.Sc', title: 'Data Science & Analytics', description: 'From statistical modeling to big data infrastructure — master the tools powering modern business intelligence.', duration: '2 Years', intake: '50 seats' },
    { level: 'M.A', title: 'International Relations', description: 'Explore global governance, diplomacy, conflict resolution, and international law through expert-led seminars.', duration: '2 Years', intake: '45 seats' },
  ];

  const phdPrograms = [
    { level: 'Ph.D', title: 'Computer Science', description: 'Pursue original research in systems, theory, AI, or security. Fully funded positions with stipend available.', duration: '3–5 Years', intake: '25 seats' },
    { level: 'Ph.D', title: 'Biotechnology & Life Sciences', description: 'Collaborate with leading labs on genomics, protein engineering, drug discovery, and CRISPR research.', duration: '4–6 Years', intake: '20 seats' },
    { level: 'Ph.D', title: 'Economics & Public Policy', description: 'Apply economic theory and empirical methods to study labor markets, inequality, and policy interventions.', duration: '4–5 Years', intake: '15 seats' },
    { level: 'Ph.D', title: 'Physics & Materials Science', description: 'From condensed matter to nanomaterials — work at the frontier of quantum technologies and material innovation.', duration: '4–6 Years', intake: '18 seats' },
  ];

  const getContent = () => {
    if (subPath === '/undergraduate') return { programs: ugPrograms, title: 'Undergraduate Programs', badge: '🎓', desc: 'Foundation degrees designed to build deep expertise and critical thinking.' };
    if (subPath === '/postgraduate') return { programs: pgPrograms, title: 'Postgraduate Programs', badge: '📚', desc: 'Advanced study for professionals and scholars seeking to deepen their expertise.' };
    if (subPath === '/phd') return { programs: phdPrograms, title: 'PhD Programs', badge: '🔬', desc: 'World-class doctoral programs designed for aspiring researchers and academics.' };
    return null;
  };

  const content = getContent();

  return (
    <div className="page-wrapper">
      <div className="page-hero">
        <div className="page-hero-content">
          <div className="page-hero-badge">📖 Academic Excellence</div>
          <h1>Academics</h1>
          <p>150+ programs across science, technology, humanities, and arts — designed for tomorrow's leaders.</p>
          <div className="breadcrumb">
            <span onClick={() => navigate('#/')}>Home</span>
            <span className="sep">›</span>
            <span className="current">Academics</span>
            {subPath && <><span className="sep">›</span><span className="current">{content?.title}</span></>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="page-tabs">
        <div className="page-tabs-inner">
          {tabs.map((t) => (
            <button
              key={t.path}
              className={'tab-btn' + ((subPath ? t.path === '#/academics' + subPath : t.path === '#/academics') ? ' active' : '')}
              onClick={() => navigate(t.path)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          {!content ? (
            <>
              <div className="section-header">
                <span className="section-eyebrow">Our Programs</span>
                <h2 className="section-title">Find Your Path</h2>
                <p className="section-desc">From foundational degrees to cutting-edge doctoral research, we offer programs to match every ambition.</p>
              </div>
              <div className="cards-grid">
                {[
                  { icon: '🎓', title: 'Undergraduate', desc: '50+ bachelor\'s programs across all faculties. Choose from single, double, or combined majors with flexible electives.', path: '#/academics/undergraduate' },
                  { icon: '📚', title: 'Postgraduate', desc: '60+ master\'s and MBA programs with industry collaborations, internship placements, and research opportunities.', path: '#/academics/postgraduate' },
                  { icon: '🔬', title: 'PhD Programs', desc: '40+ doctoral programs with full funding, stipend support, and access to state-of-the-art research facilities.', path: '#/academics/phd' },
                ].map((c) => (
                  <div key={c.title} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(c.path)}>
                    <div className="card-icon">{c.icon}</div>
                    <h3>{c.title}</h3>
                    <p>{c.desc}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="section-header">
                <span className="section-eyebrow">{content.badge} {content.title}</span>
                <h2 className="section-title">{content.title}</h2>
                <p className="section-desc">{content.desc}</p>
              </div>
              <div className="programs-grid">
                {content.programs.map((p, i) => (
                  <ProgramCard key={i} {...p} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// PAGE: ADMISSIONS
// ============================================================
function AdmissionsPage({ subPath }) {
  const { navigate } = useRouter();

  const tabs = [
    { label: 'Overview', path: '#/admissions' },
    { label: 'Eligibility', path: '#/admissions/eligibility' },
    { label: 'Application Process', path: '#/admissions/apply' },
    { label: 'Important Dates', path: '#/admissions/dates' },
  ];

  const renderContent = () => {
    if (subPath === '/eligibility') return (
      <div>
        <div className="section-header">
          <span className="section-eyebrow">✅ Requirements</span>
          <h2 className="section-title">Eligibility Criteria</h2>
          <p className="section-desc">Check if you qualify for your chosen program at Harsha University.</p>
        </div>
        <div className="cards-grid">
          {[
            { icon: '🎓', title: 'Undergraduate Eligibility', desc: '10+2 or equivalent with minimum 60% aggregate. Science programs require Physics, Chemistry, and Math/Biology. Competitive entrance exam scores required.' },
            { icon: '📚', title: 'Postgraduate Eligibility', desc: "Bachelor's degree with minimum 55% (50% for reserved categories). Relevant discipline preferred. Valid GATE/GRE/GMAT scores for technical programs." },
            { icon: '🔬', title: 'PhD Eligibility', desc: "Master's degree with minimum 60% in relevant field. Research proposal required. Qualifying entrance exam (APEX-PET) must be cleared." },
            { icon: '🌍', title: 'International Students', desc: 'Equivalency certificate from AIU. TOEFL (90+)/IELTS (6.5+) for non-English speaking countries. Valid passport and student visa mandatory.' },
          ].map((c) => <div key={c.title} className="card animate-in"><div className="card-icon">{c.icon}</div><h3>{c.title}</h3><p>{c.desc}</p></div>)}
        </div>
      </div>
    );

    if (subPath === '/apply') return (
      <div>
        <div className="section-header">
          <span className="section-eyebrow">📝 How to Apply</span>
          <h2 className="section-title">Application Process</h2>
          <p className="section-desc">A clear, step-by-step guide to submitting your application to Harsha University.</p>
        </div>
        <div className="timeline" style={{ marginTop: '2rem' }}>
          {[
            { step: 'Step 1', title: 'Create an Account', desc: 'Register on the Harsha University Admissions Portal with your email address and create your profile.' },
            { step: 'Step 2', title: 'Select Your Program', desc: 'Browse through our 150+ programs and select up to 3 programs in order of preference.' },
            { step: 'Step 3', title: 'Complete Application Form', desc: 'Fill in personal, academic, and professional details. Upload required documents including transcripts, ID, and photos.' },
            { step: 'Step 4', title: 'Pay Application Fee', desc: 'Pay the non-refundable application fee of ₹1,500 (domestic) or $50 (international) via online payment.' },
            { step: 'Step 5', title: 'Entrance Exam / Interview', desc: 'Eligible candidates will be invited for the APEX entrance test or personal interview (varies by program).' },
            { step: 'Step 6', title: 'Receive Offer Letter', desc: 'Successful applicants receive a conditional or unconditional offer letter via email within 4-6 weeks.' },
          ].map((t, i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-date">{t.step}</div>
              <div className="timeline-title">{t.title}</div>
              <div className="timeline-desc">{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    );

    if (subPath === '/dates') return (
      <div>
        <div className="section-header">
          <span className="section-eyebrow">📅 Key Deadlines</span>
          <h2 className="section-title">Important Dates 2025–26</h2>
          <p className="section-desc">Mark your calendar with these critical dates for the upcoming academic year.</p>
        </div>
        <div className="timeline" style={{ marginTop: '2rem' }}>
          {[
            { date: 'Jan 15, 2026', title: 'Application Portal Opens', desc: 'Online applications for UG, PG, and PhD programs open for the 2025–26 academic year.' },
            { date: 'Feb 28, 2026', title: 'Early Bird Deadline', desc: 'Applicants who apply by this date receive priority processing and scholarship consideration.' },
            { date: 'Mar 31, 2026', title: 'Regular Application Deadline', desc: 'Final deadline for all domestic applications. Late submissions will not be considered.' },
            { date: 'Apr 15, 2026', title: 'APEX Entrance Exam', desc: 'Written entrance exam for all shortlisted candidates held across 50+ cities nationwide.' },
            { date: 'May 10, 2026', title: 'Interview Rounds', desc: 'Personal interviews and group discussions for MBA, Law, and Design programs.' },
            { date: 'Jun 1, 2026', title: 'Offer Letters Dispatched', desc: 'Acceptance/rejection emails sent to all applicants. 10-day window to confirm enrollment.' },
            { date: 'Jul 15, 2026', title: 'Enrollment & Fee Payment', desc: 'Final confirmation of admission and payment of semester fees through the admissions portal.' },
            { date: 'Aug 1, 2026', title: 'Orientation & Classes Begin', desc: 'Welcome week orientation, hostel check-in, and commencement of the new academic session.' },
          ].map((t, i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-date">{t.date}</div>
              <div className="timeline-title">{t.title}</div>
              <div className="timeline-desc">{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    );

    // Overview
    return (
      <div>
        <div className="section-header">
          <span className="section-eyebrow">🎯 Join Us</span>
          <h2 className="section-title">Begin Your Journey</h2>
          <p className="section-desc">Everything you need to know about joining the Harsha University community.</p>
        </div>
        <div className="cards-grid">
          {[
            { icon: '✅', title: 'Check Eligibility', desc: 'Review program-specific requirements and ensure you meet the criteria before applying.', path: '#/admissions/eligibility' },
            { icon: '📝', title: 'Apply Online', desc: 'Our streamlined 6-step application process makes it easy to submit your application from anywhere.', path: '#/admissions/apply' },
            { icon: '📅', title: 'Key Dates', desc: 'Never miss a deadline. View the complete academic calendar for the 2025–26 admissions cycle.', path: '#/admissions/dates' },
          ].map((c) => (
            <div key={c.title} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(c.path)}>
              <div className="card-icon">{c.icon}</div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="page-wrapper">
      <div className="page-hero">
        <div className="page-hero-content">
          <div className="page-hero-badge">🎯 Admissions 2025–26</div>
          <h1>Admissions</h1>
          <p>Join a community of innovators, thinkers, and leaders from across the globe.</p>
          <div className="breadcrumb">
            <span onClick={() => navigate('#/')}>Home</span>
            <span className="sep">›</span>
            <span className="current">Admissions</span>
          </div>
        </div>
      </div>

      <div className="page-tabs">
        <div className="page-tabs-inner">
          {tabs.map((t) => (
            <button
              key={t.path}
              className={'tab-btn' + ((subPath ? t.path === '#/admissions' + subPath : t.path === '#/admissions') ? ' active' : '')}
              onClick={() => navigate(t.path)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="section-inner">{renderContent()}</div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// PAGE: RESEARCH
// ============================================================
function ResearchPage({ subPath }) {
  const { navigate } = useRouter();

  const researchAreas = [
    { tag: 'AI & ML', title: 'Artificial Intelligence Lab', desc: 'Deep learning, NLP, reinforcement learning, and AI safety. Home to the APEX-AI consortium with 12 industry partners.' },
    { tag: 'Biotech', title: 'Computational Biology', desc: 'Genomics, protein folding, and CRISPR applications for disease treatment, funded by NIH and WHO grants.' },
    { tag: 'Quantum', title: 'Quantum Computing', desc: 'Quantum algorithms, error correction, and hardware co-design. Collaboration with IBM Q Network.' },
    { tag: 'Energy', title: 'Renewable Energy Systems', desc: 'Solar cell efficiency, grid storage, hydrogen fuel cells, and smart grid technologies for a net-zero future.' },
    { tag: 'Climate', title: 'Climate Science & Policy', desc: 'Integrated modeling of climate systems, carbon markets, and international climate policy analysis.' },
    { tag: 'Robotics', title: 'Robotics & Autonomous Systems', desc: 'Soft robotics, swarm intelligence, surgical robots, and autonomous vehicles in collaboration with NASA JPL.' },
  ];

  const publications = [
    { authors: 'Kumar R., Watson A., Li Z.', title: 'Self-Supervised Learning for Low-Resource NLP: A Survey and New Benchmarks', journal: 'Nature Machine Intelligence', year: '2025' },
    { authors: 'Sharma P., Okafor J., Reddy V.', title: 'CRISPR-Based Multiplex Gene Editing for Targeted Cancer Immunotherapy', journal: 'Cell', year: '2025' },
    { authors: 'Martinez L., Chen W., Singh H.', title: 'Topological Superconductors for Scalable Quantum Error Correction', journal: 'Physical Review Letters', year: '2024' },
    { authors: 'Lin S., Park K., Ahmed M.', title: 'Perovskite-Silicon Tandem Solar Cells Exceeding 35% Conversion Efficiency', journal: 'Science', year: '2024' },
    { authors: 'Thompson D., Gupta A., Moore B.', title: 'Autonomous Drone Swarms for Precision Agriculture: Field Trials and Analysis', journal: 'Nature Robotics', year: '2024' },
  ];

  const tabs = [
    { label: 'Overview', path: '#/research' },
    { label: 'Research Areas', path: '#/research/areas' },
    { label: 'Publications', path: '#/research/publications' },
  ];

  return (
    <div className="page-wrapper">
      <div className="page-hero">
        <div className="page-hero-content">
          <div className="page-hero-badge">🔬 World-Class Research</div>
          <h1>Research at Apex</h1>
          <p>Pushing the boundaries of human knowledge across disciplines — from AI to life sciences.</p>
          <div className="breadcrumb">
            <span onClick={() => navigate('#/')}>Home</span>
            <span className="sep">›</span>
            <span className="current">Research</span>
          </div>
        </div>
      </div>

      <div className="page-tabs">
        <div className="page-tabs-inner">
          {tabs.map((t) => (
            <button
              key={t.path}
              className={'tab-btn' + ((subPath ? t.path === '#/research' + subPath : t.path === '#/research') ? ' active' : '')}
              onClick={() => navigate(t.path)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          {!subPath && (
            <div>
              <div className="section-header">
                <span className="section-eyebrow">Innovation Hub</span>
                <h2 className="section-title">Explore Our Research</h2>
                <p className="section-desc">$150M+ in annual research funding. 300+ active projects. 80+ research centers and labs.</p>
              </div>
              <div className="cards-grid">
                {[
                  { icon: '🧪', title: 'Research Areas', desc: 'Explore 6 major research domains from AI to climate science, with state-of-the-art labs and facilities.', path: '#/research/areas' },
                  { icon: '📄', title: 'Publications', desc: 'Browse recent high-impact publications in Nature, Science, Cell, and other top-tier journals.', path: '#/research/publications' },
                ].map((c) => (
                  <div key={c.title} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(c.path)}>
                    <div className="card-icon">{c.icon}</div>
                    <h3>{c.title}</h3>
                    <p>{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subPath === '/areas' && (
            <div>
              <div className="section-header">
                <span className="section-eyebrow">🧪 Research Domains</span>
                <h2 className="section-title">Research Areas</h2>
                <p className="section-desc">Interdisciplinary research centers tackling the world's most complex challenges.</p>
              </div>
              <div className="research-grid">
                {researchAreas.map((r, i) => (
                  <div key={i} className="research-card animate-in">
                    <span className="research-tag">{r.tag}</span>
                    <h3>{r.title}</h3>
                    <p>{r.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subPath === '/publications' && (
            <div>
              <div className="section-header">
                <span className="section-eyebrow">📄 Recent Work</span>
                <h2 className="section-title">Selected Publications</h2>
                <p className="section-desc">High-impact research published in the world's leading scientific journals.</p>
              </div>
              <div className="publication-list">
                {publications.map((p, i) => (
                  <div key={i} className="publication-item">
                    <div className="pub-authors">{p.authors}</div>
                    <div className="pub-title">{p.title}</div>
                    <div>
                      <span className="pub-journal">{p.journal}</span>
                      <span className="pub-year">{p.year}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// PAGE: CAMPUS LIFE
// ============================================================
function CampusLifePage() {
  const { navigate } = useRouter();
  const activities = [
    { icon: '⚽', title: 'Sports & Athletics', desc: '50+ sports clubs, Olympic-size pool, indoor arena, and annual inter-university championships.' },
    { icon: '🎭', title: 'Arts & Culture', desc: 'Drama society, film club, music rooms, art studios, and the annual Apex Arts Festival.' },
    { icon: '🤝', title: 'Student Clubs', desc: '200+ student-run clubs covering robotics, entrepreneurship, social service, and more.' },
    { icon: '🍽️', title: 'Dining & Cafes', desc: '12 dining halls, 30+ cafes and food outlets serving cuisines from around the world.' },
    { icon: '🏠', title: 'Residential Life', desc: 'On-campus accommodation for 10,000+ students with modern amenities and 24/7 security.' },
    { icon: '📚', title: 'Libraries & Labs', desc: '5 libraries with 2M+ volumes, 24/7 digital access, and 150+ specialized research labs.' },
    { icon: '🌳', title: 'Green Spaces', desc: '500-acre campus with botanical gardens, walking trails, and serene outdoor study zones.' },
    { icon: '🎓', title: 'Mentorship Programs', desc: 'Connect with alumni, faculty mentors, and peer tutors for academic and career guidance.' },
  ];

  const galleryItems = [
    { emoji: '🏛️', label: 'Main Hall & Library Complex' },
    { emoji: '🌳', label: 'Central Garden & Amphitheatre' },
    { emoji: '⚗️', label: 'State-of-the-art Research Labs' },
    { emoji: '🏟️', label: 'Olympic Sports Complex' },
    { emoji: '🎨', label: 'Arts & Culture Center' },
    { emoji: '🍽️', label: 'International Food Court' },
  ];

  return (
    <div className="page-wrapper">
      <div className="page-hero">
        <div className="page-hero-content">
          <div className="page-hero-badge">🌟 Vibrant Campus</div>
          <h1>Campus Life</h1>
          <p>Experience a thriving community of 25,000+ students from 90 countries in a dynamic 500-acre campus.</p>
          <div className="breadcrumb">
            <span onClick={() => navigate('#/')}>Home</span>
            <span className="sep">›</span>
            <span className="current">Campus Life</span>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          <div className="section-header">
            <span className="section-eyebrow">Explore Campus</span>
            <h2 className="section-title">Life Beyond Classrooms</h2>
            <p className="section-desc">Harsha University offers a rich tapestry of experiences to complement your academic journey.</p>
          </div>
          <div className="gallery-grid">
            {galleryItems.map((g, i) => (
              <div key={i} className="gallery-item">
                <span className="gallery-emoji">{g.emoji}</span>
                <div className="gallery-label">{g.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-inner">
          <div className="section-header">
            <span className="section-eyebrow">Activities & Clubs</span>
            <h2 className="section-title">Something for Everyone</h2>
            <p className="section-desc">With 200+ clubs, world-class facilities, and a global community, there's always something to explore.</p>
          </div>
          <div className="activity-grid">
            {activities.map((a, i) => (
              <div key={i} className="activity-card animate-in">
                <span className="activity-icon">{a.icon}</span>
                <h3>{a.title}</h3>
                <p>{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// PAGE: PLACEMENTS
// ============================================================
function PlacementsPage() {
  const { navigate } = useRouter();
  const stats = [
    { value: '98%', label: 'Placement Rate' },
    { value: '₹28L', label: 'Avg. Package (CTC)' },
    { value: '₹2.4Cr', label: 'Highest Package' },
    { value: '500+', label: 'Recruiting Companies' },
  ];
  const recruiters = [
    { icon: '💻', name: 'Google' }, { icon: '☁️', name: 'Microsoft' },
    { icon: '🛒', name: 'Amazon' }, { icon: '📊', name: 'McKinsey' },
    { icon: '🏦', name: 'Goldman Sachs' }, { icon: '🏭', name: 'Tata Group' },
    { icon: '💊', name: 'Pfizer' }, { icon: '🚀', name: 'SpaceX' },
    { icon: '🎵', name: 'Apple' }, { icon: '📘', name: 'Meta' },
    { icon: '⚡', name: 'Tesla' }, { icon: '🛢️', name: 'Shell' },
  ];

  return (
    <div className="page-wrapper">
      <div className="page-hero">
        <div className="page-hero-content">
          <div className="page-hero-badge">💼 Career Excellence</div>
          <h1>Placements</h1>
          <p>Industry-leading placement record with 500+ top companies recruiting every year from our campus.</p>
          <div className="breadcrumb">
            <span onClick={() => navigate('#/')}>Home</span>
            <span className="sep">›</span>
            <span className="current">Placements</span>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          <div className="placement-stats">
            {stats.map((s) => (
              <div key={s.label} className="placement-stat-card">
                <div className="placement-stat-value">{s.value}</div>
                <div className="placement-stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="section-header" style={{ marginTop: '3rem' }}>
            <span className="section-eyebrow">Top Recruiters</span>
            <h2 className="section-title">Who Hires Our Graduates</h2>
            <p className="section-desc">From Fortune 500 giants to fast-growing startups — our alumni are everywhere.</p>
          </div>
          <div className="recruiters-grid">
            {recruiters.map((r) => (
              <div key={r.name} className="recruiter-badge">
                <span className="rec-icon">{r.icon}</span>
                {r.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-inner">
          <div className="section-header">
            <span className="section-eyebrow">Career Support</span>
            <h2 className="section-title">Our Placement Services</h2>
            <p className="section-desc">End-to-end career support from Day 1 to Day of Placement.</p>
          </div>
          <div className="cards-grid">
            {[
              { icon: '📋', title: 'Resume & Interview Prep', desc: 'Dedicated career coaches, mock interviews, and AI-powered resume review tools for every student.' },
              { icon: '🤝', title: 'Industry Connections', desc: 'Regular networking events, alumni meets, and industry speaker sessions with C-suite executives.' },
              { icon: '💼', title: 'Internship Programs', desc: '3,000+ summer internship placements annually at top companies, serving as a strong pathway to full-time roles.' },
            ].map((c) => <div key={c.title} className="card animate-in"><div className="card-icon">{c.icon}</div><h3>{c.title}</h3><p>{c.desc}</p></div>)}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// PAGE: CONTACT US
// ============================================================
function ContactPage() {
  const { navigate } = useRouter();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', dept: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
    setFormData({ name: '', email: '', phone: '', subject: '', dept: '', message: '' });
  };

  return (
    <div className="page-wrapper">
      <div className="page-hero">
        <div className="page-hero-content">
          <div className="page-hero-badge">📬 Get in Touch</div>
          <h1>Contact Us</h1>
          <p>We'd love to hear from you. Reach out to our team and we'll respond within 24 hours.</p>
          <div className="breadcrumb">
            <span onClick={() => navigate('#/')}>Home</span>
            <span className="sep">›</span>
            <span className="current">Contact Us</span>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          <div className="contact-grid">
            <div className="contact-info">
              <div>
                <span className="section-eyebrow">Reach Us</span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-primary)', margin: '0.5rem 0 1.5rem' }}>
                  We're Here to Help
                </h2>
              </div>
              {[
                { icon: '📍', label: 'Address', value: '123 University Avenue, Knowledge City, KA 560001' },
                { icon: '📞', label: 'Admissions Helpline', value: '+1 (800) APEX-UNI · Mon–Sat 9AM–6PM' },
                { icon: '📧', label: 'Email', value: 'admissions@apexuniversity.edu' },
                { icon: '🌐', label: 'Website', value: 'www.apexuniversity.edu' },
                { icon: '📠', label: 'Fax', value: '+1 (800) 273-9000' },
              ].map((c) => (
                <div key={c.label} className="contact-item">
                  <div className="contact-icon">{c.icon}</div>
                  <div>
                    <div className="contact-label">{c.label}</div>
                    <div className="contact-value">{c.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="contact-form">
              <h3>Send us a Message</h3>
              {submitted && (
                <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', padding: '0.875rem 1.25rem', marginBottom: '1.5rem', color: '#15803d', fontSize: '0.9rem', fontWeight: '600' }}>
                  ✅ Thank you! Your message has been sent. We'll respond within 24 hours.
                </div>
              )}
              <form onSubmit={handleSubmit} id="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-name">Full Name *</label>
                    <input id="contact-name" name="name" type="text" placeholder="John Doe" required value={formData.name} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">Email Address *</label>
                    <input id="contact-email" name="email" type="email" placeholder="john@example.com" required value={formData.email} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-phone">Phone Number</label>
                    <input id="contact-phone" name="phone" type="tel" placeholder="+1 (555) 000-0000" value={formData.phone} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-dept">Department</label>
                    <select id="contact-dept" name="dept" value={formData.dept} onChange={handleChange}>
                      <option value="">Select department</option>
                      <option>Admissions Office</option>
                      <option>Academics</option>
                      <option>Research Office</option>
                      <option>Placements Cell</option>
                      <option>International Relations</option>
                      <option>Finance & Scholarships</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="contact-subject">Subject *</label>
                  <input id="contact-subject" name="subject" type="text" placeholder="How can we help you?" required value={formData.subject} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-message">Message *</label>
                  <textarea id="contact-message" name="message" placeholder="Please describe your query in detail..." required value={formData.message} onChange={handleChange} />
                </div>
                <button type="submit" id="submit-contact" className="btn-primary" style={{ width: '100%', borderRadius: '8px' }}>
                  Send Message →
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

// ============================================================
// ROUTER: Route matching
// ============================================================
function Routes({ currentPath }) {
  const hash = currentPath.replace('#', '');

  if (hash === '/' || hash === '') return <HomePage />;
  if (hash === '/about') return <AboutPage />;
  if (hash === '/academics') return <AcademicsPage subPath={null} />;
  if (hash === '/academics/undergraduate') return <AcademicsPage subPath="/undergraduate" />;
  if (hash === '/academics/postgraduate') return <AcademicsPage subPath="/postgraduate" />;
  if (hash === '/academics/phd') return <AcademicsPage subPath="/phd" />;
  if (hash === '/admissions') return <AdmissionsPage subPath={null} />;
  if (hash === '/admissions/eligibility') return <AdmissionsPage subPath="/eligibility" />;
  if (hash === '/admissions/apply') return <AdmissionsPage subPath="/apply" />;
  if (hash === '/admissions/dates') return <AdmissionsPage subPath="/dates" />;
  if (hash === '/research') return <ResearchPage subPath={null} />;
  if (hash === '/research/areas') return <ResearchPage subPath="/areas" />;
  if (hash === '/research/publications') return <ResearchPage subPath="/publications" />;
  if (hash === '/campus') return <CampusLifePage />;
  if (hash === '/placements') return <PlacementsPage />;
  if (hash === '/contact') return <ContactPage />;

  // 404
  return (
    <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', flexDirection: 'column', gap: '1rem', textAlign: 'center' }}>
      <div style={{ fontSize: '5rem' }}>🎓</div>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--text-primary)' }}>Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)' }}>The page you're looking for doesn't exist.</p>
    </div>
  );
}

// ============================================================
// APP ROOT COMPONENT
// ============================================================
function App() {
  const { currentPath } = useRouter();

  return (
    <div>
      <Navbar />
      <Routes currentPath={currentPath} />
    </div>
  );
}

// ============================================================
// MOUNT
// ============================================================
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <Router>
    <App />
  </Router>
);
 j