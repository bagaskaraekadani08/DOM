const STORAGE_KEY = 'nirwana-b-patients-v1';
const colors = [
  { background: '#eeebff', foreground: '#665fc0' },
  { background: '#e8f4ff', foreground: '#4d82bc' },
  { background: '#fff0e7', foreground: '#c27b4f' },
  { background: '#e8f7f0', foreground: '#4c9b76' },
  { background: '#ffedf1', foreground: '#bc6d84' },
];

const today = new Date();
const dateOnly = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const demoPatients = [
  { id: 'NB-001', name: 'Alya Putri', gender: 'Perempuan', age: 24, phone: '08•• •••• 2410', complaint: 'Pemeriksaan rutin', visitDate: dateOnly(today), status: 'Menunggu' },
  { id: 'NB-002', name: 'Rizky Pratama', gender: 'Laki-laki', age: 31, phone: '08•• •••• 8352', complaint: 'Sakit kepala', visitDate: dateOnly(today), status: 'Dilayani' },
  { id: 'NB-003', name: 'Nadia Safitri', gender: 'Perempuan', age: 28, phone: '08•• •••• 1578', complaint: 'Kontrol kesehatan', visitDate: dateOnly(today), status: 'Selesai' },
  { id: 'NB-004', name: 'Dimas Saputra', gender: 'Laki-laki', age: 42, phone: '08•• •••• 6021', complaint: 'Konsultasi umum', visitDate: dateOnly(today), status: 'Menunggu' },
];

function loadPatients() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demoPatients));
      return [...demoPatients];
    }
    const patients = JSON.parse(stored);
    if (!Array.isArray(patients)) throw new Error('Data pasien harus berupa daftar.');
    return patients;
  } catch (error) {
    console.error('Data pasien lokal tidak dapat dibaca.', error);
    showToast('Data pasien tidak dapat dibaca. Muat ulang halaman untuk mencoba kembali.');
    return [];
  }
}

const byId = (id) => document.getElementById(id);
const tableBody = byId('patient-table-body');
const form = byId('patient-form');
const searchInput = byId('patient-search');
const statusFilter = byId('status-filter');
const emptyState = byId('empty-state');
const toast = byId('toast');
let toastTimeout;
let patients = loadPatients();

function savePatients() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    return true;
  } catch (error) {
    console.error('Data pasien tidak dapat disimpan.', error);
    showToast('Penyimpanan browser penuh atau tidak tersedia. Perubahan tidak disimpan.');
    return false;
  }
}

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(`${value}T00:00:00`));
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function makeIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

function makeCell(row, value, className = '') {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  cell.textContent = value;
  row.append(cell);
  return cell;
}

function makePatientRow(patient, index) {
  const row = document.createElement('tr');

  const patientCell = document.createElement('td');
  const patientInfo = document.createElement('div');
  patientInfo.className = 'patient-cell';
  const avatar = document.createElement('span');
  avatar.className = 'patient-avatar';
  avatar.textContent = initials(patient.name);
  const color = colors[index % colors.length];
  avatar.style.backgroundColor = color.background;
  avatar.style.color = color.foreground;
  const copy = document.createElement('span');
  copy.className = 'patient-copy';
  const name = document.createElement('strong');
  name.textContent = patient.name;
  const code = document.createElement('span');
  code.textContent = patient.id;
  copy.append(name, code);
  patientInfo.append(avatar, copy);
  patientCell.append(patientInfo);
  row.append(patientCell);

  makeCell(row, patient.gender);
  const complaint = makeCell(row, patient.complaint, 'complaint-cell');
  complaint.title = patient.complaint;
  makeCell(row, formatDate(patient.visitDate));

  const statusCell = document.createElement('td');
  const status = document.createElement('span');
  status.className = `status-pill status-${patient.status.toLowerCase()}`;
  status.textContent = patient.status;
  statusCell.append(status);
  row.append(statusCell);

  const actionCell = document.createElement('td');
  const deleteButton = document.createElement('button');
  deleteButton.className = 'delete-button';
  deleteButton.type = 'button';
  deleteButton.setAttribute('aria-label', `Hapus data ${patient.name}`);
  deleteButton.append(makeIcon('x'));
  deleteButton.addEventListener('click', () => removePatient(patient.id));
  actionCell.append(deleteButton);
  row.append(actionCell);
  return row;
}

function renderPatients() {
  const query = searchInput.value.trim().toLocaleLowerCase('id-ID');
  const selectedStatus = statusFilter.value;
  const filtered = patients.filter((patient) => {
    const matchesQuery = `${patient.name} ${patient.complaint} ${patient.id}`.toLocaleLowerCase('id-ID').includes(query);
    return matchesQuery && (selectedStatus === 'all' || patient.status === selectedStatus);
  });
  const sorted = [...filtered].sort((a, b) => b.visitDate.localeCompare(a.visitDate) || b.id.localeCompare(a.id));

  tableBody.replaceChildren(...sorted.map(makePatientRow));
  emptyState.hidden = sorted.length !== 0;
  byId('results-count').textContent = `Menampilkan ${sorted.length} dari ${patients.length} pasien`;
  byId('nav-patient-count').textContent = String(patients.length).padStart(2, '0');

  const todayDate = dateOnly(today);
  const todayPatients = patients.filter((patient) => patient.visitDate === todayDate);
  byId('total-patients').textContent = String(patients.length);
  byId('today-visits').textContent = String(todayPatients.length);
  byId('waiting-patients').textContent = String(todayPatients.filter((patient) => patient.status === 'Menunggu').length);
  byId('completed-patients').textContent = String(todayPatients.filter((patient) => patient.status === 'Selesai').length);
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 3200);
}

function removePatient(id) {
  const removed = patients.find((patient) => patient.id === id);
  if (!removed) return;
  const previous = patients;
  patients = patients.filter((patient) => patient.id !== id);
  if (!savePatients()) {
    patients = previous;
    return;
  }
  renderPatients();
  showToast(`Data ${removed.name} berhasil dihapus.`);
}

function nextPatientId() {
  const next = patients.reduce((highest, patient) => {
    const number = Number(patient.id.match(/^NB-(\d+)$/)?.[1] || 0);
    return Math.max(highest, number);
  }, 0) + 1;
  return `NB-${String(next).padStart(3, '0')}`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const newPatient = {
    id: nextPatientId(),
    name: String(formData.get('name')).trim(),
    gender: String(formData.get('gender')),
    age: Number(formData.get('age')),
    phone: String(formData.get('phone')).trim(),
    complaint: String(formData.get('complaint')).trim(),
    visitDate: String(formData.get('visitDate')),
    status: 'Menunggu',
  };
  const previous = patients;
  patients = [...patients, newPatient];
  if (!savePatients()) {
    patients = previous;
    return;
  }

  form.reset();
  byId('patient-visit').value = dateOnly(new Date());
  searchInput.value = '';
  statusFilter.value = 'all';
  renderPatients();
  showToast(`Pasien ${newPatient.name} berhasil didaftarkan.`);
});

searchInput.addEventListener('input', renderPatients);
statusFilter.addEventListener('change', renderPatients);
byId('view-all-button').addEventListener('click', () => {
  searchInput.value = '';
  statusFilter.value = 'all';
  renderPatients();
  byId('pasien').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

const dateLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
byId('today-label').textContent = dateLabel.format(today);
byId('date-eyebrow').textContent = dateLabel.format(today).toLocaleUpperCase('id-ID');
byId('patient-visit').value = dateOnly(today);
byId('patient-visit').min = dateOnly(today);
renderPatients();
