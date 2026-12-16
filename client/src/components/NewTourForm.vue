<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { gql, useMutation, useQuery } from '@urql/vue'
import type { CombinedError } from '@urql/vue'

// Antaganden om schemat: `guides`, `createTour(input: CreateTourInput!)` och
// fältnamnen nedan. Byt till genererade typer om projektet har codegen.
interface Guide {
  id: string
  name: string
}

interface CreatedTour {
  id: string
  title: string
}

interface CreateTourInput {
  title: string
  startsAt: string
  durationMinutes: number
  guideId: string
  notes: string | null
}

const GuidesQuery = gql<{ guides: Guide[] }, Record<string, never>>`
  query NewTourGuides {
    guides {
      id
      name
    }
  }
`

const CreateTourMutation = gql<{ createTour: CreatedTour }, { input: CreateTourInput }>`
  mutation CreateTour($input: CreateTourInput!) {
    createTour(input: $input) {
      id
      title
    }
  }
`

const TITLE_MAX = 100
const NOTES_MAX = 2000

const emit = defineEmits<{ created: [tour: CreatedTour] }>()

const {
  data: guidesData,
  fetching: guidesFetching,
  error: guidesError,
  executeQuery: refetchGuides,
} = useQuery({ query: GuidesQuery, variables: {} })

const { executeMutation: createTour, fetching: saving } = useMutation(CreateTourMutation)

const guides = computed(() => guidesData.value?.guides ?? [])

const guidePlaceholder = computed(() => {
  if (guidesFetching.value) return 'Hämtar guider…'
  if (guidesError.value) return 'Guiderna kunde inte hämtas'
  if (guides.value.length === 0) return 'Det finns inga guider'
  return 'Välj guide'
})

interface FormState {
  title: string
  startsAt: string
  // v-model på type="number" ger en tom sträng när fältet är tomt
  durationMinutes: number | ''
  guideId: string
  notes: string
}

const emptyForm = (): FormState => ({
  title: '',
  startsAt: '',
  durationMinutes: '',
  guideId: '',
  notes: '',
})

const form = reactive<FormState>(emptyForm())
const formElement = ref<HTMLFormElement | null>(null)
const submitAttempted = ref(false)
const submitError = ref('')
const successMessage = ref('')

const validationErrors = computed(() => {
  const errors: Partial<Record<keyof FormState, string>> = {}
  const title = form.title.trim()

  if (!title) errors.title = 'Ange en titel.'
  else if (title.length > TITLE_MAX) errors.title = `Titeln får vara högst ${TITLE_MAX} tecken.`

  if (Number.isNaN(new Date(form.startsAt).getTime())) {
    errors.startsAt = 'Ange datum och klockslag.'
  }

  if (!Number.isInteger(form.durationMinutes) || Number(form.durationMinutes) < 1) {
    errors.durationMinutes = 'Ange längden i hela minuter, minst 1.'
  }

  if (!form.guideId) errors.guideId = 'Välj en guide.'

  if (form.notes.length > NOTES_MAX) {
    errors.notes = `Anteckningarna får vara högst ${NOTES_MAX} tecken.`
  }

  return errors
})

// Felen visas först efter ett försök att spara, och uppdateras sedan löpande.
const errors = computed(() => (submitAttempted.value ? validationErrors.value : {}))

function toErrorMessage(error: CombinedError): string {
  if (error.networkError) {
    return 'Det gick inte att nå servern. Kontrollera anslutningen och försök igen.'
  }
  const codes = error.graphQLErrors.map((e) => e.extensions?.code)
  if (codes.includes('UNAUTHENTICATED')) {
    return 'Du är inte längre inloggad. Logga in igen för att spara turen.'
  }
  if (codes.includes('FORBIDDEN')) {
    return 'Du har inte behörighet att registrera turer.'
  }
  return 'Turen kunde inte sparas. Försök igen.'
}

async function onSubmit() {
  if (saving.value) return

  submitAttempted.value = true
  submitError.value = ''
  successMessage.value = ''

  if (Object.keys(validationErrors.value).length > 0) {
    await nextTick()
    formElement.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }

  const result = await createTour({
    input: {
      title: form.title.trim(),
      // datetime-local saknar tidszon och tolkas som användarens lokala tid
      startsAt: new Date(form.startsAt).toISOString(),
      durationMinutes: Number(form.durationMinutes),
      guideId: form.guideId,
      notes: form.notes.trim() || null,
    },
  })

  if (result.error) {
    submitError.value = toErrorMessage(result.error)
    return
  }

  const tour = result.data?.createTour
  if (!tour) {
    submitError.value = 'Turen kunde inte sparas. Försök igen.'
    return
  }

  Object.assign(form, emptyForm())
  submitAttempted.value = false
  successMessage.value = `Turen ”${tour.title}” är registrerad.`
  emit('created', tour)
}
</script>

<template>
  <!-- Att användaren är inloggad förutsätts skyddas av routern och kontrolleras av API:et. -->
  <form
    ref="formElement"
    class="tour-form"
    aria-labelledby="tour-form-heading"
    novalidate
    @submit.prevent="onSubmit"
  >
    <h2 id="tour-form-heading">Registrera ny tur</h2>

    <div class="field">
      <label for="tour-title">Titel</label>
      <input
        id="tour-title"
        v-model="form.title"
        type="text"
        required
        autocomplete="off"
        :disabled="saving"
        :aria-invalid="!!errors.title"
        :aria-describedby="errors.title ? 'tour-title-error' : undefined"
      />
      <p v-if="errors.title" id="tour-title-error" class="error">{{ errors.title }}</p>
    </div>

    <div class="row">
      <div class="field">
        <label for="tour-starts-at">Starttid</label>
        <input
          id="tour-starts-at"
          v-model="form.startsAt"
          type="datetime-local"
          required
          :disabled="saving"
          :aria-invalid="!!errors.startsAt"
          :aria-describedby="errors.startsAt ? 'tour-starts-at-error' : undefined"
        />
        <p v-if="errors.startsAt" id="tour-starts-at-error" class="error">
          {{ errors.startsAt }}
        </p>
      </div>

      <div class="field">
        <label for="tour-duration">Längd (minuter)</label>
        <input
          id="tour-duration"
          v-model="form.durationMinutes"
          type="number"
          inputmode="numeric"
          min="1"
          step="1"
          required
          :disabled="saving"
          :aria-invalid="!!errors.durationMinutes"
          :aria-describedby="errors.durationMinutes ? 'tour-duration-error' : undefined"
        />
        <p v-if="errors.durationMinutes" id="tour-duration-error" class="error">
          {{ errors.durationMinutes }}
        </p>
      </div>
    </div>

    <div class="field">
      <label for="tour-guide">Guide</label>
      <select
        id="tour-guide"
        v-model="form.guideId"
        required
        :disabled="saving"
        :aria-invalid="!!errors.guideId"
        :aria-describedby="errors.guideId ? 'tour-guide-error' : undefined"
      >
        <option value="" disabled>{{ guidePlaceholder }}</option>
        <option v-for="guide in guides" :key="guide.id" :value="guide.id">
          {{ guide.name }}
        </option>
      </select>
      <p v-if="errors.guideId" id="tour-guide-error" class="error">{{ errors.guideId }}</p>
      <p v-if="guidesError" class="error" role="alert">
        Guiderna kunde inte hämtas.
        <button type="button" @click="refetchGuides({ requestPolicy: 'network-only' })">
          Försök igen
        </button>
      </p>
    </div>

    <div class="field">
      <label for="tour-notes">Anteckningar (valfritt)</label>
      <textarea
        id="tour-notes"
        v-model="form.notes"
        rows="4"
        :disabled="saving"
        :aria-invalid="!!errors.notes"
        :aria-describedby="errors.notes ? 'tour-notes-error' : undefined"
      />
      <p v-if="errors.notes" id="tour-notes-error" class="error">{{ errors.notes }}</p>
    </div>

    <p v-if="submitError" class="error" role="alert">{{ submitError }}</p>

    <div class="actions">
      <button type="submit" :disabled="saving">
        {{ saving ? 'Sparar…' : 'Spara tur' }}
      </button>
      <!-- Ligger alltid i DOM:en så att skärmläsare läser upp ändringen. -->
      <p role="status">{{ successMessage }}</p>
    </div>
  </form>
</template>

<style scoped>
.tour-form {
  display: grid;
  gap: 1.25rem;
  max-width: 36rem;
}

.tour-form h2,
.tour-form p {
  margin: 0;
}

.row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
  gap: 1.25rem;
}

.field {
  display: grid;
  gap: 0.375rem;
  align-content: start;
}

.field label {
  font-weight: 600;
}

.field input,
.field select,
.field textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #767676;
  border-radius: 0.25rem;
  font: inherit;
}

.field textarea {
  resize: vertical;
}

.field [aria-invalid='true'] {
  border-color: #b3261e;
}

.error {
  color: #b3261e;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}

.actions button {
  min-height: 2.75rem;
  padding: 0.5rem 1.25rem;
  font: inherit;
}
</style>
