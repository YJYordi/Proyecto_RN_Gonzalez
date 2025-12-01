// Datos mock de actividades por categoría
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
            }
        ],
        "cat_002": [
            {
                _id: "activity_003",
                name: "Navegación entre Pantallas",
                description: "Implementa navegación usando React Navigation",
                duration_minutes: 150,
                visibility: true,
                created_at: "2024-01-20T09:00:00Z"
            },
            {
                _id: "activity_004",
                name: "Estado y Hooks",
                description: "Gestiona el estado de tu aplicación con useState y useEffect",
                duration_minutes: 180,
                visibility: true,
                created_at: "2024-01-22T11:00:00Z"
            }
        ]
    },
    "course_004": {
        "cat_004": [
            {
                _id: "activity_013",
                name: "Fundamentos de SEO",
                description: "Aprende las bases de la optimización para motores de búsqueda",
                duration_minutes: 90,
                visibility: true,
                created_at: "2024-02-06T10:00:00Z"
            }
        ]
    }
};

// Datos mock de categorías
const categoriesData = {
    "course_001": [
        { _id: "cat_001", name: "Fundamentos" },
        { _id: "cat_002", name: "Avanzado" }
    ],
    "course_004": [
        { _id: "cat_004", name: "Estrategias" }
    ]
};

// Datos mock de cursos
const coursesData = {
    1: {
        _id: "course_001",
        name: "Introducción a React Native",
        creator_id: "user_001"
    },
    4: {
        _id: "course_004",
        name: "Marketing Digital",
        creator_id: "user_001"
    }
};

// Función para obtener el ID del curso de la URL
function getCourseIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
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

// Función para cargar categorías en el filtro
function loadCategories() {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const categories = categoriesData[realCourseId] || [];
    const filterSelect = document.getElementById('categoryFilter');
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category._id;
        option.textContent = category.name;
        filterSelect.appendChild(option);
    });
}

// Función para renderizar actividades
function renderActivities(selectedCategoryId = 'all') {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const activitiesByCategory = activitiesByCategoryData[realCourseId] || {};
    const categories = categoriesData[realCourseId] || [];
    const container = document.getElementById('activitiesByCategory');
    
    container.innerHTML = '';
    
    if (Object.keys(activitiesByCategory).length === 0) {
        container.innerHTML = '<p class="no-data">No hay actividades creadas aún. <a href="create-activity.html">Crear primera actividad</a></p>';
        return;
    }
    
    categories.forEach(category => {
        const activities = activitiesByCategory[category._id] || [];
        
        // Filtrar si hay una categoría seleccionada
        if (selectedCategoryId !== 'all' && category._id !== selectedCategoryId) {
            return;
        }
        
        if (activities.length === 0 && selectedCategoryId === 'all') {
            return;
        }
        
        const categorySection = document.createElement('div');
        categorySection.className = 'category-activities-section';
        categorySection.innerHTML = `
            <h2 class="category-title">${category.name}</h2>
            <div class="activities-list">
                ${activities.map(activity => `
                    <div class="activity-card">
                        <div class="activity-header">
                            <h3 class="activity-name">${activity.name}</h3>
                            <div class="activity-badges">
                                ${activity.visibility ? '<span class="badge badge-visible">Visible</span>' : '<span class="badge badge-hidden">Oculta</span>'}
                            </div>
                        </div>
                        <p class="activity-description">${activity.description}</p>
                        <div class="activity-meta">
                            <span class="activity-duration">⏱️ ${formatDuration(activity.duration_minutes)}</span>
                            <span class="activity-date">📅 ${formatDate(activity.created_at)}</span>
                        </div>
                        <div class="activity-actions">
                            <button class="btn-edit" onclick="editActivity('${activity._id}')">Editar</button>
                            <button class="btn-delete" onclick="deleteActivity('${activity._id}')">Eliminar</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        container.appendChild(categorySection);
    });
}

// Función para filtrar actividades
function filterActivities() {
    const selectedCategoryId = document.getElementById('categoryFilter').value;
    renderActivities(selectedCategoryId);
}

// Función para editar actividad
function editActivity(activityId) {
    const courseId = getCourseIdFromURL();
    alert(`Editando actividad: ${activityId}`);
    // window.location.href = `edit-activity.html?courseId=${courseId}&activityId=${activityId}`;
}

// Función para eliminar actividad
function deleteActivity(activityId) {
    if (confirm('¿Estás seguro de que deseas eliminar esta actividad?')) {
        alert(`Actividad ${activityId} eliminada`);
        // Recargar actividades
        renderActivities();
    }
}

// Cargar datos al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const course = coursesData[courseId];
    
    if (course) {
        document.getElementById('courseName').textContent = `Curso: ${course.name}`;
    }
    
    const backLink = document.getElementById('backLink');
    const createBtn = document.getElementById('createActivityBtn');
    
    if (courseId && backLink) {
        backLink.href = `course-management.html?id=${courseId}`;
    }
    
    if (courseId && createBtn) {
        createBtn.href = `create-activity.html?id=${courseId}`;
    }
    
    loadCategories();
    renderActivities();
});

