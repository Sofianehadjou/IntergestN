<template>
  <section class="interventions-page">
    <div class="hero">
      <div>
        <p class="eyebrow">Suivi des interventions</p>
        <h2>Historique, filtres et exports</h2>
        <p class="hero-copy">
          Visualise rapidement tes totaux, retrouve une intervention en quelques
          secondes et gère son cycle de vie sans quitter la page.
        </p>
      </div>

      <div class="hero-actions">
        <v-btn color="primary" prepend-icon="mdi-file-delimited-outline" @click="downloadCSV">
          Export CSV
        </v-btn>
        <v-btn color="secondary" prepend-icon="mdi-file-pdf-box" @click="downloadPDF">
          Export PDF
        </v-btn>
      </div>
    </div>

    <div class="stats-grid">
      <article class="stat-card">
        <span>Total affiché</span>
        <strong>{{ filteredInterventions.length }}</strong>
      </article>
      <article class="stat-card">
        <span>Montant total</span>
        <strong>{{ formatCurrency(totalPrix) }}</strong>
      </article>
      <article class="stat-card">
        <span>Prix moyen</span>
        <strong>{{ formatCurrency(prixMoyen) }}</strong>
      </article>
      <article class="stat-card">
        <span>Type dominant</span>
        <strong>{{ dominantType }}</strong>
      </article>
    </div>

    <v-card class="filters-card" rounded="xl" elevation="0">
      <v-row>
        <v-col cols="12" md="4">
          <v-select
            v-model="selectedMonth"
            label="Mois"
            :items="monthOptions"
            item-title="label"
            item-value="value"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-calendar-month"
            clearable
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-select
            v-model="selectedType"
            label="Type d'intervention"
            :items="typeOptions"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-filter-variant"
            clearable
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
            v-model.trim="search"
            label="Recherche"
            variant="outlined"
            density="comfortable"
            prepend-inner-icon="mdi-magnify"
            placeholder="Jeton, note ou type"
            clearable
          />
        </v-col>
      </v-row>
    </v-card>

    <v-card class="table-card" rounded="xl" elevation="0">
      <div class="table-toolbar">
        <div>
          <h3>Interventions</h3>
          <p>
            {{ filteredInterventions.length }} résultat{{ filteredInterventions.length > 1 ? 's' : '' }}
            {{ selectedMonthLabel ? `pour ${selectedMonthLabel}` : 'sur toute la période' }}
          </p>
        </div>
        <div class="table-toolbar__actions">
          <v-select
            v-model="itemsPerPage"
            label="Par page"
            :items="[50, 100, 200]"
            variant="outlined"
            density="compact"
            hide-details
            class="page-size-select"
          />
          <v-btn variant="text" prepend-icon="mdi-filter-off-outline" @click="resetFilters">
            Réinitialiser les filtres
          </v-btn>
        </div>
      </div>

      <div v-if="isLoading" class="table-empty">
        <v-progress-circular indeterminate color="primary" />
        <p>Chargement des interventions...</p>
      </div>

      <div v-else-if="errorMessage" class="table-empty">
        <v-icon icon="mdi-alert-circle-outline" size="32" color="error" />
        <p>{{ errorMessage }}</p>
      </div>

      <div v-else-if="!filteredInterventions.length" class="table-empty">
        <v-icon icon="mdi-database-search-outline" size="40" />
        <p>Aucune intervention ne correspond aux filtres actuels.</p>
      </div>

      <div v-else class="table-wrapper">
        <table class="styled-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Jeton</th>
              <th>Type</th>
              <th>Prix</th>
              <th>Note</th>
              <th class="actions-header">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="intervention in paginatedInterventions" :key="intervention._id">
              <td>{{ formatDate(intervention.date) }}</td>
              <td>#{{ intervention.jeton }}</td>
              <td>
                <span class="type-badge">{{ intervention.typeIntervention }}</span>
              </td>
              <td>{{ formatCurrency(intervention.prixIntervention) }}</td>
              <td>{{ intervention.note || '/' }}</td>
              <td class="actions-column">
                <div class="actions-cell">
                  <v-btn
                    size="small"
                    variant="tonal"
                    icon="mdi-pencil-outline"
                    class="action-icon-btn"
                    title="Modifier"
                    @click="openEditDialog(intervention)"
                  />
                  <v-btn
                    size="small"
                    variant="text"
                    color="error"
                    icon="mdi-delete-outline"
                    class="action-icon-btn"
                    title="Supprimer"
                    @click="openDeleteDialog(intervention)"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="pagination-bar">
        <p>
          Affichage de {{ pageStartItem }} à {{ pageEndItem }} sur {{ filteredInterventions.length }}
        </p>

        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
          density="comfortable"
        />
      </div>
    </v-card>

    <v-dialog v-model="editDialog" max-width="760">
      <v-card class="dialog-card" rounded="xl">
        <div class="dialog-header">
          <div>
            <p class="eyebrow">Édition</p>
            <h3>Modifier l'intervention</h3>
          </div>
          <v-btn icon="mdi-close" variant="text" @click="closeEditDialog" />
        </div>

        <v-form
          v-if="editingIntervention"
          ref="editFormRef"
          v-model="isEditFormValid"
          @submit.prevent="saveIntervention"
        >
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model.number="editingIntervention.jeton"
                label="Jeton"
                type="number"
                min="1"
                variant="outlined"
                density="comfortable"
                :rules="jetonRules"
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="editingIntervention.date"
                label="Date"
                type="date"
                variant="outlined"
                density="comfortable"
                :rules="dateRules"
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model.number="editingIntervention.prixIntervention"
                label="Prix de l'intervention"
                type="number"
                min="0"
                step="0.01"
                variant="outlined"
                density="comfortable"
                suffix="€"
                :rules="priceRules"
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-select
                v-model="editingIntervention.typeIntervention"
                label="Type d'intervention"
                :items="interventionTypes"
                variant="outlined"
                density="comfortable"
                :rules="typeRules"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model.trim="editingIntervention.note"
                label="Note"
                variant="outlined"
                rows="3"
                auto-grow
              />
            </v-col>
          </v-row>

          <div class="dialog-actions">
            <v-btn type="submit" color="primary" :loading="isSaving" :disabled="!isEditFormValid">
              Enregistrer les modifications
            </v-btn>
            <v-btn variant="text" @click="closeEditDialog">Annuler</v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="520">
      <v-card class="dialog-card" rounded="xl">
        <div class="dialog-header">
          <div>
            <p class="eyebrow">Suppression</p>
            <h3>Supprimer cette intervention ?</h3>
          </div>
        </div>

        <p class="dialog-copy">
          Cette action supprimera définitivement l'intervention
          <strong v-if="interventionToDelete">#{{ interventionToDelete.jeton }}</strong>.
        </p>

        <div class="dialog-actions">
          <v-btn color="error" :loading="isDeleting" @click="confirmDelete">
            Oui, supprimer
          </v-btn>
          <v-btn variant="text" @click="deleteDialog = false">Annuler</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3200">
      {{ snackbar.text }}
    </v-snackbar>
  </section>
</template>

<script>
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { api } from '/api.js'

const interventionTypes = ['Aérien', 'Façade', 'Chambre', 'Immeuble', 'PLP', 'SAV', 'PSER']
let interventionsMemoryCache = null

export default {
  name: 'ListInterventions',

  data() {
    return {
      interventions: [],
      selectedMonth: null,
      selectedType: null,
      search: '',
      currentPage: 1,
      itemsPerPage: 50,
      isLoading: true,
      errorMessage: '',
      editDialog: false,
      deleteDialog: false,
      isSaving: false,
      isDeleting: false,
      isEditFormValid: false,
      editingIntervention: null,
      interventionToDelete: null,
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

  async mounted() {
    this.hydrateFromCache()
    await this.fetchInterventions()
  },

  computed: {
    monthOptions() {
      const months = new Map()

      this.interventions.forEach(intervention => {
        const date = new Date(intervention.date)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        if (!months.has(key)) {
          months.set(key, date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))
        }
      })

      return [
        { label: 'Tous les mois', value: null },
        ...Array.from(months.entries())
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([value, label]) => ({ value, label }))
      ]
    },

    typeOptions() {
      return Array.from(new Set(this.interventions.map(item => item.typeIntervention))).sort()
    },

    filteredInterventions() {
      return [...this.interventions]
        .filter(intervention => {
          if (!this.selectedMonth) {
            return true
          }

          const date = new Date(intervention.date)
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          return key === this.selectedMonth
        })
        .filter(intervention => !this.selectedType || intervention.typeIntervention === this.selectedType)
        .filter(intervention => {
          if (!this.search) {
            return true
          }

          const needle = this.search.toLowerCase()
          return [
            String(intervention.jeton),
            intervention.typeIntervention,
            intervention.note || ''
          ].some(value => value.toLowerCase().includes(needle))
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date))
    },

    paginatedInterventions() {
      const start = (this.currentPage - 1) * this.itemsPerPage
      const end = start + this.itemsPerPage
      return this.filteredInterventions.slice(start, end)
    },

    totalPrix() {
      return this.filteredInterventions.reduce((sum, intervention) => sum + Number(intervention.prixIntervention || 0), 0)
    },

    prixMoyen() {
      if (!this.filteredInterventions.length) {
        return 0
      }

      return this.totalPrix / this.filteredInterventions.length
    },

    dominantType() {
      if (!this.filteredInterventions.length) {
        return '-'
      }

      const counts = this.filteredInterventions.reduce((accumulator, intervention) => {
        accumulator[intervention.typeIntervention] = (accumulator[intervention.typeIntervention] || 0) + 1
        return accumulator
      }, {})

      return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
    },

    selectedMonthLabel() {
      return this.monthOptions.find(option => option.value === this.selectedMonth)?.label || ''
    },

    totalPages() {
      return Math.max(1, Math.ceil(this.filteredInterventions.length / this.itemsPerPage))
    },

    pageStartItem() {
      if (!this.filteredInterventions.length) {
        return 0
      }

      return (this.currentPage - 1) * this.itemsPerPage + 1
    },

    pageEndItem() {
      return Math.min(this.currentPage * this.itemsPerPage, this.filteredInterventions.length)
    }
  },

  watch: {
    selectedMonth() {
      this.currentPage = 1
    },
    selectedType() {
      this.currentPage = 1
    },
    search() {
      this.currentPage = 1
    },
    itemsPerPage() {
      this.currentPage = 1
    },
    filteredInterventions() {
      if (this.currentPage > this.totalPages) {
        this.currentPage = this.totalPages
      }
    }
  },

  methods: {
    hydrateFromCache() {
      if (Array.isArray(interventionsMemoryCache) && interventionsMemoryCache.length) {
        this.interventions = interventionsMemoryCache
        this.isLoading = false
      }
    },

    persistCache() {
      interventionsMemoryCache = [...this.interventions]
    },

    async fetchInterventions() {
      if (!this.interventions.length) {
        this.isLoading = true
      }
      this.errorMessage = ''

      try {
        const response = await api.get('/intervention')
        this.interventions = response.data
        this.persistCache()
      } catch (error) {
        console.error('Erreur lors de la récupération des interventions:', error)
        if (!this.interventions.length) {
          this.errorMessage = "Impossible de charger les interventions pour le moment."
        }
      } finally {
        this.isLoading = false
      }
    },

    resetFilters() {
      this.selectedMonth = null
      this.selectedType = null
      this.search = ''
      this.currentPage = 1
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString('fr-FR')
    },

    formatDateForInput(date) {
      return new Date(date).toISOString().slice(0, 10)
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

    openEditDialog(intervention) {
      this.editingIntervention = {
        ...intervention,
        date: this.formatDateForInput(intervention.date),
        prixIntervention: Number(intervention.prixIntervention)
      }
      this.editDialog = true
    },

    closeEditDialog() {
      this.editDialog = false
      this.editingIntervention = null
      this.$nextTick(() => {
        this.$refs.editFormRef?.resetValidation?.()
      })
    },

    async saveIntervention() {
      const validation = await this.$refs.editFormRef?.validate()
      if (!validation?.valid || !this.editingIntervention?._id) {
        return
      }

      this.isSaving = true

      try {
        const editedId = this.editingIntervention._id
        const payload = {
          jeton: Number(this.editingIntervention.jeton),
          date: this.editingIntervention.date,
          prixIntervention: Number(this.editingIntervention.prixIntervention),
          typeIntervention: this.editingIntervention.typeIntervention,
          note: this.editingIntervention.note?.trim() || ''
        }

        await api.put(`/intervention/${editedId}`, payload)

        this.interventions = this.interventions.map(intervention =>
          intervention._id === editedId
            ? {
                ...intervention,
                ...payload
              }
            : intervention
        )
        this.persistCache()

        this.closeEditDialog()
        this.showMessage('Intervention modifiée avec succès')
      } catch (error) {
        const duplicateJeton = error?.response?.data?.error?.code === 11000
        this.showMessage(
          duplicateJeton
            ? 'Ce jeton existe déjà. Choisis-en un autre.'
            : "Impossible d'enregistrer les modifications",
          'error'
        )
      } finally {
        this.isSaving = false
      }
    },

    openDeleteDialog(intervention) {
      this.interventionToDelete = intervention
      this.deleteDialog = true
    },

    async confirmDelete() {
      if (!this.interventionToDelete?._id) {
        return
      }

      this.isDeleting = true

      try {
        await api.delete(`/intervention/${this.interventionToDelete._id}`)
        this.interventions = this.interventions.filter(
          intervention => intervention._id !== this.interventionToDelete._id
        )
        this.persistCache()
        this.showMessage('Intervention supprimée avec succès')
        this.deleteDialog = false
        this.interventionToDelete = null
      } catch (error) {
        this.showMessage("Impossible de supprimer l'intervention", 'error')
      } finally {
        this.isDeleting = false
      }
    },

    escapeCsvValue(value) {
      const normalized = String(value ?? '').replace(/"/g, '""')
      return `"${normalized}"`
    },

    downloadCSV() {
      const rows = this.filteredInterventions.map(intervention => [
        this.formatDate(intervention.date),
        `#${intervention.jeton}`,
        intervention.typeIntervention,
        Number(intervention.prixIntervention || 0).toFixed(2),
        intervention.note || ''
      ])

      const csvContent = [
        ['Date', 'Jeton', 'Type', 'Prix (€)', 'Note']
          .map(this.escapeCsvValue)
          .join(','),
        ...rows.map(row => row.map(this.escapeCsvValue).join(','))
      ].join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.setAttribute('download', this.selectedMonth ? `interventions_${this.selectedMonth}.csv` : 'interventions.csv')
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(link.href)
    },

    downloadPDF() {
      const doc = new jsPDF()
      const title = this.selectedMonthLabel
        ? `Liste des interventions - ${this.selectedMonthLabel}`
        : 'Liste des interventions'

      doc.setFontSize(18)
      doc.text(title, 14, 20)

      autoTable(doc, {
        startY: 30,
        head: [['Date', 'Jeton', 'Type', 'Prix', 'Note']],
        body: this.filteredInterventions.map(intervention => [
          this.formatDate(intervention.date),
          `#${intervention.jeton}`,
          intervention.typeIntervention,
          this.formatCurrency(intervention.prixIntervention),
          intervention.note || '/'
        ]),
        theme: 'grid',
        styles: { fontSize: 10, cellPadding: 3 },
        headStyles: { fillColor: [15, 118, 110] }
      })

      const finalY = doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 10 : 40
      doc.setFontSize(11)
      doc.text(`Total interventions : ${this.filteredInterventions.length}`, 14, finalY)
      doc.text(`Montant total : ${this.formatCurrency(this.totalPrix)}`, 14, finalY + 8)
      doc.text(`Prix moyen : ${this.formatCurrency(this.prixMoyen)}`, 14, finalY + 16)

      const fileName = this.selectedMonth ? `interventions_${this.selectedMonth}` : 'interventions'
      doc.save(`${fileName}.pdf`)
    }
  }
}
</script>

<style scoped>
.interventions-page {
  display: grid;
  gap: 22px;
}

.hero,
.filters-card,
.table-card {
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
}

.hero {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding: 28px;
  border-radius: 24px;
  background:
    radial-gradient(circle at top right, rgba(14, 165, 233, 0.12), transparent 28%),
    linear-gradient(135deg, #f8fcff 0%, #ffffff 55%, #f1f8f6 100%);
}

.eyebrow {
  margin-bottom: 10px;
  color: #0f766e;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero h2,
.dialog-header h3 {
  margin-bottom: 8px;
  color: #0f172a;
}

.hero-copy {
  color: #475569;
  max-width: 60ch;
}

.hero-actions {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  flex-wrap: wrap;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  padding: 20px;
  border-radius: 20px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.stat-card span {
  display: block;
  color: #64748b;
  margin-bottom: 10px;
}

.stat-card strong {
  color: #0f172a;
  font-size: 1.5rem;
}

.filters-card,
.table-card,
.dialog-card {
  padding: 22px;
}

.table-toolbar,
.dialog-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
}

.table-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.page-size-select {
  min-width: 110px;
}

.table-toolbar h3 {
  color: #0f172a;
  margin-bottom: 4px;
}

.table-toolbar p,
.dialog-copy {
  color: #64748b;
}

.table-wrapper {
  overflow-x: auto;
}

.styled-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

.styled-table thead tr {
  background: #0f766e;
  color: #ffffff;
}

.styled-table th,
.styled-table td {
  padding: 14px 12px;
  text-align: left;
  vertical-align: top;
}

.actions-header,
.actions-column {
  width: 96px;
  text-align: center;
}

.styled-table tbody tr {
  border-bottom: 1px solid #e2e8f0;
}

.styled-table tbody tr:nth-of-type(even) {
  background: #f8fafc;
}

.styled-table tbody tr:hover {
  background: #effaf7;
}

.type-badge {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(15, 118, 110, 0.1);
  color: #0f766e;
  font-weight: 600;
}

.actions-cell {
  display: flex;
  justify-content: center;
  gap: 8px;
  min-width: 72px;
}

.action-icon-btn {
  flex: 0 0 auto;
}

.dialog-card {
  background: linear-gradient(180deg, #ffffff 0%, #f8fcff 100%);
}

.dialog-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.pagination-bar {
  margin-top: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  color: #64748b;
}

.table-empty {
  min-height: 220px;
  display: grid;
  place-items: center;
  gap: 12px;
  color: #64748b;
  text-align: center;
}

@media (max-width: 1100px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .hero,
  .table-toolbar,
  .dialog-header {
    flex-direction: column;
    align-items: stretch;
  }

  .hero,
  .filters-card,
  .table-card,
  .dialog-card {
    padding: 18px;
    border-radius: 20px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .hero-actions {
    width: 100%;
  }

  .hero-actions :deep(.v-btn) {
    flex: 1;
  }

  .dialog-actions :deep(.v-btn) {
    flex: 1;
  }

  .table-toolbar__actions,
  .pagination-bar {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
