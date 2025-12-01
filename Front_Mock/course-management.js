// Datos de ejemplo de cursos (mismo que en my-courses.js)
const coursesData = {
    1: {
        _id: "course_001",
        name: "Introducción a React Native",
        description: "Aprende a desarrollar aplicaciones móviles multiplataforma usando React Native. Este curso cubre desde los fundamentos hasta conceptos avanzados de desarrollo móvil. Explorarás componentes, navegación, estado, y cómo integrar APIs. Perfecto para desarrolladores que quieren crear apps para iOS y Android con un solo código base.",
        creator_id: "user_001",
        created_at: "2024-01-15T10:00:00Z"
    },
    4: {
        _id: "course_004",
        name: "Marketing Digital",
        description: "Aprende las estrategias más efectivas de marketing digital. Desde SEO y SEM hasta redes sociales y email marketing. Conviértete en un experto en marketing online.",
        creator_id: "user_001",
        created_at: "2024-02-05T11:00:00Z"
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

// Función para renderizar el curso
function renderCourse(course) {
    if (!course) {
        document.body.innerHTML = '<div class="error-message">Curso no encontrado</div>';
        return;
    }

    document.getElementById('courseTitle').textContent = course.name;
    document.getElementById('courseCreator').textContent = course.creator_id;
    document.getElementById('courseDate').textContent = `Creado el ${formatDate(course.created_at)}`;
    document.getElementById('courseDescription').textContent = course.description;
}

// Funciones de gestión
function manageCategories() {
    const courseId = getCourseIdFromURL();
    window.location.href = `create-category.html?id=${courseId}`;
}

function manageStudents() {
    const courseId = getCourseIdFromURL();
    window.location.href = `students.html?id=${courseId}`;
}

function manageActivities() {
    const courseId = getCourseIdFromURL();
    window.location.href = `create-activity.html?id=${courseId}`;
}

function editCourse() {
    alert('Editar curso (próximamente)');
    // window.location.href = `edit-course.html?id=${getCourseIdFromURL()}`;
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
            window.location.href = `teacher-content.html?id=${courseId}`;
            break;
        case 'activities':
            window.location.href = `teacher-activities.html?id=${courseId}`;
            break;
        case 'groups':
            window.location.href = `teacher-groups.html?id=${courseId}`;
            break;
        case 'students':
            window.location.href = `students.html?id=${courseId}`;
            break;
        case 'grades':
            alert('Calificaciones (próximamente)');
            break;
        default:
            alert(`Sección: ${section}`);
    }
}

// Cargar el curso al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const courseId = getCourseIdFromURL();
    const course = coursesData[courseId];
    renderCourse(course);
});

