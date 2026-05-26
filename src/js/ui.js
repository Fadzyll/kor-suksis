/**
 * ui.js — Shared UI helpers for KOR SUKSIS
 */

// ── Toast notifications ───────────────────────────────────────────────────────

export function toast(msg, type = 'success', duration = 2500) {
  const t = document.createElement('div')
  t.className = `toast toast-${type}`
  t.innerHTML = type === 'success'
    ? `<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> ${msg}`
    : `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> ${msg}`
  document.body.appendChild(t)
  setTimeout(() => t.remove(), duration)
}

// ── Modal helpers ─────────────────────────────────────────────────────────────

export function openModal(id) {
  document.getElementById(id)?.classList.add('open')
}

export function closeModal(id) {
  document.getElementById(id)?.classList.remove('open')
}

export function confirmDelete(onConfirm) {
  const modal = document.getElementById('modal-delete')
  if (!modal) return
  modal.classList.add('open')
  document.getElementById('modal-delete-confirm').onclick = () => {
    onConfirm()
    modal.classList.remove('open')
  }
}

// ── Bulan helpers ─────────────────────────────────────────────────────────────

export const BULAN_LIST = [
  'JANUARI','FEBRUARI','MAC','APRIL','MEI','JUN',
  'JULAI','OGOS','SEPTEMBER','OKTOBER','NOVEMBER','DISEMBER'
]

export function bulanOptions(selected = '') {
  return BULAN_LIST.map(b =>
    `<option value="${b}" ${b === selected ? 'selected' : ''}>${b}</option>`
  ).join('')
}

export function currentBulan() {
  return BULAN_LIST[new Date().getMonth()]
}

export function currentTahun() {
  return new Date().getFullYear()
}

// ── Date formatting ───────────────────────────────────────────────────────────

export function formatTarikh(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`
}

export function formatTarikhPanjang(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const bulan = ['JANUARI','FEBRUARI','MAC','APRIL','MEI','JUN',
                 'JULAI','OGOS','SEPTEMBER','OKTOBER','NOVEMBER','DISEMBER']
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`
}

export function getDayOfMonth(dateStr) {
  if (!dateStr) return 0
  return new Date(dateStr).getDate()
}

export function getDaysInMonth(bulan, tahun) {
  const idx = ['JANUARI','FEBRUARI','MAC','APRIL','MEI','JUN',
               'JULAI','OGOS','SEPTEMBER','OKTOBER','NOVEMBER','DISEMBER'].indexOf(bulan)
  if (idx === -1) return 31
  return new Date(parseInt(tahun), idx + 1, 0).getDate()
}

// ── Active nav highlight ──────────────────────────────────────────────────────

export function setActiveNav() {
  const path = window.location.pathname
  document.querySelectorAll('.nav-item').forEach(a => {
    const href = a.getAttribute('href') || ''
    if (path.endsWith(href) || (href === 'index.html' && (path.endsWith('/') || path.endsWith('index.html')))) {
      a.classList.add('active')
    }
  })
}

// ── Empty state HTML ──────────────────────────────────────────────────────────

export function emptyState(msg = 'Tiada data') {
  return `<div class="empty">
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    <p>${msg}</p>
  </div>`
}

// ── Delete modal HTML (add once to each page) ────────────────────────────────

export function deleteModalHTML() {
  return `
  <div class="modal-bg" id="modal-delete">
    <div class="modal">
      <div class="modal-title">
        Padam Data
        <button class="modal-close" onclick="document.getElementById('modal-delete').classList.remove('open')">×</button>
      </div>
      <p style="font-size:13px;color:var(--text2);margin-bottom:20px">Adakah anda pasti mahu memadam rekod ini? Tindakan ini tidak boleh dibatalkan.</p>
      <div class="btn-row">
        <button class="btn btn-danger" id="modal-delete-confirm">Padam</button>
        <button class="btn btn-ghost" onclick="document.getElementById('modal-delete').classList.remove('open')">Batal</button>
      </div>
    </div>
  </div>`
}