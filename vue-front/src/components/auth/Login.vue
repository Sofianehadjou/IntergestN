<template>
  <v-container fluid class="auth-page">
    <v-card class="auth-card" rounded="xl" elevation="0">
      <p class="eyebrow">Connexion</p>
      <h1>Acceder a ton espace</h1>
      <p class="auth-copy">
        Connecte-toi pour acceder au tableau de bord, aux interventions et a la facturation.
      </p>

      <v-form ref="formRef" v-model="isFormValid" @submit.prevent="login">
        <v-text-field
          v-model.trim="email"
          label="Email"
          type="email"
          variant="outlined"
          density="comfortable"
          :rules="emailRules"
        />

        <v-text-field
          v-model="password"
          label="Mot de passe"
          :type="showPassword ? 'text' : 'password'"
          variant="outlined"
          density="comfortable"
          :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
          :rules="passwordRules"
          @click:append-inner="showPassword = !showPassword"
        />

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
          {{ error }}
        </v-alert>

        <div class="auth-actions">
          <v-btn type="submit" color="primary" size="large" block :loading="isSubmitting">
            Se connecter
          </v-btn>
        </div>
      </v-form>

      <p class="auth-footer">
        Pas encore de compte ?
        <router-link to="/register">Creer un compte</router-link>
      </p>
    </v-card>
  </v-container>
</template>

<script>
import authService from '@/services/authService'

export default {
  name: 'LoginView',
  data() {
    return {
      email: '',
      password: '',
      showPassword: false,
      error: '',
      isSubmitting: false,
      isFormValid: false,
      emailRules: [
        value => !!value || "L'email est obligatoire"
      ],
      passwordRules: [
        value => !!value || 'Le mot de passe est obligatoire'
      ]
    }
  },
  methods: {
    async login() {
      const validation = await this.$refs.formRef?.validate()
      if (!validation?.valid) {
        return
      }

      this.error = ''
      this.isSubmitting = true

      try {
        const { token, user } = await authService.login(this.email, this.password)
        this.$store.dispatch('loginUser', { user, token })
        await this.$router.push('/')
      } catch (error) {
        this.error = error?.response?.data?.error || 'Connexion impossible'
      } finally {
        this.isSubmitting = false
      }
    }
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.auth-card {
  width: min(100%, 520px);
  padding: 30px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background:
    radial-gradient(circle at top right, rgba(20, 184, 166, 0.12), transparent 30%),
    linear-gradient(180deg, #ffffff 0%, #f8fcff 100%);
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 {
  color: #0f172a;
  margin-bottom: 8px;
}

.auth-copy,
.auth-footer {
  color: #64748b;
}

.auth-copy {
  margin-bottom: 22px;
}

.auth-actions {
  margin-top: 10px;
}

.auth-footer {
  margin-top: 18px;
}
</style>
