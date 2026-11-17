
<template>
  <AppLayout>
    <div class="profile-page">
      <div class="profile-card">
        <header class="profile-heading">
          <div>
            <span class="eyebrow">MINHA CONTA</span>
            <h2>Meu perfil</h2>
            <p>
              Consulte os dados da sua conta no Meu Ateliê.
            </p>
          </div>

          <div class="heading-icon">
            ♡
          </div>
        </header>

        <section class="profile-user">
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

            <span>
              Minha conta
            </span>
          </div>

          <div class="account-badge">
            <span class="status-dot"></span>
            Conta ativa
          </div>
        </section>

        <div class="section-heading">
          <span class="eyebrow">INFORMAÇÕES</span>
          <h3>Dados da conta</h3>
        </div>

        <div class="profile-data">
          <div class="data-item">
            <div class="data-icon">
              ♡
            </div>

            <div class="data-content">
              <small>Nome completo</small>
              <strong>
                {{ auth.user?.name || 'Nome não informado' }}
              </strong>
            </div>
          </div>

          <div class="data-item">
            <div class="data-icon email-icon">
              @
            </div>

            <div class="data-content">
              <small>Endereço de e-mail</small>
              <strong>
                {{ auth.user?.email || 'E-mail não informado' }}
              </strong>
            </div>
          </div>
        </div>

        <footer class="profile-footer">
          <div class="footer-icon">
            ✿
          </div>

          <div>
            <strong>Seus dados em um só lugar</strong>
            <p>
              Seus dados de acesso estão reunidos aqui para
              facilitar a consulta da sua conta.
            </p>
          </div>
        </footer>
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
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 12px 0 40px;
}

.profile-card {
  padding: 30px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 20px;
  background: var(--surface, #fff);
  box-shadow: 0 4px 16px rgba(112, 77, 76, 0.045);
}

/* Cabeçalho */

.profile-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.eyebrow {
  display: block;
  margin-bottom: 6px;
  color: var(--pink-dark, #bd718e);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
}

.profile-heading h2 {
  margin: 0 0 7px;
  color: var(--text, #59434c);
  font-size: 25px;
  font-weight: 750;
}

.profile-heading p {
  margin: 0;
  color: var(--text-muted, #927d85);
  font-size: 13px;
  line-height: 1.6;
}

.heading-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 54px;
  height: 54px;
  border-radius: 17px;
  background: var(--pink-light, #fbe5ed);
  color: var(--pink-dark, #bd718e);
  font-size: 30px;
}

/* Identificação da conta */

.profile-user {
  display: flex;
  align-items: center;
  gap: 17px;
  padding: 21px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 17px;
  background: var(--pink-bg, #fff8fa);
}

.profile-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 66px;
  height: 66px;
  border: 3px solid #fff;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    var(--pink, #df9bb4),
    var(--pink-dark, #bd718e)
  );
  color: #fff;
  font-size: 27px;
  font-weight: 750;
  box-shadow: 0 3px 10px rgba(189, 113, 142, 0.17);
}

.profile-user-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.profile-user-info strong {
  color: var(--text, #59434c);
  font-size: 16px;
  font-weight: 750;
  overflow-wrap: anywhere;
}

.profile-user-info span {
  color: var(--text-muted, #927d85);
  font-size: 12px;
}

.account-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 11px;
  border: 1px solid #d9eee4;
  border-radius: 20px;
  background: #f0faf4;
  color: #54866b;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #70b78d;
}

/* Informações */

.section-heading {
  margin: 29px 0 16px;
}

.section-heading .eyebrow {
  margin-bottom: 5px;
}

.section-heading h3 {
  margin: 0;
  color: var(--text, #59434c);
  font-size: 17px;
  font-weight: 750;
}

.profile-data {
  display: grid;
  gap: 12px;
}

.data-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 17px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 14px;
  background: var(--surface, #fff);
  transition: border-color 0.2s, background 0.2s;
}

.data-item:hover {
  border-color: var(--pink, #df9bb4);
  background: var(--pink-bg, #fff8fa);
}

.data-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--pink-light, #fbe5ed);
  color: var(--pink-dark, #bd718e);
  font-size: 21px;
  font-weight: 650;
}

.email-icon {
  font-size: 19px;
}

.data-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.data-content small {
  color: var(--text-muted, #927d85);
  font-size: 11px;
}

.data-content strong {
  color: var(--text, #59434c);
  font-size: 14px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

/* Rodapé */

.profile-footer {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-top: 26px;
  padding: 17px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 15px;
  background: var(--pink-bg, #fff8fa);
}

.footer-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--pink-light, #fbe5ed);
  color: var(--pink-dark, #bd718e);
  font-size: 22px;
}

.profile-footer strong {
  display: block;
  margin-bottom: 5px;
  color: var(--text, #59434c);
  font-size: 12px;
  font-weight: 750;
}

.profile-footer p {
  margin: 0;
  color: var(--text-muted, #927d85);
  font-size: 12px;
  line-height: 1.6;
}

/* Responsividade */

@media (max-width: 600px) {
  .profile-page {
    padding-top: 4px;
  }

  .profile-card {
    padding: 21px 16px;
    border-radius: 17px;
  }

  .profile-heading h2 {
    font-size: 22px;
  }

  .heading-icon {
    width: 47px;
    height: 47px;
    border-radius: 14px;
    font-size: 26px;
  }

  .profile-user {
    flex-wrap: wrap;
    gap: 13px;
    padding: 16px;
  }

  .profile-avatar {
    width: 56px;
    height: 56px;
    font-size: 23px;
  }

  .profile-user-info {
    flex-basis: calc(100% - 75px);
  }

  .account-badge {
    margin-left: 69px;
  }

  .data-item {
    padding: 14px 12px;
  }

  .profile-footer {
    align-items: flex-start;
    padding: 14px;
  }
}
</style>
