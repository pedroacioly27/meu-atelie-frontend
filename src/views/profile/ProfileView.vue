
<template>
  <AppLayout>
    <div class="profile-page">
      <div class="profile-card">
        <div class="profile-heading">
          <div>
            <span class="eyebrow">MINHA CONTA</span>
            <h2>Meu perfil</h2>
            <p>
              Consulte os dados da sua conta no Meu Ateliê.
            </p>
          </div>

          <div class="heading-icon">♡</div>
        </div>

        <div class="profile-user">
          <div class="profile-avatar">
            {{
              auth.user?.name
                ? auth.user.name.charAt(0).toUpperCase()
                : '?'
            }}
          </div>

          <div class="profile-user-info">
            <strong>
              {{ auth.user?.name || 'Nome não informado' }}
            </strong>

            <span>Minha conta</span>
          </div>
        </div>

        <div class="profile-divider"></div>

        <div class="profile-data">
          <div class="data-item">
            <div class="data-icon">♡</div>

            <div class="data-content">
              <small>Nome completo</small>
              <strong>
                {{ auth.user?.name || 'Nome não informado' }}
              </strong>
            </div>
          </div>

          <div class="data-item">
            <div class="data-icon">@</div>

            <div class="data-content">
              <small>Endereço de e-mail</small>
              <strong>
                {{ auth.user?.email || 'E-mail não informado' }}
              </strong>
            </div>
          </div>
        </div>

        <div class="profile-footer">
          <span class="footer-icon">✿</span>
          <p>
            Seus dados de acesso estão reunidos aqui para
            facilitar a consulta da sua conta.
          </p>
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

<style scoped>
.profile-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 12px 0 40px;
}

.profile-card {
  padding: 30px;
  background: var(--color-cream);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(112, 77, 76, 0.04);
}

.profile-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 28px;
}

.eyebrow {
  display: block;
  color: var(--color-pink-dark);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.3px;
}

.profile-heading h2 {
  margin: 7px 0;
  color: var(--color-brown);
  font-size: 25px;
  font-weight: 700;
}

.profile-heading p {
  margin: 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.6;
}

.heading-icon {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  background: var(--color-pink-soft);
  color: var(--color-pink-dark);
  font-size: 27px;
}

.profile-user {
  display: flex;
  align-items: center;
  gap: 17px;
  padding: 20px;
  border-radius: 15px;
  background: var(--color-pink-bg);
}

.profile-avatar {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid #fff;
  border-radius: 50%;
  background: var(--color-pink);
  color: #fff;
  font-size: 27px;
  font-weight: 700;
  box-shadow: 0 3px 10px rgba(112, 77, 76, 0.08);
}

.profile-user-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.profile-user-info strong {
  color: var(--color-brown);
  font-size: 16px;
}

.profile-user-info span {
  color: var(--color-muted);
  font-size: 12px;
}

.profile-divider {
  height: 1px;
  margin: 26px 0;
  background: var(--color-border);
}

.profile-data {
  display: grid;
  gap: 14px;
}

.data-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 17px;
  border: 1px solid var(--color-border);
  border-radius: 13px;
  background: #fffafb;
}

.data-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: var(--color-pink-soft);
  color: var(--color-pink-dark);
  font-size: 19px;
  font-weight: 600;
}

.data-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.data-content small {
  color: var(--color-muted);
  font-size: 11px;
}

.data-content strong {
  color: var(--color-brown);
  font-size: 14px;
  overflow-wrap: anywhere;
}

.profile-footer {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-top: 25px;
  padding: 15px 17px;
  border-radius: 12px;
  background: var(--color-pink-soft);
}

.footer-icon {
  flex-shrink: 0;
  color: var(--color-pink-dark);
  font-size: 21px;
}

.profile-footer p {
  margin: 0;
  color: var(--color-brown-light);
  font-size: 12px;
  line-height: 1.6;
}

@media (max-width: 600px) {
  .profile-page {
    padding-top: 4px;
  }

  .profile-card {
    padding: 20px 16px;
    border-radius: 16px;
  }

  .profile-heading h2 {
    font-size: 22px;
  }

  .profile-user {
    padding: 15px;
  }

  .profile-avatar {
    width: 56px;
    height: 56px;
    font-size: 23px;
  }

  .data-item {
    padding: 14px 12px;
  }
}
</style>
