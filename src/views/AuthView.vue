<script setup lang="tsx">
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { apiRequest, saveToken } from '../api'
import type { Sponsor } from '../types'
const props = defineProps<{ mode: 'login' | 'register' }>()
const router = useRouter()
const name = ref('')
const email = ref('')
const password = ref('')
const city = ref('')
const newsletterSubscribed = ref(false)
const loading = ref(false)
const error = ref('')
const isRegister = computed(() => props.mode === 'register')
async function submit(event: Event) {
  event.preventDefault()
  loading.value = true
  error.value = ''
  try {
    if (isRegister.value) {
      await apiRequest<Sponsor>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: name.value,
          email: email.value,
          password: password.value,
          city: city.value,
          newsletterSubscribed: newsletterSubscribed.value,
        }),
      })
    }
    const result = await apiRequest<{ token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.value, password: password.value }),
    })
    saveToken(result.token)
    await router.push('/profile')
  } catch (e) {
    error.value =
      e instanceof Error ? e.message : 'Could not complete your request.'
  } finally {
    loading.value = false
  }
}
function render() {
  return (
    <main class="mx-auto max-w-6xl px-5 py-12">
      <div class="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm md:grid-cols-2">
        <aside class="flex flex-col justify-between bg-emerald-900 p-8 text-white md:p-10">
          <div>
            <p class="eyebrow text-emerald-200">PETS Rescue</p>
            <h1 class="mt-3 text-3xl font-bold">
              {isRegister.value ? 'Help make a difference.' : 'Welcome back.'}
            </h1>
            <p class="mt-4 leading-7 text-emerald-100">
              {isRegister.value
                ? 'Create a sponsor account to stay connected with the pets and the people who care for them.'
                : 'Sign in to view and update your sponsor profile.'}
            </p>
          </div>
          <span class="mt-10 text-7xl" aria-hidden="true">
            🐾
          </span>
        </aside>
        <section class="p-7 md:p-10">
          <h2 class="text-2xl font-bold">
            {isRegister.value ? 'Become a sponsor' : 'Log in'}
          </h2>
          <p class="mt-2 text-sm text-stone-500">
            {isRegister.value
              ? 'Fields marked required must be completed.'
              : 'Enter the email and password you registered with.'}
          </p>
          {error.value && (
            <p
              role="alert"
              class="mt-5 rounded-xl bg-rose-50 p-3 text-sm whitespace-pre-line text-rose-800"
            >
              {error.value}
            </p>
          )}
          <form class="mt-6 grid gap-4" onSubmit={submit}>
            {isRegister.value && (
              <label class="grid gap-1.5 text-sm font-semibold">
                Name
                <input
                  class="input"
                  autocomplete="name"
                  required
                  minlength="1"
                  value={name.value}
                  onInput={(e) =>
                    (name.value = (e.target as HTMLInputElement).value)
                  }
                />
              </label>
            )}
            <label class="grid gap-1.5 text-sm font-semibold">
              Email
              <input
                class="input"
                type="email"
                autocomplete="email"
                required
                value={email.value}
                onInput={(e) =>
                  (email.value = (e.target as HTMLInputElement).value)
                }
              />
            </label>
            <label class="grid gap-1.5 text-sm font-semibold">
              Password
              <input
                class="input"
                type="password"
                autocomplete={
                  isRegister.value ? 'new-password' : 'current-password'
                }
                required
                minlength={isRegister.value ? 8 : 1}
                value={password.value}
                onInput={(e) =>
                  (password.value = (e.target as HTMLInputElement).value)
                }
              />
              {isRegister.value && (
                <span class="font-normal text-stone-500">
                  Use at least 8 characters.
                </span>
              )}
            </label>
            {isRegister.value && (
              <>
                <label class="grid gap-1.5 text-sm font-semibold">
                  City
                  <input
                    class="input"
                    required
                    minlength="1"
                    value={city.value}
                    onInput={(e) =>
                      (city.value = (e.target as HTMLInputElement).value)
                    }
                  />
                </label>
                <label class="flex items-center gap-3 text-sm">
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
                  Email me occasional rescue updates
                </label>
              </>
            )}
            <button
              class="btn-primary mt-2 w-full justify-center"
              disabled={loading.value}
            >
              {loading.value
                ? 'Please wait…'
                : isRegister.value
                  ? 'Create sponsor account'
                  : 'Log in'}
            </button>
          </form>
          <p class="mt-6 text-sm text-stone-600">
            {isRegister.value
              ? 'Already have an account?'
              : 'New to PETS Rescue?'}{' '}
            <RouterLink
              class="font-semibold text-emerald-800 underline"
              to={isRegister.value ? '/login' : '/register'}
            >
              {isRegister.value ? 'Log in' : 'Become a sponsor'}
            </RouterLink>
          </p>
        </section>
      </div>
    </main>
  )
}
</script>
<template><component :is="render" /></template>
<style scoped></style>
