let categoryChartInstance = null;
let trendChartInstance = null;

document.addEventListener("DOMContentLoaded", () => {
    // 1. Guard check auth
    if (!checkAuth()) return;
    
    // 2. Render sidebar layout
    renderLayout("Dashboard");
    initNotifications();
    
    // 3. Set today's date
    const dateEl = document.getElementById("today-date");
    if (dateEl) {
        const today = new Date();
        dateEl.innerText = today.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
    
    // 4. Update welcome text
    const userJson = localStorage.getItem("user");
    if (userJson) {
        const user = JSON.parse(userJson);
        const greeting = document.getElementById("greeting-text");
        if (greeting) {
            const hr = new Date().getHours();
            let greet = "Hello";
            if (hr < 12) greet = "Good Morning";
            else if (hr < 18) greet = "Good Afternoon";
            else greet = "Good Evening";
            
            greeting.innerText = `${greet}, ${user.full_name}!`;
        }
    }
    
    // 5. Load dashboard statistics & recent transactions
    loadDashboardData();
    
    // 6. Setup mobile sidebar
    setupMobileSidebar();
    
    // 7. Initialize transaction modal listeners
    const transForm = document.getElementById("transaction-form");
    if (transForm) {
        transForm.addEventListener("submit", handleTransactionSubmit);
    }
});

// Setup sidebar toggles for small screens
function setupMobileSidebar() {
    const toggleBtn = document.getElementById("mobile-sidebar-toggle");
    const drawer = document.getElementById("mobile-sidebar");
    const content = document.getElementById("mobile-sidebar-content");
    
    if (toggleBtn && drawer && content) {
        toggleBtn.addEventListener("click", () => {
            drawer.classList.remove("hidden");
            // Rerender layout into mobile panel
            renderLayoutMobile();
            setTimeout(() => {
                drawer.classList.remove("opacity-0");
                content.classList.remove("-translate-x-full");
            }, 10);
        });
        
        drawer.addEventListener("click", () => {
            content.classList.add("-translate-x-full");
            drawer.classList.add("opacity-0");
            setTimeout(() => {
                drawer.classList.add("hidden");
            }, 300);
        });
        
        content.addEventListener("click", (e) => {
            e.stopPropagation();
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
        const isActive = item.name === "Dashboard";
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
                <nav class="mt-6 flex flex-col gap-1">
                    ${navHtml}
                </nav>
            </div>
            <div class="p-4 border-t border-white/5 bg-slate-950/40">
                <div class="flex items-center gap-3 mb-4">
                    <img src="${avatarUrl}" alt="Avatar" class="w-10 h-10 rounded-xl object-cover border border-white/10">
                    <div class="overflow-hidden">
                        <h4 class="text-sm font-semibold text-white truncate">${user.full_name}</h4>
                        <p class="text-xs text-gray-500 truncate">${user.email}</p>
                    </div>
                </div>
                <button onclick="logout()" class="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    `;
}

// Load data for cards, lists and charts
async function loadDashboardData() {
    try {
        const summary = await apiRequest("/reports/summary");
        
        // Update cards
        document.getElementById("stat-balance").innerText = formatCurrency(summary.current_balance);
        document.getElementById("stat-income").innerText = `+${formatCurrency(summary.total_income)}`;
        document.getElementById("stat-expense").innerText = `-${formatCurrency(summary.total_expenses)}`;
        
        // Budget Card
        const budget = summary.budget_progress;
        document.getElementById("stat-budget-txt").innerText = `${Math.round(budget.percentage)}% (${formatCurrency(budget.total_spent)}/${formatCurrency(budget.total_budgeted)})`;
        document.getElementById("stat-budget-bar").style.width = `${Math.min(100, budget.percentage)}%`;
        if (budget.percentage >= 100) {
            document.getElementById("stat-budget-bar").className = "h-full bg-rose-500";
        } else if (budget.percentage >= 80) {
            document.getElementById("stat-budget-bar").className = "h-full bg-amber-500";
        } else {
            document.getElementById("stat-budget-bar").className = "h-full bg-violet-500";
        }
        
        // Savings goals summary
        const savings = summary.savings_progress;
        document.getElementById("savings-pct-text").innerText = `${Math.round(savings.percentage)}%`;
        document.getElementById("savings-progress-bar").style.width = `${Math.min(100, savings.percentage)}%`;
        document.getElementById("savings-current-txt").innerText = `Saved: ${formatCurrency(savings.current)}`;
        document.getElementById("savings-target-txt").innerText = `Target: ${formatCurrency(savings.target)}`;
        
        // Render recent transactions table
        const table = document.getElementById("recent-transactions-table");
        if (summary.recent_transactions.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center py-8 text-xs text-gray-500">No transactions recorded yet. Click "Quick Add" to begin.</td>
                </tr>
            `;
        } else {
            let html = "";
            summary.recent_transactions.forEach(t => {
                const isInc = t.type === "income";
                const amtClass = isInc ? "text-emerald-400 font-bold" : "text-rose-400 font-bold";
                const sign = isInc ? "+" : "-";
                const dotColor = isInc ? "bg-emerald-500" : "bg-rose-500";
                
                const initials = t.category_name ? t.category_name.charAt(0) : "T";
                
                // Format Date
                const dateText = new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                
                html += `
                    <tr class="table-row border-b border-white/[0.02]">
                        <td class="py-3.5 pl-2">
                            <div class="flex items-center gap-3">
                                <span class="w-8 h-8 rounded-lg bg-slate-800/80 border border-white/5 flex items-center justify-center font-bold text-xs text-slate-300">
                                    ${initials}
                                </span>
                                <div class="overflow-hidden max-w-[150px] md:max-w-[200px]">
                                    <h4 class="font-semibold text-white text-xs truncate">${t.description || "Transaction"}</h4>
                                    <p class="text-[10px] text-slate-500 truncate">${t.type}</p>
                                </div>
                            </div>
                        </td>
                        <td class="py-3.5">
                            <div class="flex items-center gap-1.5">
                                <span class="w-1.5 h-1.5 rounded-full ${dotColor}"></span>
                                <span class="text-xs text-slate-400">${t.category_name}</span>
                            </div>
                        </td>
                        <td class="py-3.5 text-xs text-slate-500">
                            ${dateText}
                        </td>
                        <td class="py-3.5 text-right pr-2 text-xs font-semibold ${amtClass}">
                            ${sign}${formatCurrency(t.amount)}
                        </td>
                    </tr>
                `;
            });
            table.innerHTML = html;
        }
        
        // Load savings goals checklist card
        loadSavingsGoalsSummary();
        
        // Load Donut Category Chart
        loadCategoryChart();
        
        // Load Area Trend Chart
        loadTrendChart();
        
    } catch (err) {
        showToast(err.message || "Failed to load dashboard metrics", "error");
    }
}

// Fetch savings goals for the sidebar checklist
async function loadSavingsGoalsSummary() {
    const list = document.getElementById("savings-goals-simple-list");
    if (!list) return;
    
    try {
        const goals = await apiRequest("/savings/");
        if (goals.length === 0) {
            list.innerHTML = `<p class="text-[10px] text-slate-500 py-4 text-center">No saving goals created.</p>`;
            return;
        }
        
        let html = "";
        goals.slice(0, 3).forEach(g => {
            const pct = g.target_amount > 0 ? (g.current_amount / g.target_amount * 100) : 0;
            const border = g.is_completed ? "border-emerald-500/20 bg-emerald-500/5" : "border-white/5 bg-white/[0.01]";
            const badge = g.is_completed 
                ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-bold">Done</span>` 
                : `<span class="text-[9px] text-gray-400 font-bold">${Math.round(pct)}%</span>`;
                
            html += `
                <div class="p-3 border rounded-xl flex flex-col gap-1.5 ${border}">
                    <div class="flex justify-between items-center text-xs">
                        <span class="font-bold text-slate-300 truncate max-w-[120px]">${g.name}</span>
                        ${badge}
                    </div>
                    <div class="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div class="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style="width: ${Math.min(100, pct)}%;"></div>
                    </div>
                </div>
            `;
        });
        list.innerHTML = html;
    } catch (err) {
        console.error("Failed to load savings checklist", err);
    }
}

// Load dynamic category donut chart
async function loadCategoryChart() {
    const container = document.getElementById("category-chart");
    if (!container) return;
    
    try {
        const reports = await apiRequest("/reports/category?type=expense");
        
        if (reports.length === 0) {
            container.innerHTML = `<div class="text-center text-xs text-gray-500 py-10" id="cat-empty-msg">No expense data logged this month.</div>`;
            if (categoryChartInstance) {
                categoryChartInstance.destroy();
                categoryChartInstance = null;
            }
            return;
        }
        
        const labels = reports.map(r => r.category);
        const series = reports.map(r => r.amount);
        
        const options = {
            chart: {
                type: 'donut',
                height: 280,
                background: 'transparent',
                foreColor: '#94a3b8'
            },
            series: series,
            labels: labels,
            colors: ['#f59e0b', '#3b82f6', '#10b981', '#a855f7', '#ef4444', '#ec4899', '#14b8a6', '#f43f5e', '#64748b'],
            stroke: {
                show: true,
                width: 2,
                colors: ['#171412']
            },
            legend: {
                position: 'bottom',
                fontSize: '11px',
                markers: { radius: 12 }
            },
            dataLabels: {
                enabled: false
            },
            plotOptions: {
                pie: {
                    donut: {
                        size: '70%',
                        background: 'transparent',
                        labels: {
                            show: true,
                            name: {
                                show: true,
                                fontSize: '12px',
                                color: '#64748b'
                            },
                            value: {
                                show: true,
                                fontSize: '16px',
                                fontWeight: 'bold',
                                color: '#ffffff',
                                formatter: function(val) {
                                    return `$${parseFloat(val).toFixed(2)}`;
                                }
                            },
                            total: {
                                show: true,
                                label: 'Total Spent',
                                color: '#64748b',
                                formatter: function(w) {
                                    const sum = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                    return `$${sum.toFixed(2)}`;
                                }
                            }
                        }
                    }
                }
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function(val) {
                        return `$${parseFloat(val).toFixed(2)}`;
                    }
                }
            }
        };
        
        container.innerHTML = "";
        
        if (categoryChartInstance) {
            categoryChartInstance.destroy();
        }
        
        categoryChartInstance = new ApexCharts(container, options);
        categoryChartInstance.render();
        
    } catch (err) {
        console.error("Failed to load category chart", err);
    }
}

// Load monthly cashflow Area Chart
async function loadTrendChart() {
    const container = document.getElementById("trend-chart");
    if (!container) return;
    
    try {
        const monthly = await apiRequest("/reports/monthly");
        
        const months = monthly.map(m => {
            const [y, monthNum] = m.month.split("-");
            const date = new Date(parseInt(y), parseInt(monthNum) - 1, 1);
            return date.toLocaleDateString(undefined, { month: 'short' });
        });
        
        const incomeSeries = monthly.map(m => m.income);
        const expenseSeries = monthly.map(m => m.expense);
        
        const options = {
            chart: {
                type: 'area',
                height: 280,
                toolbar: { show: false },
                background: 'transparent',
                foreColor: '#94a3b8'
            },
            series: [
                { name: 'Income', data: incomeSeries },
                { name: 'Expenses', data: expenseSeries }
            ],
            xaxis: {
                categories: months,
                axisBorder: { show: false },
                axisTicks: { show: false }
            },
            colors: ['#10b981', '#ef4444'],
            stroke: {
                curve: 'smooth',
                width: 2.5
            },
            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.25,
                    opacityTo: 0.02,
                    stops: [0, 90, 100]
                }
            },
            grid: {
                borderColor: 'rgba(255,255,255,0.03)',
                strokeDashArray: 4
            },
            legend: {
                position: 'top',
                horizontalAlign: 'right',
                fontSize: '11px',
                markers: { radius: 12 }
            },
            dataLabels: { enabled: false },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function(val) {
                        return `$${parseFloat(val).toFixed(2)}`;
                    }
                }
            }
        };
        
        container.innerHTML = "";
        
        if (trendChartInstance) {
            trendChartInstance.destroy();
        }
        
        trendChartInstance = new ApexCharts(container, options);
        trendChartInstance.render();
        
    } catch (err) {
        console.error("Failed to load trend chart", err);
    }
}

// Modal tab switches: Expense vs Income
async function switchTab(type) {
    const isExp = type === "expense";
    const expBtn = document.getElementById("tab-expense-btn");
    const incBtn = document.getElementById("tab-income-btn");
    const typeField = document.getElementById("trans-type");
    
    if (isExp) {
        expBtn.className = "flex-1 py-4 text-center text-sm font-bold text-violet-400 border-b-2 border-violet-500 transition-colors";
        incBtn.className = "flex-1 py-4 text-center text-sm font-bold text-gray-500 hover:text-slate-300 transition-colors";
        typeField.value = "expense";
    } else {
        incBtn.className = "flex-1 py-4 text-center text-sm font-bold text-violet-400 border-b-2 border-violet-500 transition-colors";
        expBtn.className = "flex-1 py-4 text-center text-sm font-bold text-gray-500 hover:text-slate-300 transition-colors";
        typeField.value = "income";
    }
    
    // Load categories based on type
    await populateCategorySelect(type);
}

// Populate categories select in modal
async function populateCategorySelect(type) {
    const select = document.getElementById("trans-category");
    if (!select) return;
    
    select.innerHTML = `<option value="">Loading categories...</option>`;
    
    try {
        const categories = await apiRequest(`/categories/?type=${type}`);
        if (categories.length === 0) {
            select.innerHTML = `<option value="">No categories available</option>`;
            return;
        }
        
        let html = "";
        categories.forEach(c => {
            html += `<option value="${c.id}">${c.name}</option>`;
        });
        select.innerHTML = html;
    } catch (err) {
        select.innerHTML = `<option value="">Error loading categories</option>`;
    }
}

// Open modal
async function openTransactionModal() {
    const modal = document.getElementById("transaction-modal");
    modal.classList.remove("hidden");
    
    // Set date input to today
    const dateInput = document.getElementById("trans-date");
    if (dateInput) {
        dateInput.value = new Date().toISOString().split("T")[0];
    }
    
    // Default to expense tab on open
    await switchTab("expense");
}

function closeTransactionModal() {
    const modal = document.getElementById("transaction-modal");
    modal.classList.add("hidden");
    // Reset form
    document.getElementById("transaction-form").reset();
}

// Submit Transaction form
async function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const type = document.getElementById("trans-type").value;
    const amount = parseFloat(document.getElementById("trans-amount").value);
    const categoryId = parseInt(document.getElementById("trans-category").value);
    const date = document.getElementById("trans-date").value;
    const description = document.getElementById("trans-description").value.trim();
    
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
        
        const endpoint = type === "income" ? "/income/" : "/expenses/";
        
        await apiRequest(endpoint, {
            method: "POST",
            body: payload
        });
        
        showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} added successfully!`);
        closeTransactionModal();
        
        // Refresh dashboard metrics & notifications
        await loadDashboardData();
        await initNotifications();
        
    } catch (err) {
        showToast(err.message || "Failed to save transaction.", "error");
    } finally {
        hideLoader();
    }
}

// Helper formatting functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}
