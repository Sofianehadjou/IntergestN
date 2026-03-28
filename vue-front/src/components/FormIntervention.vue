<template>
  <v-container fluid class="form-layout">
    <v-row class="w-100" justify="center" align="stretch">
      <v-col cols="12" lg="7">
        <v-card class="form-card" rounded="xl" elevation="0">
          <div class="form-card__header">
            <div>
              <p class="eyebrow">Nouvelle intervention</p>
              <h2>Ajouter une intervention</h2>
              <p class="intro">
                Renseigne les informations principales, le total sera pris en compte
                immédiatement dans le tableau de bord.
              </p>
            </div>
            <v-chip color="primary" variant="tonal">
              {{ interventionTypes.length }} types disponibles
            </v-chip>
          </div>

          <v-form ref="formRef" v-model="isFormValid" @submit.prevent="submitIntervention">
            <v-row>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model.number="form.jeton"
                  label="ND"
                  type="number"
                  min="1"
                  variant="outlined"
                  density="comfortable"
                  :rules="jetonRules"
                  prepend-inner-icon="mdi-pound"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formattedDate"
                  label="Date"
                  readonly
                  variant="outlined"
                  density="comfortable"
                  :rules="dateRules"
                  prepend-inner-icon="mdi-calendar"
                  @click="showDatePicker = true"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                  v-model.number="form.prixIntervention"
                  label="Prix de l'intervention"
                  type="number"
                  min="0"
                  step="0.01"
                  variant="outlined"
                  density="comfortable"
                  suffix="€"
                  :rules="priceRules"
                  prepend-inner-icon="mdi-cash"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-select
                  v-model="form.typeIntervention"
                  label="Type d'intervention"
                  :items="interventionTypes"
                  variant="outlined"
                  density="comfortable"
                  :rules="typeRules"
                  prepend-inner-icon="mdi-tools"
                />
              </v-col>

              <v-col cols="12">
                <v-textarea
                  v-model.trim="form.note"
                  label="Note"
                  variant="outlined"
                  rows="3"
                  auto-grow
                  prepend-inner-icon="mdi-note-text-outline"
                  counter="180"
                />
              </v-col>
            </v-row>

            <div class="form-actions">
              <v-btn
                type="submit"
                color="primary"
                size="large"
                :loading="isSubmitting"
                :disabled="!isFormValid"
              >
                Enregistrer
              </v-btn>
              <v-btn variant="text" @click="resetForm">
                Réinitialiser
              </v-btn>
            </div>
          </v-form>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card class="summary-card" rounded="xl" elevation="0">
          <p class="eyebrow">Aperçu</p>
          <h3>Dernière intervention enregistrée</h3>

          <div v-if="derniereIntervention" class="summary-grid">
            <div class="summary-item">
              <span>ND</span>
              <strong>#{{ derniereIntervention.jeton }}</strong>
            </div>
            <div class="summary-item">
              <span>Date</span>
              <strong>{{ formatDisplayDate(derniereIntervention.date) }}</strong>
            </div>
            <div class="summary-item">
              <span>Prix</span>
              <strong>{{ formatCurrency(derniereIntervention.prixIntervention) }}</strong>
            </div>
            <div class="summary-item">
              <span>Type</span>
              <strong>{{ derniereIntervention.typeIntervention }}</strong>
            </div>
            <div class="summary-item summary-item--full">
              <span>Note</span>
              <strong>{{ derniereIntervention.note || 'Aucune note' }}</strong>
            </div>
          </div>

          <div v-else class="empty-state">
            <v-icon icon="mdi-clipboard-text-clock-outline" size="40" />
            <p>La prochaine intervention enregistrée apparaîtra ici.</p>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="showDatePicker" max-width="360">
      <v-card rounded="xl">
        <v-date-picker
          v-model="form.date"
          color="primary"
          show-current
          @update:modelValue="showDatePicker = false"
        />
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3200">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script>
import { api } from '/api'

const interventionTypes = ['Aérien', 'Chambre', 'Immeuble', 'PLP', 'SAV', 'PSER']

const defaultForm = () => ({
  jeton: null,
  date: new Date().toISOString().slice(0, 10),
  prixIntervention: null,
  typeIntervention: '',
  note: ''
})

export default {
  name: 'FormIntervention',
  emits: ['submitted'],

  data() {
    return {
      form: defaultForm(),
      isFormValid: false,
      isSubmitting: false,
      showDatePicker: false,
      derniereIntervention: null,
      interventionTypes,
      snackbar: {
        show: false,
        text: '',
        color: 'success'
      },
      jetonRules: [
        value => value !== null && value !== '' || 'Le jeton est obligatoire',
        value => Number(value) > 0 || 'Le jeton doit être supérieur à 0'
      ],
      dateRules: [
        value => !!value || 'La date est obligatoire'
      ],
      priceRules: [
        value => value !== null && value !== '' || 'Le prix est obligatoire',
        value => Number(value) >= 0 || 'Le prix doit être positif'
      ],
      typeRules: [
        value => !!value || 'Le type est obligatoire'
      ]
    }
  },

  computed: {
    formattedDate() {
      return this.formatDisplayDate(this.form.date)
    }
  },

  methods: {
    formatDisplayDate(value) {
      if (!value) {
        return ''
      }

      return new Date(value).toLocaleDateString('fr-FR')
    },

    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(Number(value || 0))
    },

    showMessage(text, color = 'success') {
      this.snackbar = {
        show: true,
        text,
        color
      }
    },

    async submitIntervention() {
      const validation = await this.$refs.formRef?.validate()
      if (!validation?.valid) {
        return
      }

      this.isSubmitting = true

      try {
        const payload = {
          jeton: Number(this.form.jeton),
          date: this.form.date,
          prixIntervention: Number(this.form.prixIntervention),
          typeIntervention: this.form.typeIntervention,
          note: this.form.note?.trim() || ''
        }

        const response = await api.post('/intervention', payload)

        if (response.status === 201) {
          this.derniereIntervention = { ...payload }
          this.showMessage('Intervention enregistrée avec succès')
          this.resetForm()
          this.$emit('submitted')
        } else {
          this.showMessage("L'enregistrement n'a pas abouti", 'error')
        }
      } catch (error) {
        const duplicateJeton = error?.response?.data?.error?.code === 11000
        this.showMessage(
          duplicateJeton
            ? 'Ce jeton existe déjà. Choisis-en un autre.'
            : "Erreur lors de l'enregistrement de l'intervention",
          'error'
        )
      } finally {
        this.isSubmitting = false
      }
    },

    resetForm() {
      this.form = defaultForm()
      this.$refs.formRef?.resetValidation()
    }
  }
}
</script>

<style scoped>
.form-layout {
  padding: 0;
}

.form-card,
.summary-card {
  height: 100%;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background:
    radial-gradient(circle at top right, rgba(24, 119, 242, 0.08), transparent 32%),
    linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
}

.form-card {
  padding: 28px;
}

.summary-card {
  padding: 28px;
  background:
    radial-gradient(circle at top left, rgba(15, 118, 110, 0.12), transparent 35%),
    linear-gradient(180deg, #ffffff 0%, #f3fbf8 100%);
}

.form-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 28px;
}

.eyebrow {
  margin-bottom: 8px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h2,
h3 {
  color: #0f172a;
  margin-bottom: 8px;
}

.intro {
  color: #475569;
  max-width: 52ch;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 24px;
}

.summary-item {
  padding: 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.summary-item span {
  display: block;
  color: #64748b;
  font-size: 0.86rem;
  margin-bottom: 6px;
}

.summary-item strong {
  color: #0f172a;
}

.summary-item--full {
  grid-column: 1 / -1;
}

.empty-state {
  min-height: 240px;
  display: grid;
  place-items: center;
  text-align: center;
  color: #64748b;
  gap: 12px;
}

@media (max-width: 960px) {
  .form-card,
  .summary-card {
    padding: 20px;
  }

  .form-card__header {
    flex-direction: column;
  }
}

@media (max-width: 600px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .summary-item--full {
    grid-column: auto;
  }
}
</style>
