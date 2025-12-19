// Variables globales
let expenses = [];
let categories = ['Alquiler', 'Comida', 'Transporte', 'Servicios', 'Entretenimiento', 'Salud', 'Otros'];
let editingId = null;
let currentCurrency = 'CRC';
let currencySymbols = {
    'CRC': '₡',
    'USD': '$',
    'EUR': '€',
    'COP': '$',
    'MXN': '$',
    'ARS': '$'
};

// Inicializar aplicación
function init() {
    loadData();
    loadCategories();
    loadCurrency();
    loadBudget();
    setCurrentMonth();
    populateMonthSelect();
    renderCategories();
    renderExpenses();
    checkDarkMode();
    checkUpcomingPayments();
}

// NUEVA FUNCIÓN: Establecer mes actual por defecto
function setCurrentMonth() {
    const today = new Date().toISOString().substring(0, 7);
    document.getElementById('expenseMonth').value = today;
}

// Cargar datos del localStorage
function loadData() {
    const saved = localStorage.getItem('expenses');
    if (saved) {
        expenses = JSON.parse(saved);
    }
}

// Guardar datos en localStorage
function saveData() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

// Cargar categorías
function loadCategories() {
    const saved = localStorage.getItem('categories');
    if (saved) {
        categories = JSON.parse(saved);
    }
    updateCategorySelect();
}

// Guardar categorías
function saveCategories() {
    localStorage.setItem('categories', JSON.stringify(categories));
    updateCategorySelect();
}

// Actualizar select de categorías
function updateCategorySelect() {
    const select = document.getElementById('category');
    const currentValue = select.value;
    select.innerHTML = '<option value="">Seleccionar categoría</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });
    select.value = currentValue;
}

// Agregar categoría
function addCategory() {
    const input = document.getElementById('newCategory');
    const newCat = input.value.trim();
    
    if (newCat && !categories.includes(newCat)) {
        categories.push(newCat);
        saveCategories();
        renderCategories();
        input.value = '';
    } else if (categories.includes(newCat)) {
        alert('Esta categoría ya existe');
    }
}

// Eliminar categoría
function deleteCategory(category) {
    if (confirm(`¿Eliminar la categoría "${category}"?`)) {
        categories = categories.filter(cat => cat !== category);
        saveCategories();
        renderCategories();
    }
}

// Renderizar categorías
function renderCategories() {
    const list = document.getElementById('categoriesList');
    list.innerHTML = '';
    
    categories.forEach(cat => {
        const tag = document.createElement('div');
        tag.className = 'category-tag';
        tag.innerHTML = `
            ${cat}
            <button onclick="deleteCategory('${cat}')">✖</button>
        `;
        list.appendChild(tag);
    });
}

// Cargar moneda
function loadCurrency() {
    const saved = localStorage.getItem('currency');
    if (saved) {
        currentCurrency = saved;
        document.getElementById('currencySelect').value = saved;
    }
}

// Cambiar moneda
function changeCurrency() {
    currentCurrency = document.getElementById('currencySelect').value;
    localStorage.setItem('currency', currentCurrency);
    renderExpenses();
}

// Obtener símbolo de moneda
function getCurrencySymbol() {
    return currencySymbols[currentCurrency] || '$';
}

// Cargar presupuesto
function loadBudget() {
    const saved = localStorage.getItem('monthlyBudget');
    if (saved) {
        document.getElementById('monthlyBudget').value = saved;
    }
}

// Guardar presupuesto
function saveBudget() {
    const budget = document.getElementById('monthlyBudget').value;
    localStorage.setItem('monthlyBudget', budget);
    checkBudgetAlert();
}

// Verificar alerta de presupuesto (MODIFICADA para soportar decimales)
function checkBudgetAlert() {
    const budget = parseFloat(document.getElementById('monthlyBudget').value);
    const currentMonth = document.getElementById('monthSelect').value;
    
    const alert = document.getElementById('budgetAlert');
    
    if (!budget) {
        alert.style.display = 'none';
        return;
    }
    
    const monthExpenses = expenses.filter(e => e.month === currentMonth);
    const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    
    if (total > budget) {
        alert.style.display = 'block';
        alert.textContent = `⚠️ ¡Has superado tu presupuesto! Gastado ${getCurrencySymbol()}${total.toFixed(2)} de ${getCurrencySymbol()}${parseFloat(budget).toFixed(2)}`;
    } else {
        alert.style.display = 'none';
    }
    
    updateBudgetDisplay(budget, total);
}

// Actualizar visualización del presupuesto (MODIFICADA)
function updateBudgetDisplay(budget, spent) {
    const budgetSummary = document.getElementById('budgetSummary');
    
    if (!budget || budget <= 0) {
        budgetSummary.style.display = 'none';
        return;
    }
    
    budgetSummary.style.display = 'block';
    
    const available = budget - spent;
    const percentage = (spent / budget) * 100;
    
    document.getElementById('budgetTotal').textContent = `${getCurrencySymbol()}${parseFloat(budget).toFixed(2)}`;
    document.getElementById('budgetSpent').textContent = `${getCurrencySymbol()}${spent.toFixed(2)}`;
    document.getElementById('budgetAvailable').textContent = `${getCurrencySymbol()}${available.toFixed(2)}`;
    
    const availableElement = document.getElementById('budgetAvailable');
    const barFill = document.getElementById('budgetBarFill');
    
    // Remover clases previas
    availableElement.classList.remove('warning', 'danger');
    barFill.classList.remove('warning', 'danger');
    
    // Aplicar colores según el porcentaje
    if (percentage >= 100) {
        availableElement.classList.add('danger');
        barFill.classList.add('danger');
    } else if (percentage >= 80) {
        availableElement.classList.add('warning');
        barFill.classList.add('warning');
    }
    
    barFill.style.width = Math.min(percentage, 100) + '%';
}

// Poblar selector de meses (MODIFICADA para mostrar nombres de meses)
function populateMonthSelect() {
    const select = document.getElementById('monthSelect');
    const months = new Set();
    
    expenses.forEach(e => {
        if (e.month) {
            months.add(e.month);
        }
    });
    
    const currentMonth = new Date().toISOString().substring(0, 7);
    months.add(currentMonth);
    
    const sortedMonths = Array.from(months).sort().reverse();
    
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                       'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    select.innerHTML = '';
    sortedMonths.forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        const [year, monthNum] = month.split('-');
        option.textContent = `${monthNames[parseInt(monthNum) - 1]} ${year}`;
        select.appendChild(option);
    });
    
    select.value = currentMonth;
}

// Filtrar por mes (MODIFICADA)
function filterByMonth() {
    renderExpenses();
    checkBudgetAlert();
    checkUpcomingPayments();
}

// NUEVA FUNCIÓN: Verificar próximos pagos
function checkUpcomingPayments() {
    const currentMonth = document.getElementById('monthSelect').value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    const upcomingPayments = expenses.filter(e => {
        if (!e.dueDate || e.month !== currentMonth) return false;
        const dueDate = new Date(e.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate >= today && dueDate <= thirtyDaysFromNow;
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    
    const section = document.getElementById('upcomingSection');
    const list = document.getElementById('upcomingList');
    const alert = document.getElementById('upcomingAlert');
    
    if (upcomingPayments.length > 0) {
        section.style.display = 'block';
        list.innerHTML = '';
        
        upcomingPayments.forEach(payment => {
            const dueDate = new Date(payment.dueDate);
            const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
            
            const item = document.createElement('div');
            item.className = 'upcoming-payment-item';
            item.innerHTML = `
                <div class="payment-info">
                    <strong>${payment.category}</strong> - ${payment.description} · ${getCurrencySymbol()}${payment.amount.toFixed(2)}
                </div>
                <div class="payment-date">
                    Vence en ${daysUntil} día${daysUntil !== 1 ? 's' : ''} (${new Date(payment.dueDate).toLocaleDateString()})
                </div>
            `;
            list.appendChild(item);
        });
        
        alert.style.display = 'block';
        alert.textContent = `🔔 Tienes ${upcomingPayments.length} pago${upcomingPayments.length !== 1 ? 's' : ''} próximo${upcomingPayments.length !== 1 ? 's' : ''} en los próximos 30 días`;
    } else {
        section.style.display = 'none';
        alert.style.display = 'none';
    }
}

// Agregar o editar gasto (MODIFICADA para usar mes en lugar de fecha específica)
document.getElementById('expenseForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const description = document.getElementById('description').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const month = document.getElementById('expenseMonth').value;
    const dueDate = document.getElementById('dueDate').value || null;
    const isRecurring = document.getElementById('isRecurring').checked;

    if (editingId !== null) {
        const expense = expenses.find(e => e.id === editingId);
        expense.description = description;
        expense.amount = amount;
        expense.category = category;
        expense.month = month;
        expense.dueDate = dueDate;
        expense.isRecurring = isRecurring;
        editingId = null;
        document.getElementById('submitBtn').textContent = 'Agregar';
        document.getElementById('cancelBtn').style.display = 'none';
    } else {
        const expense = {
            id: Date.now(),
            description,
            amount,
            category,
            month,
            dueDate,
            isRecurring
        };
        expenses.push(expense);
    }

    saveData();
    populateMonthSelect();
    
    // Seleccionar automáticamente el mes del gasto agregado
    document.getElementById('monthSelect').value = month;
    
    renderExpenses();
    checkBudgetAlert();
    checkUpcomingPayments();
    this.reset();
    setCurrentMonth();
});

// Renderizar gastos (MODIFICADA para mostrar fechas de vencimiento)
function renderExpenses() {
    const list = document.getElementById('expensesList');
    const currentMonth = document.getElementById('monthSelect').value;
    
    list.innerHTML = '';

    const monthExpenses = expenses.filter(e => e.month === currentMonth);
    
    let total = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    monthExpenses.forEach(expense => {
        total += expense.amount;

        const item = document.createElement('div');
        item.className = 'expense-item';
        
        // Determinar si el pago está próximo o vencido
        let dueBadge = '';
        if (expense.dueDate) {
            const dueDate = new Date(expense.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            const daysUntil = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
            
            if (daysUntil < 0) {
                item.classList.add('overdue');
                dueBadge = `<span class="due-badge danger">⚠️ Vencido</span>`;
            } else if (daysUntil <= 7) {
                item.classList.add('due-soon');
                dueBadge = `<span class="due-badge warning">⏰ Vence pronto</span>`;
            }
        }
        
        const recurringBadge = expense.isRecurring ? '<span style="font-size: 0.9em; color: var(--text-secondary);"> 🔄</span>' : '';
        
        item.innerHTML = `
            <div class="expense-info">
                <strong>${expense.category}</strong> - ${expense.description} · ${getCurrencySymbol()}${expense.amount.toFixed(2)}${recurringBadge}${dueBadge}
                ${expense.dueDate ? `<br><small style="color: var(--text-secondary);">Vencimiento: ${new Date(expense.dueDate).toLocaleDateString()}</small>` : ''}
            </div>
            <div class="expense-actions">
                <button class="btn-icon" onclick="editExpense(${expense.id})" title="Editar">✏️</button>
                <button class="btn-icon" onclick="deleteExpense(${expense.id})" title="Eliminar">✖</button>
            </div>
        `;
        list.appendChild(item);
    });

    document.getElementById('totalAmount').textContent = `Total: ${getCurrencySymbol()}${total.toFixed(2)}`;
    renderCategoryChart(monthExpenses);
}

// Editar gasto (MODIFICADA)
function editExpense(id) {
    const expense = expenses.find(e => e.id === id);
    if (expense) {
        document.getElementById('description').value = expense.description;
        document.getElementById('amount').value = expense.amount;
        document.getElementById('category').value = expense.category;
        document.getElementById('expenseMonth').value = expense.month;
        document.getElementById('dueDate').value = expense.dueDate || '';
        document.getElementById('isRecurring').checked = expense.isRecurring || false;
        editingId = id;
        document.getElementById('submitBtn').textContent = 'Actualizar';
        document.getElementById('cancelBtn').style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Cancelar edición (MODIFICADA)
function cancelEdit() {
    editingId = null;
    document.getElementById('expenseForm').reset();
    setCurrentMonth();
    document.getElementById('submitBtn').textContent = 'Agregar';
    document.getElementById('cancelBtn').style.display = 'none';
}

// Eliminar gasto (MODIFICADA)
function deleteExpense(id) {
    if (confirm('¿Eliminar este gasto?')) {
        expenses = expenses.filter(e => e.id !== id);
        saveData();
        populateMonthSelect();
        renderExpenses();
        checkBudgetAlert();
        checkUpcomingPayments();
    }
}

// Limpiar mes (MODIFICADA)
function clearMonth() {
    const currentMonth = document.getElementById('monthSelect').value;
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                       'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const [year, monthNum] = currentMonth.split('-');
    const monthName = `${monthNames[parseInt(monthNum) - 1]} ${year}`;
    
    if (confirm(`¿Eliminar todos los gastos de ${monthName}?`)) {
        expenses = expenses.filter(e => e.month !== currentMonth);
        saveData();
        populateMonthSelect();
        renderExpenses();
        checkBudgetAlert();
        checkUpcomingPayments();
    }
}

// Renderizar gráfico por categoría (MODIFICADA para mostrar línea de presupuesto)
function renderCategoryChart(monthExpenses) {
    const chart = document.getElementById('categoryChart');
    chart.innerHTML = '';
    
    if (monthExpenses.length === 0) {
        chart.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No hay gastos en este mes</p>';
        return;
    }
    
    const categoryTotals = {};
    let total = 0;
    
    monthExpenses.forEach(e => {
        categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
        total += e.amount;
    });
    
    const budget = parseFloat(document.getElementById('monthlyBudget').value);
    
    Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]).forEach(([category, amount]) => {
        const percentage = (amount / total) * 100;
        
        const bar = document.createElement('div');
        bar.className = 'category-bar';
        
        let budgetLine = '';
        if (budget && budget > 0) {
            const budgetPercentage = (budget / total) * 100;
            if (budgetPercentage <= 100) {
                budgetLine = `<div class="budget-line" style="left: ${budgetPercentage}%;"></div>`;
            }
        }
        
        bar.innerHTML = `
            <div class="category-bar-header">
                <span>${category}</span>
                <span>${getCurrencySymbol()}${amount.toFixed(2)} (${percentage.toFixed(1)}%)</span>
            </div>
            <div class="category-bar-bg">
                <div class="category-bar-fill" style="width: ${percentage}%"></div>
                ${budgetLine}
            </div>
        `;
        chart.appendChild(bar);
    });
}

// Modo oscuro
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
}

function checkDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
    }
}

// Exportar a CSV (MODIFICADA para incluir nuevos campos)
function exportToCSV() {
    if (expenses.length === 0) {
        alert('No hay gastos para exportar');
        return;
    }
    
    let csv = 'Mes,Categoría,Descripción,Monto,Fecha Vencimiento,Recurrente\n';
    
    expenses.forEach(e => {
        const dueDate = e.dueDate ? new Date(e.dueDate).toLocaleDateString() : 'N/A';
        const recurring = e.isRecurring ? 'Sí' : 'No';
        csv += `${e.month},"${e.category}","${e.description}",${e.amount.toFixed(2)},${dueDate},${recurring}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gastos_${new Date().toISOString().substring(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Inicializar al cargar
init();