// Datos mock de grupos por categoría
const groupsByCategoryData = {
    "course_001": {
        "cat_001": [
            {
                _id: "group_001",
                name: "Grupo A",
                created_at: "2024-01-16T10:00:00Z",
                members: ["user_002", "user_003"],
                max_size: 3
            },
            {
                _id: "group_002",
                name: "Grupo B",
                created_at: "2024-01-17T14:00:00Z",
                members: ["user_004"],
                max_size: 3
            },
            {
                _id: "group_003",
                name: "Grupo C",
                created_at: "2024-01-18T09:00:00Z",
                members: ["user_005", "user_006", "user_007"],
                max_size: 3
            }
        ],
        "cat_002": [
            {
                _id: "group_004",
                name: "Grupo Avanzado 1",
                created_at: "2024-01-20T11:00:00Z",
                members: ["user_002", "user_003"],
                max_size: 4
            },
            {
                _id: "group_005",
                name: "Grupo Avanzado 2",
                created_at: "2024-01-21T15:00:00Z",
                members: ["user_004"],
                max_size: 4
            }
        ],
        "cat_003": [
            {
                _id: "group_006",
                name: "Grupo Proyecto 1",
                created_at: "2024-01-25T10:00:00Z",
                members: ["user_002", "user_003", "user_004"],
                max_size: 5
            }
        ]
    }
};

// Datos mock de categorías con método de agrupación
const categoriesData = {
    "course_001": [
        { 
            _id: "cat_001", 
            name: "Fundamentos", 
            grouping_method: false, // Autoinscripción
            max_group_size: 3,
            num_groups: null,
            members_per_group: null
        },
        { 
            _id: "cat_002", 
            name: "Avanzado", 
            grouping_method: true, // Aleatorio
            max_group_size: 4,
            num_groups: 2,
            members_per_group: 3
        },
        { 
            _id: "cat_003", 
            name: "Proyecto Final", 
            grouping_method: true, // Aleatorio
            max_group_size: 5,
            num_groups: 3,
            members_per_group: 5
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

// Usuario actual (estudiante)
const currentStudentId = "user_001";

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

// Función para renderizar grupos por categoría
function renderGroups() {
    const { courseId } = getURLParams();
    const courseIdMap = {
        "1": "course_001"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const categories = categoriesData[realCourseId] || [];
    const groupsByCat = groupsByCategoryData[realCourseId] || {};
    const groupsList = document.getElementById('groupsList');
    const noGroups = document.getElementById('noGroups');
    const categoryNameEl = document.getElementById('categoryName');
    
    if (categories.length === 0) {
        groupsList.style.display = 'none';
        noGroups.style.display = 'block';
        noGroups.textContent = 'No hay categorías creadas para este curso.';
        if (categoryNameEl) {
            categoryNameEl.textContent = '';
        }
        return;
    }
    
    groupsList.style.display = 'block';
    noGroups.style.display = 'none';
    
    if (categoryNameEl) {
        categoryNameEl.textContent = `Curso: ${coursesData[courseId]?.name || 'Curso'}`;
    }
    
    let html = '';
    categories.forEach(category => {
        const groups = groupsByCat[category._id] || [];
        const isSelfAssigned = !category.grouping_method;
        const userInAnyGroupInThisCategory = groups.find(g => 
            Array.isArray(g.members) && g.members.includes(currentStudentId)
        );
        
        html += `
            <div class="category-section">
                <div class="category-header">
                    <h3 class="category-title">${category.name}</h3>
                    <div class="method-badge ${isSelfAssigned ? 'method-self' : 'method-random'}">
                        ${isSelfAssigned ? '👥 Autoinscripción' : `🔀 Aleatorio (${category.num_groups}x${category.members_per_group})`}
                    </div>
                </div>
        `;
        
        // Banner informativo
        if (isSelfAssigned) {
            html += `
                <div class="info-banner info-success">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    <span>Puedes unirte a cualquier grupo disponible (Autoinscripción)</span>
                </div>
            `;
        } else {
            html += `
                <div class="info-banner info-warning">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>Los grupos se forman automáticamente. Contacta al profesor si necesitas cambios.</span>
                </div>
            `;
        }
        
        // Lista de grupos
        if (groups.length > 0) {
            html += '<div class="groups-list-inner">';
            groups.forEach(group => {
                const memberCount = Array.isArray(group.members) ? group.members.length : 0;
                const isFull = memberCount >= group.max_size;
                const userIsMember = Array.isArray(group.members) && group.members.includes(currentStudentId);
                const canJoin = !isFull && !userIsMember && isSelfAssigned;
                
                html += `
                    <div class="group-card ${isFull ? 'group-full' : ''} ${userIsMember ? 'user-in-group' : ''}">
                        <div class="group-info">
                            <h3 class="group-name">
                                ${group.name}
                                ${userIsMember ? '<span class="my-group-badge">Mi grupo</span>' : ''}
                            </h3>
                            <div class="group-meta">
                                <span class="group-members">👥 ${memberCount}/${group.max_size} miembros</span>
                                <span class="group-date">📅 ${formatDate(group.created_at)}</span>
                            </div>
                            ${isFull ? '<span class="group-badge">Lleno</span>' : ''}
                        </div>
                        ${canJoin ? `
                            <button class="btn-join-group" onclick="joinGroup('${group._id}', '${category._id}')">
                                Unirse al grupo
                            </button>
                        ` : userIsMember ? `
                            <button class="btn-join-group btn-disabled" disabled>
                                ✓ Ya estás en este grupo
                            </button>
                        ` : !isSelfAssigned ? `
                            <button class="btn-join-group btn-disabled" disabled>
                                Asignación automática
                            </button>
                        ` : `
                            <button class="btn-join-group btn-disabled" disabled>
                                Grupo lleno
                            </button>
                        `}
                    </div>
                `;
            });
            html += '</div>';
        } else {
            html += `
                <div class="empty-state">
                    <p>No hay grupos disponibles en esta categoría.</p>
                </div>
            `;
        }
        
        html += '</div>';
    });
    
    groupsList.innerHTML = html;
}

// Función para unirse a un grupo
function joinGroup(groupId, categoryId) {
    const { courseId } = getURLParams();
    const courseIdMap = {
        "1": "course_001"
    };
    const realCourseId = courseIdMap[courseId] || `course_${courseId}`;
    const category = categoriesData[realCourseId]?.find(c => c._id === categoryId);
    
    if (!category || category.grouping_method) {
        alert('Los grupos en esta categoría se asignan automáticamente. No puedes unirte manualmente.');
        return;
    }
    
    const groups = groupsByCategoryData[realCourseId]?.[categoryId] || [];
    const group = groups.find(g => g._id === groupId);
    
    if (!group) return;
    
    const memberCount = Array.isArray(group.members) ? group.members.length : 0;
    if (memberCount >= group.max_size) {
        alert('Este grupo está lleno. No puedes unirte.');
        return;
    }
    
    // Verificar si ya está en algún grupo de esta categoría
    const userInAnyGroupInThisCategory = groups.find(g =>
        Array.isArray(g.members) && g.members.includes(currentStudentId)
    );
    
    if (userInAnyGroupInThisCategory) {
        if (confirm(`Ya estás en "${userInAnyGroupInThisCategory.name}". ¿Deseas cambiarte a "${group.name}"?`)) {
            // Remover de grupo anterior
            const previousGroup = groups.find(g => g._id === userInAnyGroupInThisCategory._id);
            if (previousGroup) {
                previousGroup.members = previousGroup.members.filter(id => id !== currentStudentId);
            }
            // Agregar al nuevo grupo
            group.members.push(currentStudentId);
            alert(`¡Te has unido exitosamente al grupo "${group.name}"!`);
            renderGroups();
        }
    } else {
        group.members.push(currentStudentId);
        alert(`¡Te has unido exitosamente al grupo "${group.name}"!`);
        renderGroups();
    }
}

// Cargar grupos al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    renderGroups();
    
    const { courseId } = getURLParams();
    const backLink = document.getElementById('backLink');
    if (courseId && backLink) {
        backLink.href = `course-content.html?id=${courseId}`;
    }
});
