<script setup>
defineProps({ modelValue: Boolean, title: { type: String, default: '' }, theme: { type: String, default: 'light' } })
defineEmits(['update:modelValue'])
</script>
<template>
  <Teleport to="body"><div v-if="modelValue" class="overlay" @click.self="$emit('update:modelValue', false)" @keydown.esc="$emit('update:modelValue', false)">
    <section class="modal" :class="{ 'modal-dark': theme === 'dark' }" role="dialog" aria-modal="true" :aria-label="title">
      <button class="close" aria-label="Close" @click="$emit('update:modelValue', false)">×</button>
      <h2 v-if="title" class="serif">{{ title }}</h2>
      <div class="modal-body"><slot /></div>
      <div v-if="$slots.footer" class="modal-footer"><slot name="footer" /></div>
    </section>
  </div></Teleport>
</template>
<style scoped>
.overlay{position:fixed;inset:0;background:#17171199;z-index:20;display:grid;place-items:center;padding:18px}.modal{position:relative;background:white;width:min(620px,100%);padding:30px 36px 24px;max-height:86vh;display:flex;flex-direction:column;overflow:hidden}.modal h2{font-size:27px;margin:0 0 20px;flex:none}.modal-body{min-height:0;overflow-y:auto;padding-right:4px}.modal-footer{flex:none;margin:18px -36px -24px;padding:14px 36px 24px;border-top:1px solid #e8e7e1;background:white}.close{position:absolute;right:16px;top:12px;border:0;background:none;font-size:25px;z-index:2}
.modal-dark{background:#252621;color:#f2f1e9}.modal-dark .close{color:inherit}
.modal-dark .modal-footer{background:#252621;border-top-color:#44463d}
</style>
