<template>
  <v-container fluid class="profile-view">
    <section class="hero">
      <div>
        <p class="eyebrow">Profil</p>
        <h1>Compte connecte</h1>
        <p class="hero-copy">
          Retrouve ici les informations du compte actuellement actif sur l'application.
        </p>
      </div>
    </section>

    <v-row>
      <v-col cols="12" lg="8">
        <v-card class="profile-card" rounded="xl" elevation="0">
          <div class="profile-card__top">
            <div class="avatar">{{ initials }}</div>
            <div>
              <p class="eyebrow">Utilisateur</p>
              <h2>{{ userDisplayName }}</h2>
              <p class="profile-copy">Session authentifiee et acces protege.</p>
            </div>
          </div>

          <div class="details-grid">
            <article>
              <span>Pseudo</span>
              <strong>{{ userDisplayName }}</strong>
            </article>
            <article>
              <span>Email</span>
              <strong>{{ userEmail }}</strong>
            </article>
            <article>
              <span>Identifiant</span>
              <strong>{{ userId }}</strong>
            </article>
            <article>
              <span>Etat</span>
              <strong>Connecte</strong>
            </article>
            <article>
              <span>Acces</span>
              <strong>Application privee</strong>
            </article>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="profile-card profile-card--soft" rounded="xl" elevation="0">
          <p class="eyebrow">Actions</p>
          <h2>Gestion de session</h2>
          <p class="profile-copy">
            Utilise cette zone pour verifier rapidement quel compte est actif avant d'ajouter ou modifier des donnees.
          </p>
          <v-btn color="primary" class="mt-4" @click="logout">
            Se deconnecter
          </v-btn>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'ProfileView',
  computed: {
    persistedUser() {
      try {
        const rawUser = localStorage.getItem('gestion-intervention-user')
        return rawUser ? JSON.parse(rawUser) : {}
      } catch (error) {
        return {}
      }
    },
    user() {
      return this.$store.getters.user || this.persistedUser || {}
    },
    userDisplayName() {
      if (this.user.pseudo) {
        return this.user.pseudo
      }

      if (this.user.email) {
        return this.user.email.split('@')[0]
      }

      return 'Utilisateur'
    },
    userEmail() {
      return this.user.email || 'Email indisponible'
    },
    userId() {
      return this.user.id || '-'
    },
    initials() {
      return this.userDisplayName.slice(0, 2).toUpperCase()
    }
  },
  methods: {
    async logout() {
      await this.$store.dispatch('logoutUser')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.profile-view {
  padding: 24px;
  min-height: 100vh;
  background: linear-gradient(180deg, #f5f9fc 0%, #eef7f3 100%);
}

.hero {
  padding: 28px;
  margin-bottom: 24px;
  border-radius: 28px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background:
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.12), transparent 28%),
    linear-gradient(135deg, #ffffff 0%, #f7fbff 56%, #eefaf6 100%);
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero h1,
.profile-card h2 {
  color: #0f172a;
  margin-bottom: 8px;
}

.hero-copy,
.profile-copy {
  color: #64748b;
}

.profile-card {
  height: 100%;
  padding: 24px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
}

.profile-card--soft {
  background:
    radial-gradient(circle at top left, rgba(20, 184, 166, 0.14), transparent 28%),
    linear-gradient(180deg, #ffffff 0%, #f5fbf8 100%);
}

.profile-card__top {
  display: flex;
  gap: 18px;
  align-items: center;
  margin-bottom: 24px;
}

.avatar {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 22px;
  background: linear-gradient(135deg, #0f766e 0%, #14b8a6 100%);
  color: #ffffff;
  font-weight: 800;
  font-size: 1.25rem;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.details-grid article {
  padding: 18px;
  border-radius: 18px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.details-grid span {
  display: block;
  color: #64748b;
  margin-bottom: 8px;
}

.details-grid strong {
  color: #0f172a;
  overflow-wrap: anywhere;
}

@media (max-width: 768px) {
  .profile-view {
    padding: 16px;
  }

  .hero,
  .profile-card {
    padding: 18px;
    border-radius: 20px;
  }

  .profile-card__top {
    flex-direction: column;
    align-items: flex-start;
  }

  .details-grid {
    grid-template-columns: 1fr;
  }
}
</style>
