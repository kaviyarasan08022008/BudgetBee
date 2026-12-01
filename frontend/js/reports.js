let expenseChartInst = null;
let incomeChartInst = null;
let trendChartInst = null;

document.addEventListener("DOMContentLoaded", () => {
    if (!checkAuth()) return;
    
    renderLayout("Reports & Analytics");
    initNotifications();
    setupMobileSidebar();
    
    // Set default month
    const filterMonth = document.getElementById("report-filter-month");
    if (filterMonth) {
        filterMonth.value = new Date().toISOString().slice(0, 7); // YYYY-MM
    }
    
    loadReportData();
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
        const isActive = item.name === "Reports & Analytics";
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

// Load statistics, budgets status table, and charts
async function loadReportData() {
    showLoader();
    const monthVal = document.getElementById("report-filter-month").value;
    
    try {
        // 1. Fetch summary metrics
        const summary = await apiRequest("/reports/summary");
        document.getElementById("report-net-flow").innerText = formatCurrency(summary.current_balance);
        if (summary.current_balance < 0) {
            document.getElementById("report-net-flow").className = "text-2xl font-extrabold text-rose-400 mt-1";
        } else {
            document.getElementById("report-net-flow").className = "text-2xl font-extrabold text-emerald-400 mt-1";
        }
        
        // 2. Fetch goals status count
        const goals = await apiRequest("/savings/");
        const doneGoals = goals.filter(g => g.is_completed).length;
        document.getElementById("report-savings-goals").innerText = `${doneGoals} / ${goals.length} Done`;
        
        // 3. Fetch budgets compliance status
        const budgetsStatus = await apiRequest(`/budgets/status?month=${monthVal}`);
        document.getElementById("report-budget-count").innerText = `${budgetsStatus.length} Limit${budgetsStatus.length === 1 ? '' : 's'}`;
        renderBudgetsTable(budgetsStatus);
        
        // 4. Render cashflow trends line chart
        await renderTrendChart();
        
        // 5. Render Expense ratio donut
        await renderCategoryChart("expense", monthVal, "report-expense-chart");
        
        // 6. Render Income ratio donut
        await renderCategoryChart("income", monthVal, "report-income-chart");
        
    } catch (err) {
        showToast(err.message || "Failed to load reports.", "error");
    } finally {
        hideLoader();
    }
}

function renderBudgetsTable(statuses) {
    const table = document.getElementById("report-budget-table");
    if (statuses.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="4" class="text-center py-8 text-xs text-gray-500">No budgets configured for this month.</td>
            </tr>
        `;
        return;
    }
    
    let html = "";
    statuses.forEach(s => {
        const pct = Math.round(s.percentage_used);
        let barColor = "bg-violet-500";
        if (pct >= 100) barColor = "bg-rose-500 animate-pulse";
        else if (pct >= 80) barColor = "bg-amber-500";
        
        html += `
            <tr class="table-row border-b border-white/[0.02] text-xs">
                <td class="py-3.5 pl-2 font-bold text-white">${s.category_name}</td>
                <td class="py-3.5 text-slate-300">${formatCurrency(s.limit_amount)}</td>
                <td class="py-3.5 text-slate-300">${formatCurrency(s.spent_amount)}</td>
                <td class="py-3.5 text-right pr-2">
                    <div class="flex items-center justify-end gap-3">
                        <div class="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div class="h-full ${barColor} rounded-full" style="width: ${Math.min(100, pct)}%;"></div>
                        </div>
                        <span class="font-bold min-w-[35px] ${pct >= 100 ? 'text-rose-400' : 'text-slate-300'}">${pct}%</span>
                    </div>
                </td>
            </tr>
        `;
    });
    table.innerHTML = html;
}

// Draw Area trend chart
async function renderTrendChart() {
    const container = document.getElementById("report-trend-chart");
    if (!container) return;
    
    try {
        const monthly = await apiRequest("/reports/monthly");
        const months = monthly.map(m => {
            const [y, mNum] = m.month.split("-");
            const date = new Date(parseInt(y), parseInt(mNum) - 1, 1);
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
            stroke: { curve: 'smooth', width: 2.5 },
            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.25,
                    opacityTo: 0.02,
                    stops: [0, 90, 100]
                }
            },
            grid: { borderColor: 'rgba(255,255,255,0.03)', strokeDashArray: 4 },
            legend: { position: 'top', horizontalAlign: 'right', fontSize: '11px' },
            dataLabels: { enabled: false },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function(val) { return `$${parseFloat(val).toFixed(2)}`; }
                }
            }
        };
        
        container.innerHTML = "";
        if (trendChartInst) trendChartInst.destroy();
        trendChartInst = new ApexCharts(container, options);
        trendChartInst.render();
    } catch (err) {
        console.error("Failed to load line trend", err);
    }
}

// Render dynamic donut ratio charts
async function renderCategoryChart(type, month, elementId) {
    const container = document.getElementById(elementId);
    if (!container) return;
    
    try {
        const reports = await apiRequest(`/reports/category?type=${type}&month=${month}`);
        
        if (reports.length === 0) {
            container.innerHTML = `<div class="text-center text-xs text-gray-500 py-10">No ${type} data recorded for ${month}.</div>`;
            if (type === "expense" && expenseChartInst) {
                expenseChartInst.destroy();
                expenseChartInst = null;
            }
            if (type === "income" && incomeChartInst) {
                incomeChartInst.destroy();
                incomeChartInst = null;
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
            colors: type === "income" 
                ? ['#10b981', '#14b8a6', '#0ea5e9', '#3b82f6', '#a855f7', '#64748b']
                : ['#f59e0b', '#ec4899', '#ef4444', '#a855f7', '#3b82f6', '#10b981', '#14b8a6', '#f43f5e', '#64748b'],
            stroke: { show: true, width: 2, colors: ['#171412'] },
            legend: { position: 'bottom', fontSize: '10px' },
            dataLabels: { enabled: false },
            plotOptions: {
                pie: {
                    donut: {
                        size: '70%',
                        background: 'transparent',
                        labels: {
                            show: true,
                            name: { show: true, fontSize: '11px', color: '#64748b' },
                            value: {
                                show: true,
                                fontSize: '15px',
                                fontWeight: 'bold',
                                color: '#ffffff',
                                formatter: function(val) { return `$${parseFloat(val).toFixed(2)}`; }
                            },
                            total: {
                                show: true,
                                label: 'Total',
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
                    formatter: function(val) { return `$${parseFloat(val).toFixed(2)}`; }
                }
            }
        };
        
        container.innerHTML = "";
        
        if (type === "expense") {
            if (expenseChartInst) expenseChartInst.destroy();
            expenseChartInst = new ApexCharts(container, options);
            expenseChartInst.render();
        } else {
            if (incomeChartInst) incomeChartInst.destroy();
            incomeChartInst = new ApexCharts(container, options);
            incomeChartInst.render();
        }
        
    } catch (err) {
        console.error(`Failed to load ${type} category report`, err);
    }
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}
