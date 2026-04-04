import { createStore } from 'vuex'

const TOKEN_KEY = 'gestion-intervention-token'
const USER_KEY = 'gestion-intervention-user'

const parseJwtPayload = token => {
  try {
    if (!token) {
      return null
    }

    const [, payload] = token.split('.')
    if (!payload) {
      return null
    }

    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decodedPayload = decodeURIComponent(
      atob(normalizedPayload)
        .split('')
        .map(char => `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    )

    return JSON.parse(decodedPayload)
  } catch (error) {
    return null
  }
}

const buildUserFromToken = token => {
  const payload = parseJwtPayload(token)
  const email = payload?.email || ''
  const pseudo = email ? email.split('@')[0] : 'Utilisateur'

  return {
    id: payload?.userId || null,
    email: email || null,
    pseudo
  }
}

const normalizeUser = (user, token) => {
  const fallbackUser = buildUserFromToken(token)

  return {
    id: user?.id || fallbackUser.id,
    email: user?.email || fallbackUser.email,
    pseudo: user?.pseudo || (user?.email ? user.email.split('@')[0] : fallbackUser.pseudo)
  }
}

const store = createStore({
  state: {
    user: null,
    token: null
  },
  mutations: {
    setAuth(state, { user, token }) {
      state.user = user
      state.token = token
    },
    logout(state) {
      state.user = null
      state.token = null
    }
  },
  actions: {
    initializeAuth({ commit }) {
      const token = localStorage.getItem(TOKEN_KEY)
      const rawUser = localStorage.getItem(USER_KEY)

      if (!token) {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        return
      }

      try {
        const parsedUser = rawUser && rawUser !== 'undefined' && rawUser !== 'null'
          ? JSON.parse(rawUser)
          : null
        const normalizedUser = normalizeUser(parsedUser, token)

        localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser))
        commit('setAuth', {
          token,
          user: normalizedUser
        })
      } catch (error) {
        const normalizedUser = normalizeUser(null, token)

        if (!normalizedUser.id && !normalizedUser.email) {
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
          return
        }

        localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser))
        commit('setAuth', {
          token,
          user: normalizedUser
        })
      }
    },
    loginUser({ commit }, { user, token }) {
      const normalizedUser = normalizeUser(user, token)
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser))
      commit('setAuth', { user: normalizedUser, token })
    },
    logoutUser({ commit }) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      commit('logout')
    }
  },
  getters: {
    user: state => state.user,
    token: state => state.token,
    isAuthenticated: state => !!state.token
  }
})

export default store
