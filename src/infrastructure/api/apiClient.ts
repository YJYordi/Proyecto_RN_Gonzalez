/**
 * Cliente HTTP para realizar peticiones a la API
 */
export class ApiClient {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.headers = {
      'Content-Type': 'application/json',
    };
  }

  /**
   * Establece un token de autenticación
   */
  setAuthToken(token: string) {
    if (!token) {
      console.warn('Intento de establecer un token vacío');
      return;
    }
    this.headers['Authorization'] = `Bearer ${token}`;
    console.log('Token establecido en ApiClient, longitud:', token.length);
  }

  /**
   * Realiza una petición GET
   */
  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    let url = `${this.baseUrl}${endpoint}`;
    if (params) {
      const queryString = new URLSearchParams(params).toString();
      url += `?${queryString}`;
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: this.headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Realiza una petición POST
   */
  async post<T>(endpoint: string, data: any): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('POST Request:', {
      url,
      hasAuth: !!this.headers['Authorization'],
      dataKeys: Object.keys(data || {}),
    });
    
    const response = await fetch(url, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('POST Error:', {
        status: response.status,
        statusText: response.statusText,
        errorText,
        url,
      });
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    const result = await response.json();
    console.log('POST Response:', {
      url,
      hasData: !!result,
      responseKeys: Object.keys(result || {}),
    });
    return result;
  }

  /**
   * Realiza una petición PUT
   */
  async put<T>(endpoint: string, data: any): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'PUT',
      headers: this.headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Limpia el token de autenticación
   */
  clearAuthToken() {
    delete this.headers['Authorization'];
  }

  /**
   * Realiza una petición DELETE
   */
  async delete<T>(endpoint: string, data?: any): Promise<T> {
    const options: RequestInit = {
      method: 'DELETE',
      headers: this.headers,
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, options);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    return await response.json();
  }
}

