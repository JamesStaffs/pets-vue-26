<script setup lang="tsx">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { apiRequest } from '../api'
import type { Sponsor } from '../types'

const sponsors = ref<Sponsor[]>([])
const loading = ref(true)
const error = ref('')
const notice = ref('')
const deletingId = ref<number | null>(null)

async function loadSponsors() {
  loading.value = true
  error.value = ''
  try {
    sponsors.value = await apiRequest<Sponsor[]>('/sponsors')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not load sponsors.'
  } finally {
    loading.value = false
  }
}

async function deleteSponsor(sponsor: Sponsor) {
  if (
    !window.confirm(
      `Delete ${sponsor.name}'s sponsor account? This cannot be undone.`,
    )
  )
    return
  deletingId.value = sponsor.id
  error.value = ''
  notice.value = ''
  try {
    await apiRequest<void>(`/sponsors/${sponsor.id}`, { method: 'DELETE' })
    sponsors.value = sponsors.value.filter((item) => item.id !== sponsor.id)
    notice.value = `${sponsor.name}'s sponsor account was deleted.`
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not delete sponsor.'
  } finally {
    deletingId.value = null
  }
}

onMounted(loadSponsors)

function render() {
  return (
    <main class="mx-auto max-w-6xl px-5 py-12">
      <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="eyebrow">Administration</p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight">Sponsors</h1>
          <p class="mt-2 text-stone-600">
            Review sponsor accounts and remove an account when necessary.
          </p>
        </div>
        <RouterLink to="/" class="btn-secondary">
          Back to pets
        </RouterLink>
      </div>
      <div class="callout mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <strong>Admin page</strong>
        <p class="mt-1">
          Deleting a sponsor permanently removes their account and profile.
        </p>
      </div>
      {error.value && (
        <p
          role="alert"
          class="mb-4 rounded-xl bg-rose-50 p-3 whitespace-pre-line text-rose-800"
        >
          {error.value}
        </p>
      )}
      {notice.value && (
        <p
          role="status"
          class="mb-4 rounded-xl bg-emerald-50 p-3 text-emerald-900"
        >
          {notice.value}
        </p>
      )}
      {loading.value ? (
        <p class="py-12 text-center text-stone-500">Loading sponsors…</p>
      ) : sponsors.value.length === 0 ? (
        <div class="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-stone-600">
          There are no sponsor accounts to show.
        </div>
      ) : (
        <div class="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table class="w-full min-w-[650px] text-left text-sm">
            <thead class="bg-stone-50 text-stone-600">
              <tr>
                <th class="px-5 py-4 font-semibold">Sponsor</th>
                <th class="px-5 py-4 font-semibold">Email</th>
                <th class="px-5 py-4 font-semibold">City</th>
                <th class="px-5 py-4 font-semibold">Newsletter</th>
                <th class="px-5 py-4">
                  <span class="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100">
              {sponsors.value.map((sponsor) => (
                <tr key={sponsor.id}>
                  <td class="px-5 py-4 font-semibold">{sponsor.name}</td>
                  <td class="px-5 py-4">{sponsor.email}</td>
                  <td class="px-5 py-4">{sponsor.sponsorProfile.city}</td>
                  <td class="px-5 py-4">
                    {sponsor.sponsorProfile.newsletterSubscribed
                      ? 'Subscribed'
                      : 'Not subscribed'}
                  </td>
                  <td class="px-5 py-4 text-right">
                    <button
                      class="btn-danger"
                      disabled={deletingId.value === sponsor.id}
                      onClick={() => deleteSponsor(sponsor)}
                    >
                      {deletingId.value === sponsor.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
</script>
<template><component :is="render" /></template>
<style scoped></style>
