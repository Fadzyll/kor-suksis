/**
 * db.js — Database layer for KOR SUKSIS
 *
 * Runtime detection:
 *   - Inside Tauri (desktop/Android): uses @tauri-apps/plugin-sql → SQLite
 *   - Browser / Vite dev server:       uses localStorage (no changes needed)
 *
 * All public API is async-safe: every exported method returns a plain value
 * when called synchronously (localStorage path) or resolves immediately
 * since we pre-load data on init. Pages do not need to await db calls.
 */

// ── Environment detection ─────────────────────────────────────────────────────

const IS_TAURI = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window

// ── SQLite bootstrap (Tauri only) ─────────────────────────────────────────────

let _db = null  // Tauri Database instance
let _dbInitPromise = null  // single shared init promise

function _initDb() {
  if (!IS_TAURI) return Promise.resolve()
  if (_dbInitPromise) return _dbInitPromise
  _dbInitPromise = (async () => {
    try {
      const { default: Database } = await import('@tauri-apps/plugin-sql')
      _db = await Database.load('sqlite:suksis.db')
      await _db.execute(`
        CREATE TABLE IF NOT EXISTS pelajar (
          id         INTEGER PRIMARY KEY,
          nama       TEXT NOT NULL,
          no_ic      TEXT,
          no_matrik  TEXT,
          jawatan    TEXT,
          kelompok   TEXT,
          no_akaun   TEXT,
          nama_bank  TEXT,
          created_at TEXT
        )
      `)
      await _db.execute(`
        CREATE TABLE IF NOT EXISTS latihan (
          id          INTEGER PRIMARY KEY,
          tarikh      TEXT,
          masa_mula   TEXT,
          masa_tamat  TEXT,
          jenis_tugas TEXT,
          sd_masuk    TEXT,
          sd_keluar   TEXT,
          jumlah_jam  REAL,
          bulan       TEXT,
          tahun       INTEGER
        )
      `)
      await _db.execute(`
        CREATE TABLE IF NOT EXISTS kehadiran (
          id          INTEGER PRIMARY KEY,
          pelajar_id  INTEGER,
          latihan_id  INTEGER,
          hadir       INTEGER DEFAULT 0,
          UNIQUE(pelajar_id, latihan_id)
        )
      `)
      await _db.execute(`
        CREATE TABLE IF NOT EXISTS tetapan (
          id           INTEGER PRIMARY KEY DEFAULT 1,
          universiti   TEXT DEFAULT 'UNIVERSITI MALAYSIA SABAH',
          kontinjen    TEXT DEFAULT 'IBUPEJABAT POLIS KONTINJEN SABAH',
          daerah       TEXT DEFAULT 'KOTA KINABALU SABAH',
          kadar_elaun  REAL DEFAULT 8,
          skuad        TEXT DEFAULT ''
        )
      `)
      await _db.execute(`ALTER TABLE tetapan ADD COLUMN skuad TEXT DEFAULT ''`).catch(() => {})
      await _db.execute(`INSERT OR IGNORE INTO tetapan (id) VALUES (1)`)
    } catch (e) {
      console.error('SQLite init failed, falling back to localStorage', e)
      _db = null
    }
  })()
  return _dbInitPromise
}

// Kick off init at module load
if (IS_TAURI) _initDb()

// ── localStorage helpers (web fallback) ───────────────────────────────────────

function _load(key) {
  try { return JSON.parse(localStorage.getItem('suksis_' + key) || '[]') }
  catch { return [] }
}
function _loadObj(key, defaults = {}) {
  try { return JSON.parse(localStorage.getItem('suksis_' + key) || JSON.stringify(defaults)) }
  catch { return defaults }
}
function _save(key, data) {
  localStorage.setItem('suksis_' + key, JSON.stringify(data))
}
function _id() {
  return Date.now() + Math.floor(Math.random() * 1000)
}

// ── Row mappers (snake_case DB → camelCase JS) ────────────────────────────────

function _mapPelajar(r) {
  return { id: r.id, nama: r.nama, noIc: r.no_ic, noMatrik: r.no_matrik,
           jawatan: r.jawatan, kelompok: r.kelompok, noAkaun: r.no_akaun,
           namaBank: r.nama_bank, createdAt: r.created_at }
}
function _mapLatihan(r) {
  return { id: r.id, tarikh: r.tarikh, masaMula: r.masa_mula, masaTamat: r.masa_tamat,
           jenisTugas: r.jenis_tugas, sdMasuk: r.sd_masuk, sdKeluar: r.sd_keluar,
           jumlahJam: r.jumlah_jam, bulan: r.bulan, tahun: r.tahun }
}

// ── Tetapan ───────────────────────────────────────────────────────────────────

export const Tetapan = {
  _defaults: {
    universiti: 'UNIVERSITI MALAYSIA SABAH',
    kontinjen:  'IBUPEJABAT POLIS KONTINJEN SABAH',
    daerah:     'KOTA KINABALU SABAH',
    kadar:      8,
    skuad:      ''
  },

  get() {
    if (_db) {
      // Synchronous read not possible; pages that need Tetapan call getAsync()
      return this._cache || this._defaults
    }
    return _loadObj('tetapan', this._defaults)
  },

  async getAsync() {
    if (_db) {
      const rows = await _db.select('SELECT * FROM tetapan WHERE id = 1')
      if (rows.length) {
        const r = rows[0]
        this._cache = { universiti: r.universiti, kontinjen: r.kontinjen,
                        daerah: r.daerah, kadar: r.kadar_elaun, skuad: r.skuad || '' }
        return this._cache
      }
      return this._defaults
    }
    return _loadObj('tetapan', this._defaults)
  },

  async save(data) {
    if (_db) {
      await _db.execute(
        `UPDATE tetapan SET universiti=?, kontinjen=?, daerah=?, kadar_elaun=?, skuad=? WHERE id=1`,
        [data.universiti, data.kontinjen, data.daerah, data.kadar, data.skuad || '']
      )
      this._cache = data
      return
    }
    _save('tetapan', data)
  }
}

// ── Pelajar ───────────────────────────────────────────────────────────────────

export const Pelajar = {
  getAll() {
    return _load('pelajar').sort((a, b) => a.nama.localeCompare(b.nama))
  },
  async getAllAsync() {
    if (_db) {
      const rows = await _db.select('SELECT * FROM pelajar ORDER BY nama ASC')
      return rows.map(_mapPelajar)
    }
    return this.getAll()
  },
  getById(id) {
    return _load('pelajar').find(p => p.id === id) || null
  },
  async getByIdAsync(id) {
    if (_db) {
      const rows = await _db.select('SELECT * FROM pelajar WHERE id = ?', [id])
      return rows.length ? _mapPelajar(rows[0]) : null
    }
    return this.getById(id)
  },
  getByKelompok(kelompok) {
    return _load('pelajar').filter(p => p.kelompok === kelompok)
  },
  async getByKelompokAsync(kelompok) {
    if (_db) {
      const rows = await _db.select('SELECT * FROM pelajar WHERE kelompok = ? ORDER BY nama ASC', [kelompok])
      return rows.map(_mapPelajar)
    }
    return this.getByKelompok(kelompok)
  },
  getKelompokList() {
    const all = _load('pelajar')
    return [...new Set(all.map(p => p.kelompok).filter(Boolean))].sort()
  },
  async getKelompokListAsync() {
    if (_db) {
      const rows = await _db.select('SELECT DISTINCT kelompok FROM pelajar WHERE kelompok IS NOT NULL ORDER BY kelompok ASC')
      return rows.map(r => r.kelompok)
    }
    return this.getKelompokList()
  },
  async add(data) {
    if (_db) {
      const id = _id()
      const now = new Date().toISOString()
      await _db.execute(
        `INSERT INTO pelajar (id,nama,no_ic,no_matrik,jawatan,kelompok,no_akaun,nama_bank,created_at)
         VALUES (?,?,?,?,?,?,?,?,?)`,
        [id, data.nama, data.noIc, data.noMatrik, data.jawatan,
         data.kelompok, data.noAkaun, data.namaBank, now]
      )
      return { id, ...data, createdAt: now }
    }
    const list = _load('pelajar')
    const record = { id: _id(), ...data, createdAt: new Date().toISOString() }
    list.push(record)
    _save('pelajar', list)
    return record
  },
  async update(id, data) {
    if (_db) {
      await _db.execute(
        `UPDATE pelajar SET nama=?,no_ic=?,no_matrik=?,jawatan=?,kelompok=?,no_akaun=?,nama_bank=? WHERE id=?`,
        [data.nama, data.noIc, data.noMatrik, data.jawatan,
         data.kelompok, data.noAkaun, data.namaBank, id]
      )
      return { id, ...data }
    }
    const list = _load('pelajar')
    const idx = list.findIndex(p => p.id === id)
    if (idx === -1) return null
    list[idx] = { ...list[idx], ...data }
    _save('pelajar', list)
    return list[idx]
  },
  async delete(id) {
    if (_db) {
      await _db.execute('DELETE FROM pelajar WHERE id = ?', [id])
      await _db.execute('DELETE FROM kehadiran WHERE pelajar_id = ?', [id])
      return
    }
    _save('pelajar', _load('pelajar').filter(p => p.id !== id))
    _save('kehadiran', _load('kehadiran').filter(k => k.pelajarId !== id))
  },
  count() { return _load('pelajar').length },
  async countAsync() {
    if (_db) {
      const r = await _db.select('SELECT COUNT(*) as n FROM pelajar')
      return r[0].n
    }
    return this.count()
  }
}

// ── Latihan ───────────────────────────────────────────────────────────────────

export const Latihan = {
  getAll() {
    return _load('latihan').sort((a, b) => new Date(a.tarikh) - new Date(b.tarikh))
  },
  async getAllAsync() {
    if (_db) {
      const rows = await _db.select('SELECT * FROM latihan ORDER BY tarikh ASC')
      return rows.map(_mapLatihan)
    }
    return this.getAll()
  },
  getByBulan(bulan, tahun) {
    return _load('latihan')
      .filter(l => l.bulan === bulan && String(l.tahun) === String(tahun))
      .sort((a, b) => new Date(a.tarikh) - new Date(b.tarikh))
  },
  async getByBulanAsync(bulan, tahun) {
    if (_db) {
      const rows = await _db.select(
        'SELECT * FROM latihan WHERE bulan=? AND tahun=? ORDER BY tarikh ASC',
        [bulan, parseInt(tahun)]
      )
      return rows.map(_mapLatihan)
    }
    return this.getByBulan(bulan, tahun)
  },
  getBulanList() {
    const all = _load('latihan')
    const set = new Set(all.map(l => `${l.bulan}|${l.tahun}`))
    return [...set].map(s => { const [bulan, tahun] = s.split('|'); return { bulan, tahun } })
  },
  async getBulanListAsync() {
    if (_db) {
      const rows = await _db.select('SELECT DISTINCT bulan, tahun FROM latihan ORDER BY tahun, bulan')
      return rows
    }
    return this.getBulanList()
  },
  async add(data) {
    if (_db) {
      const id = _id()
      await _db.execute(
        `INSERT INTO latihan (id,tarikh,masa_mula,masa_tamat,jenis_tugas,sd_masuk,sd_keluar,jumlah_jam,bulan,tahun)
         VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [id, data.tarikh, data.masaMula, data.masaTamat, data.jenisTugas,
         data.sdMasuk, data.sdKeluar, data.jumlahJam, data.bulan, data.tahun]
      )
      return { id, ...data }
    }
    const list = _load('latihan')
    const record = { id: _id(), ...data }
    list.push(record)
    _save('latihan', list)
    return record
  },
  getById(id) {
    return _load('latihan').find(l => l.id === id) || null
  },
  async update(id, data) {
    if (_db) {
      await _db.execute(
        `UPDATE latihan SET tarikh=?,masa_mula=?,masa_tamat=?,jenis_tugas=?,sd_masuk=?,sd_keluar=?,jumlah_jam=?,bulan=?,tahun=? WHERE id=?`,
        [data.tarikh, data.masaMula, data.masaTamat, data.jenisTugas,
         data.sdMasuk, data.sdKeluar, data.jumlahJam, data.bulan, data.tahun, id]
      )
      return { id, ...data }
    }
    const list = _load('latihan')
    const idx = list.findIndex(l => l.id === id)
    if (idx === -1) return null
    list[idx] = { ...list[idx], ...data }
    _save('latihan', list)
    return list[idx]
  },
  async delete(id) {
    if (_db) {
      await _db.execute('DELETE FROM latihan WHERE id = ?', [id])
      await _db.execute('DELETE FROM kehadiran WHERE latihan_id = ?', [id])
      return
    }
    _save('latihan', _load('latihan').filter(l => l.id !== id))
    _save('kehadiran', _load('kehadiran').filter(k => k.latihanId !== id))
  },
  count() { return _load('latihan').length },
  async countAsync() {
    if (_db) {
      const r = await _db.select('SELECT COUNT(*) as n FROM latihan')
      return r[0].n
    }
    return this.count()
  }
}

// ── Kehadiran ─────────────────────────────────────────────────────────────────

export const Kehadiran = {
  isHadir(pelajarId, latihanId) {
    return _load('kehadiran').some(k => k.pelajarId === pelajarId && k.latihanId === latihanId && k.hadir)
  },
  async isHadirAsync(pelajarId, latihanId) {
    if (_db) {
      const rows = await _db.select(
        'SELECT hadir FROM kehadiran WHERE pelajar_id=? AND latihan_id=?',
        [pelajarId, latihanId]
      )
      return rows.length > 0 && rows[0].hadir === 1
    }
    return this.isHadir(pelajarId, latihanId)
  },
  async set(pelajarId, latihanId, hadir) {
    if (_db) {
      await _db.execute(
        `INSERT INTO kehadiran (pelajar_id, latihan_id, hadir) VALUES (?,?,?)
         ON CONFLICT(pelajar_id, latihan_id) DO UPDATE SET hadir=excluded.hadir`,
        [pelajarId, latihanId, hadir ? 1 : 0]
      )
      return
    }
    const list = _load('kehadiran')
    const idx = list.findIndex(k => k.pelajarId === pelajarId && k.latihanId === latihanId)
    if (idx >= 0) list[idx].hadir = hadir
    else list.push({ id: _id(), pelajarId, latihanId, hadir })
    _save('kehadiran', list)
  },
  async getPelajarBulanAsync(pelajarId, bulan, tahun) {
    const sesi = await Latihan.getByBulanAsync(bulan, tahun)
    const results = []
    for (const s of sesi) {
      if (await Kehadiran.isHadirAsync(pelajarId, s.id)) results.push(s)
    }
    return results
  },
  getPelajarBulan(pelajarId, bulan, tahun) {
    const sesi = Latihan.getByBulan(bulan, tahun)
    return sesi.filter(s => Kehadiran.isHadir(pelajarId, s.id))
  },
  async hitungElaunAsync(pelajarId, bulan, tahun) {
    const tetapan = await Tetapan.getAsync()
    const sesiHadir = await Kehadiran.getPelajarBulanAsync(pelajarId, bulan, tahun)
    const totalJam = sesiHadir.reduce((sum, s) => sum + (s.jumlahJam || 0), 0)
    const layak = totalJam >= 24
    const jamDibayar = Math.min(totalJam, 48)
    const totalElaun = layak ? jamDibayar * (tetapan.kadar || 8) : 0
    return { sesiHadir, totalJam, jamDibayar, totalElaun, layak }
  },
  hitungElaun(pelajarId, bulan, tahun) {
    const tetapan = Tetapan.get()
    const sesiHadir = Kehadiran.getPelajarBulan(pelajarId, bulan, tahun)
    const totalJam = sesiHadir.reduce((sum, s) => sum + (s.jumlahJam || 0), 0)
    const layak = totalJam >= 24
    const jamDibayar = Math.min(totalJam, 48)
    const totalElaun = layak ? jamDibayar * (tetapan.kadar || 8) : 0
    return { sesiHadir, totalJam, jamDibayar, totalElaun, layak }
  },
  countBySesi(latihanId) {
    return _load('kehadiran').filter(k => k.latihanId === latihanId && k.hadir).length
  },
  async countBySesiAsync(latihanId) {
    if (_db) {
      const r = await _db.select(
        'SELECT COUNT(*) as n FROM kehadiran WHERE latihan_id=? AND hadir=1',
        [latihanId]
      )
      return r[0].n
    }
    return this.countBySesi(latihanId)
  }
}

// ── Backup / Restore ──────────────────────────────────────────────────────────

export const Backup = {
  async export() {
    await dbReady()
    const [pelajar, latihan, kehadiran, tetapan] = await Promise.all([
      Pelajar.getAllAsync(),
      Latihan.getAllAsync(),
      IS_TAURI
        ? _db?.select('SELECT * FROM kehadiran') ?? _load('kehadiran')
        : _load('kehadiran'),
      Tetapan.getAsync()
    ])
    const data = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      tetapan, pelajar, latihan, kehadiran
    }
    const json = JSON.stringify(data, null, 2)

    if (IS_TAURI) {
      try {
        const { save } = await import('@tauri-apps/plugin-dialog')
        const { writeTextFile } = await import('@tauri-apps/plugin-fs')
        const path = await save({
          filters: [{ name: 'JSON Backup', extensions: ['json'] }],
          defaultPath: `suksis_backup_${new Date().toISOString().split('T')[0]}.json`
        })
        if (path) await writeTextFile(path, json)
        return
      } catch (e) {
        console.error('Tauri save failed, falling back to blob download', e)
      }
    }

    // Web / fallback: blob download
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `suksis_backup_${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  },

  import(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          await dbReady()
          const data = JSON.parse(e.target.result)
          if (!data.pelajar || !data.latihan) {
            reject(new Error('Fail backup tidak sah.')); return
          }
          if (_db) {
            // Wipe and re-import into SQLite
            await _db.execute('DELETE FROM kehadiran')
            await _db.execute('DELETE FROM latihan')
            await _db.execute('DELETE FROM pelajar')
            for (const p of (data.pelajar || [])) {
              await _db.execute(
                `INSERT OR REPLACE INTO pelajar (id,nama,no_ic,no_matrik,jawatan,kelompok,no_akaun,nama_bank,created_at)
                 VALUES (?,?,?,?,?,?,?,?,?)`,
                [p.id, p.nama, p.noIc, p.noMatrik, p.jawatan, p.kelompok, p.noAkaun, p.namaBank, p.createdAt]
              )
            }
            for (const l of (data.latihan || [])) {
              await _db.execute(
                `INSERT OR REPLACE INTO latihan (id,tarikh,masa_mula,masa_tamat,jenis_tugas,sd_masuk,sd_keluar,jumlah_jam,bulan,tahun)
                 VALUES (?,?,?,?,?,?,?,?,?,?)`,
                [l.id, l.tarikh, l.masaMula, l.masaTamat, l.jenisTugas, l.sdMasuk, l.sdKeluar, l.jumlahJam, l.bulan, l.tahun]
              )
            }
            for (const k of (data.kehadiran || [])) {
              const pid = k.pelajar_id ?? k.pelajarId
              const lid = k.latihan_id ?? k.latihanId
              await _db.execute(
                `INSERT OR REPLACE INTO kehadiran (pelajar_id, latihan_id, hadir) VALUES (?,?,?)`,
                [pid, lid, k.hadir ? 1 : 0]
              )
            }
            if (data.tetapan) await Tetapan.save(data.tetapan)
          } else {
            if (data.tetapan)   _save('tetapan',   data.tetapan)
            if (data.pelajar)   _save('pelajar',   data.pelajar)
            if (data.latihan)   _save('latihan',   data.latihan)
            if (data.kehadiran) _save('kehadiran', data.kehadiran)
          }
          resolve(data)
        } catch (err) { reject(err) }
      }
      reader.onerror = reject
      reader.readAsText(file)
    })
  },

  async clear() {
    await dbReady()
    if (_db) {
      await _db.execute('DELETE FROM kehadiran')
      await _db.execute('DELETE FROM latihan')
      await _db.execute('DELETE FROM pelajar')
      await _db.execute('UPDATE tetapan SET universiti=?, kontinjen=?, daerah=?, kadar_elaun=? WHERE id=1',
        ['UNIVERSITI MALAYSIA SABAH', 'IBUPEJABAT POLIS KONTINJEN SABAH', 'KOTA KINABALU SABAH', 8])
      return
    }
    ;['pelajar','latihan','kehadiran','tetapan'].forEach(k => localStorage.removeItem('suksis_' + k))
  }
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export const Stats = {
  get() {
    return {
      jumlahPelajar:  Pelajar.count(),
      jumlahLatihan:  Latihan.count(),
      jumlahKelompok: Pelajar.getKelompokList().length,
      kadarElaun:     Tetapan.get().kadar || 8
    }
  },
  async getAsync() {
    const [p, l, k, t] = await Promise.all([
      Pelajar.countAsync(),
      Latihan.countAsync(),
      Pelajar.getKelompokListAsync(),
      Tetapan.getAsync()
    ])
    return {
      jumlahPelajar:  p,
      jumlahLatihan:  l,
      jumlahKelompok: k.length,
      kadarElaun:     t.kadar || 8
    }
  }
}

// ── Expose init for pages that need to await DB ready ────────────────────────

export async function dbReady() {
  if (IS_TAURI) await _initDb()
}
