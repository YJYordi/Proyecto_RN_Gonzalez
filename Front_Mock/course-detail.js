// Datos de ejemplo de usuarios - información de la tabla users
const usersData = {
    "user_001": {
        _id: "user_001",
        email: "maria.gonzalez@example.com",
        name: "María González",
        created_at: "2023-06-15T10:00:00Z"
    },
    "user_002": {
        _id: "user_002",
        email: "carlos.ramirez@example.com",
        name: "Carlos Ramírez",
        created_at: "2023-07-20T14:30:00Z"
    },
    "user_003": {
        _id: "user_003",
        email: "ana.martinez@example.com",
        name: "Ana Martínez",
        created_at: "2023-05-10T09:00:00Z"
    },
    "user_004": {
        _id: "user_004",
        email: "luis.fernandez@example.com",
        name: "Luis Fernández",
        created_at: "2023-08-05T11:00:00Z"
    },
    "user_005": {
        _id: "user_005",
        email: "sofia.lopez@example.com",
        name: "Sofía López",
        created_at: "2023-09-12T15:00:00Z"
    },
    "user_006": {
        _id: "user_006",
        email: "diego.sanchez@example.com",
        name: "Diego Sánchez",
        created_at: "2023-04-18T08:00:00Z"
    },
    "user_007": {
        _id: "user_007",
        email: "laura.torres@example.com",
        name: "Laura Torres",
        created_at: "2023-07-01T10:00:00Z"
    },
    "user_008": {
        _id: "user_008",
        email: "roberto.bianchi@example.com",
        name: "Roberto Bianchi",
        created_at: "2023-10-20T16:00:00Z"
    }
};

// Datos de ejemplo de cursos - solo información de la tabla courses
const coursesData = {
    1: {
        _id: "course_001",
        name: "Introducción a React Native",
        description: "Aprende a desarrollar aplicaciones móviles multiplataforma usando React Native. Este curso cubre desde los fundamentos hasta conceptos avanzados de desarrollo móvil. Explorarás componentes, navegación, estado, y cómo integrar APIs. Perfecto para desarrolladores que quieren crear apps para iOS y Android con un solo código base.",
        creator_id: "user_001",
        created_at: "2024-01-15T10:00:00Z"
    },
    2: {
        _id: "course_002",
        name: "Diseño UI/UX Avanzado",
        description: "Domina las técnicas avanzadas de diseño de interfaces y experiencia de usuario. Aprende a crear diseños intuitivos y atractivos que mejoren la interacción del usuario. Cubriremos principios de diseño, herramientas modernas, y metodologías de investigación de usuarios.",
        creator_id: "user_002",
        created_at: "2024-02-10T14:30:00Z"
    },
    3: {
        _id: "course_003",
        name: "JavaScript Moderno",
        description: "Curso completo de JavaScript moderno con ES6+, async/await, módulos y las mejores prácticas de desarrollo. Ideal para programadores que quieren dominar el lenguaje más popular de la web.",
        creator_id: "user_003",
        created_at: "2024-01-20T09:00:00Z"
    },
    4: {
        _id: "course_004",
        name: "Marketing Digital",
        description: "Aprende las estrategias más efectivas de marketing digital. Desde SEO y SEM hasta redes sociales y email marketing. Conviértete en un experto en marketing online.",
        creator_id: "user_004",
        created_at: "2024-02-05T11:00:00Z"
    },
    5: {
        _id: "course_005",
        name: "Fotografía Profesional",
        description: "Domina el arte de la fotografía profesional. Aprende composición, iluminación, edición y técnicas avanzadas para crear imágenes impactantes.",
        creator_id: "user_005",
        created_at: "2024-02-15T15:00:00Z"
    },
    6: {
        _id: "course_006",
        name: "Python para Principiantes",
        description: "Introducción completa a Python desde cero. Aprende programación, estructuras de datos, y desarrolla tus primeros proyectos. Perfecto para quienes comienzan en programación.",
        creator_id: "user_006",
        created_at: "2024-01-10T08:00:00Z"
    },
    7: {
        _id: "course_007",
        name: "Inglés Avanzado",
        description: "Mejora tu nivel de inglés con este curso avanzado. Enfocado en conversación, gramática avanzada y vocabulario profesional para situaciones reales.",
        creator_id: "user_007",
        created_at: "2024-02-01T10:00:00Z"
    },
    8: {
        _id: "course_008",
        name: "Cocina Italiana",
        description: "Aprende a preparar los platos más auténticos de la cocina italiana. Desde pasta fresca hasta postres tradicionales. Recetas paso a paso con técnicas profesionales.",
        creator_id: "user_008",
        created_at: "2024-02-20T16:00:00Z"
    }
};

// Función para obtener el ID del curso de la URL
function getCourseIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get('id'));
}

// Función para formatear fecha
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

// Función para renderizar el perfil del creador
function renderCreatorProfile(creatorId) {
    const creator = usersData[creatorId];
    const profileContainer = document.getElementById('creatorProfile');
    
    if (!creator) {
        profileContainer.innerHTML = '<p class="no-data">Información del creador no disponible</p>';
        return;
    }
    
    const memberSince = formatDate(creator.created_at);
    
    profileContainer.innerHTML = `
        <div class="creator-card">
            <div class="creator-avatar">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                </svg>
            </div>
            <div class="creator-info">
                <h3 class="creator-name">${creator.name}</h3>
                <div class="creator-details">
                    <div class="creator-detail-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                            <polyline points="22,6 12,13 2,6"/>
                        </svg>
                        <span>${creator.email}</span>
                    </div>
                    <div class="creator-detail-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <path d="M12 6v6l4 2"/>
                        </svg>
                        <span>Miembro desde ${memberSince}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Función para renderizar el curso
function renderCourse(course) {
    if (!course) {
        document.body.innerHTML = '<div class="error-message">Curso no encontrado</div>';
        return;
    }

    // Header del curso - solo información de la tabla courses
    document.getElementById('courseTitle').textContent = course.name;
    document.getElementById('courseCreator').textContent = course.creator_id;
    document.getElementById('courseDate').textContent = `Creado el ${formatDate(course.created_at)}`;
    
    // Descripción
    document.getElementById('courseDescription').textContent = course.description;
    
    // Perfil del creador
    renderCreatorProfile(course.creator_id);
}

// Función para inscribirse en el curso
function enrollInCourse() {
    const courseId = getCourseIdFromURL();
    const course = coursesData[courseId];
    
    if (!course) {
        alert('Error: Curso no encontrado');
        return;
    }
    
    // Aquí se podría hacer una llamada a la API para inscribirse
    // Por ahora, solo mostramos un mensaje de confirmación
    const enrollBtn = document.getElementById('enrollBtn');
    
    enrollBtn.disabled = false;
    enrollBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
        Ir al curso
    `;
    enrollBtn.classList.remove('btn-enrolled');
    enrollBtn.classList.add('btn-go-to-course');
    enrollBtn.onclick = goToCourse;
    
    // Mostrar mensaje de éxito
    setTimeout(() => {
        alert(`¡Te has inscrito exitosamente en "${course.name}"!`);
    }, 300);
}

// Función para ir al curso
function goToCourse() {
    const courseId = getCourseIdFromURL();
    // Redirigir a la pantalla de contenidos del curso
    window.location.href = `course-content.html?id=${courseId}`;
}

// Cargar el curso al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const courseId = getCourseIdFromURL();
    const course = coursesData[courseId];
    renderCourse(course);
});

