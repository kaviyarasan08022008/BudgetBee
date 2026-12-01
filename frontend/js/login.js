document.addEventListener("DOMContentLoaded", () => {
    // Redirect if already logged in
    if (localStorage.getItem("token")) {
        window.location.href = "dashboard.html";
        return;
    }
    
    const form = document.getElementById("login-form");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        
        showLoader();
        
        try {
            // Log in and get token
            const data = await apiRequest("/auth/login", {
                method: "POST",
                body: { email, password }
            });
            
            localStorage.setItem("token", data.access_token);
            
            // Fetch user profile immediately
            const user = await apiRequest("/users/profile");
            localStorage.setItem("user", JSON.stringify(user));
            
            showToast("Successfully logged in!");
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500);
            
        } catch (error) {
            showToast(error.message || "Failed to log in. Please check your credentials.", "error");
        } finally {
            hideLoader();
        }
    });
});
