document.addEventListener("DOMContentLoaded", () => {
    if (!checkAuth()) return;
    
    renderLayout("Budgets");
    initNotifications();
    setupMobileSidebar();
    
    // Set default filter month to current month
    const filterMonth = document.getElementById("budget-filter-month");
    if (filterMonth) {
        filterMonth.value = new Date().toISOString().slice(0, 7); // YYYY-MM
    }
    
    loadBudgets();
    
    const budgetForm = document.getElementById("budget-form");
    if (budgetForm) {
        budgetForm.addEventListener("submit", handleBudgetSubmit);
    }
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
        const isActive = item.name === "Budgets";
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

// Fetch budget status metrics and list
async function loadBudgets() {
    showLoader();
    
    const monthVal = document.getElementById("budget-filter-month").value;
    
    try {
        const statuses = await apiRequest(`/budgets/status?month=${monthVal}`);
        renderBudgetsList(statuses, monthVal);
    } catch (err) {
        showToast(err.message || "Failed to load budget progress", "error");
    } finally {
        hideLoader();
    }
}

function renderBudgetsList(statuses, selectedMonth) {
    const container = document.getElementById("budgets-list-container");
    if (statuses.length === 0) {
        container.innerHTML = `
            <div class="col-span-1 md:col-span-2 p-12 text-center border border-white/5 rounded-2xl bg-slate-900/40 glass">
                <p class="text-xs text-gray-500">No budget limits configured for ${selectedMonth}.</p>
                <button onclick="openBudgetModal()" class="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md">
                    Create First Limit
                </button>
            </div>
        `;
        return;
    }
    
    let html = "";
    statuses.forEach(s => {
        const pct = s.percentage_used;
        let barColor = "bg-violet-500";
        let textBadge = "text-violet-400 bg-violet-500/10 border-violet-500/20";
        
        if (pct >= 100) {
            barColor = "bg-rose-500 animate-pulse";
            textBadge = "text-rose-400 bg-rose-500/10 border-rose-500/20";
        } else if (pct >= 80) {
            barColor = "bg-amber-500";
            textBadge = "text-amber-400 bg-amber-500/10 border-amber-500/20";
        }
        
        html += `
            <div class="p-6 rounded-2xl border border-white/5 bg-slate-900/40 glass flex flex-col gap-4 hover-scale">
                <div class="flex items-center justify-between">
                    <div>
                        <h4 class="font-bold text-white text-sm">${s.category_name}</h4>
                        <p class="text-[9px] text-slate-500 uppercase mt-0.5">Budget Target</p>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold border ${textBadge}">
                        ${Math.round(pct)}% Used
                    </span>
                </div>
                
                <!-- Progress bar -->
                <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div class="h-full ${barColor} rounded-full" style="width: ${Math.min(100, pct)}%;"></div>
                </div>
                
                <!-- Money Details -->
                <div class="grid grid-cols-3 gap-2 text-center py-2 bg-white/[0.01] border border-white/5 rounded-xl text-xs">
                    <div>
                        <span class="text-[9px] text-slate-500 block uppercase">Limit</span>
                        <span class="font-bold text-slate-200">${formatCurrency(s.limit_amount)}</span>
                    </div>
                    <div class="border-x border-white/5">
                        <span class="text-[9px] text-slate-500 block uppercase">Spent</span>
                        <span class="font-bold text-slate-200">${formatCurrency(s.spent_amount)}</span>
                    </div>
                    <div>
                        <span class="text-[9px] text-slate-500 block uppercase">Remaining</span>
                        <span class="font-bold ${pct >= 100 ? 'text-rose-400' : 'text-emerald-400'}">${formatCurrency(s.remaining_amount)}</span>
                    </div>
                </div>
                
                <!-- Actions -->
                <div class="flex items-center justify-end gap-2 border-t border-white/5 pt-3">
                    <button onclick="editBudget(${s.category_id}, ${s.limit_amount}, '${selectedMonth}')" class="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-[10px] font-semibold text-slate-300 rounded-lg border border-white/5 transition-colors">
                        Edit Limit
                    </button>
                    <button onclick="deleteBudget(${s.category_id}, '${selectedMonth}')" class="p-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-400 rounded-lg border border-rose-500/20 transition-all">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

async function populateCategoriesDropdown() {
    const select = document.getElementById("budget-category");
    select.innerHTML = `<option value="">Loading categories...</option>`;
    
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

async function openBudgetModal() {
    const modal = document.getElementById("budget-modal");
    document.getElementById("budget-form").reset();
    
    document.getElementById("modal-title").innerText = "Setup Monthly Budget";
    document.getElementById("budget-id").value = "";
    
    // Show fields for new creation
    document.getElementById("month-field-group").classList.remove("hidden");
    document.getElementById("category-field-group").classList.remove("hidden");
    
    // Set default month in modal to current filter month
    document.getElementById("budget-month").value = document.getElementById("budget-filter-month").value;
    
    await populateCategoriesDropdown();
    
    modal.classList.remove("hidden");
}

window.closeBudgetModal = function() {
    document.getElementById("budget-modal").classList.add("hidden");
};

window.openBudgetModal = openBudgetModal;

// Edit helper (fetches budget list to get correct budget id)
window.editBudget = async function(categoryId, currentLimit, month) {
    const modal = document.getElementById("budget-modal");
    document.getElementById("budget-form").reset();
    
    document.getElementById("modal-title").innerText = "Update Budget Limit";
    
    // Hide month and category selectors since they shouldn't be altered
    document.getElementById("month-field-group").classList.add("hidden");
    document.getElementById("category-field-group").classList.add("hidden");
    
    // Retrieve budget ID by filtering lists
    showLoader();
    try {
        const budgets = await apiRequest(`/budgets/?month=${month}`);
        const match = budgets.find(b => b.category_id === categoryId);
        if (!match) {
            showToast("Budget details not found", "error");
            return;
        }
        
        document.getElementById("budget-id").value = match.id;
        document.getElementById("budget-limit").value = currentLimit;
        
        modal.classList.remove("hidden");
    } catch (err) {
        showToast("Error locating budget record", "error");
    } finally {
        hideLoader();
    }
};

window.deleteBudget = async function(categoryId, month) {
    if (!confirm(`Are you sure you want to delete this budget ceiling? You will stop receiving alerts for this category in ${month}.`)) {
        return;
    }
    
    showLoader();
    try {
        const budgets = await apiRequest(`/budgets/?month=${month}`);
        const match = budgets.find(b => b.category_id === categoryId);
        if (!match) throw new Error("Budget record not found");
        
        await apiRequest(`/budgets/${match.id}`, { method: "DELETE" });
        showToast("Budget limit deleted successfully!");
        loadBudgets();
    } catch (err) {
        showToast(err.message || "Failed to delete budget limit", "error");
    } finally {
        hideLoader();
    }
};

async function handleBudgetSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById("budget-id").value;
    const limitAmount = parseFloat(document.getElementById("budget-limit").value);
    
    if (isNaN(limitAmount) || limitAmount <= 0) {
        showToast("Please enter a valid amount.", "error");
        return;
    }
    
    showLoader();
    
    try {
        if (id) {
            // Edit existing
            await apiRequest(`/budgets/${id}`, {
                method: "PUT",
                body: { limit_amount: limitAmount }
            });
            showToast("Budget limit updated!");
        } else {
            // Create new
            const categoryId = parseInt(document.getElementById("budget-category").value);
            const month = document.getElementById("budget-month").value;
            
            if (!categoryId) {
                showToast("Please select a category.", "error");
                hideLoader();
                return;
            }
            if (!month) {
                showToast("Please select a month.", "error");
                hideLoader();
                return;
            }
            
            await apiRequest("/budgets/", {
                method: "POST",
                body: {
                    category_id: categoryId,
                    limit_amount: limitAmount,
                    month: month
                }
            });
            showToast("Budget limit set successfully!");
        }
        
        closeBudgetModal();
        loadBudgets();
        
    } catch (err) {
        showToast(err.message || "Failed to save budget limit.", "error");
    } finally {
        hideLoader();
    }
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}
