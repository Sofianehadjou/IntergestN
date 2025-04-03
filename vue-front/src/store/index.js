import { createStore } from 'vuex';

const store = createStore({
  state: {
    user: null,
    token: null,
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
    isAuthenticated: state => !!state.user && !!state.token,
  }
});

export default store;  // <== Assure-toi que l'export est bien défini
