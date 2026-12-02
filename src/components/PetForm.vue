<script setup lang="tsx">
import { ref } from 'vue'
import type { Pet } from '../types'
const props = defineProps<{ pet?: Pet; saving: boolean }>()
const emit = defineEmits<{ save: [pet: Omit<Pet, 'id'>]; cancel: [] }>()
const name = ref(props.pet?.name ?? '')
const species = ref(props.pet?.species ?? '')
const adopted = ref(props.pet?.adopted ?? false)
function submit(event: Event) {
  event.preventDefault()
  emit('save', {
    name: name.value,
    species: species.value,
    adopted: adopted.value,
  })
}
function render() {
  return (
    <form class="grid gap-4" onSubmit={submit}>
      <label class="grid gap-1.5 text-sm font-semibold">
        Pet name
        <input
          class="input"
          required
          minlength="1"
          value={name.value}
          onInput={(e) => (name.value = (e.target as HTMLInputElement).value)}
        />
      </label>
      <label class="grid gap-1.5 text-sm font-semibold">
        Species
        <input
          class="input"
          required
          minlength="1"
          value={species.value}
          onInput={(e) =>
            (species.value = (e.target as HTMLInputElement).value)
          }
        />
      </label>
      <label class="flex items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          class="size-4 accent-emerald-700"
          checked={adopted.value}
          onChange={(e) =>
            (adopted.value = (e.target as HTMLInputElement).checked)
          }
        />{' '}
        This pet has been adopted
      </label>
      <div class="flex gap-3">
        <button class="btn-primary" disabled={props.saving}>
          {props.saving ? 'Saving…' : props.pet ? 'Save changes' : 'Add pet'}
        </button>
        <button
          type="button"
          class="btn-secondary"
          onClick={() => emit('cancel')}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
</script>
<template><component :is="render" /></template>
<style scoped></style>
