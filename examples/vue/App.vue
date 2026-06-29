<script setup lang="ts">
import { ref } from 'vue'
import { vueBridge as BridgeCLI } from '@blcklab/bridge'

const open = ref(false)
const commands = [{ name: 'greet', description: 'Say hello', action: () => 'Hello Vue!' }]
</script>

<template>
  <button @click="open = true">Open Bridge</button>
  <BridgeCLI v-model:open="open" :commands="commands"
    caret-color="#22d3ee" />
</template>
