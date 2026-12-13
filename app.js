// =====================================================
// 1) دوال صغيرة لتعريف الحقول
// =====================================================
// name = اسم العمود في قاعدة البيانات ، label = الاسم اللي بيظهر
function field(name, label, type = 'text', extra = {}) {
  return { name, label, type, required: true, ...extra };
}
// حقل اختيار من قائمة
function select(name, label, options, extra = {}) {
  return field(name, label, 'select', { options, ...extra });
}
// حقل مربوط بجدول تاني (Foreign Key)
function ref(name, label, table, extra = {}) {
  return field(name, label, 'ref', { table, ...extra });
}
const optional = { required: false };

// =====================================================
// 2) تعريف الجداول (نفس أعمدة وشروط الـ SQL)
// =====================================================
const paymentMethods = ['نقدي', 'تحويل بنكي', 'بطاقة ائتمان', 'شيك', 'إنستاباي'];

const tables = {
  staff: {
    title: 'الموظفين', key: 'Staff_ID', show: 'Full_Name',
    fields: [
      field('Full_Name', 'الاسم', 'text', { minLen: 3, noDigits: true }),
      field('Email', 'البريد', 'email', { unique: true }),
      field('Phone', 'الموبايل', 'tel', { unique: true }),
      select('Role', 'الوظيفة', ['مدير نظام', 'مبيعات', 'محاسب', 'مدير مشروع']),
      field('Salary', 'المرتب', 'number', { min: 0.01 }),
      field('Is_Active', 'نشط', 'checkbox', { required: false, value: true })
    ]
  },
  users: {
    title: 'العملاء المسجلين', key: 'User_ID', show: 'Full_Name',
    fields: [
      field('Full_Name', 'الاسم', 'text', { minLen: 3, noDigits: true }),
      field('Email', 'البريد', 'email', { unique: true }),
      field('Phone', 'الموبايل', 'tel', { unique: true })
    ]
  },
  projects: {
    title: 'المشاريع', key: 'Project_ID', show: 'Project_Name',
    fields: [
      field('Project_Name', 'اسم المشروع', 'text', { minLen: 3 }),
      field('Location', 'الموقع', 'text', { minLen: 5 }),
      field('Description', 'الوصف', 'textarea', { minLen: 10 }),
      ref('Staff_ID', 'المسؤول', 'staff')
    ]
  },
  units: {
    title: 'الوحدات', key: 'Unit_ID', show: 'Code',
    fields: [
      field('Code', 'كود الوحدة', 'text', { minLen: 2, noSpaces: true, unique: true }),
      ref('Project_ID', 'المشروع', 'projects'),
      select('Availability_Status', 'الحالة', ['متاحة', 'محجوزة', 'مباعة', 'معلقة']),
      select('Finishing_Status', 'التشطيب', ['على الطوب', 'نصف تشطيب', 'تشطيب كامل', 'سوبر لوكس']),
      field('Price', 'السعر', 'number', { min: 0.01 }),
      field('Floor', 'الدور', 'number', { min: -1, step: 1 }),
      field('Area', 'المساحة (م²)', 'number', { min: 0.01 }),
      field('Rooms', 'عدد الغرف', 'number', { min: 0, step: 1 }),
      select('Direction', 'الاتجاه', ['بحري', 'قبلي', 'شرقي', 'غربي', 'بحري شرقي', 'بحري غربي', 'قبلي شرقي', 'قبلي غربي'], optional)
    ]
  },
  updates: {
    title: 'تحديثات التشطيب', key: 'Update_ID', show: 'Current_Stage',
    fields: [
      ref('Unit_ID', 'الوحدة', 'units'),
      field('Update_Date', 'التاريخ', 'date', { notFuture: true }),
      field('Current_Stage', 'المرحلة الحالية', 'text', { minLen: 3 }),
      field('Completion_Percentage', 'نسبة الإنجاز %', 'number', { min: 0, max: 100 })
    ]
  },
  images: {
    title: 'صور التشطيب', key: 'id', show: 'Img_URL',
    fields: [
      ref('Update_ID', 'التحديث', 'updates'),
      field('Img_URL', 'رابط الصورة', 'text', { minLen: 10, noSpaces: true, isUrl: true })
    ]
  },
  leads: {
    title: 'العملاء المحتملين', key: 'Lead_ID', show: 'Customer_Name',
    fields: [
      field('Customer_Name', 'اسم العميل', 'text', { minLen: 3, noDigits: true }),
      field('Customer_Phone', 'الموبايل', 'tel'),
      field('Customer_Email', 'البريد', 'email', optional),
      select('Lead_Status', 'الحالة', ['جديد', 'تم التواصل', 'مهتم', 'مؤهل', 'تم التحويل', 'مفقود']),
      field('Source', 'المصدر', 'text', { minLen: 2 }),
      field('Contact_Date', 'تاريخ التواصل', 'datetime-local', { notFuture: true }),
      ref('Staff_ID', 'الموظف', 'staff', optional),
      ref('User_ID', 'حساب العميل', 'users', optional),
      field('Notes', 'ملاحظات', 'textarea', optional)
    ]
  },
  reservations: {
    title: 'الحجوزات', key: 'Reservation_ID', show: 'Reservation_ID',
    fields: [
      ref('User_ID', 'العميل', 'users'),
      ref('Unit_ID', 'الوحدة', 'units'),
      select('Reservation_Type', 'نوع الحجز', ['مبدئي', 'مؤكد', 'استمارة رغبة']),
      select('Reservation_Status', 'حالة الحجز', ['قيد الانتظار', 'نشط', 'منتهي', 'ملغي', 'محول لعقد']),
      select('Booking_Status', 'حالة المراجعة', ['تحت المراجعة', 'مقبول', 'مرفوض']),
      field('Deposit_Amount', 'مبلغ العربون', 'number', { min: 0 }),
      select('Deposit_Payment_Method', 'طريقة الدفع', paymentMethods),
      field('Created_At', 'تاريخ الحجز', 'datetime-local'),
      field('Expires_At', 'تاريخ الانتهاء', 'datetime-local'),
      select('Refund_Status', 'حالة الاسترداد', ['غير منطبق', 'قيد المراجعة', 'تم الاسترداد', 'مخصوم'], optional),
      field('Deposit_Receipt', 'رقم الإيصال', 'text', { required: false, minLen: 3 })
    ]
  },
  visits: {
    title: 'زيارات الموقع', key: 'Visit_ID', show: 'Visit_ID',
    fields: [
      field('Visit_Date', 'تاريخ الزيارة', 'datetime-local', { min: '2020-01-01T00:00' }),
      ref('Staff_ID', 'الموظف', 'staff'),
      ref('Reservation_ID', 'رقم الحجز', 'reservations', optional),
      field('Visit_Feedback', 'تقييم الزيارة', 'textarea', { required: false, minLen: 3 }),
      field('Customer_Notes', 'ملاحظات العميل', 'textarea', { required: false, minLen: 3 })
    ]
  },
  contracts: {
    title: 'العقود', key: 'Contract_ID', show: 'Contract_ID',
    fields: [
      ref('Reservation_ID', 'رقم الحجز', 'reservations', { unique: true }),
      field('Total_Price', 'السعر الإجمالي', 'number', { min: 0.01 }),
      field('Down_Payment', 'المقدم', 'number', { min: 0 }),
      field('Sign_Date', 'تاريخ التوقيع', 'datetime-local'),
      select('Contract_Status', 'حالة العقد', ['مسودة', 'ساري', 'مكتمل', 'مفسوخ', 'ملغي']),
      field('Security_Deposit', 'وديعة التأمين', 'number', { required: false, min: 0 }),
      field('Maintenance_Deposite', 'وديعة الصيانة', 'number', { required: false, min: 0 }),
      select('Payment_Frequency', 'نظام الأقساط', ['شهري', 'ربع سنوي', 'نصف سنوي', 'سنوي'], optional),
      field('Installments_Count', 'عدد الأقساط', 'number', { required: false, min: 1, step: 1 }),
      ref('Verified_BY_Staff_ID', 'راجعه', 'staff', optional),
      field('Accountant_Approval', 'موافقة المحاسب', 'checkbox', optional)
    ]
  },
  commissions: {
    title: 'العمولات', key: 'Commission_ID', show: 'Commission_ID',
    fields: [
      ref('Contract_ID', 'رقم العقد', 'contracts'),
      ref('Staff_ID', 'الموظف', 'staff'),
      field('Sales_Commission', 'قيمة العمولة', 'number', { min: 0 }),
      field('Commission_Precentage', 'النسبة %', 'number', { min: 0, max: 100 }),
      select('PayOut_Status', 'حالة الصرف', ['معلقة', 'معتمدة', 'مدفوعة', 'ملغاة'])
    ]
  },
  installments: {
    title: 'الأقساط', key: 'Installment_ID', show: 'Installment_ID',
    fields: [
      ref('Contract_ID', 'رقم العقد', 'contracts'),
      field('Installment_Number', 'رقم القسط', 'number', { min: 1, step: 1 }),
      field('Installment_Amount', 'قيمة القسط', 'number', { min: 0.01 }),
      field('Due_Date', 'تاريخ الاستحقاق', 'date'),
      select('Payment_Status', 'حالة الدفع', ['قيد الانتظار', 'مدفوع', 'متأخر', 'ملغي', 'مدفوع جزئياً']),
      select('Payment_Method', 'طريقة الدفع', paymentMethods, optional),
      field('Check_Number', 'رقم الشيك', 'text', { required: false, minLen: 3 }),
      field('Paid_At', 'تاريخ الدفع', 'date', optional),
      field('Payment_Receipt', 'رقم الإيصال', 'text', optional),
      ref('Verified_BY_Staff_ID', 'راجعه', 'staff', optional)
    ]
  }
};

// أيقونة لكل صفحة (من Bootstrap Icons)
const icons = {
  home: 'speedometer2', staff: 'person-badge', users: 'people', projects: 'buildings',
  units: 'house-door', updates: 'hammer', images: 'images', leads: 'telephone',
  reservations: 'bookmark-check', visits: 'geo-alt', contracts: 'file-earmark-text',
  commissions: 'cash-coin', installments: 'calendar-check'
};

// لون لكل حالة
const colors = {
  'متاحة': 'success', 'محجوزة': 'warning', 'مباعة': 'danger', 'معلقة': 'secondary',
  'مدفوع': 'success', 'مدفوعة': 'success', 'متأخر': 'danger', 'ملغي': 'danger', 'ملغاة': 'danger',
  'مقبول': 'success', 'مرفوض': 'danger', 'نشط': 'success', 'ساري': 'success', 'مفقود': 'danger',
  'جديد': 'primary', 'مهتم': 'info', 'مؤهل': 'info', 'تم التحويل': 'success'
};

function badge(text) {
  const color = colors[text] || 'secondary';
  return `<span class="badge rounded-pill text-bg-${color}">${safe(text)}</span>`;
}

const money = n => Number(n).toLocaleString('en-US') + ' ج.م';

// =====================================================
// 3) البيانات (متخزنة في المتصفح localStorage)
// =====================================================
const sampleData = {
  staff: [{ Staff_ID: 1, Full_Name: 'أحمد محمد', Email: 'ahmed@test.com', Phone: '01012345678', Role: 'مبيعات', Salary: 9000, Is_Active: true }],
  users: [{ User_ID: 1, Full_Name: 'منى علي', Email: 'mona@test.com', Phone: '01198765432' }],
  projects: [{ Project_ID: 1, Project_Name: 'كمبوند النخيل', Location: 'المنيا الجديدة', Description: 'مشروع سكني متكامل الخدمات', Staff_ID: 1 },
    { Project_ID: 2, Project_Name: 'أبراج الياسمين', Location: 'القاهرة الجديدة', Description: 'أبراج سكنية بمساحات متنوعة', Staff_ID: 1 }],
  units: [
    { Unit_ID: 1, Code: 'A-101', Project_ID: 1, Availability_Status: 'متاحة', Finishing_Status: 'نصف تشطيب', Price: 1500000, Floor: 1, Area: 120, Rooms: 3, Direction: 'بحري' },
    { Unit_ID: 2, Code: 'A-204', Project_ID: 1, Availability_Status: 'محجوزة', Finishing_Status: 'تشطيب كامل', Price: 1850000, Floor: 2, Area: 135, Rooms: 3, Direction: 'بحري شرقي' },
    { Unit_ID: 3, Code: 'A-305', Project_ID: 1, Availability_Status: 'مباعة', Finishing_Status: 'سوبر لوكس', Price: 2400000, Floor: 3, Area: 160, Rooms: 4, Direction: 'بحري غربي' },
    { Unit_ID: 4, Code: 'B-102', Project_ID: 2, Availability_Status: 'متاحة', Finishing_Status: 'على الطوب', Price: 980000, Floor: 1, Area: 90, Rooms: 2, Direction: 'قبلي' },
    { Unit_ID: 5, Code: 'B-401', Project_ID: 2, Availability_Status: 'متاحة', Finishing_Status: 'تشطيب كامل', Price: 1650000, Floor: 4, Area: 125, Rooms: 3, Direction: 'شرقي' },
    { Unit_ID: 6, Code: 'B-502', Project_ID: 2, Availability_Status: 'معلقة', Finishing_Status: 'نصف تشطيب', Price: 1320000, Floor: 5, Area: 110, Rooms: 2, Direction: 'غربي' }
  ]
};

let db = JSON.parse(localStorage.getItem('realEstate2')) || sampleData;
Object.keys(tables).forEach(name => db[name] = db[name] || []);

function saveData() {
  localStorage.setItem('realEstate2', JSON.stringify(db));
}

// =====================================================
// 4) دوال مساعدة
// =====================================================
const $ = id => document.getElementById(id);

// حماية من إدخال كود HTML جوه البيانات
function safe(text) {
  return String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// الاسم اللي بيظهر بدل رقم الـ Foreign Key
function refName(tableName, id) {
  const table = tables[tableName];
  const row = db[tableName].find(r => r[table.key] === id);
  if (!row) return '';
  return table.show === table.key ? '#' + id : row[table.show];
}

// الوقت الحالي بنفس شكل حقول التاريخ
function now() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

// =====================================================
// 5) عرض الصفحات
// =====================================================
let current = 'home';   // الصفحة المفتوحة
let editId = null;      // رقم السجل اللي بنعدله (null = إضافة)
const modal = new bootstrap.Modal($('formModal'));

function showPage(name) {
  current = name;
  $('search').value = '';
  $('home').classList.toggle('d-none', name !== 'home');
  $('tablePage').classList.toggle('d-none', name === 'home');
  $('pageTitle').textContent = name === 'home' ? 'الرئيسية' : tables[name].title;
  drawMenu();
  name === 'home' ? drawHome() : drawTable();
}

function drawMenu() {
  const items = [['home', 'الرئيسية'], ...Object.entries(tables).map(([k, t]) => [k, t.title])];
  $('menu').innerHTML = items.map(([name, title]) => `
    <button class="menu-btn ${name === current ? 'active' : ''}" onclick="showPage('${name}')">
      <i class="bi bi-${icons[name]}"></i> ${title}
    </button>`).join('');
}

function drawHome() {
  const units = db.units;
  const available = units.filter(u => u.Availability_Status === 'متاحة');
  const total = available.reduce((sum, u) => sum + u.Price, 0);

  // كروت الأرقام: [العنوان ، الرقم ، الأيقونة ، اللون ، الصفحة]
  const cards = [
    ['المشاريع', db.projects.length, 'buildings', 'blue', 'projects'],
    ['وحدات متاحة', available.length, 'house-check', 'green', 'units'],
    ['الحجوزات', db.reservations.length, 'bookmark-check', 'orange', 'reservations'],
    ['العملاء المحتملين', db.leads.length, 'telephone', 'purple', 'leads']
  ];

  const statCards = cards.map(([title, count, icon, color, page]) => `
    <div class="col-6 col-xl-3">
      <div class="stat ${color}" onclick="showPage('${page}')">
        <i class="bi bi-${icon}"></i>
        <h2>${count}</h2>
        <p>${title}</p>
      </div>
    </div>`).join('');

  // شريط نسبة لكل حالة
  const bars = ['متاحة', 'محجوزة', 'مباعة', 'معلقة'].map(status => {
    const count = units.filter(u => u.Availability_Status === status).length;
    const percent = units.length ? Math.round(count / units.length * 100) : 0;
    return `<div class="d-flex justify-content-between mt-3"><span>${status}</span><b>${count}</b></div>
      <div class="progress"><div class="progress-bar bg-${colors[status]}" style="width:${percent}%"></div></div>`;
  }).join('');

  const latest = units.slice(-4).reverse().map(u => `
    <li class="list-group-item d-flex justify-content-between align-items-center px-0">
      <div><b>${safe(u.Code)}</b><br><small class="text-muted">${safe(refName('projects', u.Project_ID))}</small></div>
      <div class="text-start">${money(u.Price)}<br>${badge(u.Availability_Status)}</div>
    </li>`).join('');

  $('home').innerHTML = `
    <div class="hero mb-4">
      <h2>أهلاً بيك 👋</h2>
      <p>إجمالي قيمة الوحدات المتاحة للبيع</p>
      <h1>${money(total)}</h1>
    </div>
    <div class="row g-3 mb-4">${statCards}</div>
    <div class="row g-4">
      <div class="col-lg-6"><div class="card h-100"><div class="card-body">
        <h5 class="fw-bold">حالة الوحدات</h5>${bars}
      </div></div></div>
      <div class="col-lg-6"><div class="card h-100"><div class="card-body">
        <h5 class="fw-bold">أحدث الوحدات</h5><ul class="list-group list-group-flush">${latest}</ul>
      </div></div></div>
    </div>`;
}

// الوحدات بتتعرض كروت بدل الجدول
function drawUnits(list) {
  $('unitCards').innerHTML = list.map(u => `
    <div class="col-sm-6 col-xl-4">
      <div class="card unit-card h-100">
        <div class="unit-top">
          <i class="bi bi-building"></i>
          ${badge(u.Availability_Status)}
        </div>
        <div class="card-body">
          <h5 class="fw-bold mb-0">وحدة ${safe(u.Code)}</h5>
          <p class="text-muted"><i class="bi bi-geo-alt"></i> ${safe(refName('projects', u.Project_ID))}</p>
          <div class="d-flex justify-content-between small">
            <span><i class="bi bi-arrows-angle-expand"></i> ${u.Area} م²</span>
            <span><i class="bi bi-door-open"></i> ${u.Rooms} غرف</span>
            <span><i class="bi bi-layers"></i> دور ${u.Floor}</span>
          </div>
          <p class="small mt-2 mb-0">${safe(u.Finishing_Status)} ${u.Direction ? '• ' + safe(u.Direction) : ''}</p>
        </div>
        <div class="card-footer d-flex justify-content-between align-items-center">
          <b class="text-primary fs-5">${money(u.Price)}</b>
          <div>
            <button class="btn btn-sm btn-light" title="تعديل" onclick="openForm(${u.Unit_ID})"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-light text-danger" title="حذف" onclick="deleteRow(${u.Unit_ID})"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      </div>
    </div>`).join('') || '<p class="text-center text-muted">لا توجد بيانات</p>';
}

// شكل القيمة جوه الجدول
function format(f, value) {
  if (f.type === 'checkbox') return value ? '✅' : '❌';
  if (value === null || value === undefined || value === '') return '-';
  if (f.type === 'ref') return safe(refName(f.table, value));
  if (f.type === 'datetime-local') return safe(value.replace('T', ' '));
  if (colors[value]) return badge(value);
  return safe(value);
}

function drawTable() {
  const table = tables[current];
  const word = $('search').value.trim().toLowerCase();

  $('tableHead').innerHTML = '<tr><th>#</th>' +
    table.fields.map(f => `<th>${f.label}</th>`).join('') + '<th>تحكم</th></tr>';

  const rows = db[current].map(row => {
    const id = row[table.key];
    const cells = table.fields.map(f => `<td>${format(f, row[f.name])}</td>`).join('');
    return `<tr><td>${id}</td>${cells}<td>
      <button class="btn btn-sm btn-outline-primary" onclick="openForm(${id})">تعديل</button>
      <button class="btn btn-sm btn-outline-danger" onclick="deleteRow(${id})">حذف</button>
    </td></tr>`;
  });

  // البحث في كل حقول السجل
  const match = row => {
    const text = table.fields.map(f =>
      f.type === 'ref' ? refName(f.table, row[f.name]) : row[f.name]).join(' ');
    return text.toLowerCase().includes(word);
  };
  const found = rows.filter((html, i) => match(db[current][i]));

  $('tableBody').innerHTML = found.join('') ||
    `<tr><td colspan="${table.fields.length + 2}" class="text-center text-muted py-4">لا توجد بيانات</td></tr>`;

  const isUnits = current === 'units';
  $('unitCards').classList.toggle('d-none', !isUnits);
  $('tableWrap').classList.toggle('d-none', isUnits);
  if (isUnits) drawUnits(db.units.filter(match));
}

// =====================================================
// 6) الفورم (إضافة وتعديل)
// =====================================================
function inputHtml(f, value) {
  const attrs = `name="${f.name}" id="${f.name}" ${f.required ? 'required' : ''}`;

  if (f.type === 'checkbox') {
    return `<input type="checkbox" class="form-check-input d-block" ${attrs} ${value ? 'checked' : ''}>`;
  }
  if (f.type === 'textarea') {
    return `<textarea class="form-control" ${attrs}>${safe(value)}</textarea>`;
  }
  if (f.type === 'select' || f.type === 'ref') {
    // كل اختيار: [القيمة ، النص]
    const list = f.type === 'select'
      ? f.options.map(o => [o, o])
      : db[f.table].map(r => {
          const id = r[tables[f.table].key];
          return [id, refName(f.table, id)];
        });
    const options = list.map(([v, text]) =>
      `<option value="${safe(v)}" ${v === value ? 'selected' : ''}>${safe(text)}</option>`).join('');
    return `<select class="form-select" ${attrs}><option value="">-- اختر --</option>${options}</select>`;
  }

  const min = f.min !== undefined ? `min="${f.min}"` : '';
  const max = f.max !== undefined ? `max="${f.max}"` : '';
  const step = f.type === 'number' ? `step="${f.step || 0.01}"` : '';
  return `<input type="${f.type}" class="form-control" ${attrs} ${min} ${max} ${step} value="${safe(value)}">`;
}

function openForm(id = null) {
  editId = id;
  const table = tables[current];
  const row = db[current].find(r => r[table.key] === id) || {};

  $('modalTitle').textContent = (id ? 'تعديل - ' : 'إضافة - ') + table.title;
  $('errorBox').classList.add('d-none');
  $('formFields').innerHTML = table.fields.map(f => {
    let value = id ? row[f.name] : f.value;
    // قيم افتراضية للتواريخ (زي getdate في SQL)
    if (!id && ['Created_At', 'Contact_Date', 'Sign_Date'].includes(f.name)) value = now();
    if (!id && f.name === 'Update_Date') value = now().slice(0, 10);
    return `<div class="col-md-6">
      <label class="form-label" for="${f.name}">${f.label}</label>
      ${inputHtml(f, value)}
    </div>`;
  }).join('');
  modal.show();
}

// قراءة البيانات من الفورم
function readForm() {
  const data = {};
  tables[current].fields.forEach(f => {
    const input = $('form').elements[f.name];
    if (f.type === 'checkbox') { data[f.name] = input.checked; return; }

    const value = input.value.trim();
    if (value === '') data[f.name] = null;
    else if (f.type === 'number' || f.type === 'ref') data[f.name] = Number(value);
    else data[f.name] = value;
  });
  return data;
}

// =====================================================
// 7) التحقق من البيانات (نفس شروط CHECK في SQL)
// بترجع رسالة الخطأ ، أو '' لو كله تمام
// =====================================================
function validate(data) {
  const table = tables[current];
  const others = db[current].filter(r => r[table.key] !== editId);

  for (const f of table.fields) {
    const v = data[f.name];
    if (v === null) {
      if (f.required) return `${f.label}: مطلوب`;
      continue;
    }
    if (f.minLen && v.length < f.minLen) return `${f.label}: لازم ${f.minLen} حروف على الأقل`;
    if (f.noDigits && /\d/.test(v)) return `${f.label}: ممنوع الأرقام`;
    if (f.noSpaces && v.includes(' ')) return `${f.label}: ممنوع المسافات`;
    if (f.type === 'tel' && !(/^\+?\d+$/.test(v) && v.length >= 10 && v.length <= 15))
      return `${f.label}: من 10 إلى 15 رقم`;
    if (f.type === 'email' && !/^[^ ]+@[^ ]+\.[^ ]+$/.test(v)) return `${f.label}: بريد غير صحيح`;
    if (f.isUrl && !/^(https?:\/\/|\/)/.test(v)) return `${f.label}: لازم يبدأ بـ http أو https أو /`;
    if (f.notFuture && v > now().slice(0, v.length)) return `${f.label}: ممنوع تاريخ في المستقبل`;
    if (f.unique && others.some(r => r[f.name] === v)) return `${f.label}: موجود قبل كده`;
  }

  // شروط بتعتمد على أكتر من حقل
  const same = (a, b) => others.some(r => r[a] === data[a] && r[b] === data[b]);

  if (current === 'images' && same('Img_URL', 'Update_ID'))
    return 'الصورة دي مضافة للتحديث ده قبل كده';

  if (current === 'reservations' && data.Expires_At <= data.Created_At)
    return 'تاريخ الانتهاء لازم يكون بعد تاريخ الحجز';

  if (current === 'contracts') {
    if (data.Down_Payment > data.Total_Price) return 'المقدم أكبر من السعر الإجمالي';
    if ((data.Installments_Count === null) !== (data.Payment_Frequency === null))
      return 'املأ نظام الأقساط وعدد الأقساط مع بعض أو سيبهم فاضيين';
  }

  if (current === 'commissions' && same('Staff_ID', 'Contract_ID'))
    return 'الموظف ده له عمولة على العقد ده بالفعل';

  if (current === 'installments') {
    if (same('Contract_ID', 'Installment_Number')) return 'رقم القسط مكرر في العقد ده';
    if (data.Payment_Method === 'شيك' && !data.Check_Number) return 'اكتب رقم الشيك';
    if (data.Payment_Status === 'مدفوع' && (!data.Paid_At || !data.Payment_Method))
      return 'القسط المدفوع لازم له تاريخ دفع وطريقة دفع';
  }

  return '';
}

// =====================================================
// 8) الحفظ والحذف
// =====================================================
$('form').addEventListener('submit', event => {
  event.preventDefault();   // منع تحديث الصفحة
  const data = readForm();
  const error = validate(data);

  if (error) {
    $('errorBox').textContent = error;
    $('errorBox').classList.remove('d-none');
    return;
  }

  const key = tables[current].key;
  if (editId) {
    const index = db[current].findIndex(r => r[key] === editId);
    db[current][index] = { [key]: editId, ...data };
  } else {
    // ID جديد = أكبر رقم + 1 (زي identity)
    const newId = Math.max(0, ...db[current].map(r => r[key])) + 1;
    db[current].push({ [key]: newId, ...data });
  }

  saveData();
  modal.hide();
  drawTable();
});

function deleteRow(id) {
  // ممنوع نحذف سجل مستخدم في جدول تاني (Foreign Key)
  for (const [name, t] of Object.entries(tables)) {
    const used = t.fields.some(f =>
      f.table === current && db[name].some(r => r[f.name] === id));
    if (used) {
      alert(`مينفعش تحذف: السجل مستخدم في "${t.title}"`);
      return;
    }
  }

  if (confirm('متأكد إنك عايز تحذف؟')) {
    db[current] = db[current].filter(r => r[tables[current].key] !== id);
    saveData();
    drawTable();
  }
}

// =====================================================
// 9) التشغيل
// =====================================================
$('addBtn').addEventListener('click', () => openForm());
$('search').addEventListener('input', drawTable);
showPage('home');