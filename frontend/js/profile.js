let selectedAvatarFile = null;

document.addEventListener("DOMContentLoaded", () => {
    if (!checkAuth()) return;
    
    renderLayout("Profile Settings");
    initNotifications();
    setupMobileSidebar();
    
    // Populate profile inputs
    loadProfileData();
    
    // File upload listeners
    const fileInput = document.getElementById("avatar-file-input");
    const uploadBtn = document.getElementById("avatar-save-btn");
    
    if (fileInput) {
        fileInput.addEventListener("change", handleAvatarSelect);
    }
    
    if (uploadBtn) {
        uploadBtn.addEventListener("click", handleAvatarUpload);
    }
    
    // Details Form submit
    const infoForm = document.getElementById("profile-info-form");
    if (infoForm) {
        infoForm.addEventListener("submit", handleInfoSubmit);
    }
    
    // Password Form submit
    const passwordForm = document.getElementById("profile-password-form");
    if (passwordForm) {
        passwordForm.addEventListener("submit", handlePasswordSubmit);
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
        const isActive = item.name === "Profile Settings";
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

function loadProfileData() {
    const userJson = localStorage.getItem("user");
    if (!userJson) return;
    
    const user = JSON.parse(userJson);
    
    document.getElementById("profile-name").value = user.full_name;
    document.getElementById("profile-email").value = user.email;
    
    // Set avatar preview image
    const preview = document.getElementById("profile-avatar-preview");
    if (user.profile_pic_url) {
        preview.src = `${AVATAR_BASE}${user.profile_pic_url}`;
    }
}

// Handler: Select avatar file locally
function handleAvatarSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
        showToast("File size too large. Max limit is 2MB.", "error");
        e.target.value = "";
        return;
    }
    
    selectedAvatarFile = file;
    
    // Render local preview immediately
    const preview = document.getElementById("profile-avatar-preview");
    preview.src = URL.createObjectURL(file);
    
    // Enable upload button
    document.getElementById("avatar-save-btn").disabled = false;
}

// Handler: Upload avatar image to server
async function handleAvatarUpload() {
    if (!selectedAvatarFile) return;
    
    showLoader();
    
    const formData = new FormData();
    formData.append("file", selectedAvatarFile);
    
    try {
        const response = await apiRequest("/users/profile/avatar", {
            method: "POST",
            body: formData
        });
        
        showToast("Profile avatar uploaded successfully!");
        
        // Update user state in localStorage
        const user = JSON.parse(localStorage.getItem("user"));
        user.profile_pic_url = response.profile_pic_url;
        localStorage.setItem("user", JSON.stringify(user));
        
        // Disable save button and reload headers
        document.getElementById("avatar-save-btn").disabled = true;
        renderLayout("Profile Settings");
        
    } catch (err) {
        showToast(err.message || "Failed to upload avatar.", "error");
    } finally {
        hideLoader();
    }
}

// Handler: Save Details Submit
async function handleInfoSubmit(e) {
    e.preventDefault();
    
    const fullName = document.getElementById("profile-name").value.trim();
    const email = document.getElementById("profile-email").value.trim();
    
    showLoader();
    try {
        const response = await apiRequest("/users/profile", {
            method: "PUT",
            body: { full_name: fullName, email: email }
        });
        
        showToast("Account details updated successfully!");
        
        // Update user details in localStorage
        localStorage.setItem("user", JSON.stringify(response));
        
        // Rerender layout
        renderLayout("Profile Settings");
    } catch (err) {
        showToast(err.message || "Failed to update profile info.", "error");
    } finally {
        hideLoader();
    }
}

// Handler: Password Change submit
async function handlePasswordSubmit(e) {
    e.preventDefault();
    
    const oldPassword = document.getElementById("pass-current").value;
    const newPassword = document.getElementById("pass-new").value;
    
    if (newPassword.length < 6) {
        showToast("New password must be at least 6 characters.", "error");
        return;
    }
    
    showLoader();
    try {
        await apiRequest("/users/change-password", {
            method: "PUT",
            body: { old_password: oldPassword, new_password: newPassword }
        });
        
        showToast("Password changed successfully!");
        document.getElementById("profile-password-form").reset();
    } catch (err) {
        showToast(err.message || "Failed to change password. Make sure current password is correct.", "error");
    } finally {
        hideLoader();
    }
}
