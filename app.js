$(document).ready(function() {
  
  // ==========================================
  // STATE MANAGEMENT
  // ==========================================
  let state = {
    expenses: JSON.parse(localStorage.getItem("spendwise_expenses")) || [],
    budget: parseFloat(localStorage.getItem("spendwise_budget")) || 1000.00,
    currentSort: { key: 'date', direction: 'desc' },
    activeFilters: { search: '', category: 'All' },
    chartInstance: null,
    expenseToDelete: null
  };

  // Set default date input value to today
  const today = new Date().toISOString().split('T')[0];
  $('#expenseDate').val(today);
  
  // Set current date in navbar
  $('#navbarDate').text(new Date().toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  }));

  // Initialize UI components
  initTheme();
  updateBudgetDisplay();
  renderExpenses();
  initChart();

  // ==========================================
  // THEME MANAGEMENT
  // ==========================================
  function initTheme() {
    const savedTheme = localStorage.getItem("color-scheme") || 'dark';
    setTheme(savedTheme);

    $('#themeToggle').on('click', function() {
      const currentTheme = $('html').attr('data-bs-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
    });
  }

  function setTheme(theme) {
    $('html').attr('data-bs-theme', theme);
    localStorage.setItem("color-scheme", theme);
    
    if (theme === 'dark') {
      $('#theme-light-icon').addClass('d-none');
      $('#theme-dark-icon').removeClass('d-none');
    } else {
      $('#theme-dark-icon').addClass('d-none');
      $('#theme-light-icon').removeClass('d-none');
    }
    
    // Update chart colors if chart exists
    if (state.chartInstance) {
      updateChartTheme(theme);
    }
  }

  function updateChartTheme(theme) {
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
    const textColor = theme === 'dark' ? '#94a3b8' : '#2c3e50';
    
    if (state.chartInstance && state.chartInstance.options.plugins.legend) {
      state.chartInstance.options.plugins.legend.labels.color = textColor;
      state.chartInstance.update();
    }
  }

  // ==========================================
  // BUDGET MANAGEMENT
  // ==========================================
  function updateBudgetDisplay() {
    const totalSpent = calculateTotal();
    const remaining = state.budget - totalSpent;
    const progressPercent = Math.max(0, Math.min(100, (remaining / state.budget) * 100));

    // Update numbers
    $('#totalSpent').text(`$${totalSpent.toFixed(2)}`);
    $('#budgetLimit').text(`$${state.budget.toFixed(2)}`);
    $('#budgetRemaining').text(`$${remaining.toFixed(2)}`);
    $('#monthlyBudgetInput').val(state.budget);

    // Progress Bar Style
    const progressBar = $('#budgetProgressBar');
    progressBar.css('width', `${progressPercent}%`);
    progressBar.attr('aria-valuenow', progressPercent);

    // Color and Icon adjustment based on status
    const remainingIcon = $('#remainingIcon');
    if (remaining < 0) {
      progressBar.removeClass('bg-success bg-warning').addClass('bg-danger');
      remainingIcon.removeClass('bg-success-subtle text-success bg-warning-subtle text-warning').addClass('bg-danger-subtle text-danger');
      remainingIcon.html('<i data-lucide="alert-octagon"></i>');
    } else if (remaining < state.budget * 0.2) {
      progressBar.removeClass('bg-success bg-danger').addClass('bg-warning');
      remainingIcon.removeClass('bg-success-subtle text-success bg-danger-subtle text-danger').addClass('bg-warning-subtle text-warning');
      remainingIcon.html('<i data-lucide="alert-triangle"></i>');
    } else {
      progressBar.removeClass('bg-danger bg-warning').addClass('bg-success');
      remainingIcon.removeClass('bg-danger-subtle text-danger bg-warning-subtle text-warning').addClass('bg-success-subtle text-success');
      remainingIcon.html('<i data-lucide="check-circle"></i>');
    }
    
    // Trigger Lucide render for dynamic icon update
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  // Handle budget form submit
  $('#budgetForm').on('submit', function(e) {
    e.preventDefault();
    const form = this;
    if (form.checkValidity() === false) {
      e.stopPropagation();
      $(form).addClass('was-validated');
      return;
    }

    const newBudget = parseFloat($('#monthlyBudgetInput').val());
    if (newBudget > 0) {
      state.budget = newBudget;
      localStorage.setItem("spendwise_budget", newBudget);
      updateBudgetDisplay();
      
      // Hide Modal
      const modalInstance = bootstrap.Modal.getInstance(document.getElementById('budgetModal'));
      modalInstance.hide();
      $(form).removeClass('was-validated');
    }
  });

  // ==========================================
  // CRUD OPERATIONS (CREATE, READ, UPDATE, DELETE)
  // ==========================================

  function calculateTotal() {
    return state.expenses.reduce((sum, item) => sum + item.amount, 0);
  }

  // CREATE: Add new expense
  $('#addExpenseForm').on('submit', function(e) {
    e.preventDefault();
    const form = this;
    if (form.checkValidity() === false) {
      e.stopPropagation();
      $(form).addClass('was-validated');
      return;
    }

    const title = $('#expenseTitle').val().trim();
    const amount = parseFloat($('#expenseAmount').val());
    const date = $('#expenseDate').val();
    const category = $('#expenseCategory').val();

    const newExpense = {
      id: Date.now().toString(),
      title,
      amount,
      date,
      category
    };

    state.expenses.push(newExpense);
    saveExpenses();
    renderExpenses();
    updateBudgetDisplay();
    updateChart();

    // Reset Form
    form.reset();
    $('#expenseDate').val(today);
    $(form).removeClass('was-validated');
  });

  // READ & FILTER: Render Table Rows
  function renderExpenses() {
    const tbody = $('#expenseTableBody');
    tbody.empty();

    // Filter list
    let filteredList = state.expenses.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(state.activeFilters.search.toLowerCase());
      const matchesCategory = state.activeFilters.category === 'All' || item.category === state.activeFilters.category;
      return matchesSearch && matchesCategory;
    });

    // Sort list
    filteredList.sort((a, b) => {
      let valA = a[state.currentSort.key];
      let valB = b[state.currentSort.key];

      if (state.currentSort.key === 'amount') {
        return state.currentSort.direction === 'asc' ? valA - valB : valB - valA;
      }
      
      valA = valA.toLowerCase ? valA.toLowerCase() : valA;
      valB = valB.toLowerCase ? valB.toLowerCase() : valB;

      if (valA < valB) return state.currentSort.direction === 'asc' ? -1 : 1;
      if (valA > valB) return state.currentSort.direction === 'asc' ? 1 : -1;
      return 0;
    });

    // Update records count footer
    $('#recordsCount').text(`Showing ${filteredList.length} of ${state.expenses.length} entries`);

    if (filteredList.length === 0) {
      $('#emptyTableState').removeClass('d-none');
    } else {
      $('#emptyTableState').addClass('d-none');
    }

    filteredList.forEach(item => {
      const row = `
        <tr data-id="${item.id}">
          <td>${formatDate(item.date)}</td>
          <td class="fw-semibold">${escapeHTML(item.title)}</td>
          <td>
            <span class="category-badge badge-${item.category.toLowerCase()}">${item.category}</span>
          </td>
          <td class="text-end fw-semibold">$${item.amount.toFixed(2)}</td>
          <td>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-sm btn-outline-primary btn-icon edit-btn" data-id="${item.id}" title="Edit">
                <i data-lucide="pencil"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger btn-icon delete-btn" data-id="${item.id}" title="Delete">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
      tbody.append(row);
    });

    // Trigger Lucide render for rows
    if (window.lucide) {
      lucide.createIcons();
    }

    // Attach Event Listeners to Buttons
    $('.edit-btn').on('click', function() {
      const id = $(this).attr('data-id');
      openEditModal(id);
    });

    $('.delete-btn').on('click', function() {
      state.expenseToDelete = $(this).attr('data-id');
      const deleteModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
      deleteModal.show();
    });
  }

  // UPDATE: Populating and Saving modifications
  function openEditModal(id) {
    const expense = state.expenses.find(item => item.id === id);
    if (!expense) return;

    $('#editExpenseId').val(expense.id);
    $('#editExpenseTitle').val(expense.title);
    $('#editExpenseAmount').val(expense.amount);
    $('#editExpenseDate').val(expense.date);
    $('#editExpenseCategory').val(expense.category);

    const editModal = new bootstrap.Modal(document.getElementById('editExpenseModal'));
    editModal.show();
  }

  $('#editExpenseForm').on('submit', function(e) {
    e.preventDefault();
    const form = this;
    if (form.checkValidity() === false) {
      e.stopPropagation();
      $(form).addClass('was-validated');
      return;
    }

    const id = $('#editExpenseId').val();
    const title = $('#editExpenseTitle').val().trim();
    const amount = parseFloat($('#editExpenseAmount').val());
    const date = $('#editExpenseDate').val();
    const category = $('#editExpenseCategory').val();

    state.expenses = state.expenses.map(item => {
      if (item.id === id) {
        return { ...item, title, amount, date, category };
      }
      return item;
    });

    saveExpenses();
    renderExpenses();
    updateBudgetDisplay();
    updateChart();

    const modalInstance = bootstrap.Modal.getInstance(document.getElementById('editExpenseModal'));
    modalInstance.hide();
    $(form).removeClass('was-validated');
  });

  // DELETE: Confirmation flow
  $('#confirmDeleteBtn').on('click', function() {
    if (state.expenseToDelete) {
      state.expenses = state.expenses.filter(item => item.id !== state.expenseToDelete);
      saveExpenses();
      renderExpenses();
      updateBudgetDisplay();
      updateChart();

      const modalInstance = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal'));
      modalInstance.hide();
      state.expenseToDelete = null;
    }
  });

  // CLEAR ALL DATA
  $('#clearAllExpenses').on('click', function() {
    const clearModal = new bootstrap.Modal(document.getElementById('clearConfirmModal'));
    clearModal.show();
  });

  $('#confirmClearBtn').on('click', function() {
    state.expenses = [];
    saveExpenses();
    renderExpenses();
    updateBudgetDisplay();
    updateChart();

    const modalInstance = bootstrap.Modal.getInstance(document.getElementById('clearConfirmModal'));
    modalInstance.hide();
  });

  // Helper function to save to LocalStorage
  function saveExpenses() {
    localStorage.setItem("spendwise_expenses", JSON.stringify(state.expenses));
  }

  // ==========================================
  // TABLE CONTROLS (SEARCH, FILTER, SORT)
  // ==========================================
  
  // Search Input Handler
  $('#tableSearch').on('input', function() {
    state.activeFilters.search = $(this).val();
    renderExpenses();
  });

  // Category Filter Handler
  $('#categoryFilter').on('change', function() {
    state.activeFilters.category = $(this).val();
    renderExpenses();
  });

  // Sorting Header Handler
  $('.sortable').on('click', function() {
    const key = $(this).data('sort');
    const direction = (state.currentSort.key === key && state.currentSort.direction === 'asc') ? 'desc' : 'asc';
    
    state.currentSort = { key, direction };
    
    // Update Arrow Icons
    $('.sortable i').removeClass('bi-arrow-up bi-arrow-down').addClass('bi-arrow-down-up');
    const activeIcon = $(this).find('i');
    activeIcon.removeClass('bi-arrow-down-up');
    if (direction === 'asc') {
      activeIcon.addClass('bi-arrow-up');
    } else {
      activeIcon.addClass('bi-arrow-down');
    }

    renderExpenses();
  });

  // ==========================================
  // CHART MANAGEMENT (CHART.JS)
  // ==========================================
  function getCategoryTotals() {
    const categories = ['Food', 'Housing', 'Transportation', 'Entertainment', 'Utilities', 'Others'];
    const totals = { Food: 0, Housing: 0, Transportation: 0, Entertainment: 0, Utilities: 0, Others: 0 };
    
    state.expenses.forEach(item => {
      if (totals[item.category] !== undefined) {
        totals[item.category] += item.amount;
      }
    });

    return {
      labels: categories,
      data: categories.map(cat => totals[cat])
    };
  }

  function initChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    const totals = getCategoryTotals();
    const theme = $('html').attr('data-bs-theme');
    const textColor = theme === 'dark' ? '#94a3b8' : '#2c3e50';

    // Chart Configuration
    const config = {
      type: 'doughnut',
      data: {
        labels: totals.labels,
        datasets: [{
          data: totals.data,
          backgroundColor: [
            'rgba(245, 158, 11, 0.75)',   // Food (Soft Orange)
            'rgba(48, 196, 141, 0.75)',   // Housing (Soft Green)
            'rgba(79, 140, 255, 0.75)',   // Transportation (Soft Blue)
            'rgba(168, 85, 247, 0.75)',   // Entertainment (Soft Purple)
            'rgba(16, 185, 129, 0.75)',    // Utilities (Soft Mint)
            'rgba(123, 133, 148, 0.75)'   // Others (Soft Gray)
          ],
          borderColor: 'transparent',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              font: {
                family: 'Outfit',
                size: 12
              },
              color: textColor
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const value = context.raw || 0;
                return ` Spent: $${value.toFixed(2)}`;
              }
            }
          }
        },
        cutout: '65%'
      }
    };

    state.chartInstance = new Chart(ctx, config);
    updateChartVisibility();
  }

  function updateChart() {
    if (!state.chartInstance) return;

    const totals = getCategoryTotals();
    state.chartInstance.data.datasets[0].data = totals.data;
    state.chartInstance.update();
    
    updateChartVisibility();
  }

  function updateChartVisibility() {
    const totalSpent = calculateTotal();
    if (totalSpent === 0) {
      $('#categoryChart').addClass('d-none');
      $('#noDataAlert').removeClass('d-none');
    } else {
      $('#categoryChart').removeClass('d-none');
      $('#noDataAlert').addClass('d-none');
    }
  }

  // ==========================================
  // HELPERS & VALIDATION
  // ==========================================
  function formatDate(dateStr) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const date = new Date(dateStr + 'T00:00:00'); // Ensure timezone consistency
    return date.toLocaleDateString('en-US', options);
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
});
