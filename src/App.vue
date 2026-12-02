<script setup lang="tsx">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { apiRequest, clearToken, getToken, getTokenRole } from './api'
const router = useRouter()
const loggedIn = ref(Boolean(getToken()))
const role = ref(getTokenRole())
const busy = ref(false)
const message = ref('')
const isAuthenticated = computed(() => loggedIn.value)
function syncSession() {
  loggedIn.value = Boolean(getToken())
  role.value = getTokenRole()
}
onMounted(() => window.addEventListener('pets-session-changed', syncSession))
onUnmounted(() =>
  window.removeEventListener('pets-session-changed', syncSession),
)
async function logout() {
  busy.value = true
  try {
    await apiRequest('/auth/logout', { method: 'POST' })
  } catch (error) {
    message.value =
      error instanceof Error ? error.message : 'Could not log out.'
  } finally {
    clearToken()
    loggedIn.value = false
    role.value = null
    busy.value = false
    await router.push('/')
  }
}
function render() {
  return (
    <div class="min-h-screen bg-stone-50 text-stone-900">
      <header class="border-b border-stone-200 bg-white">
        <div class="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <RouterLink
            to="/"
            class="flex items-center gap-3 font-bold tracking-tight"
          >
            <span class="grid size-10 place-items-center rounded-2xl bg-emerald-700 text-xl text-white">
              🐾
            </span>
            <span>
              PETS <span class="font-normal text-stone-500">Rescue</span>
            </span>
          </RouterLink>
          <nav
            class="flex items-center gap-2 text-sm font-semibold"
            aria-label="Main navigation"
          >
            <RouterLink
              to="/"
              class="rounded-full px-4 py-2 hover:bg-stone-100"
            >
              Find pets
            </RouterLink>
            {isAuthenticated.value ? (
              <>
                <RouterLink
                  to="/profile"
                  class="rounded-full px-4 py-2 hover:bg-stone-100"
                >
                  My profile
                </RouterLink>
                {role.value === 'admin' && (
                  <RouterLink
                    to="/admin/sponsors"
                    class="rounded-full px-4 py-2 hover:bg-stone-100"
                  >
                    Sponsors
                  </RouterLink>
                )}
                <button
                  class="rounded-full bg-stone-900 px-4 py-2 text-white hover:bg-stone-700 disabled:opacity-50"
                  disabled={busy.value}
                  onClick={logout}
                >
                  {busy.value ? 'Signing out…' : 'Log out'}
                </button>
              </>
            ) : (
              <>
                <RouterLink
                  to="/login"
                  class="rounded-full px-4 py-2 hover:bg-stone-100"
                >
                  Log in
                </RouterLink>
                <RouterLink
                  to="/register"
                  class="rounded-full bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800"
                >
                  Become a sponsor
                </RouterLink>
              </>
            )}
          </nav>
        </div>
      </header>
      {message.value && (
        <p
          role="alert"
          class="mx-auto mt-4 max-w-6xl rounded-xl bg-rose-50 p-3 text-rose-800"
        >
          {message.value}
        </p>
      )}
      <RouterView />
      <footer class="mt-16 border-t border-stone-200 bg-white py-8 text-center text-sm text-stone-500">
        PETS Rescue · Give every pet a safe home.
      </footer>
    </div>
  )
}
</script>
<template><component :is="render" /></template>
<style scoped></style>
