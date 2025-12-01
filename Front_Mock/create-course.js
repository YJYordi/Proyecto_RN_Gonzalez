// Usuario actual
const currentUserId = "user_001";

// Función para obtener número de cursos creados
function getCreatedCoursesCount() {
    // Simular obtención de cursos creados por el usuario
    // En una app real, esto vendría de una API
    const createdCourses = localStorage.getItem(`createdCourses_${currentUserId}`);
    if (createdCourses) {
        return JSON.parse(createdCourses).length;
    }
    return 0;
}

// Función para verificar límite de cursos
function checkCourseLimit() {
    const count = getCreatedCoursesCount();
    const submitBtn = document.querySelector('#createCourseForm button[type="submit"]');
    const form = document.getElementById('createCourseForm');
    const courseLimitBadge = document.getElementById('courseLimitBadge');
    const coursesCount = document.getElementById('coursesCount');
    
    coursesCount.textContent = count;
    
    if (count >= 3) {
        // Deshabilitar formulario
        form.style.opacity = '0.6';
        form.style.pointerEvents = 'none';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Límite alcanzado';
        
        // Mostrar mensaje
        const limitMessage = document.createElement('div');
        limitMessage.className = 'limit-message';
        limitMessage.innerHTML = `
            <div class="limit-alert">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <div>
                    <strong>Has alcanzado el límite de cursos</strong>
                    <p>Puedes crear hasta 3 cursos. Elimina un curso existente para crear uno nuevo.</p>
                </div>
            </div>
        `;
        form.parentNode.insertBefore(limitMessage, form);
    } else {
        courseLimitBadge.classList.remove('limit-reached');
        if (count === 2) {
            courseLimitBadge.classList.add('limit-warning');
        }
    }
}

// Función para manejar la creación del curso
function handleCreateCourse(event) {
    event.preventDefault();
    
    const count = getCreatedCoursesCount();
    if (count >= 3) {
        alert('Has alcanzado el límite de 3 cursos. Elimina un curso existente para crear uno nuevo.');
        return;
    }
    
    const formData = new FormData(event.target);
    const courseData = {
        name: formData.get('courseName'),
        description: formData.get('courseDescription')
    };
    
    // Simular creación del curso
    console.log('Curso creado:', courseData);
    
    // Guardar en localStorage (simulado)
    const createdCourses = JSON.parse(localStorage.getItem(`createdCourses_${currentUserId}`) || '[]');
    createdCourses.push(courseData);
    localStorage.setItem(`createdCourses_${currentUserId}`, JSON.stringify(createdCourses));
    
    // Mostrar mensaje de éxito
    alert(`¡Curso "${courseData.name}" creado exitosamente!`);
    
    // Redirigir a mis cursos
    setTimeout(() => {
        window.location.href = 'my-courses.html';
    }, 500);
}

// Cargar límite al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    checkCourseLimit();
});

