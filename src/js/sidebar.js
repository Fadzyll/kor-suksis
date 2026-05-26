/**
 * sidebar.js — Shared sidebar navigation
 */

export function renderSidebar(activePage = '') {
  const nav = [
    { id: 'dashboard', href: 'index.html',    icon: dashboardIcon(),  label: 'Dashboard' },
    { id: 'pelajar',   href: 'pelajar.html',  icon: pelajarIcon(),    label: 'Pelajar' },
    { id: 'latihan',   href: 'latihan.html',  icon: latihanIcon(),    label: 'Latihan' },
    { id: 'kehadiran', href: 'kehadiran.html',icon: kehadiranIcon(),  label: 'Kehadiran' },
    { id: 'kelompok',  href: 'kelompok.html', icon: kelompokIcon(),   label: 'Kelompok' },
  ]
  const output = [
    { id: 'jana',   href: 'jana.html',   icon: janaIcon(),   label: 'Jana Lampiran A' },
    { id: 'backup', href: 'backup.html', icon: backupIcon(), label: 'Backup & Restore' },
  ]

  const navHtml = nav.map(n => `
    <a href="${n.href}" class="nav-item ${activePage === n.id ? 'active' : ''}" data-page="${n.id}">
      ${n.icon} ${n.label}
    </a>`).join('')

  const outputHtml = output.map(n => `
    <a href="${n.href}" class="nav-item ${activePage === n.id ? 'active' : ''}" data-page="${n.id}">
      ${n.icon} ${n.label}
    </a>`).join('')

  return `
  <!-- Nav loader -->
  <div id="nav-loader">
    <div class="nav-loader-spinner"></div>
    <div class="nav-loader-label" id="nav-loader-label">Memuatkan...</div>
  </div>

  <!-- Mobile topbar -->
  <div class="topbar" id="topbar">
    <button class="burger-btn" id="burger-btn" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
    <div class="topbar-logo">
      <div class="logo-tag">KOR SUKSIS</div>
      <div class="logo-title">Lampiran A Generator</div>
    </div>
  </div>

  <!-- Sidebar overlay -->
  <div class="sidebar-overlay" id="sidebar-overlay"></div>

  <!-- Sidebar -->
  <div class="sidebar" id="sidebar">
    <div class="sidebar-logo">
      <img src="assets/icons/favicon-48x48.png" alt="KOR SUKSIS" class="sidebar-logo-img">
      <div class="sidebar-logo-text">
        <div class="logo-tag">KOR SUKSIS</div>
        <div class="logo-title">Lampiran A<br>Generator</div>
      </div>
    </div>
    <div class="sidebar-nav">
      <div class="nav-section">Menu</div>
      ${navHtml}
      <div class="nav-section" style="margin-top:10px">Output</div>
      ${outputHtml}
      <div style="margin-top:auto;padding-top:16px;border-top:1px solid #1e3058;margin-top:16px">
        <button onclick="window.__suksisLogout()" style="width:100%;display:flex;align-items:center;gap:10px;padding:9px 12px;background:none;border:none;border-radius:var(--radius);color:#f87171;font-size:13px;font-family:inherit;cursor:pointer;text-align:left;transition:background 0.15s" onmouseover="this.style.background='rgba(239,68,68,0.1)'" onmouseout="this.style.background='none'">
          <svg viewBox="0 0 24 24" style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;flex-shrink:0"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Log Keluar
        </button>
      </div>
    </div>
  </div>`
}

/**
 * Call this after rendering sidebar to wire up the burger menu.
 * Also adds page-transition class to the content area.
 */
export function initSidebar(logoutFn) {
  // Wire logout button if a logout function is provided
  if (logoutFn) window.__suksisLogout = logoutFn
  else window.__suksisLogout = () => { sessionStorage.removeItem('suksis_session'); window.location.href = 'login.html' }

  const sidebar   = document.getElementById('sidebar')
  const overlay   = document.getElementById('sidebar-overlay')
  const burgerBtn = document.getElementById('burger-btn')

  if (!sidebar || !overlay || !burgerBtn) return

  function openSidebar() {
    sidebar.classList.add('open')
    overlay.classList.add('open')
    burgerBtn.classList.add('open')
    document.body.style.overflow = 'hidden'
  }

  function closeSidebar() {
    sidebar.classList.remove('open')
    overlay.classList.remove('open')
    burgerBtn.classList.remove('open')
    document.body.style.overflow = ''
  }

  burgerBtn.addEventListener('click', () => {
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar()
  })

  overlay.addEventListener('click', closeSidebar)

  const navLoader      = document.getElementById('nav-loader')
  const navLoaderLabel = document.getElementById('nav-loader-label')

  // Page labels for loader message
  const pageLabels = {
    'index.html':    'Dashboard',
    'pelajar.html':  'Senarai Pelajar',
    'latihan.html':  'Sesi Latihan',
    'kehadiran.html':'Rekod Kehadiran',
    'kelompok.html': 'Kelompok',
    'jana.html':     'Jana Lampiran A',
    'backup.html':   'Backup & Restore',
  }

  // Wire nav links — show loader popup, then navigate
  sidebar.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href')
      if (!href) return

      const currentPage = window.location.pathname.split('/').pop() || 'index.html'
      if (href === currentPage) return  // already on this page

      e.preventDefault()
      closeSidebar()

      // Show loader with destination page name
      if (navLoader) {
        const label = pageLabels[href] || 'Memuatkan...'
        if (navLoaderLabel) navLoaderLabel.textContent = label
        navLoader.classList.add('show')
      }

      setTimeout(() => { window.location.href = href }, 260)
    })
  })

  // Also wire quick-action buttons and any other internal links
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href')
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('javascript')) return
    if (link.closest('.sidebar')) return  // already handled above

    link.addEventListener('click', (e) => {
      const currentPage = window.location.pathname.split('/').pop() || 'index.html'
      if (href === currentPage) return

      e.preventDefault()
      if (navLoader) {
        const label = pageLabels[href] || 'Memuatkan...'
        if (navLoaderLabel) navLoaderLabel.textContent = label
        navLoader.classList.add('show')
      }
      setTimeout(() => { window.location.href = href }, 260)
    })
  })
}

// ── SVG icons ──────────────────────────────────────────────────────────────────
function dashboardIcon() {
  return `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`
}
function pelajarIcon() {
  return `<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
}
function latihanIcon() {
  return `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
}
function kehadiranIcon() {
  return `<svg viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
}
function kelompokIcon() {
  return `<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`
}
function janaIcon() {
  return `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`
}
function backupIcon() {
  return `<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`
}
