import { createStore } from 'vuex';

export default createStore({
  state: {
    user: null, // Les informations de l'utilisateur connecté
    token: null // Le token JWT de l'utilisateur connecté
  },
  mutations: {
    setUser(state, user) {
      state.user = user;
    },
    setToken(state, token) {
      state.token = token;
    },
    logout(state) {
      state.user = null;
      state.token = null;
    }
  },
  actions: {
    loginUser({ commit }, { user, token }) {
      commit('setUser', user);
      commit('setToken', token);
    },
    logoutUser({ commit }) {
      commit('logout');
    }
  },
  getters: {
    isAuthenticated: state => !!state.user && !!state.token
  }
});
