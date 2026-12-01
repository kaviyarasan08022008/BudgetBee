document.addEventListener("DOMContentLoaded", () => {
    if (!checkAuth()) return;
    
    renderLayout("Savings Goals");
    initNotifications();
    setupMobileSidebar();
    
    loadSavingsGoals();
    
    const goalForm = document.getElementById("goal-form");
    if (goalForm) {
        goalForm.addEventListener("submit", handleGoalSubmit);
    }
    
    const contribForm = document.getElementById("contrib-form");
    if (contribForm) {
        contribForm.addEventListener("submit", handleContribSubmit);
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
        const isActive = item.name === "Savings Goals";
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

// Load Savings Goals from API
async function loadSavingsGoals() {
    showLoader();
    try {
        const goals = await apiRequest("/savings/");
        renderGoals(goals);
    } catch (err) {
        showToast(err.message || "Failed to load savings goals.", "error");
    } finally {
        hideLoader();
    }
}

function renderGoals(goals) {
    const container = document.getElementById("goals-grid-container");
    if (goals.length === 0) {
        container.innerHTML = `
            <div class="col-span-1 sm:col-span-2 lg:col-span-3 p-12 text-center border border-white/5 rounded-2xl bg-slate-900/40 glass">
                <p class="text-xs text-gray-500">No savings targets set yet. Start dreaming!</p>
                <button onclick="openGoalModal()" class="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md">
                    Set Savings Goal
                </button>
            </div>
        `;
        return;
    }
    
    let html = "";
    goals.forEach(g => {
        const pct = g.target_amount > 0 ? (g.current_amount / g.target_amount * 100) : 0;
        const progressWidth = Math.min(100, pct);
        
        let cardBg = "bg-slate-900/40";
        let cardBorder = "border-white/5";
        let barColor = "bg-emerald-500";
        let statusBadge = "";
        
        if (g.is_completed) {
            cardBg = "bg-emerald-950/10";
            cardBorder = "border-emerald-500/20";
            barColor = "bg-gradient-to-r from-emerald-500 to-teal-400";
            statusBadge = `<span class="px-2 py-0.5 rounded text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex-shrink-0">Achieved</span>`;
        } else {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[9px] font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 flex-shrink-0">Active</span>`;
        }
        
        const dateText = g.target_date 
            ? new Date(g.target_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) 
            : "No target date";
            
        html += `
            <div class="p-6 rounded-2xl border ${cardBorder} ${cardBg} glass flex flex-col gap-4 justify-between hover-scale">
                <!-- Header -->
                <div class="flex items-start justify-between gap-3">
                    <div class="overflow-hidden">
                        <h4 class="font-extrabold text-white text-sm truncate" title="${g.name}">${g.name}</h4>
                        <p class="text-[10px] text-slate-500 mt-1">${dateText}</p>
                    </div>
                    ${statusBadge}
                </div>
                
                <!-- Meter details -->
                <div class="flex flex-col gap-2">
                    <div class="flex justify-between items-center text-xs">
                        <span class="text-slate-400">Total progress</span>
                        <span class="text-emerald-400 font-bold">${Math.round(pct)}%</span>
                    </div>
                    <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                        <div class="h-full ${barColor} rounded-full" style="width: ${progressWidth}%;"></div>
                    </div>
                    <div class="flex justify-between text-[10px] text-slate-500 font-medium">
                        <span>Saved: ${formatCurrency(g.current_amount)}</span>
                        <span>Target: ${formatCurrency(g.target_amount)}</span>
                    </div>
                </div>
                
                <!-- Goal Actions -->
                <div class="flex items-center gap-2 border-t border-white/5 pt-3 mt-1">
                    ${!g.is_completed ? `
                        <button onclick="openContribModal(${g.id}, '${g.name.replace(/'/g, "\\'")}', ${g.current_amount}, ${g.target_amount})" class="flex-grow py-2 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"></path></svg>
                            <span>Add Funds</span>
                        </button>
                    ` : `
                        <div class="flex-grow py-2 text-center text-slate-500 text-[10px] font-semibold bg-white/[0.01] rounded-lg border border-white/5 cursor-not-allowed">
                            Milestone Unlocked!
                        </div>
                    `}
                    <button onclick="editGoal(${g.id}, '${g.name.replace(/'/g, "\\'")}', ${g.target_amount}, '${g.target_date || ''}', ${g.current_amount})" class="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-white/5 transition-colors">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    </button>
                    <button onclick="deleteGoal(${g.id})" class="p-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg border border-rose-500/25 transition-all">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function openGoalModal() {
    const modal = document.getElementById("goal-modal");
    document.getElementById("goal-form").reset();
    
    document.getElementById("goal-modal-title").innerText = "Create Savings Goal";
    document.getElementById("goal-id").value = "";
    
    // Show current savings input for new goal
    document.getElementById("goal-current").parentElement.classList.remove("hidden");
    
    modal.classList.remove("hidden");
}

window.closeGoalModal = function() {
    document.getElementById("goal-modal").classList.add("hidden");
};

window.openGoalModal = openGoalModal;

window.editGoal = function(id, name, target, date, current) {
    const modal = document.getElementById("goal-modal");
    document.getElementById("goal-form").reset();
    
    document.getElementById("goal-modal-title").innerText = "Edit Savings Goal";
    document.getElementById("goal-id").value = id;
    
    document.getElementById("goal-name").value = name;
    document.getElementById("goal-target").value = target;
    
    // Hide current savings during edit to avoid contribution bypass
    document.getElementById("goal-current").parentElement.classList.add("hidden");
    
    if (date) {
        document.getElementById("goal-date").value = date;
    }
    
    modal.classList.remove("hidden");
};

window.deleteGoal = async function(id) {
    if (!confirm("Are you sure you want to delete this savings goal? All logged contributions details will be lost.")) {
        return;
    }
    showLoader();
    try {
        await apiRequest(`/savings/${id}`, { method: "DELETE" });
        showToast("Savings goal deleted.");
        loadSavingsGoals();
    } catch (err) {
        showToast(err.message || "Failed to delete savings goal.", "error");
    } finally {
        hideLoader();
    }
};

async function handleGoalSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById("goal-id").value;
    const name = document.getElementById("goal-name").value.trim();
    const target = parseFloat(document.getElementById("goal-target").value);
    const current = parseFloat(document.getElementById("goal-current").value) || 0.0;
    const date = document.getElementById("goal-date").value || null;
    
    if (isNaN(target) || target <= 0) {
        showToast("Please enter a valid target amount.", "error");
        return;
    }
    
    showLoader();
    
    try {
        if (id) {
            // Edit
            await apiRequest(`/savings/${id}`, {
                method: "PUT",
                body: { name, target_amount: target, target_date: date }
            });
            showToast("Savings goal updated!");
        } else {
            // Create
            await apiRequest("/savings/", {
                method: "POST",
                body: { name, target_amount: target, current_amount: current, target_date: date }
            });
            showToast("Savings goal created successfully!");
        }
        
        closeGoalModal();
        loadSavingsGoals();
        initNotifications(); // Check for goal completed alerts
        
    } catch (err) {
        showToast(err.message || "Failed to save savings goal.", "error");
    } finally {
        hideLoader();
    }
}

// Contribute modal handlers
window.openContribModal = function(id, name, current, target) {
    const modal = document.getElementById("contrib-modal");
    document.getElementById("contrib-form").reset();
    
    document.getElementById("contrib-goal-id").value = id;
    document.getElementById("contrib-goal-title").innerText = name;
    document.getElementById("contrib-goal-summary").innerText = `Currently saved: ${formatCurrency(current)} / Target: ${formatCurrency(target)}`;
    
    modal.classList.remove("hidden");
};

window.closeContribModal = function() {
    document.getElementById("contrib-modal").classList.add("hidden");
};

async function handleContribSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById("contrib-goal-id").value;
    const amount = parseFloat(document.getElementById("contrib-amount").value);
    
    if (isNaN(amount) || amount <= 0) {
        showToast("Please enter a valid contribution amount.", "error");
        return;
    }
    
    showLoader();
    try {
        await apiRequest(`/savings/${id}/progress`, {
            method: "POST",
            body: { amount }
        });
        
        showToast("Contribution saved successfully!");
        closeContribModal();
        loadSavingsGoals();
        initNotifications(); // Recheck for milestone alerts
        
    } catch (err) {
        showToast(err.message || "Failed to save contribution.", "error");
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
