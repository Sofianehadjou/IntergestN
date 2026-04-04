<template>
  <v-container fluid class="auth-page">
    <v-card class="auth-card" rounded="xl" elevation="0">
      <p class="eyebrow">Inscription</p>
      <h1>Creer un compte</h1>
      <p class="auth-copy">
        Cree un acces securise pour utiliser ton application de gestion.
      </p>

      <v-form ref="formRef" v-model="isFormValid" @submit.prevent="register">
        <v-text-field
          v-model.trim="pseudo"
          label="Pseudo"
          variant="outlined"
          density="comfortable"
          :rules="pseudoRules"
        />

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
          hint="Au moins 8 caracteres, avec lettres et chiffres"
          persistent-hint
          @click:append-inner="showPassword = !showPassword"
        />

        <v-alert v-if="successMessage" type="success" variant="tonal" class="mb-4">
          {{ successMessage }}
        </v-alert>

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
          {{ error }}
        </v-alert>

        <v-btn type="submit" color="primary" size="large" block :loading="isSubmitting">
          Creer le compte
        </v-btn>
      </v-form>

      <p class="auth-footer">
        Deja inscrit ?
        <router-link to="/login">Se connecter</router-link>
      </p>
    </v-card>
  </v-container>
</template>

<script>
import authService from '@/services/authService'

export default {
  name: 'RegisterView',
  data() {
    return {
      pseudo: '',
      email: '',
      password: '',
      showPassword: false,
      error: '',
      successMessage: '',
      isSubmitting: false,
      isFormValid: false,
      emailRules: [
        value => !!value || "L'email est obligatoire"
      ],
      pseudoRules: [
        value => !!value || 'Le pseudo est obligatoire',
        value => value.length >= 3 || 'Le pseudo doit contenir au moins 3 caracteres'
      ],
      passwordRules: [
        value => !!value || 'Le mot de passe est obligatoire',
        value => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(value) || 'Le mot de passe doit contenir au moins 8 caracteres, une lettre et un chiffre'
      ]
    }
  },
  methods: {
    async register() {
      const validation = await this.$refs.formRef?.validate()
      if (!validation?.valid) {
        return
      }

      this.error = ''
      this.successMessage = ''
      this.isSubmitting = true

      try {
        await authService.register(this.pseudo, this.email, this.password)
        this.successMessage = 'Compte cree avec succes. Tu peux maintenant te connecter.'
        this.pseudo = ''
        this.password = ''
        setTimeout(() => {
          this.$router.push('/login')
        }, 900)
      } catch (error) {
        this.error = error?.response?.data?.error || "Impossible de creer le compte"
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
  width: min(100%, 560px);
  padding: 30px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background:
    radial-gradient(circle at top right, rgba(245, 158, 11, 0.12), transparent 30%),
    linear-gradient(180deg, #ffffff 0%, #fffaf4 100%);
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

.auth-footer {
  margin-top: 18px;
}
</style>
