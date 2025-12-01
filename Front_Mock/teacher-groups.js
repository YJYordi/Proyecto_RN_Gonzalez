// Datos mock de estudiantes del curso
const courseStudents = {
    "course_001": [
        { _id: "user_002", name: "Carlos Ramírez", email: "carlos.ramirez@example.com" },
        { _id: "user_003", name: "Ana Martínez", email: "ana.martinez@example.com" },
        { _id: "user_004", name: "Luis Fernández", email: "luis.fernandez@example.com" },
        { _id: "user_005", name: "Sofía López", email: "sofia.lopez@example.com" },
        { _id: "user_006", name: "Diego Sánchez", email: "diego.sanchez@example.com" },
        { _id: "user_007", name: "Laura Torres", email: "laura.torres@example.com" },
        { _id: "user_008", name: "Roberto Bianchi", email: "roberto.bianchi@example.com" }
    ],
    "course_004": [
        { _id: "user_002", name: "Carlos Ramírez", email: "carlos.ramirez@example.com" },
        { _id: "user_003", name: "Ana Martínez", email: "ana.martinez@example.com" }
    ]
};

// Datos mock de grupos por categoría
const groupsByCategoryData = {
    "course_001": {
        "cat_001": [
            {
                _id: "group_001",
                name: "Grupo A",
                created_at: "2024-01-16T10:00:00Z",
                members: ["user_002", "user_003"]
            },
            {
                _id: "group_002",
                name: "Grupo B",
                created_at: "2024-01-17T14:00:00Z",
                members: ["user_004"]
            },
            {
                _id: "group_003",
                name: "Grupo C",
                created_at: "2024-01-18T09:00:00Z",
                members: ["user_005", "user_006", "user_007"]
            }
        ],
        "cat_002": [
            {
                _id: "group_004",
                name: "Grupo Avanzado 1",
                created_at: "2024-01-20T11:00:00Z",
                members: ["user_002", "user_003"]
            }
        ]
    },
    "course_004": {
        "cat_004": [
            {
                _id: "group_005",
                name: "Grupo Estrategias 1",
                created_at: "2024-02-06T10:00:00Z",
                members: ["user_002", "user_003"]
            }
        ]
    }
};

// Datos mock de categorías
// grouping_method: true = Aleatorio, false = Autoinscripción
const categoriesData = {
    "course_001": [
        { _id: "cat_001", name: "Fundamentos", max_group_size: 3, grouping_method: false },
        { _id: "cat_002", name: "Avanzado", max_group_size: 4, grouping_method: true }
    ],
    "course_004": [
        { _id: "cat_004", name: "Estrategias", max_group_size: 3, grouping_method: false }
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

let currentCategoryId = null;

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

// Función para obtener estudiantes no asignados
function getUnassignedStudents(courseId, categoryId) {
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const students = courseStudents[realCourseId] || [];
    const groups = groupsByCategoryData[realCourseId]?.[categoryId] || [];
    
    const assignedStudentIds = new Set();
    groups.forEach(group => {
        group.members.forEach(memberId => assignedStudentIds.add(memberId));
    });
    
    return students.filter(student => !assignedStudentIds.has(student._id));
}

// Función para renderizar categorías y grupos
function renderCategoriesAndGroups() {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const categories = categoriesData[realCourseId] || [];
    const container = document.getElementById('categoriesList');
    
    container.innerHTML = '';
    
    if (categories.length === 0) {
        container.innerHTML = '<p class="no-data">No hay categorías creadas. <a href="create-category.html">Crear primera categoría</a></p>';
        return;
    }
    
    categories.forEach(category => {
        const groups = groupsByCategoryData[realCourseId]?.[category._id] || [];
        const totalStudents = courseStudents[realCourseId]?.length || 0;
        const unassignedStudents = getUnassignedStudents(courseId, category._id);
        
        const categorySection = document.createElement('div');
        categorySection.className = 'category-groups-section';
        categorySection.innerHTML = `
            <div class="category-header">
                <div class="category-title-section">
                    <h2 class="category-title">${category.name}</h2>
                    <span class="grouping-method-badge ${category.grouping_method ? 'method-random' : 'method-self'}">
                        ${category.grouping_method ? '🔀 Aleatorio' : '👥 Autoinscripción'}
                    </span>
                </div>
                <div class="category-stats">
                    <span>Total estudiantes: ${totalStudents}</span>
                    <span>Grupos: ${groups.length}</span>
                    <span>Sin asignar: ${unassignedStudents.length}</span>
                </div>
                <div class="category-actions">
                    ${category.grouping_method && unassignedStudents.length > 0 ? `
                        <button class="btn-generate-groups" onclick="generateRandomGroups('${category._id}')">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                                <line x1="12" y1="22.08" x2="12" y2="12"/>
                            </svg>
                            Generar Grupos Aleatorios
                        </button>
                    ` : ''}
                    <button class="btn-add-group" onclick="openAddGroupModal('${category._id}')">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 5v14M5 12h14"/>
                        </svg>
                        Agregar Grupo
                    </button>
                </div>
            </div>
            <div class="groups-container">
                ${groups.map(group => {
                    const groupMembers = group.members.map(memberId => {
                        const student = courseStudents[realCourseId]?.find(s => s._id === memberId);
                        return student || { _id: memberId, name: 'Estudiante desconocido', email: '' };
                    });
                    
                    return `
                        <div class="group-management-card">
                            <div class="group-header">
                                <h3 class="group-name">${group.name}</h3>
                                <span class="group-size">${group.members.length}/${category.max_group_size}</span>
                                <button class="btn-delete-group" onclick="deleteGroup('${category._id}', '${group._id}')" title="Eliminar grupo">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="3 6 5 6 21 6"/>
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                    </svg>
                                </button>
                            </div>
                            <div class="group-members-list">
                                ${groupMembers.map(member => `
                                    <div class="member-item">
                                        <div class="member-info">
                                            <span class="member-name">${member.name}</span>
                                            <span class="member-email">${member.email}</span>
                                        </div>
                                        <button class="btn-remove-member" onclick="removeMemberFromGroup('${category._id}', '${group._id}', '${member._id}')" title="Quitar del grupo">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                <line x1="18" y1="6" x2="6" y2="18"/>
                                                <line x1="6" y1="6" x2="18" y2="18"/>
                                            </svg>
                                        </button>
                                    </div>
                                `).join('')}
                            </div>
                            ${unassignedStudents.length > 0 ? `
                                <div class="add-members-section">
                                    <select class="member-select" id="select_${category._id}_${group._id}" onchange="addMemberToGroup('${category._id}', '${group._id}', this.value)">
                                        <option value="">Agregar estudiante...</option>
                                        ${unassignedStudents.map(student => `
                                            <option value="${student._id}">${student.name}</option>
                                        `).join('')}
                                    </select>
                                </div>
                            ` : ''}
                        </div>
                    `;
                }).join('')}
                ${unassignedStudents.length > 0 && groups.length === 0 ? `
                    <p class="no-groups-message">No hay grupos en esta categoría. Crea uno para comenzar.</p>
                ` : ''}
            </div>
        `;
        container.appendChild(categorySection);
    });
}

// Función para abrir modal de agregar grupo
function openAddGroupModal(categoryId) {
    currentCategoryId = categoryId;
    document.getElementById('addGroupModal').classList.add('active');
}

// Función para cerrar modal
function closeAddGroupModal() {
    document.getElementById('addGroupModal').classList.remove('active');
    document.getElementById('addGroupForm').reset();
    currentCategoryId = null;
}

// Función para manejar agregar grupo
function handleAddGroup(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const groupName = formData.get('groupName');
    
    if (!currentCategoryId) return;
    
    // Simular creación de grupo
    console.log('Grupo creado:', groupName, 'en categoría:', currentCategoryId);
    alert(`Grupo "${groupName}" creado exitosamente`);
    
    closeAddGroupModal();
    renderCategoriesAndGroups();
}

// Función para eliminar grupo
function deleteGroup(categoryId, groupId) {
    if (confirm('¿Estás seguro de que deseas eliminar este grupo? Los estudiantes serán movidos a "Sin asignar".')) {
        console.log('Eliminando grupo:', groupId, 'de categoría:', categoryId);
        alert('Grupo eliminado');
        renderCategoriesAndGroups();
    }
}

// Función para agregar miembro a grupo
function addMemberToGroup(categoryId, groupId, studentId) {
    if (!studentId) return;
    
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const category = categoriesData[realCourseId]?.find(c => c._id === categoryId);
    const group = groupsByCategoryData[realCourseId]?.[categoryId]?.find(g => g._id === groupId);
    
    if (!group || !category) return;
    
    if (group.members.length >= category.max_group_size) {
        alert(`El grupo está lleno (máximo ${category.max_group_size} estudiantes)`);
        // Resetear el select
        const selectId = `select_${categoryId}_${groupId}`;
        const select = document.getElementById(selectId);
        if (select) select.value = '';
        return;
    }
    
    console.log('Agregando estudiante:', studentId, 'al grupo:', groupId);
    alert('Estudiante agregado al grupo');
    
    // Resetear el select
    const selectId = `select_${categoryId}_${groupId}`;
    const select = document.getElementById(selectId);
    if (select) select.value = '';
    
    renderCategoriesAndGroups();
}

// Función para quitar miembro de grupo
function removeMemberFromGroup(categoryId, groupId, studentId) {
    if (confirm('¿Quitar este estudiante del grupo?')) {
        console.log('Quitando estudiante:', studentId, 'del grupo:', groupId);
        alert('Estudiante removido del grupo');
        renderCategoriesAndGroups();
    }
}

// Función para generar grupos aleatorios
function generateRandomGroups(categoryId) {
    const courseId = getCourseIdFromURL();
    const courseIdMap = {
        "1": "course_001",
        "4": "course_004"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const category = categoriesData[realCourseId]?.find(c => c._id === categoryId);
    
    if (!category || !category.grouping_method) {
        alert('Esta categoría no usa agrupación aleatoria.');
        return;
    }
    
    const unassignedStudents = getUnassignedStudents(courseId, categoryId);
    
    if (unassignedStudents.length === 0) {
        alert('No hay estudiantes sin asignar para generar grupos.');
        return;
    }
    
    const maxSize = category.max_group_size;
    const totalStudents = unassignedStudents.length;
    const numGroups = Math.ceil(totalStudents / maxSize);
    
    // Mostrar preview antes de generar
    const previewMessage = `Se crearán ${numGroups} grupos con máximo ${maxSize} estudiantes cada uno.\n\n¿Deseas continuar?`;
    
    if (!confirm(previewMessage)) {
        return;
    }
    
    // Mezclar estudiantes aleatoriamente
    const shuffled = [...unassignedStudents].sort(() => Math.random() - 0.5);
    
    // Crear grupos
    const newGroups = [];
    for (let i = 0; i < numGroups; i++) {
        const startIdx = i * maxSize;
        const endIdx = Math.min(startIdx + maxSize, shuffled.length);
        const groupMembers = shuffled.slice(startIdx, endIdx).map(s => s._id);
        
        if (groupMembers.length > 0) {
            const groupName = `Grupo ${String.fromCharCode(65 + i)}`; // A, B, C, etc.
            newGroups.push({
                _id: `group_${Date.now()}_${i}`,
                name: groupName,
                members: groupMembers,
                created_at: new Date().toISOString()
            });
        }
    }
    
    // Agregar grupos a los datos
    if (!groupsByCategoryData[realCourseId]) {
        groupsByCategoryData[realCourseId] = {};
    }
    if (!groupsByCategoryData[realCourseId][categoryId]) {
        groupsByCategoryData[realCourseId][categoryId] = [];
    }
    
    groupsByCategoryData[realCourseId][categoryId].push(...newGroups);
    
    console.log('Grupos generados aleatoriamente:', newGroups);
    alert(`¡Se generaron ${newGroups.length} grupos aleatorios exitosamente!`);
    
    renderCategoriesAndGroups();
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
    
    renderCategoriesAndGroups();
});

