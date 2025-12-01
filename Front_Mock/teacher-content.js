// Datos mock de contenidos generales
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
        }
    ],
    "course_004": [
        {
            _id: "content_004",
            title: "Plantilla de Estrategia",
            description: "Documento base para crear estrategias de marketing",
            type: "document",
            created_at: "2024-02-06T10:00:00Z"
        }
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

// Función para obtener icono según tipo
function getContentIcon(type) {
    const icons = {
        document: "📄",
        video: "🎥",
        link: "🔗",
        text: "📝"
    };
    return icons[type] || "📎";
}

// Función para renderizar contenidos
function renderContent() {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const contents = generalContentData[realCourseId] || [];
    const contentList = document.getElementById('contentList');
    const noContent = document.getElementById('noContent');
    
    if (contents.length === 0) {
        contentList.style.display = 'none';
        noContent.style.display = 'block';
        return;
    }
    
    contentList.style.display = 'block';
    noContent.style.display = 'none';
    
    contentList.innerHTML = contents.map(content => `
        <div class="content-card">
            <div class="content-icon-large">${getContentIcon(content.type)}</div>
            <div class="content-details">
                <h3 class="content-title">${content.title}</h3>
                <p class="content-description">${content.description || 'Sin descripción'}</p>
                <div class="content-meta">
                    <span class="content-type">${content.type}</span>
                    <span class="content-date">📅 ${formatDate(content.created_at)}</span>
                </div>
                ${content.url ? `<a href="${content.url}" target="_blank" class="content-link">Ver contenido</a>` : ''}
            </div>
            <div class="content-actions">
                <button class="btn-edit" onclick="editContent('${content._id}')">Editar</button>
                <button class="btn-delete" onclick="deleteContent('${content._id}')">Eliminar</button>
            </div>
        </div>
    `).join('');
}

// Función para abrir modal de subir contenido
function openUploadModal() {
    document.getElementById('uploadModal').classList.add('active');
}

// Función para cerrar modal
function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('active');
    document.getElementById('uploadContentForm').reset();
    document.getElementById('fileUploadGroup').style.display = 'none';
    document.getElementById('linkGroup').style.display = 'none';
    document.getElementById('textGroup').style.display = 'none';
}

// Función para manejar cambio de tipo de contenido
function handleContentTypeChange() {
    const contentType = document.getElementById('contentType').value;
    const fileGroup = document.getElementById('fileUploadGroup');
    const linkGroup = document.getElementById('linkGroup');
    const textGroup = document.getElementById('textGroup');
    
    fileGroup.style.display = 'none';
    linkGroup.style.display = 'none';
    textGroup.style.display = 'none';
    
    if (contentType === 'document' || contentType === 'video') {
        fileGroup.style.display = 'block';
    } else if (contentType === 'link') {
        linkGroup.style.display = 'block';
    } else if (contentType === 'text') {
        textGroup.style.display = 'block';
    }
}

// Función para manejar subida de contenido
function handleUploadContent(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const contentData = {
        title: formData.get('contentTitle'),
        description: formData.get('contentDescription'),
        type: formData.get('contentType')
    };
    
    const courseId = getCourseIdFromURL();
    
    // Simular subida de contenido
    console.log('Contenido subido:', contentData, 'para curso:', courseId);
    alert(`¡Contenido "${contentData.title}" subido exitosamente!`);
    
    closeUploadModal();
    renderContent();
}

// Función para editar contenido
function editContent(contentId) {
    alert(`Editando contenido: ${contentId}`);
    // window.location.href = `edit-content.html?contentId=${contentId}`;
}

// Función para eliminar contenido
function deleteContent(contentId) {
    if (confirm('¿Estás seguro de que deseas eliminar este contenido?')) {
        alert(`Contenido ${contentId} eliminado`);
        renderContent();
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
    if (courseId && backLink) {
        backLink.href = `course-management.html?id=${courseId}`;
    }
    
    // Event listener para cambio de tipo de contenido
    document.getElementById('contentType').addEventListener('change', handleContentTypeChange);
    
    renderContent();
});

