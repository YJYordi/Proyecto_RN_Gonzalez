// Datos mock de estudiantes del curso
const studentsData = {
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
        },
        { 
            _id: "user_007", 
            name: "Laura Torres", 
            email: "laura@example.com",
            phone: "555-2468",
            joined_at: "2024-01-20T15:00:00Z"
        },
        { 
            _id: "user_008", 
            name: "Roberto Bianchi", 
            email: "roberto@example.com",
            phone: "555-1357",
            joined_at: "2024-01-21T16:00:00Z"
        }
    ],
    "course_004": [
        { 
            _id: "user_002", 
            name: "Carlos Ramírez", 
            email: "carlos@example.com",
            phone: "555-1234",
            joined_at: "2024-02-05T10:00:00Z"
        },
        { 
            _id: "user_003", 
            name: "Ana Martínez", 
            email: "ana@example.com",
            phone: "555-5678",
            joined_at: "2024-02-06T11:00:00Z"
        }
    ]
};

// Datos mock de cursos
const coursesData = {
    1: {
        _id: "course_001",
        name: "Introducción a React Native"
    },
    4: {
        _id: "course_004",
        name: "Marketing Digital"
    }
};

// Función para obtener parámetros de la URL
function getURLParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        id: params.get('id')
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

// Función para renderizar estudiantes
function renderStudents(filterQuery = '') {
    const { id } = getURLParams();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[id] || `course_${id}`;
    const allStudents = studentsData[realCourseId] || [];
    
    // Aplicar filtro de búsqueda
    const filteredStudents = allStudents.filter(student => {
        if (!filterQuery) return true;
        const query = filterQuery.toLowerCase();
        return student.name.toLowerCase().includes(query) || 
               student.email.toLowerCase().includes(query);
    });
    
    const studentsList = document.getElementById('studentsList');
    const noStudents = document.getElementById('noStudents');
    const totalCount = document.getElementById('totalCount');
    const courseNameEl = document.getElementById('courseName');
    
    if (courseNameEl) {
        const course = coursesData[id];
        if (course) {
            courseNameEl.textContent = `Curso: ${course.name}`;
        }
    }
    
    if (totalCount) {
        totalCount.textContent = filteredStudents.length;
    }
    
    if (filteredStudents.length === 0) {
        studentsList.style.display = 'none';
        noStudents.style.display = 'block';
        return;
    }
    
    studentsList.style.display = 'block';
    noStudents.style.display = 'none';
    
    studentsList.innerHTML = filteredStudents.map(student => `
        <div class="classmate-card">
            <div class="classmate-avatar">
                ${student.name.charAt(0).toUpperCase()}
            </div>
            <div class="classmate-info">
                <h3 class="classmate-name">${student.name}</h3>
                <a href="mailto:${student.email}" class="classmate-contact">
                    📧 ${student.email}
                </a>
                ${student.phone ? `
                    <a href="tel:${student.phone}" class="classmate-contact">
                        📞 ${student.phone}
                    </a>
                ` : ''}
                <p class="classmate-joined">
                    Se unió el: ${formatDate(student.joined_at)}
                </p>
            </div>
        </div>
    `).join('');
}

// Función para filtrar estudiantes
function filterStudents() {
    const searchInput = document.getElementById('searchInput');
    const filterQuery = searchInput ? searchInput.value : '';
    renderStudents(filterQuery);
}

// Cargar estudiantes al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    renderStudents();
    
    const { id } = getURLParams();
    const backLink = document.getElementById('backLink');
    if (id && backLink) {
        backLink.href = `course-management.html?id=${id}`;
    }
});

