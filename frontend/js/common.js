// Update PRODUCTION_BACKEND_URL with your deployed FastAPI URL (e.g., "https://budgetbee-api.onrender.com")
const PRODUCTION_BACKEND_URL = "https://budget-bee-rust.vercel.app";
const isLocalHost = ["127.0.0.1", "localhost", ""].includes(window.location.hostname);
const BACKEND_BASE = (
    window.BUDGETBEE_API_BASE ||
    localStorage.getItem("budgetbee_api_base") ||
    (isLocalHost ? "http://127.0.0.1:8000" : (PRODUCTION_BACKEND_URL || window.location.origin))
).replace(/\/+$/, "");

const API_URL = `${BACKEND_BASE}/api`;
const AVATAR_BASE = `${BACKEND_BASE}/`;
const DEFAULT_AVATAR_URL = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80";

function getAvatarUrl(profilePicUrl) {
    if (!profilePicUrl) return DEFAULT_AVATAR_URL;
    if (/^https?:\/\//i.test(profilePicUrl) || profilePicUrl.startsWith("data:")) {
        return profilePicUrl;
    }
    return `${AVATAR_BASE}${profilePicUrl}`;
}

// Utility: Authenticated AJAX Fetch Request
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");
    
    // Build headers
    options.headers = options.headers || {};
    if (token) {
        options.headers["Authorization"] = `Bearer ${token}`;
    }
    
    // Check if sending json
    if (options.body && !(options.body instanceof FormData) && typeof options.body === "object") {
        options.body = JSON.stringify(options.body);
        options.headers["Content-Type"] = "application/json";
    }
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        
        // Handle 401 Unauthorized
        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            
            // Do not redirect if we are already on auth or landing pages
            const currentPath = window.location.pathname;
            if (!currentPath.includes("login.html") && !currentPath.includes("register.html") && !currentPath.includes("index.html") && !currentPath.endsWith("/")) {
                window.location.href = "login.html";
            }
            throw new Error("Session expired. Please log in again.");
        }
        
        if (!response.ok) {
            const errData = await response.json().catch(() => ({ detail: "An error occurred" }));
            throw new Error(errData.detail || `HTTP Error: ${response.status}`);
        }
        
        // Return JSON or raw if no content
        if (response.status === 204) {
            return null;
        }
        
        return await response.json();
    } catch (error) {
        console.error(`API Error in ${endpoint}:`, error);
        throw error;
    }
}

// Utility: Create and show toast notifications
function showToast(message, type = "success") {
    // Check if container exists, otherwise create it
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        container.className = "fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none";
        document.body.appendChild(container);
    }
    
    const toast = document.createElement("div");
    toast.className = "p-4 rounded-xl shadow-lg border text-sm font-medium flex items-center justify-between pointer-events-auto transition-all duration-300 transform translate-y-5 opacity-0 glass animate-fade-in";
    
    // Color palettes based on type
    let borderClass, textClass, icon;
    if (type === "success") {
        borderClass = "border-emerald-500/30 bg-emerald-500/10";
        textClass = "text-emerald-400";
        icon = `<svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    } else if (type === "error") {
        borderClass = "border-rose-500/30 bg-rose-500/10";
        textClass = "text-rose-400";
        icon = `<svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    } else if (type === "warning") {
        borderClass = "border-amber-500/30 bg-amber-500/10";
        textClass = "text-amber-400";
        icon = `<svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
    } else {
        borderClass = "border-violet-500/30 bg-violet-500/10";
        textClass = "text-violet-400";
        icon = `<svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    }
    
    toast.innerHTML = `
        <div class="flex items-center ${textClass}">
            ${icon}
            <span>${message}</span>
        </div>
        <button class="ml-4 text-gray-400 hover:text-white transition-colors" onclick="this.parentElement.remove()">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
    `;
    
    // Add specific styles
    toast.className += ` ${borderClass}`;
    container.appendChild(toast);
    
    // Pop up animation
    setTimeout(() => {
        toast.classList.remove("translate-y-5", "opacity-0");
    }, 10);
    
    // Auto remove
    setTimeout(() => {
        toast.classList.add("opacity-0", "translate-y-[-10px]");
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Utility: Global Loading Spinner Overlay
function showLoader() {
    let loader = document.getElementById("global-loader");
    if (!loader) {
        loader = document.createElement("div");
        loader.id = "global-loader";
        loader.className = "fixed inset-0 z-50 flex items-center justify-center spinner-overlay transition-opacity duration-300 opacity-0 pointer-events-none";
        loader.innerHTML = `
            <div class="flex flex-col items-center gap-4 bg-slate-900/60 p-6 rounded-2xl border border-white/5 shadow-2xl glass">
                <div class="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                <p class="text-gray-300 font-medium text-sm">Processing...</p>
            </div>
        `;
        document.body.appendChild(loader);
    }
    loader.classList.remove("pointer-events-none");
    loader.classList.add("opacity-100");
}

function hideLoader() {
    const loader = document.getElementById("global-loader");
    if (loader) {
        loader.classList.add("pointer-events-none");
        loader.classList.remove("opacity-100");
    }
}

// Utility: Protect Pages (Check Auth & Redirect)
function checkAuth() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "login.html";
        return false;
    }
    return true;
}

// Utility: Sign out
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

// Render responsive sidebar and profile layout
function renderLayout(activePage = "") {
    const userJson = localStorage.getItem("user");
    const user = userJson ? JSON.parse(userJson) : { full_name: "User", email: "", profile_pic_url: null };
    
    // Check elements
    const sidebarContainer = document.getElementById("sidebar-container");
    if (sidebarContainer) {
        const avatarUrl = getAvatarUrl(user.profile_pic_url);
        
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
            const isActive = activePage.toLowerCase() === item.name.toLowerCase();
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
        
        sidebarContainer.innerHTML = `
            <div class="h-full flex flex-col justify-between">
                <!-- Branding and Navigation -->
                <div>
                    <!-- Brand Logo -->
                    <div class="px-6 py-6 flex items-center gap-3 border-b border-white/5">
                        <div class="w-9 h-9 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/30">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <span class="text-lg font-bold tracking-tight text-white">BudgetBee</span>
                    </div>
                    
                    <!-- Navigation links -->
                    <nav class="mt-6 flex flex-col gap-1">
                        ${navHtml}
                    </nav>
                </div>
                
                <!-- Bottom profile bar -->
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
}

// Function to fetch current notifications count and show a list in a dropdown
async function initNotifications() {
    const bellContainer = document.getElementById("notifications-bell-container");
    if (!bellContainer) return;
    
    try {
        const notifications = await apiRequest("/notifications/?unread_only=true");
        const count = notifications.length;
        
        let bellBadge = "";
        if (count > 0) {
            bellBadge = `<span class="absolute top-0 right-0 w-4 h-4 bg-rose-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center translate-x-1 -translate-y-1 animate-pulse">${count}</span>`;
        }
        
        bellContainer.innerHTML = `
            <button id="noti-bell-btn" class="relative p-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-slate-800/60 border border-white/5 transition-all">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                ${bellBadge}
            </button>
            
            <!-- Notifications Dropdown -->
            <div id="noti-dropdown" class="hidden absolute right-0 mt-2 w-80 rounded-xl border border-white/5 shadow-2xl glass z-50 overflow-hidden">
                <div class="px-4 py-3 border-b border-white/5 flex items-center justify-between bg-slate-950/40">
                    <h3 class="text-sm font-semibold text-white">Notifications</h3>
                    ${count > 0 ? `<button onclick="readAllNotifications()" class="text-xs text-violet-400 hover:text-violet-300 font-medium">Mark all read</button>` : ""}
                </div>
                <div class="max-h-60 overflow-y-auto divide-y divide-white/5" id="noti-items-list">
                    <!-- Loaded dynamically -->
                </div>
            </div>
        `;
        
        // Add dropdown toggle logic
        const btn = document.getElementById("noti-bell-btn");
        const dropdown = document.getElementById("noti-dropdown");
        
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdown.classList.toggle("hidden");
            if (!dropdown.classList.contains("hidden")) {
                loadNotificationsInDropdown();
            }
        });
        
        document.addEventListener("click", () => {
            dropdown.classList.add("hidden");
        });
        
        dropdown.addEventListener("click", (e) => {
            e.stopPropagation();
        });
        
    } catch (err) {
        console.error("Failed to load notifications count", err);
    }
}

async function loadNotificationsInDropdown() {
    const list = document.getElementById("noti-items-list");
    if (!list) return;
    
    list.innerHTML = `<div class="p-4 text-center text-xs text-gray-500">Loading...</div>`;
    
    try {
        const notifications = await apiRequest("/notifications/");
        if (notifications.length === 0) {
            list.innerHTML = `<div class="p-6 text-center text-xs text-gray-500">No notifications yet.</div>`;
            return;
        }
        
        let html = "";
        notifications.slice(0, 10).forEach(n => {
            const unreadDot = n.is_read ? "" : `<span class="w-2 h-2 rounded-full bg-violet-500 flex-shrink-0"></span>`;
            const bgClass = n.is_read ? "" : "bg-violet-500/5";
            let iconClass = "text-gray-400";
            let icon = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
            
            if (n.type === "budget_alert") {
                iconClass = "text-rose-400 bg-rose-500/10";
                icon = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
            } else if (n.type === "goal_achieved") {
                iconClass = "text-emerald-400 bg-emerald-500/10";
                icon = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
            }
            
            const dateText = new Date(n.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
            
            html += `
                <div onclick="readNotification(${n.id}, this)" class="p-3.5 flex items-start gap-3 hover:bg-slate-800/30 cursor-pointer transition-colors ${bgClass}">
                    <div class="p-1.5 rounded-lg ${iconClass} flex-shrink-0">
                        ${icon}
                    </div>
                    <div class="flex-grow min-w-0">
                        <p class="text-xs text-gray-300 leading-normal">${n.message}</p>
                        <span class="text-[10px] text-gray-500 mt-1 block">${dateText}</span>
                    </div>
                    ${unreadDot}
                </div>
            `;
        });
        list.innerHTML = html;
    } catch (err) {
        list.innerHTML = `<div class="p-4 text-center text-xs text-rose-400">Failed to load.</div>`;
    }
}

async function readNotification(id, element) {
    try {
        await apiRequest(`/notifications/${id}/read`, { method: "PUT" });
        element.classList.remove("bg-violet-500/5");
        const dot = element.querySelector(".bg-violet-500");
        if (dot) dot.remove();
        initNotifications(); // Reload count badge
    } catch (err) {
        console.error("Failed to mark read", err);
    }
}

async function readAllNotifications() {
    try {
        await apiRequest("/notifications/read-all", { method: "PUT" });
        showToast("All notifications marked as read");
        initNotifications();
        loadNotificationsInDropdown();
    } catch (err) {
        console.error("Failed to mark all read", err);
    }
}
