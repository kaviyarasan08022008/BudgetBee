let limit = 10;
let offset = 0;
let currentPage = 1;

document.addEventListener("DOMContentLoaded", () => {
    if (!checkAuth()) return;
    
    renderLayout("Expenses");
    initNotifications();
    setupMobileSidebar();
    
    // Load dropdown categories inside filter bar
    loadFilterCategories();
    
    // Load initial list
    loadExpenseList();
    
    // Filter handles
    const filterForm = document.getElementById("filter-form");
    if (filterForm) {
        filterForm.addEventListener("submit", (e) => {
            e.preventDefault();
            currentPage = 1;
            offset = 0;
            loadExpenseList();
        });
    }
    
    // Modal submits
    const expenseForm = document.getElementById("expense-form");
    if (expenseForm) {
        expenseForm.addEventListener("submit", handleExpenseSubmit);
    }
    
    // Pagination buttons
    document.getElementById("prev-page-btn").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            offset = (currentPage - 1) * limit;
            loadExpenseList();
        }
    });
    
    document.getElementById("next-page-btn").addEventListener("click", () => {
        currentPage++;
        offset = (currentPage - 1) * limit;
        loadExpenseList();
    });
});

function setupMobileSidebar() {
    const toggleBtn = document.getElementById("mobile-sidebar-toggle");
    const drawer = document.getElementById("mobile-sidebar");
    const content = document.getElementById("mobile-sidebar-content");
    
    if (toggleBtn && drawer && content) {
        toggleBtn.addEventListener("click", () => {
            drawer.classList.remove("hidden");
            renderLayoutMobile();
            setTimeout(() => {
                drawer.classList.remove("opacity-0");
                content.classList.remove("-translate-x-full");
            }, 10);
        });
        drawer.addEventListener("click", () => {
            content.classList.add("-translate-x-full");
            drawer.classList.add("opacity-0");
            setTimeout(() => drawer.classList.add("hidden"), 300);
        });
    }
}

function renderLayoutMobile() {
    const userJson = localStorage.getItem("user");
    const user = userJson ? JSON.parse(userJson) : { full_name: "User", email: "", profile_pic_url: null };
    const content = document.getElementById("mobile-sidebar-content");
    if (!content) return;
    
    const avatarUrl = user.profile_pic_url ? `${AVATAR_BASE}${user.profile_pic_url}` : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80";
    const navItems = [
        { name: "Dashboard", url: "dashboard.html", icon: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z"></path></svg>` },
        { name: "Income", url: "income.html", icon: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>` },
        { name: "Expenses", url: "expenses.html", icon: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path></svg>` },
        { name: "Budgets", url: "budget.html", icon: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>` },
        { name: "Savings Goals", url: "savings.html", icon: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>` },
        { name: "Reports & Analytics", url: "reports.html", icon: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.003 9.003 0 1020.945 13H11V3.055z"></path></svg>` },
        { name: "Profile Settings", url: "profile.html", icon: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>` }
    ];
    let navHtml = "";
    navItems.forEach(item => {
        const isActive = item.name === "Expenses";
        const activeClass = isActive 
            ? "bg-violet-600/30 text-violet-300 border-l-4 border-violet-500 font-semibold" 
            : "text-gray-400 hover:bg-slate-800/40 hover:text-white border-l-4 border-transparent";
            
        navHtml += `
            <a href="${item.url}" class="flex items-center px-6 py-3.5 text-sm transition-all duration-200 ${activeClass}">
                ${item.icon}
                <span>${item.name}</span>
            </a>
        `;
    });
    content.innerHTML = `
        <div class="h-full flex flex-col justify-between">
            <div>
                <div class="px-6 py-6 flex items-center justify-between border-b border-white/5">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/30">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <span class="text-lg font-bold tracking-tight text-white">BudgetBee</span>
                    </div>
                </div>
                <nav class="mt-6 flex flex-col gap-1">${navHtml}</nav>
            </div>
            <div class="p-4 border-t border-white/5 bg-slate-950/40">
                <button onclick="logout()" class="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg">Sign Out</button>
            </div>
        </div>
    `;
}

// Fetch expense categories for filter selection
async function loadFilterCategories() {
    const filterSelect = document.getElementById("filter-category");
    if (!filterSelect) return;
    
    try {
        const categories = await apiRequest("/categories/?type=expense");
        let html = `<option value="">All Categories</option>`;
        categories.forEach(c => {
            html += `<option value="${c.id}">${c.name}</option>`;
        });
        filterSelect.innerHTML = html;
    } catch (err) {
        console.error("Failed to load category select filters", err);
    }
}

// Fetch expense data and populate
async function loadExpenseList() {
    showLoader();
    
    // Parse filters
    const start = document.getElementById("filter-start-date").value;
    const end = document.getElementById("filter-end-date").value;
    const cat = document.getElementById("filter-category").value;
    const search = document.getElementById("filter-search").value.trim();
    
    let url = `/expenses/?limit=${limit}&offset=${offset}`;
    if (start) url += `&start_date=${start}`;
    if (end) url += `&end_date=${end}`;
    if (cat) url += `&category_id=${cat}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    
    try {
        const expenses = await apiRequest(url);
        renderTable(expenses);
        updatePagination(expenses.length);
    } catch (err) {
        showToast(err.message || "Failed to load expense records", "error");
    } finally {
        hideLoader();
    }
}

function renderTable(expenses) {
    const body = document.getElementById("expense-table-body");
    if (expenses.length === 0) {
        body.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-10 text-xs text-gray-500">No expense records found matching your filters.</td>
            </tr>
        `;
        return;
    }
    
    let html = "";
    expenses.forEach(e => {
        const dateText = new Date(e.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        const catName = e.category ? e.category.name : "Uncategorized";
        
        html += `
            <tr class="table-row border-b border-white/[0.02]">
                <td class="py-4 pl-6 text-xs text-slate-400 font-medium">
                    ${dateText}
                </td>
                <td class="py-4 text-xs font-semibold text-white">
                    ${e.description || "—"}
                </td>
                <td class="py-4">
                    <span class="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-400 text-[10px] font-bold border border-rose-500/20">
                        ${catName}
                    </span>
                </td>
                <td class="py-4 text-xs font-extrabold text-rose-400">
                    -${formatCurrency(e.amount)}
                </td>
                <td class="py-4 text-right pr-6">
                    <div class="flex items-center justify-end gap-2">
                        <button onclick="editExpense(${e.id})" class="p-1.5 bg-slate-900 border border-white/5 rounded-lg text-slate-400 hover:text-white transition-colors" title="Edit">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </button>
                        <button onclick="deleteExpense(${e.id})" class="p-1.5 bg-rose-500/10 border border-rose-500/25 rounded-lg text-rose-400 hover:bg-rose-500 hover:text-white transition-all" title="Delete">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    body.innerHTML = html;
}

function updatePagination(count) {
    document.getElementById("page-indicator").innerText = `Page ${currentPage}`;
    document.getElementById("prev-page-btn").disabled = currentPage === 1;
    document.getElementById("next-page-btn").disabled = count < limit;
}

function resetFilters() {
    document.getElementById("filter-start-date").value = "";
    document.getElementById("filter-end-date").value = "";
    document.getElementById("filter-category").value = "";
    document.getElementById("filter-search").value = "";
    currentPage = 1;
    offset = 0;
    loadExpenseList();
}

async function populateCategorySelect() {
    const select = document.getElementById("expense-category");
    select.innerHTML = `<option value="">Loading...</option>`;
    try {
        const categories = await apiRequest("/categories/?type=expense");
        let html = "";
        categories.forEach(c => {
            html += `<option value="${c.id}">${c.name}</option>`;
        });
        select.innerHTML = html;
    } catch (err) {
        select.innerHTML = `<option value="">Error loading categories</option>`;
    }
}

async function openExpenseModal(id = null) {
    const modal = document.getElementById("expense-modal");
    const form = document.getElementById("expense-form");
    form.reset();
    
    await populateCategorySelect();
    
    if (id) {
        document.getElementById("modal-title").innerText = "Edit Expense Record";
        document.getElementById("expense-id").value = id;
        
        showLoader();
        try {
            const e = await apiRequest(`/expenses/${id}`);
            document.getElementById("expense-amount").value = e.amount;
            document.getElementById("expense-category").value = e.category_id || "";
            document.getElementById("expense-form").querySelector("#trans-date").value = e.date;
            document.getElementById("expense-description").value = e.description || "";
        } catch (err) {
            showToast("Failed to fetch expense details", "error");
            return;
        } finally {
            hideLoader();
        }
    } else {
        document.getElementById("modal-title").innerText = "Add Expense Record";
        document.getElementById("expense-id").value = "";
        document.getElementById("expense-form").querySelector("#trans-date").value = new Date().toISOString().split("T")[0];
    }
    
    modal.classList.remove("hidden");
}

window.closeExpenseModal = function() {
    document.getElementById("expense-modal").classList.add("hidden");
};

window.openExpenseModal = openExpenseModal;

async function handleExpenseSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById("expense-id").value;
    const amount = parseFloat(document.getElementById("expense-amount").value);
    const categoryId = parseInt(document.getElementById("expense-category").value);
    const date = document.getElementById("expense-form").querySelector("#trans-date").value;
    const description = document.getElementById("expense-description").value.trim();
    
    if (isNaN(amount) || amount <= 0) {
        showToast("Please enter a valid amount.", "error");
        return;
    }
    if (!categoryId) {
        showToast("Please select a category.", "error");
        return;
    }
    
    showLoader();
    
    try {
        const payload = {
            amount: amount,
            category_id: categoryId,
            date: date,
            description: description || null
        };
        
        if (id) {
            await apiRequest(`/expenses/${id}`, {
                method: "PUT",
                body: payload
            });
            showToast("Expense record updated successfully!");
        } else {
            await apiRequest("/expenses/", {
                method: "POST",
                body: payload
            });
            showToast("Expense record created successfully!");
        }
        
        closeExpenseModal();
        loadExpenseList();
        
        // Refresh notifications to check for budget alerts immediately
        initNotifications();
        
    } catch (err) {
        showToast(err.message || "Failed to save record.", "error");
    } finally {
        hideLoader();
    }
}

window.editExpense = function(id) {
    openExpenseModal(id);
};

window.deleteExpense = async function(id) {
    if (!confirm("Are you sure you want to delete this expense record? The corresponding transaction log will also be removed.")) {
        return;
    }
    showLoader();
    try {
        await apiRequest(`/expenses/${id}`, { method: "DELETE" });
        showToast("Expense record deleted.");
        loadExpenseList();
    } catch (err) {
        showToast(err.message || "Failed to delete record.", "error");
    } finally {
        hideLoader();
    }
};

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}
