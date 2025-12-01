// Datos mock de estudiantes del curso
const classmatesData = {
    "course_001": [
        { 
            _id: "user_002", 
            name: "Carlos Ramírez", 
            email: "carlos@example.com",
            phone: "555-1234",
            joined_at: "2024-01-15T10:00:00Z"
        },
        { 
            _id: "user_003", 
            name: "Ana Martínez", 
            email: "ana@example.com",
            phone: "555-5678",
            joined_at: "2024-01-16T11:00:00Z"
        },
        { 
            _id: "user_004", 
            name: "Luis Fernández", 
            email: "luis@example.com",
            phone: "555-9012",
            joined_at: "2024-01-17T12:00:00Z"
        },
        { 
            _id: "user_005", 
            name: "Sofía López", 
            email: "sofia@example.com",
            phone: "555-3456",
            joined_at: "2024-01-18T13:00:00Z"
        },
        { 
            _id: "user_006", 
            name: "Diego Sánchez", 
            email: "diego@example.com",
            phone: "555-7890",
            joined_at: "2024-01-19T14:00:00Z"
        }
    ]
};

// Datos mock de cursos
const coursesData = {
    1: {
        _id: "course_001",
        name: "Introducción a React Native"
    }
};

// Usuario actual (estudiante logueado)
const currentUserId = "user_001";

// Función para obtener parámetros de la URL
function getURLParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        courseId: params.get('courseId')
    };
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

// Función para renderizar compañeros
function renderClassmates(filterQuery = '') {
    const { courseId } = getURLParams();
    const courseIdMap = {
        "1": "course_001"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const allClassmates = classmatesData[realCourseId] || [];
    
    // Filtrar el usuario actual y aplicar búsqueda
    const filteredClassmates = allClassmates.filter(classmate => {
        if (classmate._id === currentUserId) return false;
        if (!filterQuery) return true;
        const query = filterQuery.toLowerCase();
        return classmate.name.toLowerCase().includes(query) || 
               classmate.email.toLowerCase().includes(query);
    });
    
    const classmatesList = document.getElementById('classmatesList');
    const noClassmates = document.getElementById('noClassmates');
    const totalCount = document.getElementById('totalCount');
    const courseNameEl = document.getElementById('courseName');
    
    if (courseNameEl) {
        const course = coursesData[courseId];
        if (course) {
            courseNameEl.textContent = `Curso: ${course.name}`;
        }
    }
    
    if (totalCount) {
        totalCount.textContent = filteredClassmates.length;
    }
    
    if (filteredClassmates.length === 0) {
        classmatesList.style.display = 'none';
        noClassmates.style.display = 'block';
        return;
    }
    
    classmatesList.style.display = 'block';
    noClassmates.style.display = 'none';
    
    classmatesList.innerHTML = filteredClassmates.map(classmate => `
        <div class="classmate-card">
            <div class="classmate-avatar">
                ${classmate.name.charAt(0).toUpperCase()}
            </div>
            <div class="classmate-info">
                <h3 class="classmate-name">${classmate.name}</h3>
                <a href="mailto:${classmate.email}" class="classmate-contact">
                    📧 ${classmate.email}
                </a>
                ${classmate.phone ? `
                    <a href="tel:${classmate.phone}" class="classmate-contact">
                        📞 ${classmate.phone}
                    </a>
                ` : ''}
                <p class="classmate-joined">
                    Miembro desde: ${formatDate(classmate.joined_at)}
                </p>
            </div>
        </div>
    `).join('');
}

// Función para filtrar compañeros
function filterClassmates() {
    const searchInput = document.getElementById('searchInput');
    const filterQuery = searchInput ? searchInput.value : '';
    renderClassmates(filterQuery);
}

// Cargar compañeros al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    renderClassmates();
    
    const { courseId } = getURLParams();
    const backLink = document.getElementById('backLink');
    if (courseId && backLink) {
        backLink.href = `course-content.html?id=${courseId}`;
    }
});

