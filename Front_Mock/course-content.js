// Datos de ejemplo de cursos (todos los cursos disponibles para inscripción)
const coursesData = {
    1: {
        _id: "course_001",
        name: "Introducción a React Native",
        description: "Aprende a desarrollar aplicaciones móviles multiplataforma usando React Native. Este curso cubre desde los fundamentos hasta conceptos avanzados de desarrollo móvil. Explorarás componentes, navegación, estado, y cómo integrar APIs. Perfecto para desarrolladores que quieren crear apps para iOS y Android con un solo código base.",
        creator_id: "user_001",
        created_at: "2024-01-15T10:00:00Z"
    }
};

// Datos mock de categorías
const categoriesData = {
    "course_001": [
        { _id: "cat_001", name: "Fundamentos" },
        { _id: "cat_002", name: "Intermedio" },
        { _id: "cat_003", name: "Proyecto Final" }
    ]
};

// Datos mock de actividades por categoría (para estudiantes - solo visibles)
const activitiesByCategoryData = {
    "course_001": {
        "cat_001": [
            {
                _id: "activity_001",
                name: "Configuración del Entorno",
                description: "Aprende a configurar React Native en tu máquina y crear tu primera aplicación",
                duration_minutes: 90,
                visibility: true,
                created_at: "2024-01-16T10:00:00Z"
            },
            {
                _id: "activity_002",
                name: "Componentes y Props",
                description: "Domina el uso de componentes y cómo pasar datos entre ellos",
                duration_minutes: 120,
                visibility: true,
                created_at: "2024-01-18T14:00:00Z"
            },
            {
                _id: "activity_003",
                name: "Estado y Hooks Básicos",
                description: "Introducción a useState y useEffect para gestionar el estado",
                duration_minutes: 100,
                visibility: true,
                created_at: "2024-01-19T10:00:00Z"
            }
        ],
        "cat_002": [
            {
                _id: "activity_004",
                name: "Navegación entre Pantallas",
                description: "Implementa navegación usando React Navigation",
                duration_minutes: 150,
                visibility: true,
                created_at: "2024-01-20T09:00:00Z"
            },
            {
                _id: "activity_005",
                name: "Manejo de Formularios",
                description: "Gestiona entradas de usuario y validaciones en formularios",
                duration_minutes: 120,
                visibility: true,
                created_at: "2024-01-21T14:00:00Z"
            }
        ],
        "cat_003": [
            {
                _id: "activity_006",
                name: "Proyecto Final: App Completa",
                description: "Desarrollo de una aplicación completa desde cero",
                duration_minutes: 300,
                visibility: true,
                created_at: "2024-01-25T10:00:00Z"
            },
            {
                _id: "activity_007",
                name: "Optimización y Performance",
                description: "Técnicas para mejorar el rendimiento de aplicaciones React Native",
                duration_minutes: 180,
                visibility: false, // No visible para estudiantes
                created_at: "2024-01-26T14:00:00Z"
            }
        ]
    }
};

// Datos mock de contenidos generales (solo lectura para estudiantes)
const generalContentData = {
    "course_001": [
        {
            _id: "content_001",
            title: "Guía de Instalación",
            description: "Documento con los pasos detallados para instalar React Native",
            type: "document",
            created_at: "2024-01-16T10:00:00Z"
        },
        {
            _id: "content_002",
            title: "Video Introductorio",
            description: "Video explicativo sobre los conceptos básicos",
            type: "video",
            url: "https://example.com/video",
            created_at: "2024-01-17T14:00:00Z"
        },
        {
            _id: "content_003",
            title: "Recursos Adicionales",
            description: "Enlaces útiles para profundizar en el tema",
            type: "link",
            url: "https://reactnative.dev/docs/getting-started",
            created_at: "2024-01-18T09:00:00Z"
        },
        {
            _id: "content_004",
            title: "Notas de Clase",
            description: "Resumen de los puntos clave discutidos en la última clase",
            type: "text",
            text_content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
            created_at: "2024-01-19T11:00:00Z"
        }
    ]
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

// Función para formatear duración
function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
        return `${hours}h ${mins}min`;
    }
    return `${mins}min`;
}

// Función para obtener icono según tipo de contenido
function getContentIcon(type) {
    const icons = {
        document: "📄",
        video: "🎥",
        link: "🔗",
        text: "📝"
    };
    return icons[type] || "📎";
}

// Variable para controlar qué sección mostrar
let currentSection = 'content'; // 'content' o 'activities'

// Función para renderizar el curso
function renderCourse(course) {
    if (!course) {
        document.body.innerHTML = '<div class="error-message">Curso no encontrado</div>';
        return;
    }

    document.getElementById('courseTitle').textContent = course.name;
    document.getElementById('courseInstructor').textContent = course.creator_id;
    document.getElementById('courseDate').textContent = `Creado el ${formatDate(course.created_at)}`;
    document.getElementById('courseDescription').textContent = course.description;
}

// Función para renderizar actividades por categoría
function renderActivities() {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const categories = categoriesData[realCourseId] || [];
    const activitiesByCat = activitiesByCategoryData[realCourseId] || {};
    const contentList = document.getElementById('contentList');
    const noContent = document.getElementById('noContent');
    const sectionTitle = document.querySelector('.section-title');
    
    if (sectionTitle) {
        sectionTitle.textContent = 'Actividades del Curso';
    }
    
    if (categories.length === 0) {
        contentList.style.display = 'none';
        noContent.style.display = 'block';
        noContent.textContent = 'No hay categorías creadas para este curso.';
        return;
    }
    
    contentList.style.display = 'block';
    noContent.style.display = 'none';
    
    let html = '';
    categories.forEach(category => {
        const activities = (activitiesByCat[category._id] || []).filter(a => a.visibility);
        
        if (activities.length > 0) {
            html += `
                <div class="category-section">
                    <div class="category-header">
                        <h3 class="category-title">${category.name}</h3>
                        <span class="activity-count-badge">${activities.length}</span>
                    </div>
                    <div class="activities-list">
                        ${activities.map(activity => `
                            <div class="content-item">
                                <div class="content-icon">📝</div>
                                <div class="content-info">
                                    <h3 class="content-title">${activity.name}</h3>
                                    <p class="content-description">${activity.description}</p>
                                    <div class="content-meta">
                                        <span class="content-duration">⏱️ ${formatDuration(activity.duration_minutes)}</span>
                                        <span class="content-date">📅 ${formatDate(activity.created_at)}</span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    });
    
    if (html === '') {
        contentList.style.display = 'none';
        noContent.style.display = 'block';
        noContent.textContent = 'No hay actividades visibles en este curso.';
    } else {
        contentList.innerHTML = html;
    }
}

// Función para renderizar contenidos (solo lectura)
function renderContent() {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const contents = generalContentData[realCourseId] || [];
    const contentList = document.getElementById('contentList');
    const noContent = document.getElementById('noContent');
    const sectionTitle = document.querySelector('.section-title');
    
    if (sectionTitle) {
        sectionTitle.textContent = 'Contenido General del Curso';
    }
    
    if (contents.length === 0) {
        contentList.style.display = 'none';
        noContent.style.display = 'block';
        noContent.textContent = 'No hay contenido general subido aún.';
        return;
    }
    
    contentList.style.display = 'block';
    noContent.style.display = 'none';
    
    contentList.innerHTML = contents.map(content => `
        <div class="content-item">
            <div class="content-icon">${getContentIcon(content.type)}</div>
            <div class="content-info">
                <h3 class="content-title">${content.title}</h3>
                <p class="content-description">${content.description || 'Sin descripción'}</p>
                <div class="content-meta">
                    <span class="content-type">${content.type}</span>
                    <span class="content-date">📅 ${formatDate(content.created_at)}</span>
                </div>
                ${content.url ? `<a href="${content.url}" target="_blank" class="content-link">Ver contenido</a>` : ''}
                ${content.text_content ? `<p class="content-text">${content.text_content}</p>` : ''}
            </div>
        </div>
    `).join('');
}

// Función para abrir/cerrar el menú hamburguesa
function toggleHamburgerMenu() {
    const menu = document.getElementById('hamburgerMenu');
    const overlay = document.getElementById('menuOverlay');
    const btn = document.getElementById('hamburgerBtn');
    
    if (menu && overlay) {
        const isOpen = menu.classList.contains('active');
        if (isOpen) {
            menu.classList.remove('active');
            overlay.classList.remove('active');
            btn.classList.remove('active');
        } else {
            menu.classList.add('active');
            overlay.classList.add('active');
            btn.classList.add('active');
        }
    }
}

// Función para mostrar sección
function showSection(section) {
    toggleHamburgerMenu();
    const courseId = getCourseIdFromURL();
    
    switch(section) {
        case 'content':
            currentSection = 'content';
            renderContent();
            break;
        case 'activities':
            currentSection = 'activities';
            renderActivities();
            break;
        case 'groups':
            showGroups();
            break;
        case 'grades':
            alert('Calificaciones (próximamente)');
            break;
        default:
            alert(`Sección: ${section}`);
    }
}

// Función para mostrar grupos
function showGroups() {
    toggleHamburgerMenu();
    const courseId = getCourseIdFromURL();
    window.location.href = `view-groups.html?courseId=${courseId}`;
}

// Función para mostrar compañeros
function showClassmates() {
    toggleHamburgerMenu();
    const courseId = getCourseIdFromURL();
    window.location.href = `classmates.html?courseId=${courseId}`;
}

// Cargar el curso al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const course = coursesData[courseId];
    
    if (course) {
        renderCourse(course);
        renderContent(); // Por defecto mostrar contenido
    }
});
