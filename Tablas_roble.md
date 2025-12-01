TABLAS DE ROBLE:

users:

_id: varchar (id creado por roble), not null

email: varchar, not null

name: varchar, not null

created_at: timestap, not null


courses:

_id: varchar (id creado por roble), not null

name: varchar, not null

description: text, not null

creator_id: varchar, not null

created_at: timestamp, not null


categories:

_id: varchar (id creado por roble), not null

name: varchar, not null

course_id: varchar, not null

grouping_method: bool, not null (default: true) (true=random, false=autoinscripción)

max_group_size: int, not null (número máximo de estudiantes por grupo), (default: 3)

created_at: timestamp


course_memberships:

_id: varchar (id creado por roble), not null

course_id: varchar, not null

user_id: varchar, not null

role: varchar (estudiante o profesor), not null

craeted_at: timestamp, not null


group_memberships:

_id: varchar (id creado por roble), not null

group_id: varchar, not null

user_id: varchar, not null

created_at: timestamp, not null


groups:

_id: varchar (id creado por roble), not null

name: varchar, not null

created_at: timestamp, not null

category_id: varchar, not null


activities:

_id: varchar (ide creado por roble), not null

name: varchar, not null

description: text, not null

created_at: timestamp, not null

duration_minutes: int, not null

category_id: varchar, not null

visibility: bool, not null (default: true) (Para ocultar visibilidad a algún estudiante o grupo.
