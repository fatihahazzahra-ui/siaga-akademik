import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, BarChart3, AlertTriangle, HeartHandshake, BellRing, CheckCircle2,
  Menu, X, Plus, GraduationCap, Users, HandHeart, TrendingUp, ShieldCheck,
  Instagram, Twitter, Youtube, Facebook, ChevronDown,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Logo, Badge } from '../../components/common'
import { getLandingContent } from '../../services/dataService'
import {
  HeroIllustration, StudyIllustration, ConsultIllustration,
  ParentIllustration, DiscussIllustration,
} from '../../components/illustrations'

const fiturIcons = { bar: BarChart3, alert: AlertTriangle, heart: HeartHandshake, handheart: HeartHandshake, bell: BellRing }
const fiturColors = { blue: 'blue', red: 'red', purple: 'purple', gold: 'gold' }
const illuMap = { study: StudyIllustration, consult: ConsultIllustration, parent: ParentIllustration }

const NAV_LINKS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'fitur', label: 'Fitur' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'faq', label: 'FAQ' },
]

export default function LandingPage() {
  const { user } = useApp()
  const nav = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('beranda')
  const [openFaq, setOpenFaq] = useState(0)
  const [landingData, setLandingData] = useState({
    fiturItems: [],
    caraKerja: [],
    manfaatRoles: [],
    faqItems: [],
  })

  useEffect(() => {
    let active = true
    getLandingContent().then((res) => {
      if (active && res) setLandingData(res)
    })
    return () => { active = false }
  }, [])

  const { fiturItems, caraKerja, manfaatRoles, faqItems } = landingData

  const scrollTo = (id) => {
    setMobileOpen(false)
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="landing">
      <div className="landing-shell">
        {/* ================= NAVBAR ================= */}
        <nav className="landing-nav">
          <Link to="/" className="flex" style={{ gap: 11, textDecoration: 'none' }} onClick={() => setActiveSection('beranda')}>
            <Logo size={38} />
            <span className="brand-text">
              <span className="t1" style={{ display: 'block', fontWeight: 800, fontSize: 16, letterSpacing: '0.8px', color: '#1B2A5E' }}>SIAGA</span>
              <span className="t2" style={{ display: 'block', fontSize: 9.5, color: '#5B8DEF', letterSpacing: '0.4px', fontWeight: 600 }}>AKADEMIK</span>
            </span>
          </Link>

          <div className="nav-links">
            {NAV_LINKS.map((l) => (
              <button key={l.id} className={`nav-link ${activeSection === l.id ? 'active' : ''}`} onClick={() => scrollTo(l.id)}>
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex" style={{ gap: 10 }}>
            <button className="btn btn-primary btn-sm" onClick={() => nav(user ? '/app' : '/login')}>
              {user ? 'Buka Dashboard' : 'Login'} <ArrowRight size={15} />
            </button>
            <button className="nav-burger" onClick={() => setMobileOpen((o) => !o)} aria-label="Menu">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <div className={`nav-mobile ${mobileOpen ? 'open' : ''}`}>
            {NAV_LINKS.map((l) => (
              <button key={l.id} className="nav-link" style={{ textAlign: 'left' }} onClick={() => scrollTo(l.id)}>
                {l.label}
              </button>
            ))}
            <button className="btn btn-primary btn-block mt-1" onClick={() => nav(user ? '/app' : '/login')}>
              {user ? 'Buka Dashboard' : 'Login'}
            </button>
          </div>
        </nav>

        {/* ================= HERO ================= */}
        <section className="hero" id="beranda">
          <div>
            <span className="hero-kicker">
              <ShieldCheck size={14} /> Sistem Informasi Kampus Terintegrasi
            </span>
            <h1>
              SIAGA <span className="accent">Akademik</span>
            </h1>
            <p className="hero-subtitle">Sistem Informasi Antisipasi dan Pendampingan Akademik</p>
            <p className="hero-desc">
              Platform pemantauan akademik yang membantu mahasiswa mengenali potensi kendala lebih awal,
              mendampingi melalui dosen wali, serta menghadirkan orang tua dalam perjalanan studi — semua
              dalam satu tempat.
            </p>
            <div className="hero-cta">
              <button className="btn btn-primary btn-lg" onClick={() => nav(user ? '/app' : '/login')}>
                Masuk Sekarang <ArrowRight size={17} />
              </button>
              <button className="btn btn-outline btn-lg" onClick={() => scrollTo('fitur')}>
                Pelajari Lebih Lanjut
              </button>
            </div>
            <div className="hero-stats">
              <div className="hs-item">
                <div className="hs-num">1.245<span>+</span></div>
                <div className="hs-label">Mahasiswa aktif terpantau</div>
              </div>
              <div className="hs-item">
                <div className="hs-num">128</div>
                <div className="hs-label">Dosen wali terlibat</div>
              </div>
              <div className="hs-item">
                <div className="hs-num">96<span>%</span></div>
                <div className="hs-label">Akurasi deteksi early warning</div>
              </div>
            </div>
          </div>

          <div className="hero-art">
            {/* kartu mengambang 1 */}
            <div className="hero-float-card hfc-1">
              <span className="hf-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                <TrendingUp size={18} />
              </span>
              <span>
                <span className="hf-t">IPK 3.79</span>
                <span className="hf-s" style={{ display: 'block' }}>Naik 0.04 poin</span>
              </span>
            </div>

            <HeroIllustration className="hero-illu" />

            {/* kartu mengambang 2 */}
            <div className="hero-float-card hfc-2">
              <span className="hf-icon" style={{ background: 'var(--gold-soft)', color: 'var(--gold-deep)' }}>
                <BellRing size={18} />
              </span>
              <span>
                <span className="hf-t">Early Warning</span>
                <span className="hf-s" style={{ display: 'block' }}>Kehadiran 78% · Sistem Operasi</span>
              </span>
            </div>
          </div>
        </section>

        {/* ================= FITUR ================= */}
        <section className="landing-section" id="fitur">
          <div className="section-head">
            <span className="sk-tag">Fitur Utama</span>
            <h2>Semua yang Anda Butuhkan untuk Tetap SIAGA</h2>
            <p>Empat pilar utama yang saling terhubung untuk memantau, mendeteksi, mendampingi, dan mengabarkan.</p>
          </div>
          <div className="features-grid">
            {fiturItems.map((f) => {
              const Icon = fiturIcons[f.icon]
              return (
                <div className="feature-card" key={f.title}>
                  <div className={`f-icon stat-icon ${fiturColors[f.color]}`}><Icon size={27} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* ================= MANFAAT PER ROLE ================= */}
        <section className="landing-section" id="manfaat" style={{ paddingTop: 20 }}>
          <div className="section-head">
            <span className="sk-tag">Manfaat</span>
            <h2>Dibuat untuk Seluruh Ekosistem Akademik</h2>
            <p>Bukan hanya untuk mahasiswa — dosen wali dan orang tua pun mendapatkan pengalaman yang tepat peran.</p>
          </div>

          {manfaatRoles.map((r, i) => {
            const Illu = illuMap[r.illu]
            return (
              <div className={`benefit-block ${i % 2 === 1 ? 'reverse' : ''}`} key={r.tag}>
                <div className={i % 2 === 1 ? 'benefit-content' : 'benefit-art'}>
                  {i % 2 === 1 ? (
                    <>
                      <span className="bc-tag">{r.tag}</span>
                      <h3>{r.title}</h3>
                      <p>{r.desc}</p>
                      <div className="benefit-points">
                        {r.points.map((p) => (
                          <div className="bp" key={p}>
                            <span className="b-ico"><CheckCircle2 size={14} /></span>
                            <span>{p}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Illu />
                  )}
                </div>
                <div className={i % 2 === 1 ? 'benefit-art' : 'benefit-content'}>
                  {i % 2 === 1 ? (
                    <Illu />
                  ) : (
                    <>
                      <span className="bc-tag">{r.tag}</span>
                      <h3>{r.title}</h3>
                      <p>{r.desc}</p>
                      <div className="benefit-points">
                        {r.points.map((p) => (
                          <div className="bp" key={p}>
                            <span className="b-ico"><CheckCircle2 size={14} /></span>
                            <span>{p}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </section>

        {/* ================= CARA KERJA ================= */}
        <section className="landing-section" id="cara-kerja" style={{ background: 'linear-gradient(180deg, #FAFCFF 0%, #F2F7FE 100%)' }}>
          <div className="section-head">
            <span className="sk-tag">Cara Kerja</span>
            <h2>Empat Langkah Menuju Akademik yang Lebih Terpantau</h2>
          </div>
          <div className="how-steps">
            {caraKerja.map((s) => (
              <div className="how-step" key={s.num}>
                <div className="hw-num">{s.num}</div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ================= TENTANG ================= */}
        <section className="landing-section" id="tentang">
          <div className="about-block">
            <div>
              <span className="sk-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700, letterSpacing: '1.2px', textTransform: 'uppercase', color: 'var(--blue-600)', background: 'var(--info-soft)', padding: '5px 14px', borderRadius: 999, marginBottom: 12 }}>Tentang Kami</span>
              <h3>Dari Kampus, untuk Generasi yang Terpantau dan Terdampingi</h3>
              <p>
                SIAGA Akademik lahir dari keresahan yang sama setiap tahun: banyak mahasiswa baru menyadari
                kendala akademiknya ketika sudah terlanjur — nilai turun, kehadiran kritis, atau SKS tertinggal.
                Padahal, sinyal-sinyal tersebut sebenarnya bisa terbaca jauh lebih awal.
              </p>
              <p>
                Dengan menggabungkan pemantauan data akademik, sistem peringatan dini, dan pendampingan dosen
                wali yang terdokumentasi, SIAGA Akademik memastikan tidak ada mahasiswa yang tertinggal dalam
                senyap. Orang tua pun dapat hadir sebagai pendamping, dengan izin akses yang sepenuhnya
                dikendalikan mahasiswa.
              </p>
              <div className="about-stats">
                <div className="as-item">
                  <div className="n">1.245<span>+</span></div>
                  <div className="l">Mahasiswa</div>
                </div>
                <div className="as-item">
                  <div className="n">128</div>
                  <div className="l">Dosen Wali</div>
                </div>
                <div className="as-item">
                  <div className="n">1.100<span>+</span></div>
                  <div className="l">Orang Tua</div>
                </div>
              </div>
            </div>
            <div className="benefit-art">
              <DiscussIllustration />
            </div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section className="landing-section" id="faq" style={{ background: 'linear-gradient(180deg, #FAFCFF, #F2F7FE)' }}>
          <div className="section-head">
            <span className="sk-tag">FAQ</span>
            <h2>Pertanyaan yang Sering Diajukan</h2>
          </div>
          <div className="faq-list">
            {faqItems.map((f, i) => (
              <div className={`faq-item ${openFaq === i ? 'open' : ''}`} key={f.q}>
                <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  {f.q}
                  <span className="fq-icon"><Plus size={15} /></span>
                </button>
                <div className="faq-a">
                  <div className="faq-a-inner">{f.a}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= CTA ================= */}
        <div style={{ paddingBottom: 56 }}>
          <div className="landing-cta">
            <div className="cta-copy">
              <h3>Siap menjadikan langkah akademikmu lebih terpantau?</h3>
              <p>Masuk sekarang dan rasakan tenangnya selangkah lebih siap.</p>
            </div>
            <div className="cta-actions">
              <button className="btn btn-gold btn-lg" onClick={() => nav(user ? '/app' : '/login')}>
                {user ? 'Buka Dashboard' : 'Masuk Sekarang'} <ArrowRight size={16} />
              </button>
              <button className="btn btn-outline btn-lg" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }} onClick={() => scrollTo('faq')}>
                Baca FAQ
              </button>
            </div>
          </div>
        </div>

        {/* ================= FOOTER ================= */}
        <footer className="landing-footer">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="flex" style={{ gap: 11 }}>
                <Logo size={40} />
                <span>
                  <span style={{ display: 'block', fontWeight: 800, fontSize: 16, letterSpacing: '0.8px', color: '#fff' }}>SIAGA</span>
                  <span style={{ display: 'block', fontSize: 9.5, color: '#A9C4EE', letterSpacing: '0.4px', fontWeight: 600 }}>AKADEMIK</span>
                </span>
              </div>
              <p className="fb-tag">
                Sistem Informasi Antisipasi dan Pendampingan Akademik — memastikan setiap langkah akademik
                mahasiswa terpantau dan terdampingi.
              </p>
            </div>

            <div className="footer-col">
              <h5>Fitur</h5>
              <div className="fc-links">
                <button className="fc-link" onClick={() => scrollTo('fitur')}>Monitoring Akademik</button>
                <button className="fc-link" onClick={() => scrollTo('fitur')}>Early Warning</button>
                <button className="fc-link" onClick={() => scrollTo('fitur')}>Pendampingan</button>
                <button className="fc-link" onClick={() => scrollTo('fitur')}>Notifikasi Akademik</button>
              </div>
            </div>

            <div className="footer-col">
              <h5>Menu</h5>
              <div className="fc-links">
                <button className="fc-link" onClick={() => scrollTo('beranda')}>Beranda</button>
                <button className="fc-link" onClick={() => scrollTo('tentang')}>Tentang</button>
                <button className="fc-link" onClick={() => scrollTo('faq')}>FAQ</button>
                <button className="fc-link" onClick={() => nav('/login')}>Login</button>
              </div>
            </div>

            <div className="footer-col">
              <h5>Hubungi Kami</h5>
              <div className="fc-links" style={{ marginBottom: 14 }}>
                <span className="fc-link" style={{ cursor: 'default' }}>info@siaga-akademik.ac.id</span>
                <span className="fc-link" style={{ cursor: 'default' }}>(021) 555-0123</span>
              </div>
              <div className="footer-socials">
                <a href="#" onClick={(e) => e.preventDefault()} aria-label="Instagram"><Instagram size={17} /></a>
                <a href="#" onClick={(e) => e.preventDefault()} aria-label="Twitter"><Twitter size={17} /></a>
                <a href="#" onClick={(e) => e.preventDefault()} aria-label="Youtube"><Youtube size={17} /></a>
                <a href="#" onClick={(e) => e.preventDefault()} aria-label="Facebook"><Facebook size={17} /></a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 SIAGA Akademik — Sistem Informasi Antisipasi dan Pendampingan Akademik.</span>
            <span className="flex" style={{ gap: 6 }}><Badge variant="gold">DEMO</Badge> Tampilan demonstrasi dengan data simulasi</span>
          </div>
        </footer>
      </div>

      {/* Tagline penutup */}
      <div className="footer-tagline">
        <span className="ft-line" />
        <span className="ft-text"><b>SIAGA Akademik</b> — Bersama Menjaga Langkah, Menuju Masa Depan</span>
        <span className="ft-line" />
      </div>
    </div>
  )
}
