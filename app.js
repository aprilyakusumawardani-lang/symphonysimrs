// DATABASE CONNECTED TO MYSQL VIA PHP API
let databasePasien = [];
let logsAudit = [];
let currentUser = null;
let isAuthenticated = false;
// When true, skip loading global patient/log data once (used right after new user signup)
let skipAutoLoadOnce = false;

// API Base URL
const API_BASE = 'api';

// state to avoid spamming audit logs on repeated keystrokes
let lastMiscodingActive = false;

// Load all patient data from MySQL
async function loadPasienFromDatabase() {
    try {
        const response = await fetch(`${API_BASE}/get_pasien.php`);
        const result = await response.json();
        if (result.status === 'success') {
            databasePasien = result.data;
            console.log('Pasien data loaded from database:', databasePasien);
        } else {
            console.error('Failed to load pasien:', result.message);
        }
    } catch (error) {
        console.error('Error loading pasien:', error);
    }
}

// Load audit logs from MySQL
async function loadLogsFromDatabase() {
    try {
        const response = await fetch(`${API_BASE}/audit_logs.php`);
        const result = await response.json();
        if (result.status === 'success') {
            logsAudit = result.data;
            console.log('Audit logs loaded:', logsAudit);
        }
    } catch (error) {
        console.error('Error loading audit logs:', error);
    }
}

const pageTemplates = {
    'auth.html': `
<section class="auth-container" style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: #f3f4f6; padding: 20px;">
    <div class="auth-card" style="background: #ffffff; width: 100%; max-width: 380px; padding: 25px; border-radius: 16px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); box-sizing: border-box;">
        
        <div class="auth-header" style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #0b1e36; margin: 0 0 8px 0; font-size: 20px; font-weight: 700;">Symphony SIMRS v2.0</h2>
            <p style="color: #6b7280; margin: 0; font-size: 13px; line-height: 1.5;">Silakan masuk untuk mengakses workstation pelayanan rekam medis elektronik.</p>
        </div>
        
        <div class="auth-switch" style="display: flex; background: #f3f4f6; padding: 4px; border-radius: 8px; margin-bottom: 20px;">
            <button type="button" class="auth-tab active" id="tab-login" style="flex: 1; border: none; padding: 8px; font-size: 13px; font-weight: 600; border-radius: 6px; cursor: pointer; transition: 0.2s;">Login</button>
            <button type="button" class="auth-tab" id="tab-signup" style="flex: 1; border: none; padding: 8px; font-size: 13px; font-weight: 600; border-radius: 6px; cursor: pointer; transition: 0.2s; background: none; color: #6b7280;">Sign Up</button>
        </div>

        <div class="auth-message" id="auth-message" style="font-size: 12px; margin-bottom: 10px; text-align: center;"></div>

        <form id="form-login" class="auth-form active" style="flex-direction: column; gap: 14px;">
            <div class="form-group" style="display: flex; flex-direction: column; gap: 5px;">
                <label for="login-username" style="font-size: 12px; font-weight: 600; color: #4b5563;">Username / NIP</label>
                <input type="text" id="login-username" autocomplete="username" placeholder="Masukkan username petugas" 
                       style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; outline: none; background: #ffffff;" />
            </div>
            <div class="form-group" style="display: flex; flex-direction: column; gap: 5px;">
                <label for="login-password" style="font-size: 12px; font-weight: 600; color: #4b5563;">Password</label>
                <input type="password" id="login-password" autocomplete="current-password" placeholder="Masukkan password" 
                       style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; outline: none; background: #ffffff;" />
            </div>
            <button class="btn-primary" type="submit" style="background-color: #1d4ed8; color: #ffffff; border: none; padding: 11px; font-size: 14px; font-weight: 600; border-radius: 8px; cursor: pointer; margin-top: 5px; transition: 0.2s;">Masuk ke Sistem</button>
        </form>

        <form id="form-signup" class="auth-form" style="flex-direction: column; gap: 14px;">
            <div class="form-group" style="display: flex; flex-direction: column; gap: 5px;">
                <label for="signup-username" style="font-size: 12px; font-weight: 600; color: #4b5563;">Username Baru</label>
                <input type="text" id="signup-username" autocomplete="username" placeholder="Buat nama pengguna baru" 
                       style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; outline: none; background: #ffffff;" />
            </div>
            <div class="form-group" style="display: flex; flex-direction: column; gap: 5px;">
                <label for="signup-password" style="font-size: 12px; font-weight: 600; color: #4b5563;">Password</label>
                <input type="password" id="signup-password" autocomplete="new-password" placeholder="Buat password sandi" 
                       style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; outline: none; background: #ffffff;" />
            </div>
            <div class="form-group" style="display: flex; flex-direction: column; gap: 5px;">
                <label for="signup-password-confirm" style="font-size: 12px; font-weight: 600; color: #4b5563;">Konfirmasi Password</label>
                <input type="password" id="signup-password-confirm" autocomplete="new-password" placeholder="Ulangi password sandi" 
                       style="padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 13px; outline: none; background: #ffffff;" />
            </div>
            <button class="btn-primary" type="submit" style="background-color: #10b981; color: #ffffff; border: none; padding: 11px; font-size: 14px; font-weight: 600; border-radius: 8px; cursor: pointer; margin-top: 5px; transition: 0.2s;">Daftar & Registrasi</button>
        </form>

        <p class="auth-footer" style="color: #9ca3af; text-align: center; font-size: 11px; margin: 20px 0 0 0; border-top: 1px solid #f3f4f6; padding-top: 12px;">
            🔒 Setiap aktivitas login terekam otomatis oleh sistem audit keamanan.
        </p>
    </div>
</section>
`,
    'modul1.html': `
<section id="modul-admisi">
    <h2>Formulir Admisi Pasien Baru & Rawat Jalan</h2>
    <p class="subtitle">Modul Entri Data Sosial Pasien dan Penjamin Kesehatan</p>
    
    <form id="form-admisi" onsubmit="simpanPasien(event)">
        <div class="form-grid">
            <div class="form-group">
                <label>Nama Lengkap Pasien</label>
                <input type="text" id="admisi-nama" required placeholder="Contoh: Tn. Sukardi">
            </div>
            <div class="form-group">
                <label>NIK (16 Digit)</label>
                <input type="text" id="admisi-nik" maxlength="16" required placeholder="Masukkan 16 digit angka" onkeypress="return hanyaAngka(event)">
            </div>
            <div class="form-group">
                <label>Tanggal Lahir</label>
                <input type="date" id="admisi-tgllahir" required onchange="hitungUsiaOtomatis()">
            </div>
            <div class="form-group">
                <label>Jenis Kelamin</label>
                <select id="admisi-jk">
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                </select>
            </div>
            <div class="form-group">
                <label>Jenis Penjamin / Asuransi</label>
                <select id="admisi-penjamin">
                    <option value="JKN / BPJS Kesehatan">JKN / BPJS Kesehatan</option>
                    <option value="Umum / Mandiri">Umum / Mandiri</option>
                    <option value="Asuransi Swasta">Asuransi Swasta</option>
                </select>
            </div>
            <div class="form-group">
                <label>Tujuan Klinik Spesialis</label>
                <select id="admisi-klinik">
                    <option value="Klinik Penyakit Dalam (Digestive)">Klinik Penyakit Dalam (Digestive)</option>
                    <option value="Klinik Anak">Klinik Anak</option>
                    <option value="Klinik Jantung">Klinik Jantung</option>
                </select>
            </div>
        </div>
        <div class="live-calc">
            Usia Terhitung Live: <span id="live-usia">0</span> Tahun
        </div>
        <button type="submit" class="btn-primary" onclick="simpanPasien(event)">Daftarkan & Generate Nomor RM</button>
    </form>

    <div class="table-container">
        <h3>Antrean Elektronik Master Pasien Aktif</h3>
        <table id="tabel-antrean">
            <thead>
                <tr>
                    <th>No. RM</th>
                    <th>Nama Pasien</th>
                    <th>Usia / JK</th>
                    <th>Penjamin</th>
                    <th>Alur Pelayanan</th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
    </div>
</section>
`,
    'modul2.html': `
<section id="modul-klinis">
    <h2>Workstation Klinis (SOAP / CPPT)</h2>
    <p class="subtitle">Pilih pasien dari antrean terlebih dahulu untuk membuka kunci formulir.</p>
    
    <div class="form-group">
        <label>Pilih Pasien Aktif:</label>
        <select id="klinis-pilih-pasien" onchange="bukaKunciSOAP()">
            <option value="">-- Pilih Nomor RM Pasien --</option>
        </select>
    </div>

    <div id="wrapper-soap" class="locked">
        <div class="lock-overlay" id="lock-overlay">🔒 Formulir Terkunci Keamanan (Pilih Pasien Terlebih Dahulu)</div>
        <form id="form-soap">
            <h3>Tanda-Tanda Vital</h3>
            <div class="form-grid">
                <div class="form-group">
                    <label>Tekanan Darah (mmHg)</label>
                    <div style="display:flex; gap:8px;">
                        <input type="text" id="soap-tensi-systole" placeholder="Sistole (mmHg)" style="flex:1;">
                        <input type="text" id="soap-tensi-diastole" placeholder="Diastole (mmHg)" style="flex:1;">
                    </div>
                </div>
                <div class="form-group"><label>Nadi (x/menit)</label><input type="text" id="soap-nadi" placeholder="80"></div>
                <div class="form-group"><label>Suhu (°C)</label><input type="text" id="soap-suhu" placeholder="36.5"></div>
            </div>
            <h3>Narasi Pelayanan Terintegrasi</h3>
            <div id="soap-message" style="margin-bottom:10px;color:#dc2626;display:none;"></div>
            <div class="form-group"><label>S (Subjektif) - Keluhan Pasien</label><textarea id="soap-s" rows="2"></textarea></div>
            <div class="form-group"><label>O (Objektif) - Pemeriksaan Fisik</label><textarea id="soap-o" rows="2"></textarea></div>
            <div class="form-group"><label>A (Asesmen) - Diagnosis Kerja Dokter</label><textarea id="soap-a" rows="2"></textarea></div>
            <div class="form-group"><label>P (Plan) - Rencana Terapi / Tindakan</label><textarea id="soap-p" rows="2"></textarea></div>
            <button type="submit" id="soap-submit" class="btn-primary" disabled>Simpan Berkas SOAP Klinis</button>
        </form>
    </div>
</section>
`,
    'modul3.html': `
<section id="modul-koding">
    <h2>Unit Koding (ICD-10 Workstation)</h2>
    
    <div class="form-group" style="margin-bottom: 20px;">
        <label for="koding-pilih-pasien" style="font-weight: 600; display: block; margin-bottom: 8px;">Pilih Pasien untuk Dikoding:</label>
        <select id="koding-pilih-pasien" onchange="tampilkanResumeKoding()" 
                style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; outline: none; font-size: 14px; cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
            <option value="">-- Pilih Nomor RM Pasien --</option>
        </select>
    </div>

    <div id="detail-koding-area" style="display:none;">
        <div class="resume-box" style="background-color: #f8fafc; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <strong style="color: #1e293b;">Resume Diagnosis Kerja Dokter (Asesmen):</strong>
            <p id="resume-asesmen-dokter" style="margin: 5px 0 0 0; color: #475569;">-</p>
        </div>

        <div id="miscoding-alert" class="alert-box-red" style="display:none; background-color: #fef2f2; border: 1px solid #fee2e2; color: #dc2626; padding: 12px; border-radius: 8px; margin-bottom: 20px; font-size: 14px;">
            <strong>⚠️ CDSS MISCODING ALERT:</strong> Urutan prioritas salah! Kondisi pencernaan visceral akut berat (seperti Appendicitis) tidak boleh dikalahkan oleh kondisi ringan (Gastritis/GERD).
        </div>

        <form id="form-koding" onsubmit="simpanKoding(event)">
            <div class="form-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 10px;">
                <div class="form-group">
                    <label style="font-weight: 500; display: block; margin-bottom: 6px;">Kode ICD-10 Utama (Kondisi Utama)</label>
                    <input type="text" id="icd-utama" required placeholder="Contoh: K35 (Appendicitis)" oninput="cekMiscodingCDSS()"
                           style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #f3f4f6; outline: none; font-size: 14px;">
                </div>
                
                <div class="form-group" style="display: flex; flex-direction: column; gap: 10px;">
                    <label style="font-weight: 500; display: block; margin-bottom: -4px;">Kode ICD-10 Sekunder</label>
                    <input type="text" id="icd-sekunder" placeholder="Contoh: K29 (Gastritis)" oninput="cekMiscodingCDSS()"
                           style="width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #f3f4f6; outline: none; font-size: 14px;">
                    
                    <div id="kontainer-sekunder-tambahan" style="display: flex; flex-direction: column; gap: 10px; width: 100%;">
                        </div>
                </div>
            </div>

            <div style="margin: 10px 0 20px 0;">
                <button type="button" class="btn-small" onclick="tambahKolomSekunder()" style="background-color: #22c55e; color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 6px; font-size: 13px;">
                    ➕ Tambah Diagnosis Sekunder
                </button>
            </div>

            <button type="submit" class="btn-primary">Validasi & Kunci Kode ICD-10</button>
        </form>
    </div>
</section>
`,
    'modul4.html': `
<section id="modul-tracking">
    <h2>Pelacakan Berkas Rekam Medis Hybrid</h2>
    <p class="subtitle">Manajemen pemetaan lokasi fisik berkas, alih media digital, dan pemantauan mutu KLPCM.</p>
    <table class="tabel-full">
        <thead>
            <tr>
                <th>No. RM</th>
                <th>Nama Pasien</th>
                <th>Kode Rak Fisik</th>
                <th>Status Alih Media (.PDF)</th>
                <th>Status Mutu Dokumen</th>
                <th>Aksi Operasional</th>
            </tr>
        </thead>
        <tbody id="tabel-tracking-body"></tbody>
    </table>
</section>
`,
    'modul5.html': `
<section id="modul-biostatistik">
    <h2>Dasbor Direktur & Epidemiologi Deskriptif</h2>
    <div class="stats-cards">
        <div class="card"><h3>Total Kunjungan</h3><p id="stat-total">0</p></div>
        <div class="card"><h3>Mean Usia Rentan</h3><p id="stat-mean">0 Thn</p></div>
        <div class="card"><h3>Angka KLPCM (%)</h3><p id="stat-klpcm">0%</p></div>
    </div>
    
    <h3>Visualisasi Proporsi Sebaran Penyakit Visceral</h3>
    <div class="chart-flex">
        <div class="pie-container">
            <div class="pure-pie-chart" id="pieChartVisual"></div>
        </div>
        <div class="chart-legend">
            <p><span class="dot-blue"></span> Appendicitis (K35): <span id="leg-append">0</span></p>
            <p><span class="dot-orange"></span> Gastritis (K29): <span id="leg-gastr">0</span></p>
            <p><span class="dot-gray"></span> Kasus Lain/Belum Koding: <span id="leg-lain">0</span></p>
        </div>
    </div>
</section>
`,
    'modul6.html': `
<section id="modul-audit">
    <h2>Audit Trail Sistem (Forensic Security Logs)</h2>
    <p class="subtitle">Rekam jejak mutasi data elektronik transparan berlandaskan perlindungan privasi data.</p>
    <table class="tabel-full">
        <thead>
            <tr>
                <th>Stempel Waktu (Timestamp)</th>
                <th>Nama Pengguna (User)</th>
                <th>Aktivitas Mutasi Data</th>
            </tr>
        </thead>
        <tbody id="tabel-log-body"></tbody>
    </table>
</section>
`
};

const appContent = document.getElementById('content-placeholder');
if (appContent) {
    appContent.addEventListener('submit', function(e) {
        if (e.target && e.target.id === 'form-admisi') {
            simpanPasien(e);
        }
        if (e.target && e.target.id === 'form-soap') {
            simpanSOAP(e);
        }
        if (e.target && e.target.id === 'form-koding') {
            simpanKoding(e);
        }
    });
}

// Remove these legacy storage functions - now using MySQL API
function getUserLogKey(username) {
    return `simrsLogs_${username}`;
}

function getUserDataKey(username) {
    return `simrsData_${username}`;
}

function loadUserLogs(username) {
    // Now load from database via API
    loadLogsFromDatabase();
    return logsAudit;
}

function saveUserLogs(username, logs) {
    // Now save via API
    logsAudit = logs;
}

function loadUserData(username) {
    // Now load from database via API
    loadPasienFromDatabase();
    return databasePasien;
}

function saveUserData(username, data) {
    // Now save via API
    databasePasien = data;
}

function clearUserStorage(username) {
    // Clear local arrays
    databasePasien = [];
    logsAudit = [];
}

function loadCurrentUserState() {
    // Load from database via API
    if (isAuthenticated) {
        loadPasienFromDatabase();
        loadLogsFromDatabase();
    }
}

function saveCurrentUserState() {
    // Data is saved via individual API calls (create_pasien, update_pasien, etc.)
    // so no batch save needed here
}

// FUNGSI UTAMA UNTUK MEMANGGIL FILE MODUL TERPISAH
function muatModul(namaFile, elemenMenu) {
    console.log('muatModul called', namaFile);
    // Ubah status tombol aktif di sidebar
    document.querySelectorAll('.sidebar .menu-item').forEach(btn => btn.classList.remove('active'));
    if(elemenMenu) elemenMenu.classList.add('active');

    let html = pageTemplates[namaFile];
    if (!html) {
        document.getElementById('content-placeholder').innerHTML = `<p style="color:red;">Gagal memuat ${namaFile}. Template tidak ditemukan.</p>`;
        return;
    }

    document.getElementById('content-placeholder').innerHTML = html;

    // Bind event handlers for dynamically injected module content
    if (namaFile === 'modul1.html') {
        let formAdmisi = document.getElementById('form-admisi');
        console.log('formAdmisi element:', formAdmisi);
        if (formAdmisi) {
            formAdmisi.removeEventListener('submit', simpanPasien);
            formAdmisi.addEventListener('submit', simpanPasien);
            formAdmisi.onsubmit = simpanPasien;
        }
        tampilkanAntreanAdmisi();
    }
    if(namaFile === 'modul2.html') {
        updateDropdownPilihanPasien();
        // bind soap inputs and validation
        let inputs = ['soap-tensi-systole','soap-tensi-diastole','soap-s','soap-o','soap-a','soap-p'];
        inputs.forEach(id => {
            let el = document.getElementById(id);
            if (el) el.addEventListener('input', validateSoapForm);
        });
        // also ensure submit button state
        validateSoapForm();
    }
    if(namaFile === 'modul3.html') updateDropdownPilihanPasien();
    if(namaFile === 'modul4.html') tampilkanTabelTracking();
    if(namaFile === 'modul5.html') hitungBiostatistikDasbor();
    if(namaFile === 'modul6.html') tampilkanLogsAudit();
}

// --- FUNGSI LOGIKA ADMISI (MODUL 1) ---
function hitungUsiaOtomatis() {
    let tglInput = document.getElementById('admisi-tgllahir').value;
    if(!tglInput) return;
    let usiaLive = 2026 - new Date(tglInput).getFullYear();
    document.getElementById('live-usia').innerText = usiaLive;
}
function simpanPasien(e) {
    e.preventDefault();

    let nikInput = document.getElementById('admisi-nik').value;
    if (nikInput.length < 16) {
        alert("⚠️ [GAGAL] NIK kurang dari 16 angka! Periksa kembali kartu identitas pasien.");
        document.getElementById('admisi-nik').focus();
        return;
    }

    console.log('simpanPasien() dipanggil');
    let nama = document.getElementById('admisi-nama').value;
    let tglLahir = document.getElementById('admisi-tgllahir').value;
    let usia = 2026 - new Date(tglLahir).getFullYear();
    let jk = document.getElementById('admisi-jk').value;
    let penjamin = document.getElementById('admisi-penjamin').value;
    let klinik = document.getElementById('admisi-klinik').value;
    let nik = nikInput;

    let nextIndex = databasePasien.length + 1;
    let noRM = `RM-2026-${String(nextIndex).padStart(3, '0')}`;
    let rakIndex = nextIndex <= 5 ? `RAK-A${nextIndex}` : `RAK-B${nextIndex}`;

    let pasienBaru = {
        noRM,
        nama,
        nik,
        tglLahir,
        usia,
        jk,
        penjamin,
        klinik,
        pelayanan: false,
        tensi: '',
        nadi: '',
        suhu: '',
        s: '',
        o: '',
        a: '',
        p: '',
        koding: false,
        icdUtama: '',
        icdSekunder: '',
        rak: rakIndex,
        scanPDF: false,
        lengkap: false
    };

    // Save to MySQL via API
    fetch(`${API_BASE}/create_pasien.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pasienBaru)
    })
    .then(response => response.text().then(text => ({ ok: response.ok, status: response.status, text })))
    .then(({ ok, status, text }) => {
        let result;
        try {
            result = JSON.parse(text);
        } catch (e) {
            throw new Error(`Server returned non-JSON response (HTTP ${status}): ${text}`);
        }
        if (result.status === 'success') {
            databasePasien.push(pasienBaru);
            catatLog(getCurrentUser(), `Mendaftarkan pasien baru berinisial ${nama} dengan No RM: ${noRM}`);
            alert(`[SUKSES] Pasien berhasil terdaftar dengan Nomor ${noRM}`);
            document.getElementById('form-admisi').reset();
            document.getElementById('live-usia').innerText = "0";
            tampilkanAntreanAdmisi();
        } else {
            throw new Error(result.message || 'Unknown error from server');
        }
    })
    .catch(error => {
        console.error('Error saving pasien:', error);
        alert('[GAGAL] Gagal menyimpan data pasien. ' + error.message);
    });
}


function tampilkanAntreanAdmisi() {
    let tbody = document.querySelector('#tabel-antrean tbody');
    console.log('tampilkanAntreanAdmisi() databasePasien.length=', databasePasien.length, 'tbody=', tbody);
    if(!tbody) return;
    tbody.innerHTML = "";
    databasePasien.forEach(p => {
        tbody.innerHTML += `<tr>
            <td><strong>${p.noRM}</strong></td>
            <td>${p.nama}</td>
            <td>${p.usia} Thn / ${p.jk}</td>
            <td>${p.penjamin}</td>
            <td>${p.pelayanan ? '<span style="color:green;font-weight:bold;">Selesai Pelayanan</span>' : '<span style="color:orange;">Menunggu Dokter</span>'}</td>
        </tr>`;
    });
}

// --- FUNGSI WORKSTATION KLINIS & KODING (MODUL 2 & 3) ---
function updateDropdownPilihanPasien() {
    let selectKlinis = document.getElementById('klinis-pilih-pasien');
    let selectKoding = document.getElementById('koding-pilih-pasien');
    
    if(selectKlinis) {
        selectKlinis.innerHTML = '<option value="">-- Pilih Nomor RM Pasien --</option>';
        databasePasien.forEach(p => selectKlinis.innerHTML += `<option value="${p.noRM}">${p.noRM} - ${p.nama}</option>`);
    }
    if(selectKoding) {
        selectKoding.innerHTML = '<option value="">-- Pilih Nomor RM Pasien --</option>';
        databasePasien.forEach(p => { if(p.pelayanan) selectKoding.innerHTML += `<option value="${p.noRM}">${p.noRM} - ${p.nama}</option>`; });
    }
}

function bukaKunciSOAP() {
    let rm = document.getElementById('klinis-pilih-pasien').value;
    let wrapper = document.getElementById('wrapper-soap');
    let overlay = document.getElementById('lock-overlay');
    if(!rm) { wrapper.classList.add('locked'); overlay.style.display = "flex"; return; }
    
    wrapper.classList.remove('locked');
    overlay.style.display = "none";
    let p = databasePasien.find(x => x.noRM === rm);
    if(p.pelayanan) {
        // split stored tensi into systole/diastole if present
        if (p.tensi && p.tensi.includes('/')) {
            let parts = p.tensi.split('/');
            document.getElementById('soap-tensi-systole').value = parts[0] || '';
            document.getElementById('soap-tensi-diastole').value = parts[1] || '';
        }
        document.getElementById('soap-nadi').value = p.nadi;
        document.getElementById('soap-suhu').value = p.suhu;
        document.getElementById('soap-s').value = p.s;
        document.getElementById('soap-o').value = p.o;
        document.getElementById('soap-a').value = p.a;
        document.getElementById('soap-p').value = p.p;
        validateSoapForm();
    }
}
function simpanSOAP(e) {
    if (e && e.preventDefault) e.preventDefault();
    let rm = document.getElementById('klinis-pilih-pasien').value;
    if (!rm) {
        displaySoapMessage('Pilih pasien terlebih dahulu.');
        return;
    }
    let p = databasePasien.find(x => x.noRM === rm);

    // validation: require systole, diastole, S,O,A,P
    let systole = (document.getElementById('soap-tensi-systole')||{}).value || '';
    let diastole = (document.getElementById('soap-tensi-diastole')||{}).value || '';
    let s = (document.getElementById('soap-s')||{}).value || '';
    let o = (document.getElementById('soap-o')||{}).value || '';
    let a = (document.getElementById('soap-a')||{}).value || '';
    let pplan = (document.getElementById('soap-p')||{}).value || '';

    if (!systole.trim() || !diastole.trim() || !s.trim() || !o.trim() || !a.trim() || !pplan.trim()) {
        displaySoapMessage('Lengkapi semua field (Sistole/Diastole dan S/O/A/P) sebelum menyimpan.');
        return;
    }

    // Prepare update data
    const updateData = {
        id: p.id,
        tensi: `${systole.trim()}/${diastole.trim()}`,
        nadi: (document.getElementById('soap-nadi')||{}).value || '',
        suhu: (document.getElementById('soap-suhu')||{}).value || '',
        s: s,
        o: o,
        a: a,
        p: pplan,
        pelayanan: true
    };

    // Save to MySQL via API
    fetch(`${API_BASE}/update_pasien.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            // Update local copy
            p.tensi = updateData.tensi;
            p.nadi = updateData.nadi;
            p.suhu = updateData.suhu;
            p.s = s;
            p.o = o;
            p.a = a;
            p.p = pplan;
            p.pelayanan = true;

            catatLog("Dokter_Spesialis", `Mengisi berkas SOAP milik ${rm}`);
            alert("[SUKSES] Berkas rekam medis SOAP berhasil disimpan.");

            // Auto-load modul 3 (koding)
            let tombolModul3 = document.querySelectorAll('.sidebar .menu-item')[2]; 
            muatModul('modul3.html', tombolModul3);
        } else {
            alert(`[GAGAL] Error: ${result.message}`);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('[GAGAL] Gagal menyimpan data SOAP.');
    });
}

function displaySoapMessage(msg) {
    let el = document.getElementById('soap-message');
    if (!el) return;
    if (!msg) { el.style.display = 'none'; el.innerText = ''; return; }
    el.style.display = 'block';
    el.innerText = msg;
}

function validateSoapForm() {
    let systole = (document.getElementById('soap-tensi-systole')||{}).value || '';
    let diastole = (document.getElementById('soap-tensi-diastole')||{}).value || '';
    let s = (document.getElementById('soap-s')||{}).value || '';
    let o = (document.getElementById('soap-o')||{}).value || '';
    let a = (document.getElementById('soap-a')||{}).value || '';
    let pplan = (document.getElementById('soap-p')||{}).value || '';
    let submit = document.getElementById('soap-submit');
    let ok = systole.trim() && diastole.trim() && s.trim() && o.trim() && a.trim() && pplan.trim();
    if (submit) submit.disabled = !ok;
    if (ok) displaySoapMessage('');
}
function tampilkanResumeKoding() {
    let rm = document.getElementById('koding-pilih-pasien').value;
    let area = document.getElementById('detail-koding-area');
    if(!rm) { area.style.display="none"; return; }
    area.style.display = "block";
    let p = databasePasien.find(x => x.noRM === rm);
    document.getElementById('resume-asesmen-dokter').innerText = p.a;
    document.getElementById('icd-utama').value = p.icdUtama || "";
    document.getElementById('icd-sekunder').value = p.icdSekunder || "";
    cekMiscodingCDSS();
}

function cekMiscodingCDSS() {
    let utamaEl = document.getElementById('icd-utama');
    let sekunderEl = document.getElementById('icd-sekunder');
    if (!utamaEl || !sekunderEl) return;
    let utama = utamaEl.value.toUpperCase().trim();

    // collect all secondary codes including dynamically added ones
    let sekunderList = [];
    let s0 = sekunderEl.value.toUpperCase().trim(); if (s0) sekunderList.push(s0);
    document.querySelectorAll('.icd-sekunder-banyak').forEach(i => { let v = (i.value||'').toUpperCase().trim(); if (v) sekunderList.push(v); });

    // load current severity map (may be customized via import)
    const severityMap = {
        'I21': 9,'J18':9,'N17':9,'K35':9,'S':9,'T':9,'A':8,'B':8,
        'K56':7,'K57':7,'K80':7,'I63':7,
        'K40':5,'K83':5,
        'K29':2,'K21':2,'E11':2,'I10':2,'M54':2,'Z':0
    };

    function getSeverity(code) {
        if (!code) return 0;
        // try longest-prefix matching (3,2,1 chars)
        for (let len = 3; len >= 1; len--) {
            let prefix = code.substring(0, len);
            if (severityMap[prefix] !== undefined) return severityMap[prefix];
        }
        return 2; // default medium severity if unknown
    }

    let utamaSeverity = getSeverity(utama);
    let outranking = null;
    for (let s of sekunderList) {
        let sev = getSeverity(s);
        if (sev > utamaSeverity) { outranking = {utama, utamaSeverity, sekunder: s, sekunderSeverity: sev}; break; }
    }

    let alertEl = document.getElementById('miscoding-alert');
    if (!alertEl) return;
    if (outranking) {
        alertEl.style.display = 'block';
        alertEl.innerHTML = `<strong>⚠️ CDSS MISCODING ALERT:</strong> Kode sekunder <em>${outranking.sekunder}</em> (severity ${outranking.sekunderSeverity}) tampak lebih akut daripada kode utama <em>${outranking.utama}</em> (severity ${outranking.utamaSeverity}). Periksa urutan prioritas diagnosis.`;
        if (!lastMiscodingActive) {
            let rm = (document.getElementById('koding-pilih-pasien')||{}).value || 'UnknownRM';
            catatLog(getCurrentUser()||'CDSS', `MISCODING ALERT pada ${rm}: utama=${outranking.utama}(${outranking.utamaSeverity}), sekunder=${outranking.sekunder}(${outranking.sekunderSeverity})`);
            lastMiscodingActive = true;
        }
    } else {
        if (alertEl.style.display !== 'none') alertEl.style.display = 'none';
        if (lastMiscodingActive) {
            let rm = (document.getElementById('koding-pilih-pasien')||{}).value || 'UnknownRM';
            catatLog(getCurrentUser()||'CDSS', `MISCODING resolved on ${rm}`);
            lastMiscodingActive = false;
        }
    }
}

function simpanKoding(e) {
    e.preventDefault();
    let rm = document.getElementById('koding-pilih-pasien').value;
    let p = databasePasien.find(x => x.noRM === rm);
    
    let icdUtama = document.getElementById('icd-utama').value.toUpperCase();
    let icdSekunder = document.getElementById('icd-sekunder').value.toUpperCase();

    const updateData = {
        id: p.id,
        icdUtama: icdUtama,
        icdSekunder: icdSekunder,
        koding: true,
        lengkap: true
    };

    // Save to MySQL via API
    fetch(`${API_BASE}/update_pasien.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            // Update local copy
            p.icdUtama = icdUtama;
            p.icdSekunder = icdSekunder;
            p.koding = true;
            p.lengkap = true;

            catatLog("Koder_RMIK", `Menetapkan kode ICD-10 Utama: ${p.icdUtama} pada ${rm}`);
            alert("[SUKSES] Kode diagnosis divalidasi.");
        } else {
            alert(`[GAGAL] Error: ${result.message}`);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('[GAGAL] Gagal menyimpan data koding.');
    });
}

// --- FUNGSI TRACKING, STATISTIK, & AUDIT (MODUL 4, 5, 6) ---
function tampilkanTabelTracking() {
    let tbody = document.getElementById('tabel-tracking-body');
    if(!tbody) return; tbody.innerHTML = "";
    databasePasien.forEach(p => {
        let statusScan = p.scanPDF ? '<span style="color:green;">✔️ Sudah Scan PDF</span>' : '<span style="color:red;">❌ Belum Scan</span>';
        let statusMutu = p.lengkap ? '<span style="color:green;font-weight:bold;">Lengkap</span>' : '<span style="color:red;font-weight:bold;">KLPCM</span>';
        let aksi = '';
        if (p.scanPDF) aksi += 'Digital';
        else aksi += `<button class="btn-small btn-scan" onclick="lakukanAlihMedia('${p.noRM}')">Alih Media</button>`;
        // show result button when patient has been through pelayanan (checked)
        if (p.pelayanan) {
            aksi += ` <button class="btn-small" onclick="cetakHasilRM('${p.noRM}')">Cetak Hasil</button>`;
        }

        tbody.innerHTML += `<tr>
            <td><strong>${p.noRM}</strong></td>
            <td>${p.nama}</td>
            <td><span style="background:#e5e7eb;padding:3px 6px;border-radius:4px;">${p.rak}</span></td>
            <td>${statusScan}</td>
            <td>${statusMutu}</td>
            <td>${aksi}</td>
        </tr>`;
    });
}

function cetakHasilRM(rm) {
    let p = databasePasien.find(x => x.noRM === rm);
    if (!p) { alert('Data pasien tidak ditemukan.'); return; }

    let win = window.open('', '_blank', 'width=800,height=900');
    let html = `<!doctype html><html><head><meta charset="utf-8"><title>Hasil Pemeriksaan - ${p.noRM}</title>
        <style>body{font-family:Arial,Helvetica,sans-serif;padding:20px;color:#111} h1{font-size:18px;margin-bottom:6px} .kv{margin:8px 0} .kv strong{display:inline-block;width:160px}</style>
        </head><body>
        <h1>Hasil Pemeriksaan Klinis</h1>
        <div class="kv"><strong>No. RM:</strong> ${p.noRM}</div>
        <div class="kv"><strong>Nama:</strong> ${p.nama}</div>
        <div class="kv"><strong>Usia / JK:</strong> ${p.usia} Thn / ${p.jk}</div>
        <div class="kv"><strong>Penjamin / Klinik:</strong> ${p.penjamin} / ${p.klinik}</div>
        <hr>
        <h2 style="font-size:16px;margin-top:10px">Tanda Vital</h2>
        <div class="kv"><strong>Tekanan Darah:</strong> ${p.tensi || '-'}</div>
        <div class="kv"><strong>Nadi:</strong> ${p.nadi || '-'}</div>
        <div class="kv"><strong>Suhu (°C):</strong> ${p.suhu || '-'}</div>
        <hr>
        <h2 style="font-size:16px;margin-top:10px">SOAP</h2>
        <div class="kv"><strong>S (Subjektif):</strong> ${p.s || '-'}</div>
        <div class="kv"><strong>O (Objektif):</strong> ${p.o || '-'}</div>
        <div class="kv"><strong>A (Asesmen):</strong> ${p.a || '-'}</div>
        <div class="kv"><strong>P (Plan):</strong> ${p.p || '-'}</div>
        <hr>
        <h2 style="font-size:16px;margin-top:10px">Koding & Lokasi</h2>
        <div class="kv"><strong>Koding Selesai:</strong> ${p.koding ? 'Ya' : 'Belum'}</div>
        <div class="kv"><strong>ICD Utama:</strong> ${p.icdUtama || '-'}</div>
        <div class="kv"><strong>Rak Fisik:</strong> ${p.rak || '-'}</div>
        <hr>
        <div style="margin-top:18px; font-size:12px;color:#555">Dicetak oleh: ${getCurrentUser() || 'Unknown'} pada ${new Date().toLocaleString()}</div>
        <script>window.onload=function(){window.print();}</script>
        </body></html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
}

function lakukanAlihMedia(rm) {
    let p = databasePasien.find(x => x.noRM === rm);
    if (!p || !p.id) return;

    const updateData = {
        id: p.id,
        scanPDF: true
    };

    // Save to MySQL via API
    fetch(`${API_BASE}/update_pasien.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            p.scanPDF = true;
            catatLog("Petugas_Assembling", `Melakukan digitalisasi berkas fisik ${rm}`);
            tampilkanTabelTracking();
        }
    })
    .catch(error => console.error('Error:', error));
}

function hitungBiostatistikDasbor() {
    let total = databasePasien.length, totalUsia = 0, tidakLengkap = 0, cAppend = 0, cGastr = 0, cLain = 0;
    databasePasien.forEach(p => {
        totalUsia += p.usia; if(!p.lengkap) tidakLengkap++;
        if(p.icdUtama && p.icdUtama.startsWith('K35')) cAppend++;
        else if(p.icdUtama && p.icdUtama.startsWith('K29')) cGastr++;
        else cLain++;
    });
    
    if(!document.getElementById('stat-total')) return;
    document.getElementById('stat-total').innerText = total;
    document.getElementById('stat-mean').innerText = `${total > 0 ? (totalUsia / total).toFixed(1) : 0} Tahun`;
    document.getElementById('stat-klpcm').innerText = `${total > 0 ? ((tidakLengkap / total) * 100).toFixed(1) : 0}%`;
    document.getElementById('leg-append').innerText = cAppend;
    document.getElementById('leg-gastr').innerText = cGastr;
    document.getElementById('leg-lain').innerText = cLain;

    let p1 = (cAppend / total) * 100, p2 = (cGastr / total) * 100;
    document.getElementById('pieChartVisual').style.background = `conic-gradient(var(--accent-color) 0% ${p1}%, #f97316 ${p1}% ${p1+p2}%, #9ca3af ${p1+p2}% 100%)`;
}

function catatLog(user, aktivitas) {
    let actualUser = currentUser || user || 'Unknown';
    let skrg = new Date();
    let timestamp = skrg.getFullYear() + '-' + String(skrg.getMonth()+1).padStart(2, '0') + '-' + String(skrg.getDate()).padStart(2, '0') + ' ' + String(skrg.getHours()).padStart(2, '0') + ':' + String(skrg.getMinutes()).padStart(2, '0') + ':' + String(skrg.getSeconds()).padStart(2, '0');
    
    const logData = {
        action: aktivitas,
        module: 'SIMRS System',
        details: aktivitas
    };

    // Save audit log to MySQL via API
    fetch(`${API_BASE}/audit_logs.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData)
    })
    .catch(error => console.error('Error saving audit log:', error));

    // Also add to local array for display
    logsAudit.unshift({ timestamp, user: actualUser, aktivitas });
}

function saveLogs() {
    // Logs are saved via individual API calls to audit_logs.php
}

function loadStoredUsers() {
    // Users are stored in MySQL, so this is no longer needed
    return [];
}

function saveStoredUsers(users) {
    // Users are stored in MySQL via PHP API
}

function setCurrentUser(username) {
    currentUser = username;
    isAuthenticated = true;
}

function getCurrentUser() {
    return currentUser;
}

function clearCurrentUser() {
    currentUser = null;
    isAuthenticated = false;
}

function switchAuthTab(tab) {
    document.getElementById('tab-login').classList.toggle('active', tab === 'login');
    document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
    document.getElementById('form-login').classList.toggle('active', tab === 'login');
    document.getElementById('form-signup').classList.toggle('active', tab === 'signup');
    displayAuthMessage('');
}

function displayAuthMessage(message, success = false) {
    let msg = document.getElementById('auth-message');
    if (!msg) return;
    msg.innerText = message;
    msg.style.color = success ? 'var(--success-green)' : 'var(--alert-red)';
}

function loadAuthPage() {
    databasePasien = [];
    logsAudit = [];

    let html = pageTemplates['auth.html'];
    if (!html) {
        document.getElementById('content-placeholder').innerHTML = `<p style="color:red;">Gagal memuat halaman autentikasi. Template tidak ditemukan.</p>`;
    } else {
        document.getElementById('content-placeholder').innerHTML = html;
        switchAuthTab('login');
        document.getElementById('tab-login').addEventListener('click', () => switchAuthTab('login'));
        document.getElementById('tab-signup').addEventListener('click', () => switchAuthTab('signup'));
        document.getElementById('form-login').addEventListener('submit', attemptLogin);
        document.getElementById('form-signup').addEventListener('submit', attemptSignUp);
    }

    document.querySelector('.sidebar').classList.add('hidden');
    document.getElementById('logout-button').style.display = 'none';
    document.getElementById('user-badge').innerText = 'User: Guest';
}

function renderLoggedInApp() {
    // If we just created a new user, skip loading global pasien/logs once
    if (skipAutoLoadOnce) {
        skipAutoLoadOnce = false;
        // keep local arrays empty so the new user starts fresh
    } else {
        loadCurrentUserState();
    }
    document.querySelector('.sidebar').classList.remove('hidden');
    document.getElementById('logout-button').style.display = 'inline-block';
    document.getElementById('user-badge').innerText = 'User: ' + getCurrentUser();
    muatModul('modul1.html', document.querySelector('.sidebar .menu-item'));
}

function attemptLogin(event) {
    event.preventDefault();
    let username = document.getElementById('login-username').value.trim();
    let password = document.getElementById('login-password').value;
    if (!username || !password) {
        displayAuthMessage('Isi username dan password terlebih dahulu.');
        return;
    }

    // Call PHP login API
    fetch(`${API_BASE}/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            setCurrentUser(result.user.username);
            loadCurrentUserState();
            catatLog(username, 'Login berhasil ke sistem');
            displayAuthMessage('Login berhasil. Mengarahkan ke aplikasi...', true);
            setTimeout(renderLoggedInApp, 500);
        } else {
            displayAuthMessage('Username atau password tidak ditemukan.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        displayAuthMessage('Error saat login. Periksa koneksi database.');
    });
}

function attemptSignUp(event) {
    event.preventDefault();
    let username = document.getElementById('signup-username').value.trim();
    let password = document.getElementById('signup-password').value;
    let confirmPassword = document.getElementById('signup-password-confirm').value;
    if (!username || !password || !confirmPassword) {
        displayAuthMessage('Lengkapi semua kolom pendaftaran.');
        return;
    }
    if (password !== confirmPassword) {
        displayAuthMessage('Password dan konfirmasi tidak cocok.');
        return;
    }

    // Call PHP signup API
    fetch(`${API_BASE}/signup.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, password_confirm: confirmPassword })
    })
    .then(response => response.json())
    .then(result => {
        if (result.status === 'success') {
            setCurrentUser(result.user.username);
            // Ensure local arrays are empty for a fresh new user
            databasePasien = [];
            logsAudit = [];
            // Prevent immediately loading global/shared pasien data from server
            skipAutoLoadOnce = true;
            catatLog(username, 'Mendaftar akun baru dan login ke sistem');
            displayAuthMessage(`Pendaftaran berhasil untuk pengguna "${username}". Mengarahkan ke aplikasi...`, true);
            // clear the signup form so fields don't persist
            const signupForm = document.getElementById('form-signup');
            if (signupForm) signupForm.reset();
            setTimeout(renderLoggedInApp, 500);
        } else {
            displayAuthMessage(result.message || 'Error saat pendaftaran.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        displayAuthMessage('Error saat pendaftaran. Periksa koneksi database.');
    });
}

function logout() {
    let user = getCurrentUser();
    if (user) {
        catatLog(user, 'Logout dari sistem');
        
        // Call PHP logout API
        fetch(`${API_BASE}/logout.php`, {
            method: 'POST'
        })
        .catch(error => console.error('Error:', error))
        .finally(() => {
            clearUserStorage(user);
            clearCurrentUser();
            loadAuthPage();
        });
    } else {
        clearCurrentUser();
        loadAuthPage();
    }
}

function tampilkanLogsAudit() {
    let tbody = document.getElementById('tabel-log-body');
    if(!tbody) return; tbody.innerHTML = "";
    let current = getCurrentUser() || '';
    logsAudit.forEach(log => {
        let shownUser = current || log.user || 'Unknown';
        tbody.innerHTML += `<tr><td>${log.timestamp}</td><td><strong>${shownUser}</strong></td><td>${log.aktivitas}</td></tr>`;
    });
}

// LOAD PERTAMA KALI TAMPILKAN AUTENTIKASI ATAU APLIKASI
window.onload = async function() {
    // Check if user is already authenticated
    try {
        const response = await fetch(`${API_BASE}/check_auth.php`);
        const result = await response.json();
        
        if (result.logged_in) {
            setCurrentUser(result.user.username);
            await loadCurrentUserState();
            renderLoggedInApp();
        } else {
            loadAuthPage();
        }
    } catch (error) {
        console.error('Error checking auth:', error);
        loadAuthPage();
    }
};

function tambahKolomSekunder(nilaiAwal = "") {
    let kontainer = document.getElementById('kontainer-sekunder-tambahan');
    if (!kontainer) return;

    // Menghitung jumlah elemen tambahan untuk ID unik
    let jumlahInput = kontainer.querySelectorAll('input').length;
    let idBaru = `icd-sekunder-tambahan-${jumlahInput}`;

    // Membuat wrapper baru berbentuk flex row
    let groupBaru = document.createElement('div');
    groupBaru.style.display = 'flex';
    groupBaru.style.gap = '8px';
    groupBaru.style.alignItems = 'center';
    groupBaru.style.width = '100%';

    // Menyisipkan input baru yang desainnya mirip dengan input bawaan aplikasi
    groupBaru.innerHTML = `
        <input type="text" id="${idBaru}" class="icd-sekunder-banyak" value="${nilaiAwal}" placeholder="Kode Sekunder Tambahan" oninput="cekMiscodingCDSS()" 
               style="flex: 1; padding: 10px; border: 1px solid #d1d5db; border-radius: 8px; background-color: #f3f4f6; outline: none;">
        <button type="button" onclick="this.parentElement.remove(); cekMiscodingCDSS();" 
                style="background-color: #ef4444; color: white; border: none; padding: 10px 14px; border-radius: 8px; cursor: pointer; font-weight: bold; transition: 0.2s;">
            ❌
        </button>
    `;

    kontainer.appendChild(groupBaru);
}
// Fungsi pembatas agar user sama sekali tidak bisa mengetik huruf atau simbol di kolom NIK
function hanyaAngka(event) {
    let charCode = (event.which) ? event.which : event.keyCode;
    // Hanya mengizinkan tombol angka 0 sampai 9 (ASCII 48 - 57)
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
        return false;
    }
    return true;
}