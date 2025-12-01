// Datos de ejemplo de cursos
const courses = [
    {
        id: 1,
        title: "Introducción a React Native",
        name: "Introducción a React Native",
        description: "Aprende a desarrollar aplicaciones móviles multiplataforma usando React Native. Este curso cubre desde los fundamentos hasta conceptos avanzados de desarrollo móvil.",
        instructor: "María González",
        creator_id: "user_001",
        rating: 4.8,
        students: 1250,
        price: 29.99,
        image: "📱",
        category: "Programación",
        created_at: "2024-01-15T10:00:00Z",
        categories: [
            {
                name: "Fundamentos",
                grouping_method: true,
                max_group_size: 3
            },
            {
                name: "Avanzado",
                grouping_method: false,
                max_group_size: 4
            }
        ]
    },
    {
        id: 2,
        title: "Diseño UI/UX Avanzado",
        name: "Diseño UI/UX Avanzado",
        description: "Domina las técnicas avanzadas de diseño de interfaces y experiencia de usuario. Aprende a crear diseños intuitivos y atractivos que mejoren la interacción del usuario.",
        instructor: "Carlos Ramírez",
        creator_id: "user_002",
        rating: 4.9,
        students: 890,
        price: 39.99,
        image: "🎨",
        category: "Diseño",
        created_at: "2024-02-10T14:30:00Z",
        categories: [
            {
                name: "Principios de Diseño",
                grouping_method: true,
                max_group_size: 3
            }
        ]
    },
    {
        id: 3,
        title: "JavaScript Moderno",
        instructor: "Ana Martínez",
        rating: 4.7,
        students: 2100,
        price: 24.99,
        image: "💻",
        category: "Programación"
    },
    {
        id: 4,
        title: "Marketing Digital",
        instructor: "Luis Fernández",
        rating: 4.6,
        students: 1560,
        price: 34.99,
        image: "📊",
        category: "Marketing"
    },
    {
        id: 5,
        title: "Fotografía Profesional",
        instructor: "Sofía López",
        rating: 4.9,
        students: 980,
        price: 44.99,
        image: "📷",
        category: "Arte"
    },
    {
        id: 6,
        title: "Python para Principiantes",
        instructor: "Diego Sánchez",
        rating: 4.8,
        students: 3200,
        price: 19.99,
        image: "🐍",
        category: "Programación"
    },
    {
        id: 7,
        title: "Inglés Avanzado",
        instructor: "Laura Torres",
        rating: 4.7,
        students: 1450,
        price: 27.99,
        image: "🌍",
        category: "Idiomas"
    },
    {
        id: 8,
        title: "Cocina Italiana",
        instructor: "Roberto Bianchi",
        rating: 4.9,
        students: 670,
        price: 32.99,
        image: "🍝",
        category: "Cocina"
    }
];

// Función para renderizar cursos
function renderCourses(coursesToRender) {
    const grid = document.getElementById('coursesGrid');
    const countElement = document.querySelector('.course-count');
    
    if (!grid) return;
    
    grid.innerHTML = '';
    countElement.textContent = `${coursesToRender.length} cursos`;
    
    coursesToRender.forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <div class="course-image">${course.image}</div>
            <div class="course-content">
                <span class="course-category">${course.category}</span>
                <h4 class="course-title">${course.title}</h4>
                <p class="course-instructor">${course.instructor}</p>
                <div class="course-stats">
                    <div class="course-rating">
                        <span class="rating-star">⭐</span>
                        <span>${course.rating}</span>
                    </div>
                    <span class="course-students">👥 ${course.students}</span>
                </div>
                <div class="course-footer">
                    <button class="btn-course" onclick="viewCourse(${course.id})">Ver curso</button>
                </div>
            </div>
        `;
        grid.appendChild(courseCard);
    });
}

// Función de búsqueda
function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        renderCourses(courses);
        return;
    }
    
    const filteredCourses = courses.filter(course => 
        course.title.toLowerCase().includes(searchTerm) ||
        course.instructor.toLowerCase().includes(searchTerm) ||
        course.category.toLowerCase().includes(searchTerm)
    );
    
    renderCourses(filteredCourses);
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    renderCourses(courses);
    
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.querySelector('.search-btn');
    
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }
});

// Función para ver el detalle del curso
function viewCourse(courseId) {
    window.location.href = `course-detail.html?id=${courseId}`;
}

