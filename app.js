/**
 * Moodle Exam User Generator
 * 100% Client-side Modern Single-Page Application
 * Handles thousands of student records in milliseconds.
 */

(function () {
  'use strict';

  // --- APPLICATION STATE ---
  const state = {
    config: {
      prefix: 'uji',
      jurusan: 'tkj',
      kelas: 'x',
      absenMulai: 1,
      paddingDigits: 2,
      passMode: 'uniform', // 'uniform' | 'random'
      uniformPassword: 'Ujian2026*',
      emailPattern: 'user_jurusan_kelas', // 'user_jurusan_kelas' | 'jurusan_kelas_user' | 'user_jurusan_kelas_underscore' | 'lastname' | 'user_only'
      emailDomain: 'ujian.smk.id',
      cohort: 'TKJ-X',
      course: '',
      group: '',
      isPassVisible: false,
    },
    students: [], // Array of { id: string, rawUsername: string, rawFirstname: string, customPassword?: string, randomPassword?: string }
    searchQuery: '',
    randomPassMap: new Map(), // Keep stable random passwords for student IDs
  };

  // Sample student dataset for quick testing
  const SAMPLE_STUDENTS = [
    { rawUsername: '26-01-10-001', rawFirstname: 'Ahmad Fauzan Pratama' },
    { rawUsername: '26-01-10-002', rawFirstname: 'Aisyah Nur Ramadhani' },
    { rawUsername: '26-01-10-003', rawFirstname: 'Aldi Bagus Wicaksono' },
    { rawUsername: '26-01-10-004', rawFirstname: 'Anisa Fitriani Putri' },
    { rawUsername: '26-01-10-005', rawFirstname: 'Bayu Arya Permana' },
    { rawUsername: '26-01-10-006', rawFirstname: 'Bima Satria Yudha' },
    { rawUsername: '26-01-10-007', rawFirstname: 'Cantika Dewi Lestari' },
    { rawUsername: '26-01-10-008', rawFirstname: 'Daffa Rizky Saputra' },
    { rawUsername: '26-01-10-009', rawFirstname: 'Danang Wahyu Hidayat' },
    { rawUsername: '26-01-10-010', rawFirstname: 'Devi Anggraini' },
    { rawUsername: '26-01-10-011', rawFirstname: 'Dimas Prasetyo' },
    { rawUsername: '26-01-10-012', rawFirstname: 'Eka Kurniawan' },
    { rawUsername: '26-01-10-013', rawFirstname: 'Fadhil Rahman' },
    { rawUsername: '26-01-10-014', rawFirstname: 'Fany Rahmawati' },
    { rawUsername: '26-01-10-015', rawFirstname: 'Galang Adi Putra' },
    { rawUsername: '26-01-10-016', rawFirstname: 'Gilang Ramadhan' },
    { rawUsername: '26-01-10-017', rawFirstname: 'Hafizh Akbar' },
    { rawUsername: '26-01-10-018', rawFirstname: 'Indah Puspitasari' },
    { rawUsername: '26-01-10-019', rawFirstname: 'Intan Permata Sari' },
    { rawUsername: '26-01-10-020', rawFirstname: 'Kevin Maulana' },
    { rawUsername: '26-01-10-021', rawFirstname: 'Lestari Handayani' },
    { rawUsername: '26-01-10-022', rawFirstname: 'Muhammad Farhan' },
    { rawUsername: '26-01-10-023', rawFirstname: 'Muhammad Naufal' },
    { rawUsername: '26-01-10-024', rawFirstname: 'Nabila Syakira' },
    { rawUsername: '26-01-10-025', rawFirstname: 'Nanda Pratama' },
    { rawUsername: '26-01-10-026', rawFirstname: 'Putri Ayu Wandira' },
    { rawUsername: '26-01-10-027', rawFirstname: 'Rafi Alamsyah' },
    { rawUsername: '26-01-10-028', rawFirstname: 'Rian Hidayatullah' },
    { rawUsername: '26-01-10-029', rawFirstname: 'Rizki Amanda' },
    { rawUsername: '26-01-10-030', rawFirstname: 'Salma Salsabila' },
    { rawUsername: '26-01-10-031', rawFirstname: 'Septian Dwi Nugroho' },
    { rawUsername: '26-01-10-032', rawFirstname: 'Syahrul Gunawan' },
    { rawUsername: '26-01-10-033', rawFirstname: 'Tiara Febriana' },
    { rawUsername: '26-01-10-034', rawFirstname: 'Wahyu Triyono' },
    { rawUsername: '26-01-10-035', rawFirstname: 'Yoga Pratama Putra' },
    { rawUsername: '26-01-10-036', rawFirstname: 'Zahra Amelia Putri' },
  ];

  // DOM Elements Cache
  const DOM = {
    // Inputs
    inputPrefix: document.getElementById('input-prefix'),
    inputKelas: document.getElementById('input-kelas'),
    inputJurusan: document.getElementById('input-jurusan'),
    inputAbsenMulai: document.getElementById('input-absen-mulai'),
    selectPadding: document.getElementById('select-padding'),
    badgeSampleLastname: document.getElementById('badge-sample-lastname'),
    
    // Password
    badgePassMode: document.getElementById('badge-pass-mode'),
    radioPassUniform: document.getElementById('radio-pass-uniform'),
    radioPassRandom: document.getElementById('radio-pass-random'),
    sectionUniformPass: document.getElementById('section-uniform-pass'),
    sectionRandomPass: document.getElementById('section-random-pass'),
    inputUniformPassword: document.getElementById('input-uniform-password'),
    btnTogglePassVisibility: document.getElementById('btn-toggle-pass-visibility'),
    iconPassEye: document.getElementById('icon-pass-eye'),
    btnRegenerateRandomPass: document.getElementById('btn-regenerate-random-pass'),
    badgePassPolicyStatus: document.getElementById('badge-pass-policy-status'),
    ruleMinLength: document.getElementById('rule-min-length'),
    ruleUppercase: document.getElementById('rule-uppercase'),
    ruleLowercase: document.getElementById('rule-lowercase'),
    ruleNumber: document.getElementById('rule-number'),
    ruleSymbol: document.getElementById('rule-symbol'),

    // Email & Moodle Groups
    selectEmailPattern: document.getElementById('select-email-pattern'),
    inputEmailDomain: document.getElementById('input-email-domain'),
    badgeSampleEmail: document.getElementById('badge-sample-email'),
    inputCohort: document.getElementById('input-cohort'),
    btnSyncCohort: document.getElementById('btn-sync-cohort'),
    inputCourse: document.getElementById('input-course'),
    inputGroup: document.getElementById('input-group'),

    // Tabs & Inputs
    tabBtnUpload: document.getElementById('tab-btn-upload'),
    tabBtnPaste: document.getElementById('tab-btn-paste'),
    tabContentUpload: document.getElementById('tab-content-upload'),
    tabContentPaste: document.getElementById('tab-content-paste'),
    dropZone: document.getElementById('drop-zone'),
    fileInput: document.getElementById('file-input'),
    btnDownloadTemplate: document.getElementById('btn-download-template'),
    textareaPaste: document.getElementById('textarea-paste'),
    btnProcessPaste: document.getElementById('btn-process-paste'),
    btnClearPaste: document.getElementById('btn-clear-paste'),

    // Stats
    statTotalStudents: document.getElementById('stat-total-students'),
    statValidStudents: document.getElementById('stat-valid-students'),
    statDuplicateCount: document.getElementById('stat-duplicate-count'),
    statCodeRange: document.getElementById('stat-code-range'),

    // Table & Preview
    inputSearch: document.getElementById('input-search'),
    badgeFilteredCount: document.getElementById('badge-filtered-count'),
    tableBody: document.getElementById('table-students-body'),
    tableEmptyState: document.getElementById('table-empty-state'),
    tableFooter: document.getElementById('table-footer'),
    labelTableCount: document.getElementById('label-table-count'),
    btnEmptyLoadSample: document.getElementById('btn-empty-load-sample'),

    // Action buttons
    btnLoadSample: document.getElementById('btn-load-sample'),
    btnResetData: document.getElementById('btn-reset-data'),
    btnExportCsv: document.getElementById('btn-export-csv'),
    btnExportXlsx: document.getElementById('btn-export-xlsx'),
    btnCopyCsv: document.getElementById('btn-copy-csv'),

    // Toast
    toastContainer: document.getElementById('toast-container'),
  };

  // Helper: Generates readable random password without confusing chars (0, O, l, 1, I)
  function generateReadablePassword(length = 8) {
    const chars = '23456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ#*@!';
    let pass = '';
    // ensure at least 1 upper, 1 lower, 1 digit, 1 symbol
    const uppers = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lowers = 'abcdefghijkmnopqrstuvwxyz';
    const digits = '23456789';
    const symbols = '#*@!';

    pass += uppers[Math.floor(Math.random() * uppers.length)];
    pass += lowers[Math.floor(Math.random() * lowers.length)];
    pass += digits[Math.floor(Math.random() * digits.length)];
    pass += symbols[Math.floor(Math.random() * symbols.length)];

    for (let i = 4; i < length; i++) {
      pass += chars[Math.floor(Math.random() * chars.length)];
    }

    // Shuffle characters
    return pass.split('').sort(() => 0.5 - Math.random()).join('');
  }

  // Sanitize text (lowercase, no spaces)
  function cleanIdentifier(str) {
    if (!str) return '';
    return String(str).trim().toLowerCase().replace(/\s+/g, '');
  }

  // Format student index to padded string
  function getPaddedIndex(index, startAbsen, paddingDigits) {
    const num = startAbsen + index;
    return String(num).padStart(paddingDigits, '0');
  }

  // Generate Lastname code
  function computeLastname(index) {
    const prefix = cleanIdentifier(state.config.prefix);
    const jurusan = cleanIdentifier(state.config.jurusan);
    const kelas = cleanIdentifier(state.config.kelas);
    const padded = getPaddedIndex(index, state.config.absenMulai, state.config.paddingDigits);
    return `${prefix}${jurusan}${kelas}_${padded}`;
  }

  // Generate Email containing kelas and jurusan
  function computeEmail(cleanUser, lastname) {
    if (!cleanUser) return '';
    const domain = (state.config.emailDomain || 'ujian.smk.id').trim();
    const jurusan = cleanIdentifier(state.config.jurusan);
    const kelas = cleanIdentifier(state.config.kelas);
    const pattern = state.config.emailPattern || 'user_jurusan_kelas';

    let localPart = '';
    switch (pattern) {
      case 'user_jurusan_kelas': // [username].[jurusan].[kelas]
        localPart = [cleanUser, jurusan, kelas].filter(Boolean).join('.');
        break;
      case 'jurusan_kelas_user': // [jurusan][kelas]_[username]
        {
          const jk = `${jurusan}${kelas}`;
          localPart = jk ? `${jk}_${cleanUser}` : cleanUser;
        }
        break;
      case 'user_jurusan_kelas_underscore': // [username]_[jurusan][kelas]
        {
          const jk2 = `${jurusan}${kelas}`;
          localPart = jk2 ? `${cleanUser}_${jk2}` : cleanUser;
        }
        break;
      case 'lastname': // [lastname] e.g. ujitkjx_01
        localPart = lastname || cleanUser;
        break;
      case 'user_only': // [username]
        localPart = cleanUser;
        break;
      default:
        localPart = [cleanUser, jurusan, kelas].filter(Boolean).join('.');
    }

    return `${localPart}@${domain}`;
  }

  // Check Moodle Password Policy
  function validatePasswordPolicy(password) {
    const minLength = (password || '').length >= 8;
    const hasUpper = /[A-Z]/.test(password || '');
    const hasLower = /[a-z]/.test(password || '');
    const hasNumber = /[0-9]/.test(password || '');
    const hasSymbol = /[^A-Za-z0-9]/.test(password || '');

    return {
      minLength,
      hasUpper,
      hasLower,
      hasNumber,
      hasSymbol,
      isValid: minLength && hasUpper && hasLower && hasNumber && hasSymbol,
    };
  }

  // Update Password Policy UI
  function updatePasswordPolicyUI() {
    const pass = state.config.uniformPassword;
    const policy = validatePasswordPolicy(pass);

    const updateItem = (el, valid, text) => {
      if (!el) return;
      el.className = `flex items-center gap-1 ${valid ? 'text-emerald-700' : 'text-slate-400'}`;
      el.innerHTML = `
        <i data-lucide="${valid ? 'check' : 'circle'}" class="w-3 h-3 ${valid ? 'text-emerald-500' : 'text-slate-300'}"></i>
        <span>${text}</span>
      `;
    };

    updateItem(DOM.ruleMinLength, policy.minLength, 'Min. 8 karakter');
    updateItem(DOM.ruleUppercase, policy.hasUpper, 'Huruf Besar (A-Z)');
    updateItem(DOM.ruleLowercase, policy.hasLower, 'Huruf Kecil (a-z)');
    updateItem(DOM.ruleNumber, policy.hasNumber, 'Angka (0-9)');
    updateItem(DOM.ruleSymbol, policy.hasSymbol, 'Simbol / Non-alfanumerik (*, #, !, dll)');

    if (policy.isValid) {
      DOM.badgePassPolicyStatus.textContent = 'Memenuhi Standar Moodle';
      DOM.badgePassPolicyStatus.className = 'px-1.5 py-0.5 text-[10px] rounded font-semibold bg-emerald-100 text-emerald-800';
    } else {
      DOM.badgePassPolicyStatus.textContent = 'Di Bawah Standar';
      DOM.badgePassPolicyStatus.className = 'px-1.5 py-0.5 text-[10px] rounded font-semibold bg-amber-100 text-amber-800';
    }

    lucide.createIcons();
  }

  // Auto-sync cohort name from Jurusan & Kelas
  function syncCohort() {
    const jurusanUpper = (state.config.jurusan || '').toUpperCase();
    const kelasUpper = (state.config.kelas || '').toUpperCase();
    const generatedCohort = `${jurusanUpper}-${kelasUpper}`;
    state.config.cohort = generatedCohort;
    DOM.inputCohort.value = generatedCohort;
  }

  // Show Toast Notification
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bgColors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      warning: 'bg-amber-500 text-white',
      info: 'bg-blue-600 text-white',
    };

    const icons = {
      success: 'check-circle-2',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info',
    };

    toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg font-medium text-xs transition transform duration-200 animate-fade-in ${bgColors[type] || bgColors.success}`;
    toast.innerHTML = `
      <i data-lucide="${icons[type] || 'info'}" class="w-4 h-4 shrink-0"></i>
      <span>${message}</span>
    `;

    DOM.toastContainer.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  }

  // Process raw student entries and normalize
  function addStudentsFromRawPairs(pairs) {
    if (!pairs || pairs.length === 0) return;

    let addedCount = 0;
    const newStudents = [];

    for (let i = 0; i < pairs.length; i++) {
      const item = pairs[i];
      const rawUser = String(item.username || '').trim();
      const rawName = String(item.nama || item.name || item.fullname || '').trim();

      if (!rawUser && !rawName) continue;

      const id = 'std_' + Date.now() + '_' + Math.random().toString(36).substr(2, 7);
      const studentObj = {
        id,
        rawUsername: rawUser,
        rawFirstname: rawName,
        randomPassword: generateReadablePassword(8),
      };

      state.randomPassMap.set(id, studentObj.randomPassword);
      newStudents.push(studentObj);
      addedCount++;
    }

    state.students = state.students.concat(newStudents);
    renderApp();
    showToast(`Berhasil menambahkan ${addedCount} data siswa!`, 'success');
  }

  // --- SHEETJS FILE IMPORT HANDLER ---
  function handleUploadedFile(file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Read first sheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert to array of arrays
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (!rows || rows.length === 0) {
          showToast('File tidak memiliki data baris!', 'error');
          return;
        }

        // Detect and skip header row if column 1 or 2 contains words like 'username', 'nis', 'nama'
        let startIndex = 0;
        const firstRowStr = (rows[0] || []).join(' ').toLowerCase();
        if (
          firstRowStr.includes('user') ||
          firstRowStr.includes('nama') ||
          firstRowStr.includes('nis') ||
          firstRowStr.includes('siswa')
        ) {
          startIndex = 1;
        }

        const pairs = [];
        for (let i = startIndex; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) continue;

          // Column 1 = Username, Column 2 = Nama Lengkap
          const col1 = row[0] !== undefined ? String(row[0]).trim() : '';
          const col2 = row[1] !== undefined ? String(row[1]).trim() : '';

          if (col1 || col2) {
            pairs.push({ username: col1, nama: col2 || col1 });
          }
        }

        if (pairs.length === 0) {
          showToast('Tidak ada data valid yang ditemukan pada file!', 'warning');
          return;
        }

        // Clear existing or append? We replace if user uploads a complete file
        state.students = [];
        state.randomPassMap.clear();
        addStudentsFromRawPairs(pairs);

      } catch (err) {
        console.error('Error reading spreadsheet:', err);
        showToast('Gagal membaca file spreadsheet: ' + err.message, 'error');
      }
    };

    reader.readAsArrayBuffer(file);
  }

  // --- DOWNLOAD EXCEL TEMPLATE (.XLSX) ---
  function downloadExcelTemplate() {
    try {
      const templateData = [
        ['username', 'nama_lengkap'],
        ['26-01-10-001', 'Ahmad Fauzan Pratama'],
        ['26-01-10-002', 'Aisyah Nur Ramadhani'],
        ['26-01-10-003', 'Aldi Bagus Wicaksono'],
        ['26-01-10-004', 'Anisa Fitriani Putri'],
        ['26-01-10-005', 'Bayu Arya Permana'],
      ];

      const ws = XLSX.utils.aoa_to_sheet(templateData);
      
      // Auto column widths
      ws['!cols'] = [{ wch: 18 }, { wch: 30 }];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Data Siswa');

      XLSX.writeFile(wb, 'template_input_siswa_moodle.xlsx');
      showToast('Template Excel berhasil diunduh!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Gagal membuat template Excel: ' + err.message, 'error');
    }
  }

  // --- PASTE TEXTAREA PARSER ---
  function processPastedText() {
    const rawText = DOM.textareaPaste.value.trim();
    if (!rawText) {
      showToast('Area paste masih kosong!', 'warning');
      return;
    }

    const lines = rawText.split(/\r?\n/);
    const pairs = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Split by tab (\t) or semicolon (;) or comma (,)
      let parts = [];
      if (trimmed.includes('\t')) {
        parts = trimmed.split('\t');
      } else if (trimmed.includes(';')) {
        parts = trimmed.split(';');
      } else if (trimmed.includes(',')) {
        parts = trimmed.split(',');
      } else {
        // Fallback: split by two or more spaces
        parts = trimmed.split(/\s{2,}/);
      }

      if (parts.length >= 2) {
        const u = parts[0].trim();
        const n = parts.slice(1).join(' ').trim();
        // Skip header
        if (u.toLowerCase() === 'username' && n.toLowerCase().includes('nama')) return;
        pairs.push({ username: u, nama: n });
      } else if (parts.length === 1 && parts[0].trim()) {
        pairs.push({ username: parts[0].trim(), nama: parts[0].trim() });
      }
    });

    if (pairs.length === 0) {
      showToast('Format teks tidak dikenali! Gunakan 2 kolom dipisah Tab / Koma.', 'error');
      return;
    }

    addStudentsFromRawPairs(pairs);
    DOM.textareaPaste.value = '';
  }

  // --- CALCULATE DATA & DUPLICATES ---
  function getComputedStudents() {
    const usernameFreq = new Map();

    // First pass: sanitize usernames & count frequencies
    const processed = state.students.map((st, idx) => {
      const cleanUser = cleanIdentifier(st.rawUsername);
      const cleanFirst = (st.rawFirstname || '').trim();
      const lastname = computeLastname(idx);
      const email = computeEmail(cleanUser, lastname);

      // Determine password
      let password = '';
      if (st.customPassword) {
        password = st.customPassword;
      } else if (state.config.passMode === 'random') {
        password = state.randomPassMap.get(st.id) || st.randomPassword || 'Ujian2026*';
      } else {
        password = state.config.uniformPassword;
      }

      if (cleanUser) {
        usernameFreq.set(cleanUser, (usernameFreq.get(cleanUser) || 0) + 1);
      }

      return {
        id: st.id,
        index: idx,
        absenNumber: state.config.absenMulai + idx,
        username: cleanUser,
        rawUsername: st.rawUsername,
        firstname: cleanFirst,
        rawFirstname: st.rawFirstname,
        lastname: lastname,
        email: email,
        password: password,
        cohort: state.config.cohort.trim(),
        course: state.config.course.trim(),
        group: state.config.group.trim(),
      };
    });

    // Second pass: tag duplicates
    let duplicateCount = 0;
    let validCount = 0;

    const results = processed.map((item) => {
      const isDup = item.username ? (usernameFreq.get(item.username) || 0) > 1 : false;
      const isValid = Boolean(item.username && item.firstname && !isDup);

      if (isDup) duplicateCount++;
      if (isValid) validCount++;

      return {
        ...item,
        isDuplicate: isDup,
        isValid: isValid,
      };
    });

    return {
      list: results,
      total: results.length,
      validCount,
      duplicateCount,
    };
  }

  // --- RENDER APP & TABLE ---
  function renderApp() {
    // 1. Update Sample Lastname Preview Badge
    const sampleLastname = computeLastname(0);
    DOM.badgeSampleLastname.textContent = sampleLastname;

    // Update Sample Email Preview Badge
    const sampleEmail = computeEmail('26-01-10-001', sampleLastname);
    if (DOM.badgeSampleEmail) {
      DOM.badgeSampleEmail.textContent = sampleEmail;
      DOM.badgeSampleEmail.title = sampleEmail;
    }

    // 2. Compute processed list
    const { list, total, validCount, duplicateCount } = getComputedStudents();

    // 3. Update stats
    DOM.statTotalStudents.textContent = total.toLocaleString();
    DOM.statValidStudents.textContent = validCount.toLocaleString();
    DOM.statDuplicateCount.textContent = duplicateCount.toLocaleString();

    if (duplicateCount > 0) {
      DOM.statDuplicateCount.className = 'text-lg font-bold text-rose-600 leading-snug animate-pulse';
    } else {
      DOM.statDuplicateCount.className = 'text-lg font-bold text-slate-800 leading-snug';
    }

    if (total > 0) {
      const firstCode = list[0].lastname;
      const lastCode = list[total - 1].lastname;
      DOM.statCodeRange.textContent = `${firstCode} s/d ${lastCode}`;
      DOM.btnExportCsv.removeAttribute('disabled');
      DOM.btnExportXlsx.removeAttribute('disabled');
      DOM.btnCopyCsv.removeAttribute('disabled');
    } else {
      DOM.statCodeRange.textContent = '-';
      DOM.btnExportCsv.setAttribute('disabled', 'true');
      DOM.btnExportXlsx.setAttribute('disabled', 'true');
      DOM.btnCopyCsv.setAttribute('disabled', 'true');
    }

    // 4. Filter list with search query if any
    const query = state.searchQuery.trim().toLowerCase();
    let displayList = list;
    if (query) {
      displayList = list.filter((item) => {
        return (
          item.username.toLowerCase().includes(query) ||
          item.firstname.toLowerCase().includes(query) ||
          item.lastname.toLowerCase().includes(query) ||
          item.email.toLowerCase().includes(query)
        );
      });
      DOM.badgeFilteredCount.classList.remove('hidden');
      DOM.badgeFilteredCount.textContent = `Ditemukan ${displayList.length} dari ${total} data`;
    } else {
      DOM.badgeFilteredCount.classList.add('hidden');
    }

    // 5. Render Table rows
    if (total === 0) {
      DOM.tableEmptyState.classList.remove('hidden');
      DOM.tableFooter.classList.add('hidden');
      DOM.tableBody.innerHTML = '';
      lucide.createIcons();
      return;
    }

    DOM.tableEmptyState.classList.add('hidden');
    DOM.tableFooter.classList.remove('hidden');
    DOM.labelTableCount.textContent = `Menampilkan ${displayList.length} siswa (Total: ${total})`;

    let html = '';
    for (let i = 0; i < displayList.length; i++) {
      const row = displayList[i];
      const dupBadge = row.isDuplicate
        ? `<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700 ml-1 border border-rose-200">Duplikat</span>`
        : '';
      const rowClass = row.isDuplicate ? 'bg-rose-50/70 hover:bg-rose-100/60' : 'hover:bg-slate-50';

      const passDisplay = state.config.isPassVisible
        ? `<span class="font-mono text-slate-800">${escapeHtml(row.password)}</span>`
        : `<span class="font-mono text-slate-400">••••••••</span>`;

      html += `
        <tr class="transition ${rowClass}" data-id="${row.id}">
          <td class="py-2.5 px-3 text-center text-slate-400 font-mono text-[11px]">${row.index + 1}</td>
          
          <!-- Username Cell (Inline editable) -->
          <td class="py-2 px-3 font-mono">
            <div class="flex items-center">
              <span class="editable-cell px-1.5 py-0.5 rounded font-semibold ${row.isDuplicate ? 'text-rose-700 bg-rose-100' : 'text-slate-900'}" 
                contenteditable="true" 
                data-field="rawUsername" 
                title="Klik ganda untuk edit username">${escapeHtml(row.username || row.rawUsername || '-')}</span>
              ${dupBadge}
            </div>
          </td>

          <!-- Password Cell -->
          <td class="py-2 px-3">
            <div class="flex items-center justify-between group">
              <span class="editable-cell px-1.5 py-0.5 rounded" 
                contenteditable="true" 
                data-field="customPassword" 
                title="Klik untuk ubah password baris ini">${passDisplay}</span>
            </div>
          </td>

          <!-- Firstname (Nama Lengkap) Cell (Inline editable) -->
          <td class="py-2 px-3">
            <span class="editable-cell px-1.5 py-0.5 rounded text-slate-800 font-medium" 
              contenteditable="true" 
              data-field="rawFirstname" 
              title="Klik ganda untuk edit nama">${escapeHtml(row.firstname || '-')}</span>
          </td>

          <!-- Lastname (Kode Otomatis) -->
          <td class="py-2 px-3 font-mono font-bold text-blue-700">
            <span class="px-2 py-0.5 rounded bg-blue-50 border border-blue-100">${escapeHtml(row.lastname)}</span>
          </td>

          <!-- Email -->
          <td class="py-2 px-3 font-mono text-slate-600 text-[11px] truncate max-w-[160px]" title="${escapeHtml(row.email)}">
            ${escapeHtml(row.email)}
          </td>

          <!-- Cohort -->
          <td class="py-2 px-3 font-mono text-slate-600 text-[11px]">
            ${escapeHtml(row.cohort || '-')}
          </td>

          <!-- Action -->
          <td class="py-2 px-3 text-center">
            <button type="button" class="btn-delete-row text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition" data-id="${row.id}" title="Hapus siswa ini">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        </tr>
      `;
    }

    DOM.tableBody.innerHTML = html;
    lucide.createIcons();
  }

  // Helper to escape HTML characters
  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- CSV GENERATOR FOR MOODLE ---
  function generateCsvContent() {
    const { list } = getComputedStudents();
    if (!list || list.length === 0) return '';

    // Standard Moodle Upload Users columns
    const headers = ['username', 'password', 'firstname', 'lastname', 'email'];
    
    const hasCohort = Boolean(state.config.cohort.trim());
    const hasCourse = Boolean(state.config.course.trim());
    const hasGroup = Boolean(state.config.group.trim());

    if (hasCohort) headers.push('cohort1');
    if (hasCourse) headers.push('course1');
    if (hasGroup) headers.push('group1');

    const lines = [];
    lines.push(headers.join(','));

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const rowValues = [
        csvEscape(item.username),
        csvEscape(item.password),
        csvEscape(item.firstname),
        csvEscape(item.lastname),
        csvEscape(item.email),
      ];

      if (hasCohort) rowValues.push(csvEscape(item.cohort));
      if (hasCourse) rowValues.push(csvEscape(item.course));
      if (hasGroup) rowValues.push(csvEscape(item.group));

      lines.push(rowValues.join(','));
    }

    return lines.join('\r\n');
  }

  // Proper CSV escaping for comma, newline, quotes
  function csvEscape(val) {
    if (val === undefined || val === null) return '""';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  // --- EXPORT TO CSV MOODLE ---
  function exportMoodleCsv() {
    const csvData = generateCsvContent();
    if (!csvData) {
      showToast('Tidak ada data siswa untuk diekspor!', 'warning');
      return;
    }

    // Add UTF-8 BOM so Moodle and Excel open it properly
    const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const jrsn = cleanIdentifier(state.config.jurusan) || 'all';
    const kls = cleanIdentifier(state.config.kelas) || 'all';
    const filename = `moodle_users_${jrsn}_${kls}_${dateStr}.csv`;

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`File CSV Moodle "${filename}" berhasil diunduh!`, 'success');
  }

  // --- EXPORT REKAP LOGIN KE EXCEL (.XLSX) ---
  function exportRekapExcel() {
    const { list } = getComputedStudents();
    if (!list || list.length === 0) {
      showToast('Tidak ada data siswa untuk diekspor!', 'warning');
      return;
    }

    try {
      const rows = [
        ['NO ABSEN', 'NAMA LENGKAP', 'KODE KELAS (LASTNAME)', 'USERNAME LOGIN', 'PASSWORD', 'EMAIL PESERTA', 'COHORT / ROMBEL'],
      ];

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        rows.push([
          item.absenNumber,
          item.firstname,
          item.lastname,
          item.username,
          item.password,
          item.email,
          item.cohort || '',
        ]);
      }

      const ws = XLSX.utils.aoa_to_sheet(rows);

      // Auto column widths
      ws['!cols'] = [
        { wch: 10 }, // No Absen
        { wch: 32 }, // Nama Lengkap
        { wch: 22 }, // Kode Kelas
        { wch: 20 }, // Username Login
        { wch: 18 }, // Password
        { wch: 30 }, // Email
        { wch: 16 }, // Cohort
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Rekap Login Peserta');

      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const jrsn = cleanIdentifier(state.config.jurusan) || 'all';
      const kls = cleanIdentifier(state.config.kelas) || 'all';
      const filename = `rekap_login_${jrsn}_${kls}_${dateStr}.xlsx`;

      XLSX.writeFile(wb, filename);
      showToast(`File Rekap Excel "${filename}" berhasil diunduh!`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Gagal mengekspor file Excel: ' + err.message, 'error');
    }
  }

  // --- COPY CSV TO CLIPBOARD ---
  function copyCsvToClipboard() {
    const csvData = generateCsvContent();
    if (!csvData) {
      showToast('Tidak ada data untuk disalin!', 'warning');
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(csvData).then(() => {
        showToast('Teks CSV berhasil disalin ke clipboard!', 'success');
      }).catch(() => {
        fallbackCopyText(csvData);
      });
    } else {
      fallbackCopyText(csvData);
    }
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Teks CSV berhasil disalin ke clipboard!', 'success');
    } catch (err) {
      showToast('Gagal menyalin teks ke clipboard', 'error');
    }
    document.body.removeChild(ta);
  }

  // --- ATTACH EVENT LISTENERS ---
  function setupEventListeners() {
    // 1. Parameter Input Listeners
    DOM.inputPrefix.addEventListener('input', (e) => {
      state.config.prefix = e.target.value.toLowerCase().trim();
      renderApp();
    });

    DOM.inputKelas.addEventListener('input', (e) => {
      state.config.kelas = e.target.value.toLowerCase().replace(/\s+/g, '');
      syncCohort();
      renderApp();
    });

    DOM.inputJurusan.addEventListener('input', (e) => {
      state.config.jurusan = e.target.value.toLowerCase().replace(/\s+/g, '');
      syncCohort();
      renderApp();
    });

    DOM.inputAbsenMulai.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      state.config.absenMulai = isNaN(val) || val < 1 ? 1 : val;
      renderApp();
    });

    DOM.selectPadding.addEventListener('change', (e) => {
      state.config.paddingDigits = parseInt(e.target.value, 10) || 2;
      renderApp();
    });

    // Quick chips Jurusan
    document.getElementById('quick-jurusan-container').addEventListener('click', (e) => {
      const btn = e.target.closest('.quick-chip');
      if (!btn) return;
      const val = btn.getAttribute('data-val');
      DOM.inputJurusan.value = val;
      state.config.jurusan = val;
      syncCohort();
      renderApp();
    });

    // Quick chips Kelas
    document.getElementById('quick-kelas-container').addEventListener('click', (e) => {
      const btn = e.target.closest('.quick-chip-kelas');
      if (!btn) return;
      const val = btn.getAttribute('data-val');
      DOM.inputKelas.value = val;
      state.config.kelas = val;
      syncCohort();
      renderApp();
    });

    // 2. Password Mode & Inputs
    DOM.radioPassUniform.addEventListener('change', () => {
      state.config.passMode = 'uniform';
      DOM.badgePassMode.textContent = 'Seragam';
      DOM.badgePassMode.className = 'px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-medium text-[11px]';
      DOM.sectionUniformPass.classList.remove('hidden');
      DOM.sectionRandomPass.classList.add('hidden');
      renderApp();
    });

    DOM.radioPassRandom.addEventListener('change', () => {
      state.config.passMode = 'random';
      DOM.badgePassMode.textContent = 'Acak Siswa';
      DOM.badgePassMode.className = 'px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-medium text-[11px]';
      DOM.sectionUniformPass.classList.add('hidden');
      DOM.sectionRandomPass.classList.remove('hidden');
      renderApp();
    });

    // Real-time uniform password keystroke updates
    DOM.inputUniformPassword.addEventListener('input', (e) => {
      state.config.uniformPassword = e.target.value;
      updatePasswordPolicyUI();
      renderApp();
    });

    // Show/hide uniform password toggle
    DOM.btnTogglePassVisibility.addEventListener('click', () => {
      state.config.isPassVisible = !state.config.isPassVisible;
      DOM.inputUniformPassword.type = state.config.isPassVisible ? 'text' : 'password';
      DOM.btnTogglePassVisibility.innerHTML = `<i data-lucide="${state.config.isPassVisible ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
      lucide.createIcons();
      renderApp();
    });

    // Preset password buttons
    document.querySelectorAll('.btn-preset-pass').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pass = btn.getAttribute('data-pass');
        DOM.inputUniformPassword.value = pass;
        state.config.uniformPassword = pass;
        updatePasswordPolicyUI();
        renderApp();
      });
    });

    // Regenerate random passwords
    DOM.btnRegenerateRandomPass.addEventListener('click', () => {
      state.students.forEach((st) => {
        const newPass = generateReadablePassword(8);
        st.randomPassword = newPass;
        state.randomPassMap.set(st.id, newPass);
      });
      renderApp();
      showToast('Password acak seluruh siswa berhasil dibuat ulang!', 'info');
    });

    // 3. Email & Cohort Inputs
    if (DOM.selectEmailPattern) {
      DOM.selectEmailPattern.addEventListener('change', (e) => {
        state.config.emailPattern = e.target.value;
        renderApp();
      });
    }

    DOM.inputEmailDomain.addEventListener('input', (e) => {
      state.config.emailDomain = e.target.value.trim();
      renderApp();
    });

    DOM.inputCohort.addEventListener('input', (e) => {
      state.config.cohort = e.target.value.trim();
      renderApp();
    });

    DOM.btnSyncCohort.addEventListener('click', () => {
      syncCohort();
      renderApp();
      showToast('Cohort berhasil disinkronkan!', 'info');
    });

    DOM.inputCourse.addEventListener('input', (e) => {
      state.config.course = e.target.value.trim();
    });

    DOM.inputGroup.addEventListener('input', (e) => {
      state.config.group = e.target.value.trim();
    });

    // 4. Tabs Switcher
    DOM.tabBtnUpload.addEventListener('click', () => {
      DOM.tabBtnUpload.className = 'flex-1 py-2 text-center border-b-2 border-blue-600 text-blue-600 font-semibold flex items-center justify-center gap-1.5 transition';
      DOM.tabBtnPaste.className = 'flex-1 py-2 text-center border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5 transition';
      DOM.tabContentUpload.classList.remove('hidden');
      DOM.tabContentPaste.classList.add('hidden');
    });

    DOM.tabBtnPaste.addEventListener('click', () => {
      DOM.tabBtnPaste.className = 'flex-1 py-2 text-center border-b-2 border-blue-600 text-blue-600 font-semibold flex items-center justify-center gap-1.5 transition';
      DOM.tabBtnUpload.className = 'flex-1 py-2 text-center border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5 transition';
      DOM.tabContentPaste.classList.remove('hidden');
      DOM.tabContentUpload.classList.add('hidden');
    });

    // 5. File Drag & Drop & Picker
    DOM.dropZone.addEventListener('click', () => DOM.fileInput.click());

    DOM.fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleUploadedFile(e.target.files[0]);
        DOM.fileInput.value = '';
      }
    });

    ['dragenter', 'dragover'].forEach((eventName) => {
      DOM.dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        DOM.dropZone.classList.add('border-blue-500', 'bg-blue-50/70');
      });
    });

    ['dragleave', 'drop'].forEach((eventName) => {
      DOM.dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        DOM.dropZone.classList.remove('border-blue-500', 'bg-blue-50/70');
      });
    });

    DOM.dropZone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      if (dt && dt.files && dt.files.length > 0) {
        handleUploadedFile(dt.files[0]);
      }
    });

    // 6. Template Download & Paste actions
    DOM.btnDownloadTemplate.addEventListener('click', downloadExcelTemplate);
    DOM.btnProcessPaste.addEventListener('click', processPastedText);
    DOM.btnClearPaste.addEventListener('click', () => {
      DOM.textareaPaste.value = '';
      DOM.textareaPaste.focus();
    });

    // 7. Table Inline Editing (contentEditable blur / keydown)
    DOM.tableBody.addEventListener('blur', (e) => {
      const cell = e.target.closest('.editable-cell');
      if (!cell) return;

      const tr = cell.closest('tr');
      const studentId = tr.getAttribute('data-id');
      const field = cell.getAttribute('data-field');
      const newValue = cell.innerText.trim();

      const student = state.students.find((s) => s.id === studentId);
      if (student && field) {
        student[field] = newValue;
        renderApp();
      }
    }, true);

    DOM.tableBody.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cell = e.target.closest('.editable-cell');
        if (cell) {
          e.preventDefault();
          cell.blur();
        }
      }
    });

    // Delete single row button
    DOM.tableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-delete-row');
      if (!btn) return;
      const studentId = btn.getAttribute('data-id');
      state.students = state.students.filter((s) => s.id !== studentId);
      renderApp();
      showToast('Baris siswa dihapus, penomoran kode otomatis disesuaikan!', 'info');
    });

    // 8. Search input
    DOM.inputSearch.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderApp();
    });

    // 9. Export Buttons
    DOM.btnExportCsv.addEventListener('click', exportMoodleCsv);
    DOM.btnExportXlsx.addEventListener('click', exportRekapExcel);
    DOM.btnCopyCsv.addEventListener('click', copyCsvToClipboard);

    // 10. Sample Data & Reset Buttons
    const loadSampleHandler = () => {
      state.students = [];
      state.randomPassMap.clear();
      addStudentsFromRawPairs(SAMPLE_STUDENTS.map(s => ({ username: s.rawUsername, nama: s.rawFirstname })));
    };

    DOM.btnLoadSample.addEventListener('click', loadSampleHandler);
    DOM.btnEmptyLoadSample.addEventListener('click', loadSampleHandler);

    DOM.btnResetData.addEventListener('click', () => {
      if (state.students.length === 0) return;
      if (confirm('Apakah Anda yakin ingin mengosongkan seluruh data siswa?')) {
        state.students = [];
        state.randomPassMap.clear();
        renderApp();
        showToast('Seluruh data siswa telah dibersihkan.', 'info');
      }
    });
  }

  // --- INITIALIZATION ---
  function init() {
    updatePasswordPolicyUI();
    syncCohort();
    setupEventListeners();

    // Auto-load sample data if query param ?sample or ?demo is present
    if (new URLSearchParams(window.location.search).has('sample') || new URLSearchParams(window.location.search).has('demo')) {
      state.students = [];
      state.randomPassMap.clear();
      addStudentsFromRawPairs(SAMPLE_STUDENTS.map(s => ({ username: s.rawUsername, nama: s.rawFirstname })));
    } else {
      renderApp();
    }

    lucide.createIcons();
  }

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
