// Datos mock de categorías (simulado)
const categoriesData = {
    "course_001": [
        { _id: "cat_001", name: "Fundamentos" },
        { _id: "cat_002", name: "Avanzado" }
    ],
    "course_002": [
        { _id: "cat_003", name: "Principios de Diseño" }
    ],
    "course_004": [
        { _id: "cat_004", name: "Estrategias" }
    ]
};

// Función para obtener el ID del curso de la URL
function getCourseIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// Función para cargar categorías
function loadCategories() {
    const courseId = getCourseIdFromURL();
    const courseSelect = document.getElementById('categoryId');
    
    if (!courseSelect) return;
    
    // Simular obtención del course_id real
    const courseIdMap = {
        "1": "course_001",
        "2": "course_002",
        "4": "course_004"
    };
    
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const categories = categoriesData[realCourseId] || [];
    
    // Limpiar opciones existentes (excepto la primera)
    courseSelect.innerHTML = '<option value="">Selecciona una categoría</option>';
    
    // Agregar categorías
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category._id;
        option.textContent = category.name;
        courseSelect.appendChild(option);
    });
    
    if (categories.length === 0) {
        const option = document.createElement('option');
        option.value = "";
        option.textContent = "No hay categorías disponibles";
        option.disabled = true;
        courseSelect.appendChild(option);
    }
}

// Función para manejar la creación de la actividad
function handleCreateActivity(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const activityData = {
        name: formData.get('activityName'),
        description: formData.get('activityDescription'),
        duration_minutes: parseInt(formData.get('durationMinutes')),
        category_id: formData.get('categoryId'),
        visibility: formData.get('visibility') === 'on'
    };
    
    const courseId = getCourseIdFromURL();
    
    // Simular creación de la actividad
    console.log('Actividad creada:', activityData, 'para curso:', courseId);
    
    // Mostrar mensaje de éxito
    alert(`¡Actividad "${activityData.name}" creada exitosamente!`);
    
    // Redirigir de vuelta
    goBack();
}

// Función para volver
function goBack() {
    const courseId = getCourseIdFromURL();
    if (courseId) {
        window.location.href = `course-management.html?id=${courseId}`;
    } else {
        window.location.href = 'my-courses.html';
    }
}

// Cargar categorías al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    
    const courseId = getCourseIdFromURL();
    const backLink = document.getElementById('backLink');
    if (courseId && backLink) {
        backLink.href = `course-management.html?id=${courseId}`;
    }
});

