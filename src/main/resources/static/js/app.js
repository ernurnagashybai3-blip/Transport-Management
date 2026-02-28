function updateAuthUI() {
    const user = getCurrentUser();
    const userNameEl = document.getElementById('userName');
    if (userNameEl && user) userNameEl.textContent = 'Привет, ' + user.name;
}

function logout() {
    setCurrentUser(null);
    window.location.href = 'login.html';
}

// Данные храним в localStorage (как раньше)
let buses = JSON.parse(localStorage.getItem('tms_buses')) || [
    { id: 1, plate: 'А 123 БВ 777', model: 'Mercedes Sprinter', capacity: 45, status: 'На стоянке' },
    { id: 2, plate: 'В 456 ГД 123', model: 'ПАЗ-3205', capacity: 35, status: 'В рейсе' },
    { id: 3, plate: 'Е 789 ЖЗ 456', model: 'ЛиАЗ-6213', capacity: 115, status: 'На стоянке' }
];

let routes = JSON.parse(localStorage.getItem('tms_routes')) || [
    { id: 1, number: '42', start: 'Вокзал', end: 'Аэропорт' },
    { id: 2, number: '15', start: 'Центр', end: 'Станция метро' }
];

let schedule = JSON.parse(localStorage.getItem('tms_schedule')) || [
    { id: 1, routeId: 1, busId: 2, time: '08:00' },
    { id: 2, routeId: 2, busId: 1, time: '09:30' }
];

let nextBusId = Math.max(...buses.map(b => b.id), 0) + 1;
let nextRouteId = Math.max(...routes.map(r => r.id), 0) + 1;
let nextScheduleId = Math.max(...schedule.map(s => s.id), 0) + 1;

function saveAll() {
    localStorage.setItem('tms_buses', JSON.stringify(buses));
    localStorage.setItem('tms_routes', JSON.stringify(routes));
    localStorage.setItem('tms_schedule', JSON.stringify(schedule));
}

// Tabs
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');
    });
});

// Bus
function renderBuses() {
    const tbody = document.getElementById('busTableBody');
    tbody.innerHTML = buses.map(b => {
        const statusClass = b.status === 'В рейсе' ? 'status-active' : b.status === 'На стоянке' ? 'status-parking' : 'status-repair';
        return `
            <tr>
                <td>${b.id}</td>
                <td>${b.plate}</td>
                <td>${b.model}</td>
                <td>${b.capacity}</td>
                <td><span class="status ${statusClass}">${b.status}</span></td>
                <td>
                    <button class="btn btn-primary" onclick="editBus(${b.id})" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;">Изм.</button>
                    <button class="btn btn-danger" onclick="deleteBus(${b.id})" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;">Удал.</button>
                </td>
            </tr>
        `;
    }).join('');
}

function openBusModal(editId = null) {
    document.getElementById('busModal').classList.add('active');
    document.getElementById('busModalTitle').textContent = editId ? 'Редактировать автобус' : 'Добавить автобус';
    document.getElementById('busId').value = editId || '';
    if (editId) {
        const b = buses.find(x => x.id === editId);
        document.getElementById('busPlate').value = b.plate;
        document.getElementById('busModel').value = b.model;
        document.getElementById('busCapacity').value = b.capacity;
        document.getElementById('busStatus').value = b.status;
    } else {
        document.getElementById('busForm').reset();
    }
}

function closeBusModal() {
    document.getElementById('busModal').classList.remove('active');
}

function saveBus(e) {
    e.preventDefault();
    const id = document.getElementById('busId').value;
    const data = {
        plate: document.getElementById('busPlate').value,
        model: document.getElementById('busModel').value,
        capacity: parseInt(document.getElementById('busCapacity').value),
        status: document.getElementById('busStatus').value
    };
    if (id) {
        const b = buses.find(x => x.id === parseInt(id));
        Object.assign(b, data);
    } else {
        buses.push({ id: nextBusId++, ...data });
    }
    saveAll();
    renderBuses();
    updateScheduleSelects();
    closeBusModal();
}

function editBus(id) {
    openBusModal(id);
}

function deleteBus(id) {
    if (!confirm('Удалить автобус?')) return;
    buses = buses.filter(b => b.id !== id);
    schedule = schedule.filter(s => s.busId !== id);
    saveAll();
    renderBuses();
    renderSchedule();
}

// Routes
function renderRoutes() {
    const container = document.getElementById('routeCards');
    container.innerHTML = routes.map(r => `
        <div class="card">
            <h3>Маршрут № ${r.number}</h3>
            <p>${r.start} → ${r.end}</p>
            <div class="card-actions">
                <button class="btn btn-danger" onclick="deleteRoute(${r.id})" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;">Удалить</button>
            </div>
        </div>
    `).join('');
}

function openRouteModal() {
    document.getElementById('routeModal').classList.add('active');
    document.getElementById('routeForm').reset();
}

function closeRouteModal() {
    document.getElementById('routeModal').classList.remove('active');
}

function saveRoute(e) {
    e.preventDefault();
    routes.push({
        id: nextRouteId++,
        number: document.getElementById('routeNumber').value,
        start: document.getElementById('routeStart').value,
        end: document.getElementById('routeEnd').value
    });
    saveAll();
    renderRoutes();
    updateScheduleSelects();
    closeRouteModal();
}

function deleteRoute(id) {
    if (!confirm('Удалить маршрут?')) return;
    routes = routes.filter(r => r.id !== id);
    schedule = schedule.filter(s => s.routeId !== id);
    saveAll();
    renderRoutes();
    renderSchedule();
    updateScheduleSelects();
}

// Schedule
function getRouteName(id) {
    const r = routes.find(x => x.id === id);
    return r ? `№ ${r.number} (${r.start} → ${r.end})` : '—';
}

function getBusName(id) {
    const b = buses.find(x => x.id === id);
    return b ? `${b.plate} (${b.model})` : '—';
}

function updateScheduleSelects() {
    const routeSelect = document.getElementById('scheduleRoute');
    const busSelect = document.getElementById('scheduleBus');
    routeSelect.innerHTML = '<option value="">Выберите маршрут</option>' + routes.map(r =>
        `<option value="${r.id}">№ ${r.number} ${r.start} → ${r.end}</option>`
    ).join('');
    busSelect.innerHTML = '<option value="">Выберите автобус</option>' + buses.map(b =>
        `<option value="${b.id}">${b.plate} (${b.model})</option>`
    ).join('');
}

function renderSchedule() {
    const tbody = document.getElementById('scheduleTableBody');
    tbody.innerHTML = schedule.map(s => `
        <tr>
            <td>${getRouteName(s.routeId)}</td>
            <td>${getBusName(s.busId)}</td>
            <td>${s.time}</td>
            <td>
                <button class="btn btn-danger" onclick="deleteSchedule(${s.id})" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;">Удалить</button>
            </td>
        </tr>
    `).join('');
}

function openScheduleModal() {
    updateScheduleSelects();
    document.getElementById('scheduleModal').classList.add('active');
    document.getElementById('scheduleForm').reset();
}

function closeScheduleModal() {
    document.getElementById('scheduleModal').classList.remove('active');
}

function saveSchedule(e) {
    e.preventDefault();
    schedule.push({
        id: nextScheduleId++,
        routeId: parseInt(document.getElementById('scheduleRoute').value),
        busId: parseInt(document.getElementById('scheduleBus').value),
        time: document.getElementById('scheduleTime').value
    });
    saveAll();
    renderSchedule();
    closeScheduleModal();
}

function deleteSchedule(id) {
    if (!confirm('Удалить рейс из расписания?')) return;
    schedule = schedule.filter(s => s.id !== id);
    saveAll();
    renderSchedule();
}

// Init — показываем приложение только после входа
if (!redirectIfNotLoggedIn()) {
    updateAuthUI();
    renderBuses();
    renderRoutes();
    renderSchedule();
    updateScheduleSelects();
}

