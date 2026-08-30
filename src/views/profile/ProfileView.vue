<template>
  <AppLayout>
    <div class="form-page">
      <div class="form-card">

        <span class="eyebrow">
          Conta
        </span>

        <h2>
          Meu perfil
        </h2>

        <p>
          Dados da conta atualmente
          conectada.
        </p>

        <div class="profile-avatar">
          {{
            auth.user?.name
              ? auth.user.name.charAt(0).toUpperCase()
              : '?'
          }}
        </div>

        <div class="profile-data">

          <div>
            <small>
              Nome
            </small>

            <strong>
              {{ auth.user?.name || 'Nome não informado' }}
            </strong>
          </div>

          <div>
            <small>
              E-mail
            </small>

            <strong>
              {{ auth.user?.email || 'E-mail não informado' }}
            </strong>
          </div>

        </div>

      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import AppLayout from '../../layouts/AppLayout.vue'

import {
  useAuthStore,
} from '../../stores/auth'

const auth = useAuthStore()
</script>