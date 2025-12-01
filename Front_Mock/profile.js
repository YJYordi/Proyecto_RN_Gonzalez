// Datos del usuario logueado (simulado)
// En una app real, esto vendría de la sesión o del servidor
const currentUser = {
    _id: "user_001",
    email: "maria.gonzalez@example.com",
    name: "María González",
    created_at: "2023-06-15T10:00:00Z"
};

// Función para formatear fecha
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

// Función para cargar información del perfil
function loadProfile() {
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileMemberSince').textContent = `Miembro desde ${formatDate(currentUser.created_at)}`;
    
    // Cargar tema guardado
    loadTheme();
}

// Función para cargar el tema guardado
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        updateThemeToggle(true);
    } else {
        document.body.classList.remove('dark-theme');
        updateThemeToggle(false);
    }
}

// Función para actualizar el toggle del tema
function updateThemeToggle(isDark) {
    const toggle = document.getElementById('themeToggle');
    const subtitle = document.getElementById('themeSubtitle');
    const icon = document.getElementById('themeIcon');
    
    if (isDark) {
        toggle.classList.add('active');
        subtitle.textContent = 'Tema oscuro activo';
        // Cambiar icono a luna
        icon.innerHTML = `
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        `;
    } else {
        toggle.classList.remove('active');
        subtitle.textContent = 'Tema claro activo';
        // Cambiar icono a sol
        icon.innerHTML = `
            <circle cx="12" cy="12" r="5"/>
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        `;
    }
}

// Función para cambiar el tema
function toggleTheme() {
    const isDark = document.body.classList.contains('dark-theme');
    
    if (isDark) {
        document.body.classList.remove('dark-theme');
        localStorage.setItem('theme', 'light');
        updateThemeToggle(false);
    } else {
        document.body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
        updateThemeToggle(true);
    }
}

// Función para abrir ajustes
function openSettings() {
    alert('Página de ajustes (próximamente)');
    // window.location.href = 'settings.html';
}

// Función para ir a mis cursos
function goToMyCourses() {
    window.location.href = 'my-courses.html';
}

// Función para cerrar sesión
function logout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        // Limpiar datos de sesión
        localStorage.removeItem('user');
        localStorage.removeItem('theme');
        
        // Redirigir al login
        window.location.href = 'index.html';
    }
}

// Cargar perfil al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
});

