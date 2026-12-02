<script setup lang="tsx">
import { onMounted, ref } from 'vue'
import { apiRequest } from '../api'
import type { Pet } from '../types'
import PetForm from '../components/PetForm.vue'
const pets = ref<Pet[]>([])
const loading = ref(true)
const error = ref('')
const editing = ref<Pet | 'new' | null>(null)
const saving = ref(false)
const notice = ref('')
async function loadPets() {
  loading.value = true
  error.value = ''
  try {
    pets.value = await apiRequest<Pet[]>('/pets')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not load pets.'
  } finally {
    loading.value = false
  }
}
async function savePet(data: Omit<Pet, 'id'>) {
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    if (editing.value === 'new') {
      await apiRequest<Pet>('/pets', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      notice.value = `${data.name} was added.`
    } else if (editing.value) {
      await apiRequest<Pet>(`/pets/${editing.value.id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      })
      notice.value = `${data.name} was updated.`
    }
    editing.value = null
    await loadPets()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not save pet.'
  } finally {
    saving.value = false
  }
}
async function deletePet(pet: Pet) {
  if (!window.confirm(`Delete ${pet.name}? This cannot be undone.`)) return
  error.value = ''
  try {
    await apiRequest<void>(`/pets/${pet.id}`, { method: 'DELETE' })
    pets.value = pets.value.filter((item) => item.id !== pet.id)
    notice.value = `${pet.name} was deleted.`
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not delete pet.'
  }
}
onMounted(loadPets)
function render() {
  return (
    <main class="mx-auto max-w-6xl px-5 py-10">
      <section class="mb-10 grid gap-6 rounded-3xl bg-emerald-900 p-8 text-white md:grid-cols-[1.5fr_1fr] md:items-center md:p-12">
        <div>
          <p class="mb-3 text-sm font-bold tracking-[.2em] text-emerald-200 uppercase">
            A new beginning starts here
          </p>
          <h1 class="max-w-xl text-4xl font-bold tracking-tight md:text-5xl">
            Meet your new best friend.
          </h1>
          <p class="mt-4 max-w-lg text-emerald-100">
            Every pet deserves a safe home. Browse the animals in our care and
            help us make that happen.
          </p>
        </div>
        <div class="rounded-3xl bg-emerald-800 p-7 text-center">
          <span class="text-6xl">🐶</span>
          <p class="mt-3 font-semibold">Small paws. Big second chances.</p>
        </div>
      </section>
      <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="eyebrow">Our residents</p>
          <h2 class="mt-1 text-3xl font-bold tracking-tight">
            Pets looking for a home
          </h2>
        </div>
        <button
          class="btn-primary"
          onClick={() => {
            editing.value = 'new'
            error.value = ''
          }}
        >
          + Add a pet
        </button>
      </div>
      {notice.value && (
        <p
          class="mb-4 rounded-xl bg-emerald-50 p-3 text-emerald-900"
          role="status"
        >
          {notice.value}
        </p>
      )}
      {error.value && (
        <p
          class="mb-4 rounded-xl bg-rose-50 p-3 whitespace-pre-line text-rose-800"
          role="alert"
        >
          {error.value}
        </p>
      )}
      {editing.value !== null && (
        <section class="mb-8 rounded-2xl border border-stone-200 bg-white p-6">
          <h3 class="mb-4 text-xl font-bold">
            {editing.value === 'new'
              ? 'Add a pet'
              : `Update ${editing.value.name}`}
          </h3>
          <PetForm
            pet={editing.value === 'new' ? undefined : editing.value}
            saving={saving.value}
            onSave={savePet}
            onCancel={() => (editing.value = null)}
          />
        </section>
      )}
      {loading.value ? (
        <p class="py-12 text-center text-stone-500">Loading pets…</p>
      ) : pets.value.length === 0 ? (
        <div class="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-stone-600">
          There are no pets to show yet.
        </div>
      ) : (
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pets.value.map((pet, index) => (
            <article
              key={pet.id}
              class="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              <div
                class={`grid h-40 place-items-center ${index % 2 ? 'bg-amber-50' : 'bg-emerald-50'}`}
              >
                <span class="text-7xl" aria-hidden="true">
                  {pet.species.toLowerCase().includes('cat')
                    ? '🐱'
                    : pet.species.toLowerCase().includes('dog')
                      ? '🐕'
                      : '🐾'}
                </span>
              </div>
              <div class="p-5">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <h3 class="text-xl font-bold">{pet.name}</h3>
                    <p class="mt-1 text-sm text-stone-500">{pet.species}</p>
                  </div>
                  <span
                    class={`rounded-full px-3 py-1 text-xs font-bold ${pet.adopted ? 'bg-stone-100 text-stone-600' : 'bg-emerald-100 text-emerald-800'}`}
                  >
                    {pet.adopted ? 'Adopted' : 'Looking for a home'}
                  </span>
                </div>
                <div class="mt-5 flex gap-2">
                  <button
                    class="btn-secondary"
                    onClick={() => {
                      editing.value = pet
                      error.value = ''
                    }}
                  >
                    Edit
                  </button>
                  <button class="btn-danger" onClick={() => deletePet(pet)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
</script>
<template><component :is="render" /></template>
<style scoped></style>
