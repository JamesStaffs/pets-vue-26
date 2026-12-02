<script setup lang="tsx">
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { apiRequest, getToken } from '../api'
import type { Sponsor } from '../types'
const router = useRouter()
const sponsor = ref<Sponsor | null>(null)
const name = ref('')
const email = ref('')
const city = ref('')
const newsletterSubscribed = ref(false)
const editing = ref(false)
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const notice = ref('')
async function loadProfile() {
  if (!getToken()) {
    await router.replace('/login')
    return
  }
  loading.value = true
  error.value = ''
  try {
    sponsor.value = await apiRequest<Sponsor>('/sponsors/me')
    name.value = sponsor.value.name
    email.value = sponsor.value.email
    city.value = sponsor.value.sponsorProfile.city
    newsletterSubscribed.value =
      sponsor.value.sponsorProfile.newsletterSubscribed
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not load profile.'
    if (!getToken()) await router.replace('/login')
  } finally {
    loading.value = false
  }
}
async function saveProfile(event: Event) {
  event.preventDefault()
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    sponsor.value = await apiRequest<Sponsor>('/sponsors/me', {
      method: 'PATCH',
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        city: city.value,
        newsletterSubscribed: newsletterSubscribed.value,
      }),
    })
    editing.value = false
    notice.value = 'Your profile has been updated.'
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not save profile.'
  } finally {
    saving.value = false
  }
}
function cancel() {
  if (sponsor.value) {
    name.value = sponsor.value.name
    email.value = sponsor.value.email
    city.value = sponsor.value.sponsorProfile.city
    newsletterSubscribed.value =
      sponsor.value.sponsorProfile.newsletterSubscribed
  }
  editing.value = false
  error.value = ''
}
onMounted(loadProfile)
function render() {
  return (
    <main class="mx-auto max-w-4xl px-5 py-12">
      <div class="mb-8">
        <p class="eyebrow">Sponsor account</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight">My profile</h1>
        <p class="mt-2 text-stone-600">
          View and update the details connected to your sponsor account.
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
        <p class="py-10 text-center text-stone-500">Loading your profile…</p>
      ) : (
        sponsor.value && (
          <section class="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm md:p-9">
            <div class="mb-7 flex items-center justify-between">
              <div class="flex items-center gap-4">
                <span class="grid size-14 place-items-center rounded-2xl bg-emerald-100 text-2xl">
                  👤
                </span>
                <div>
                  <h2 class="text-xl font-bold">{sponsor.value.name}</h2>
                  <p class="text-sm text-stone-500">Sponsor account</p>
                </div>
              </div>
              {!editing.value && (
                <button
                  class="btn-secondary"
                  onClick={() => (editing.value = true)}
                >
                  Edit profile
                </button>
              )}
            </div>
            {editing.value ? (
              <form class="grid gap-5 md:grid-cols-2" onSubmit={saveProfile}>
                <label class="grid gap-1.5 text-sm font-semibold">
                  Name
                  <input
                    class="input"
                    required
                    value={name.value}
                    onInput={(e) =>
                      (name.value = (e.target as HTMLInputElement).value)
                    }
                  />
                </label>
                <label class="grid gap-1.5 text-sm font-semibold">
                  Email
                  <input
                    class="input"
                    type="email"
                    required
                    value={email.value}
                    onInput={(e) =>
                      (email.value = (e.target as HTMLInputElement).value)
                    }
                  />
                </label>
                <label class="grid gap-1.5 text-sm font-semibold">
                  City
                  <input
                    class="input"
                    required
                    value={city.value}
                    onInput={(e) =>
                      (city.value = (e.target as HTMLInputElement).value)
                    }
                  />
                </label>
                <label class="flex items-center gap-3 self-end pb-3 text-sm">
                  <input
                    type="checkbox"
                    class="size-4 accent-emerald-700"
                    checked={newsletterSubscribed.value}
                    onChange={(e) =>
                      (newsletterSubscribed.value = (
                        e.target as HTMLInputElement
                      ).checked)
                    }
                  />{' '}
                  Receive rescue updates
                </label>
                <div class="flex gap-3 md:col-span-2">
                  <button class="btn-primary" disabled={saving.value}>
                    {saving.value ? 'Saving…' : 'Save profile'}
                  </button>
                  <button type="button" class="btn-secondary" onClick={cancel}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <dl class="grid gap-5 border-t border-stone-100 pt-6 sm:grid-cols-2">
                <div>
                  <dt class="text-sm text-stone-500">Email</dt>
                  <dd class="mt-1 font-semibold">{sponsor.value.email}</dd>
                </div>
                <div>
                  <dt class="text-sm text-stone-500">City</dt>
                  <dd class="mt-1 font-semibold">
                    {sponsor.value.sponsorProfile.city}
                  </dd>
                </div>
                <div>
                  <dt class="text-sm text-stone-500">Newsletter</dt>
                  <dd class="mt-1 font-semibold">
                    {sponsor.value.sponsorProfile.newsletterSubscribed
                      ? 'Subscribed'
                      : 'Not subscribed'}
                  </dd>
                </div>
                <div>
                  <dt class="text-sm text-stone-500">Sponsor ID</dt>
                  <dd class="mt-1 font-semibold">{sponsor.value.id}</dd>
                </div>
              </dl>
            )}
          </section>
        )
      )}
      <p class="mt-6 text-sm text-stone-500">
        <RouterLink to="/" class="font-semibold text-emerald-800 underline">
          Browse pets
        </RouterLink>
      </p>
    </main>
  )
}
</script>
<template><component :is="render" /></template>
<style scoped></style>
