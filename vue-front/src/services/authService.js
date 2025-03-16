import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const authService = {
  async login(email, password) {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      return response.data.token;
    } catch (error) {
      throw new Error('Login failed');
    }
  },
  async register(email, password) {
    try {
      const response = await axios.post(`${API_URL}/signup`, { email, password });
      return response.data;
    } catch (error) {
      throw new Error('Registration failed');
    }
  },
  async logout() {
    // Code pour déconnecter l'utilisateur (par exemple, suppression du token JWT)
  }
};

export default authService;
