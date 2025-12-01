// Función para obtener el ID del curso de la URL
function getCourseIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// Función para manejar la creación de la categoría
function handleCreateCategory(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const categoryData = {
        name: formData.get('categoryName'),
        grouping_method: formData.get('groupingMethod') === 'true',
        max_group_size: parseInt(formData.get('maxGroupSize'))
    };
    
    const courseId = getCourseIdFromURL();
    
    // Simular creación de la categoría
    console.log('Categoría creada:', categoryData, 'para curso:', courseId);
    
    // Mostrar mensaje de éxito
    alert(`¡Categoría "${categoryData.name}" creada exitosamente!`);
    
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

// Actualizar el enlace de volver si hay courseId
document.addEventListener('DOMContentLoaded', () => {
    const courseId = getCourseIdFromURL();
    const backLink = document.getElementById('backLink');
    if (courseId && backLink) {
        backLink.href = `course-management.html?id=${courseId}`;
    }
});

