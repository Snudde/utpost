<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { useMutation, useQuery } from '@urql/vue'
import type { CombinedError } from '@urql/vue'
import { graphql } from '../gql'
import type { CreateTourMutation } from '../gql/graphql'

// Frågorna går genom codegen (graphql() ur ../gql), så att fälten kontrolleras mot API:ets schema.
// En guide är en led med en titel, inte en person, och en tur behöver inte följa någon.
const GUIDES_QUERY = graphql(`
  query NewTourGuides {
    guides {
      id
      title
    }
  }
`)

const CREATE_TOUR = graphql(`
  mutation CreateTour($input: CreateTourInput!) {
    createTour(input: $input) {
      id
      title
    }
  }
`)

type CreatedTour = CreateTourMutation['createTour']

// Samma gränser som createTourSchema i api/src/lib/schemas.js.
const TITLE_MAX = 120
const NOTES_MAX = 2000
const DISTANCE_MAX_KM = 1000

const {
  data: guidesData,
  fetching: guidesFetching,
  error: guidesError,
  executeQuery: refetchGuides,
} = useQuery({ query: GUIDES_QUERY })

const { executeMutation: createTour, fetching: saving } = useMutation(CREATE_TOUR)

const guides = computed(() => guidesData.value?.guides ?? [])

const guidePlaceholder = computed(() => {
  if (guidesFetching.value) return 'Hämtar guider…'
  if (guidesError.value) return 'Guiderna kunde inte hämtas'
  if (guides.value.length === 0) return 'Det finns inga guider'
  return 'Ingen guide'
})

interface FormState {
  title: string
  startedAt: string
  // v-model på type="number" ger en tom sträng när fältet är tomt
  distanceKm: number | ''
  guideId: string
  notes: string
}

const emptyForm = (): FormState => ({
  title: '',
  startedAt: '',
  distanceKm: '',
  guideId: '',
  notes: '',
})

const form = reactive<FormState>(emptyForm())
const formElement = ref<HTMLFormElement | null>(null)
const submitAttempted = ref(false)
const submitError = ref('')
const createdTour = ref<CreatedTour | null>(null)

// Formuläret visar km som resten av klienten, API:et lagrar hela meter. Vi validerar det avrundade
// värdet, annars hade 0,0004 km godkänts och sparats som 0 meter.
const distanceM = computed(() => Math.round(Number(form.distanceKm) * 1000))

const validationErrors = computed(() => {
  const errors: Partial<Record<keyof FormState, string>> = {}
  const title = form.title.trim()

  if (!title) errors.title = 'Ange en titel.'
  else if (title.length > TITLE_MAX) errors.title = `Titeln får vara högst ${TITLE_MAX} tecken.`

  if (Number.isNaN(new Date(form.startedAt).getTime())) {
    errors.startedAt = 'Ange datum och klockslag.'
  }

  if (!(distanceM.value >= 1 && distanceM.value <= DISTANCE_MAX_KM * 1000)) {
    errors.distanceKm = `Ange längden i kilometer, högst ${DISTANCE_MAX_KM}.`
  }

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
  createdTour.value = null

  if (Object.keys(validationErrors.value).length > 0) {
    await nextTick()
    formElement.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }

  const result = await createTour({
    input: {
      title: form.title.trim(),
      // datetime-local saknar tidszon och tolkas som användarens lokala tid
      startedAt: new Date(form.startedAt).toISOString(),
      distanceM: distanceM.value,
      guideId: form.guideId || null,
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
  createdTour.value = tour
}
</script>

<template>
  <!-- Routen /turer/ny kräver inloggning, men det är API:et som skyddar: createTour nekar utan token. -->
  <form
    ref="formElement"
    class="tour-form"
    aria-labelledby="tour-form-heading"
    novalidate
    @submit.prevent="onSubmit"
  >
    <h1 id="tour-form-heading">Registrera ny tur</h1>

    <div class="field">
      <label for="tour-title">Titel</label>
      <input
        id="tour-title"
        v-model="form.title"
        type="text"
        required
        autocomplete="off"
        :aria-invalid="!!errors.title"
        :aria-describedby="errors.title ? 'tour-title-error' : undefined"
      />
      <p v-if="errors.title" id="tour-title-error" class="error">{{ errors.title }}</p>
    </div>

    <div class="row">
      <div class="field">
        <label for="tour-started-at">Starttid</label>
        <input
          id="tour-started-at"
          v-model="form.startedAt"
          type="datetime-local"
          required
          :aria-invalid="!!errors.startedAt"
          :aria-describedby="errors.startedAt ? 'tour-started-at-error' : undefined"
        />
        <p v-if="errors.startedAt" id="tour-started-at-error" class="error">
          {{ errors.startedAt }}
        </p>
      </div>

      <div class="field">
        <label for="tour-distance">Längd (km)</label>
        <input
          id="tour-distance"
          v-model="form.distanceKm"
          type="number"
          inputmode="decimal"
          min="0"
          step="any"
          required
          :aria-invalid="!!errors.distanceKm"
          :aria-describedby="errors.distanceKm ? 'tour-distance-error' : undefined"
        />
        <p v-if="errors.distanceKm" id="tour-distance-error" class="error">
          {{ errors.distanceKm }}
        </p>
      </div>
    </div>

    <div class="field">
      <label for="tour-guide">Guide (valfritt)</label>
      <select id="tour-guide" v-model="form.guideId">
        <option value="">{{ guidePlaceholder }}</option>
        <option v-for="guide in guides" :key="guide.id" :value="guide.id">
          {{ guide.title }}
        </option>
      </select>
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
        :aria-invalid="!!errors.notes"
        :aria-describedby="errors.notes ? 'tour-notes-error' : undefined"
      />
      <p v-if="errors.notes" id="tour-notes-error" class="error">{{ errors.notes }}</p>
    </div>

    <p v-if="submitError" class="error" role="alert">{{ submitError }}</p>

    <div class="actions">
      <!-- aria-disabled, inte disabled: en knapp som blir disabled tappar fokus, och efter ett fel
           gör Enter ingenting när man vill försöka igen. onSubmit stoppar dubbla klick. -->
      <button type="submit" class="button-green" :aria-disabled="saving">
        {{ saving ? 'Sparar…' : 'Spara tur' }}
      </button>
      <!-- Ligger alltid i DOM:en så att skärmläsare läser upp ändringen. -->
      <p role="status">
        <template v-if="createdTour">
          Turen ”{{ createdTour.title }}” är registrerad.
          <RouterLink :to="`/turer/${createdTour.id}`">Visa turen</RouterLink>
        </template>
      </p>
    </div>
  </form>
</template>

<style scoped>
/* Samma vita kort som inloggningen (SignIn.vue): felrött på mörk bakgrund går inte att läsa. */
.tour-form {
  display: grid;
  gap: 1.25rem;
  max-width: 36rem;
  margin: 0 auto;
  padding: 24px;
  border-radius: 4px;
  background: #fff;
  color: black;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.tour-form h1,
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

.button-green {
  min-height: 2.75rem;
  padding: 0.5rem 1.25rem;
  border: none;
  border-radius: 3px;
  background: hsla(160, 100%, 37%, 1);
  color: black;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

/* Den vanliga länkfärgen är för ljus på vitt (kontrast 2,4:1). Samma mörkgröna som i LoginView. */
.actions a {
  color: #2f6b4f;
  text-decoration: underline;
}

.button-green[aria-disabled='true'] {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
