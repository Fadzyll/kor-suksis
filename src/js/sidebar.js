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
      <img src="data:image/png;base64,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" alt="KOR SUKSIS" class="sidebar-logo-img" style="border-radius:50%;object-fit:cover">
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
