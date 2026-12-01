document.addEventListener("DOMContentLoaded", () => {
    // Redirect if already logged in
    if (localStorage.getItem("token")) {
        window.location.href = "dashboard.html";
        return;
    }
    
    const form = document.getElementById("register-form");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById("full_name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        
        if (password.length < 6) {
            showToast("Password must be at least 6 characters.", "error");
            return;
        }
        
        showLoader();
        
        try {
            await apiRequest("/auth/register", {
                method: "POST",
                body: {
                    email: email,
                    full_name: fullName,
                    password: password
                }
            });
            
            showToast("Registration successful! You can now log in.", "success");
            
            // Redirect to login page
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);
            
        } catch (error) {
            showToast(error.message || "Failed to register. Email might already be taken.", "error");
        } finally {
            hideLoader();
        }
    });
});
