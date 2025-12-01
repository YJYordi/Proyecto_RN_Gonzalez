// Usuario actual (simulado)
const currentUserId = "user_001";

// Datos de cursos (mismo que en home.js y course-detail.js)
const allCourses = {
    1: {
        _id: "course_001",
        name: "Introducción a React Native",
        description: "Aprende a desarrollar aplicaciones móviles multiplataforma usando React Native.",
        creator_id: "user_001",
        created_at: "2024-01-15T10:00:00Z"
    },
    2: {
        _id: "course_002",
        name: "Diseño UI/UX Avanzado",
        description: "Domina las técnicas avanzadas de diseño de interfaces y experiencia de usuario.",
        creator_id: "user_002",
        created_at: "2024-02-10T14:30:00Z"
    },
    3: {
        _id: "course_003",
        name: "JavaScript Moderno",
        description: "Curso completo de JavaScript moderno con ES6+, async/await, módulos y las mejores prácticas.",
        creator_id: "user_003",
        created_at: "2024-01-20T09:00:00Z"
    },
    4: {
        _id: "course_004",
        name: "Marketing Digital",
        description: "Aprende las estrategias más efectivas de marketing digital.",
        creator_id: "user_001",
        created_at: "2024-02-05T11:00:00Z"
    },
    5: {
        _id: "course_005",
        name: "Fotografía Profesional",
        description: "Domina el arte de la fotografía profesional.",
        creator_id: "user_005",
        created_at: "2024-02-15T15:00:00Z"
    },
    6: {
        _id: "course_006",
        name: "Python para Principiantes",
        description: "Introducción completa a Python desde cero.",
        creator_id: "user_006",
        created_at: "2024-01-10T08:00:00Z"
    },
    7: {
        _id: "course_007",
        name: "Inglés Avanzado",
        description: "Mejora tu nivel de inglés con este curso avanzado.",
        creator_id: "user_007",
        created_at: "2024-02-01T10:00:00Z"
    },
    8: {
        _id: "course_008",
        name: "Cocina Italiana",
        description: "Aprende a preparar los platos más auténticos de la cocina italiana.",
        creator_id: "user_008",
        created_at: "2024-02-20T16:00:00Z"
    }
};

// Datos de course_memberships (simulado)
// course_id, user_id, role (estudiante o profesor)
const courseMemberships = [
    {
        _id: "membership_001",
        course_id: "course_001",
        user_id: "user_001",
        role: "profesor",
        created_at: "2024-01-15T10:00:00Z"
    },
    {
        _id: "membership_002",
        course_id: "course_004",
        user_id: "user_001",
        role: "profesor",
        created_at: "2024-02-05T11:00:00Z"
    },
    {
        _id: "membership_003",
        course_id: "course_002",
        user_id: "user_001",
        role: "estudiante",
        created_at: "2024-02-11T09:00:00Z"
    },
    {
        _id: "membership_004",
        course_id: "course_003",
        user_id: "user_001",
        role: "estudiante",
        created_at: "2024-01-21T10:00:00Z"
    },
    {
        _id: "membership_005",
        course_id: "course_005",
        user_id: "user_001",
        role: "estudiante",
        created_at: "2024-02-16T11:00:00Z"
    }
];

// Función para obtener cursos creados por el usuario
function getCreatedCourses() {
    return courseMemberships
        .filter(membership => 
            membership.user_id === currentUserId && 
            membership.role === "profesor"
        )
        .map(membership => {
            const course = Object.values(allCourses).find(c => c._id === membership.course_id);
            return course ? { ...course, membership } : null;
        })
        .filter(course => course !== null);
}

// Función para obtener cursos inscritos (como estudiante)
function getEnrolledCourses() {
    return courseMemberships
        .filter(membership => 
            membership.user_id === currentUserId && 
            membership.role === "estudiante"
        )
        .map(membership => {
            const course = Object.values(allCourses).find(c => c._id === membership.course_id);
            return course ? { ...course, membership } : null;
        })
        .filter(course => course !== null);
}

// Función para renderizar cursos
function renderCourses(courses, containerId, countElementId, isCreated = false) {
    const container = document.getElementById(containerId);
    const countElement = document.getElementById(countElementId);
    
    if (!container) return;
    
    container.innerHTML = '';
    
    if (countElement) {
        countElement.textContent = `${courses.length} ${courses.length === 1 ? 'curso' : 'cursos'}`;
    }
    
    if (courses.length === 0) {
        return;
    }
    
    courses.forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        const buttonText = isCreated ? 'Gestionar curso' : 'Ver contenido';
        const buttonAction = isCreated ? `viewCourseManagement('${course._id}')` : `viewCourseContent('${course._id}')`;
        
        courseCard.innerHTML = `
            <div class="course-image">📚</div>
            <div class="course-content">
                <span class="course-category">${isCreated ? 'Creado por ti' : 'Inscrito'}</span>
                <h4 class="course-title">${course.name}</h4>
                <p class="course-instructor">${course.description.substring(0, 80)}...</p>
                <div class="course-footer">
                    <button class="btn-course" onclick="${buttonAction}">${buttonText}</button>
                </div>
            </div>
        `;
        container.appendChild(courseCard);
    });
}

// Función para ver gestión del curso (profesor)
function viewCourseManagement(courseId) {
    // Buscar el ID numérico del curso basado en el _id
    const courseEntry = Object.entries(allCourses).find(([id, course]) => course._id === courseId);
    if (courseEntry) {
        window.location.href = `course-management.html?id=${courseEntry[0]}`;
    } else {
        console.error('Curso no encontrado:', courseId);
    }
}

// Función para ver contenido del curso (estudiante)
function viewCourseContent(courseId) {
    // Buscar el ID numérico del curso basado en el _id
    const courseEntry = Object.entries(allCourses).find(([id, course]) => course._id === courseId);
    if (courseEntry) {
        window.location.href = `course-content.html?id=${courseEntry[0]}`;
    } else {
        console.error('Curso no encontrado:', courseId);
    }
}

// Función para mostrar/ocultar mensajes de "no hay cursos"
function toggleNoCoursesMessages(createdCourses, enrolledCourses) {
    const noCreated = document.getElementById('noCreatedCourses');
    const noEnrolled = document.getElementById('noEnrolledCourses');
    
    if (noCreated) {
        noCreated.style.display = createdCourses.length === 0 ? 'block' : 'none';
    }
    
    if (noEnrolled) {
        noEnrolled.style.display = enrolledCourses.length === 0 ? 'block' : 'none';
    }
}

// Cargar cursos al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const createdCourses = getCreatedCourses();
    const enrolledCourses = getEnrolledCourses();
    
    renderCourses(createdCourses, 'createdCoursesGrid', 'createdCount', true);
    renderCourses(enrolledCourses, 'enrolledCoursesGrid', 'enrolledCount', false);
    toggleNoCoursesMessages(createdCourses, enrolledCourses);
});

