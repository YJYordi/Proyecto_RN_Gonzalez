URL BASE:
https://roble-api.openlab.uninorte.edu.co/auth/:dbName
:dbName = proyectoflutter_c35bbd8fbe

contract_xyz = proyectoflutter_c35bbd8fbe

TU_TOKEN_AUTORIZACIÓN = token que devuelve login

### 1. POST /:dbName/login

Este endpoint permite autenticar a un usuario en el sistema utilizando su correo electrónico y contraseña. Si las credenciales son válidas, se generan y devuelven un accessToken y un refreshToken para futuras solicitudes autenticadas.

CONSUMO:

import axios from'axios';

const res = await axios.post('https://roble-api.openlab.uninorte.edu.co/auth/token_contract_xyz/login', {
  email: 'user@example.com',
  password: '123456'
});

console.log(res.data.accessToken);

### 2. POST /:dbName/refresh-token

Permite obtener un nuevo accessToken enviando un refreshToken previamente emitido. Es útil cuando el accessToken ha expirado y se requiere continuar con una sesión activa sin necesidad de volver a iniciar sesión.

CONSUMO:

import axios from'axios';

const res = await axios.post('https://roble-api.openlab.uninorte.edu.co/auth/token_contract_xyz/refresh-token', {
  refreshToken: 'jwt-refresh-token'
});

console.log(res.data.accessToken);

### 4. POST /:dbName/signup-direct

Permite registrar un usuario directamente sin verificación de correo electrónico. Este endpoint está diseñado para la creación de usuarios de prueba dentro de los proyectos, ya que no se envía ningún código de verificación de identidad.

CONSUMO:

import axios from'axios';

const res = await axios.post('https://roble-api.openlab.uninorte.edu.co/auth/token_contract_xyz/signup-direct', {
  email: 'nombre@uninorte.edu.co',
  password: '123456',
  name: 'Nombre Apellido'
});

### 8. POST /:dbName/logout

Este endpoint cierra la sesión del usuario de manera segura. El accessToken debe proporcionarse para invalidar la sesión actual en el sistema y revocar el acceso.

CONSUMO:

import axios from'axios';

await axios.post('https://roble-api.openlab.uninorte.edu.co/auth/token_contract_xyz/logout', null, {
  headers: { Authorization: 'Bearer TU_ACCESS_TOKEN' }
});

### 9. GET /:dbName/verify-token

Permite verificar si el accessToken proporcionado es válido y aún no ha expirado. Es útil para validar sesiones activas y controlar el acceso a recursos protegidos.

CONSUMO:

import axios from'axios';

const res = await axios.get('https://roble-api.openlab.uninorte.edu.co/auth/token_contract_xyz/verify-token', {
  headers: { Authorization: 'Bearer TU_ACCESS_TOKEN' }
});
console.log(res.data);



### 1. POST /:dbName/insert

Inserta múltiples registros (filas) en una tabla específica dentro de la base de datos indicada.

Parámetros:

- dbName (path): Nombre de la base de datos.
- Cuerpo (JSON):
- tableName: Nombre de la tabla destino.
- records: Arreglo de objetos que representan cada fila a insertar, con pares clave-valor donde la clave es el nombre de la columna.

Comportamiento:

- Si el registro no incluye el campo _id, se genera automáticamente un identificador único de 12 caracteres.
- Se validan los tipos de datos para cada columna según la definición de la tabla.
- Si un registro contiene columnas inválidas o tipos incompatibles, ese registro se omite y se reporta el motivo.
- La respuesta incluye dos listas:
- inserted: registros insertados exitosamente.
- skipped: índices y razones de registros omitidos.

Restricciones:

- El nombre de la tabla debe ser válido.
- Se aplican validaciones estrictas para mantener la integridad de los datos.


CONSUMO:


import axios from'axios';

const res = await axios.post(
  'https://roble-api.openlab.uninorte.edu.co/database/token_project_xyz/insert',
  {
    tableName: 'usuarios',
    records: [
      { name: 'Juan', age: 30 },
      { name: 'Ana', age: 25 }
    ]
  },
  {
    headers: {
      Authorization: 'Bearer TU_ACCESS_TOKEN'
    }
  }
);

console.log(res.data.inserted);
console.log(res.data.skipped);



### 2. GET /:dbName/read?tableName=nombreTabla&campo1=valor1&campo2=valor2...

Consulta registros de una tabla específica, con la posibilidad de aplicar filtros por columnas.

Parámetros:

- dbName (path): Nombre de la base de datos.
- Query:
- tableName: Nombre de la tabla a consultar.
- Otros parámetros opcionales que serán tratados como filtros de igualdad sobre las columnas (ejemplo: estado=activo).

Respuesta:

- Arreglo con los registros que cumplen los filtros indicados.
- Para columnas de tipo geográfico, los datos se retornan en formato legible (WKT).

Restricciones:

- Nombres de tabla y columnas deben ser válidos para evitar inyección.
- Si no se especifica ningún filtro, se retornan todos los registros.

CONSUMO:


import axios from'axios';

const res = await axios.get(
  'https://roble-api.openlab.uninorte.edu.co/database/token_project_xyz/read',
  {
    headers: { Authorization: 'Bearer TU_ACCESS_TOKEN'' },
    params: {
      tableName: 'usuarios',
      age: 30
    }
  }
);

console.log(res.data);



### 3. PUT /:dbName/update

Actualiza un registro específico dentro de una tabla de la base de datos.

Parámetros:

- dbName (path): Nombre de la base de datos.
- Cuerpo (JSON):
- tableName: Nombre de la tabla.
- idColumn: Nombre de la columna que identifica el registro (ejemplo: _id).
- idValue: Valor único para identificar el registro a modificar.
- updates: Objeto con pares columna-valor que representan los campos a actualizar.

Comportamiento:

- Solo se actualizan las columnas indicadas en updates.
- Se respetan los tipos de datos y validaciones definidas en la tabla.
- Para columnas geográficas, acepta valores en formato adecuado.
- Retorna el registro actualizado.

Restricciones:

- El registro identificado por idColumn y idValue debe existir.
- Se valida que los nombres de tabla y columnas sean válidos.

CONSUMO:


import axios from'axios';

const res = await axios.put(
  'https://roble-api.openlab.uninorte.edu.co/database/token_project_xyz/update',
  {
    tableName: 'usuarios',
    idColumn: '_id',
    idValue: 'customid1234',
    updates: { age: 31 }
  },
  {
    headers: {
      Authorization: 'Bearer TU_ACCESS_TOKEN'
    }
  }
);

console.log(res.data);


### 4. DELETE /:dbName/delete

Elimina un registro específico de una tabla en la base de datos.

Parámetros:

- dbName (path): Nombre de la base de datos.
- Cuerpo (JSON):
- tableName: Nombre de la tabla.
- idColumn: Nombre de la columna identificadora del registro.
- idValue: Valor que identifica el registro a eliminar.

Comportamiento:

- El registro que coincide con el identificador se elimina permanentemente.
- Retorna el registro eliminado como confirmación.

Restricciones:

- Debe existir un registro con el identificador especificado.
- Validación estricta de nombres para evitar errores e inyección.

CONSUMO:


import axios from'axios';

const res = await axios.delete(
  'https://roble-api.openlab.uninorte.edu.co/database/token_project_xyz/delete',
  {
    headers: {
      Authorization: 'Bearer TU_ACCESS_TOKEN'
    },
    data: {
      tableName: 'usuarios',
      idColumn: '_id',
      idValue: 'customid1234'
    }
  }
);

console.log(res.data);
