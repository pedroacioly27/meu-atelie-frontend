
<template>
  <AppLayout>
    <div class="search-page">
      <RouterLink to="/orders" class="back">
        <span class="back-icon">←</span>
        Voltar para encomendas
      </RouterLink>

      <header class="page-heading">
        <div class="heading-icon">
          <span>♡</span>
        </div>

        <div class="heading-content">
          <span class="eyebrow">CONSULTA</span>
          <h2>Pesquisar peças</h2>
          <p>
            Encontre modelos e consulte as medidas utilizadas
            anteriormente em suas encomendas.
          </p>
        </div>
      </header>

      <form class="search-form" @submit.prevent="search">
        <div class="search-input-wrapper">
          <span class="search-icon">⌕</span>

          <input
            v-model="pieceName"
            type="text"
            placeholder="Digite o nome da peça. Ex.: Leão"
          />
        </div>

        <button
          type="submit"
          class="primary"
          :disabled="loading || !pieceName.trim()"
        >
          <span v-if="!loading">Pesquisar</span>
          <span v-else>Pesquisando...</span>
        </button>
      </form>

      <div
        v-if="searched && !loading && !pieces.length"
        class="empty-state"
      >
        <div class="empty-icon">♡</div>
        <h3>Nenhuma peça encontrada</h3>
        <p>
          Não encontramos resultados para essa pesquisa.
          Tente buscar por outro nome.
        </p>
      </div>

      <section v-if="pieces.length" class="results">
        <div class="section-heading">
          <div>
            <span class="eyebrow">RESULTADOS</span>
            <h3>Peças encontradas</h3>
          </div>

          <span class="results-count">
            {{ pieces.length }}
            {{ pieces.length === 1 ? "peça" : "peças" }}
          </span>
        </div>

        <RouterLink
          v-for="piece in pieces"
          :key="piece.id"
          :to="`/orders/${piece.order?.id}`"
          class="piece-card"
        >
          <div class="piece-header">
            <div class="piece-title">
              <span class="piece-number">
                Peça #{{ piece.id }}
              </span>

              <h3>{{ piece.name }}</h3>
            </div>

            <div class="client">
              <span>Cliente</span>
              <strong>
                {{ piece.order?.clientName ?? "Não informado" }}
              </strong>
            </div>
          </div>

          <div class="parts">
            <div class="parts-heading">
              <span>Medidas da peça</span>

              <span v-if="piece.parts?.length" class="parts-count">
                {{ piece.parts.length }}
                {{ piece.parts.length === 1 ? "parte" : "partes" }}
              </span>
            </div>

            <div v-if="piece.parts?.length" class="parts-list">
              <div
                v-for="part in piece.parts"
                :key="part.id"
                class="part-item"
              >
                <span class="part-name">
                  <span class="part-dot"></span>
                  {{ part.name }}
                </span>

                <strong>{{ part.weight }}g</strong>
              </div>
            </div>

            <div v-else class="no-parts">
              Nenhuma parte cadastrada nesta peça.
            </div>
          </div>

          <div class="card-footer">
            <span>Ver encomenda</span>
            <span class="card-arrow">→</span>
          </div>
        </RouterLink>
      </section>

      <div
        v-if="!searched && !pieces.length"
        class="search-hint"
      >
        <div class="hint-icon">♡</div>

        <div>
          <strong>Seu histórico de medidas</strong>
          <p>
            Pesquise pelo nome de uma peça para encontrar
            medidas que você já utilizou em outras encomendas.
          </p>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";

import AppLayout from "../../layouts/AppLayout.vue";
import { searchPieces } from "../../services/pieces.service";
import type { Piece } from "../../types";

const pieceName = ref("");
const pieces = ref<Piece[]>([]);
const loading = ref(false);
const searched = ref(false);

async function search() {
  const name = pieceName.value.trim();

  if (!name) {
    pieces.value = [];
    searched.value = false;
    return;
  }

  loading.value = true;

  try {
    pieces.value = await searchPieces(name);
    searched.value = true;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.search-page {
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding-bottom: 36px;
}

/* Voltar */

.back {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--text-muted, #927d85);
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  transition: color 0.2s;
}

.back:hover {
  color: var(--pink-dark, #bd718e);
}

.back-icon {
  font-size: 19px;
  line-height: 1;
}

/* Cabeçalho */

.page-heading {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 30px 0 28px;
}

.heading-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 58px;
  height: 58px;
  border-radius: 19px;
  background: var(--pink-light, #fbe5ed);
  color: var(--pink-dark, #bd718e);
  font-size: 31px;
}

.heading-content {
  min-width: 0;
}

.eyebrow {
  display: block;
  margin-bottom: 5px;
  color: var(--pink-dark, #bd718e);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
}

.page-heading h2 {
  margin: 0 0 6px;
  color: var(--text, #59434c);
  font-size: 25px;
  font-weight: 750;
}

.page-heading p {
  margin: 0;
  color: var(--text-muted, #927d85);
  font-size: 13px;
  line-height: 1.6;
}

/* Pesquisa */

.search-form {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 30px;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  top: 50%;
  left: 16px;
  transform: translateY(-50%);
  color: var(--pink-dark, #bd718e);
  font-size: 25px;
  pointer-events: none;
}

.search-form input {
  width: 100%;
  height: 49px;
  padding: 0 16px 0 46px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 13px;
  outline: none;
  background: var(--surface, #fff);
  color: var(--text, #59434c);
  font: inherit;
  font-size: 13px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-form input::placeholder {
  color: #b9a5ac;
}

.search-form input:focus {
  border-color: var(--pink, #df9bb4);
  box-shadow: 0 0 0 4px rgba(223, 155, 180, 0.13);
}

.primary {
  min-width: 135px;
  height: 49px;
  padding: 0 22px;
  border: none;
  border-radius: 13px;
  background: linear-gradient(
    135deg,
    var(--pink, #df9bb4),
    var(--pink-dark, #bd718e)
  );
  color: white;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(189, 113, 142, 0.17);
  transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
}

.primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(189, 113, 142, 0.24);
}

.primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  box-shadow: none;
}

/* Resultados */

.results {
  display: grid;
  gap: 15px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 3px;
}

.section-heading h3 {
  margin: 0;
  color: var(--text, #59434c);
  font-size: 18px;
  font-weight: 750;
}

.results-count {
  padding: 7px 13px;
  border-radius: 20px;
  background: var(--pink-light, #fbe5ed);
  color: var(--pink-dark, #bd718e);
  font-size: 12px;
  font-weight: 750;
  white-space: nowrap;
}

/* Cartão da peça */

.piece-card {
  display: block;
  padding: 21px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 17px;
  background: var(--surface, #fff);
  color: inherit;
  text-decoration: none;
  box-shadow: 0 3px 12px rgba(112, 77, 76, 0.035);
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
}

.piece-card:hover {
  transform: translateY(-2px);
  border-color: var(--pink, #df9bb4);
  box-shadow: 0 7px 20px rgba(112, 77, 76, 0.08);
}

.piece-card:focus-visible {
  outline: 2px solid var(--pink-dark, #bd718e);
  outline-offset: 3px;
}

.piece-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 17px;
  border-bottom: 1px solid var(--border, #f0dce4);
}

.piece-title {
  min-width: 0;
}

.piece-number {
  color: var(--pink-dark, #bd718e);
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.4px;
}

.piece-title h3 {
  margin: 5px 0 0;
  color: var(--text, #59434c);
  font-size: 19px;
  font-weight: 750;
  overflow-wrap: anywhere;
}

.client {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  text-align: right;
}

.client span {
  color: var(--text-muted, #927d85);
  font-size: 11px;
}

.client strong {
  color: var(--text, #59434c);
  font-size: 13px;
  font-weight: 650;
}

/* Medidas */

.parts-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  color: var(--text, #59434c);
  font-size: 13px;
  font-weight: 750;
}

.parts-count {
  color: var(--text-muted, #927d85);
  font-size: 11px;
  font-weight: 550;
}

.parts-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.part-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 12px;
  background: var(--pink-bg, #fff8fa);
}

.part-name {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--text, #59434c);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.part-dot {
  width: 7px;
  height: 7px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--pink, #df9bb4);
}

.part-item strong {
  color: var(--pink-dark, #bd718e);
  font-size: 13px;
  white-space: nowrap;
}

.no-parts {
  padding: 14px;
  border: 1px dashed var(--border, #f0dce4);
  border-radius: 12px;
  background: var(--pink-bg, #fff8fa);
  color: var(--text-muted, #927d85);
  font-size: 12px;
}

/* Rodapé do cartão */

.card-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 17px;
  padding-top: 13px;
  border-top: 1px solid var(--border, #f0dce4);
  color: var(--pink-dark, #bd718e);
  font-size: 12px;
  font-weight: 700;
}

.card-arrow {
  font-size: 17px;
  transition: transform 0.2s;
}

.piece-card:hover .card-arrow {
  transform: translateX(4px);
}

/* Estados vazios */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 42px 24px;
  border: 1px dashed var(--border, #f0dce4);
  border-radius: 18px;
  background: var(--surface, #fff);
  text-align: center;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: 15px;
  border-radius: 18px;
  background: var(--pink-light, #fbe5ed);
  color: var(--pink-dark, #bd718e);
  font-size: 29px;
}

.empty-state h3 {
  margin: 0 0 7px;
  color: var(--text, #59434c);
  font-size: 16px;
  font-weight: 750;
}

.empty-state p {
  max-width: 340px;
  margin: 0;
  color: var(--text-muted, #927d85);
  font-size: 13px;
  line-height: 1.6;
}

.search-hint {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 21px;
  border: 1px solid var(--border, #f0dce4);
  border-radius: 16px;
  background: var(--pink-bg, #fff8fa);
}

.hint-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--pink-light, #fbe5ed);
  color: var(--pink-dark, #bd718e);
  font-size: 22px;
}

.search-hint strong {
  display: block;
  margin: 1px 0 5px;
  color: var(--text, #59434c);
  font-size: 13px;
  font-weight: 750;
}

.search-hint p {
  margin: 0;
  color: var(--text-muted, #927d85);
  font-size: 12px;
  line-height: 1.6;
}

/* Responsividade */

@media (max-width: 700px) {
  .page-heading {
    align-items: flex-start;
    gap: 13px;
    margin-top: 24px;
  }

  .heading-icon {
    width: 49px;
    height: 49px;
    border-radius: 15px;
    font-size: 26px;
  }

  .page-heading h2 {
    font-size: 22px;
  }

  .search-form {
    flex-direction: column;
    align-items: stretch;
  }

  .search-form input {
    height: 46px;
  }

  .primary {
    width: 100%;
    height: 46px;
  }

  .piece-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 13px;
  }

  .client {
    align-items: flex-start;
    text-align: left;
  }

  .parts-list {
    grid-template-columns: 1fr;
  }

  .piece-card {
    padding: 17px;
  }
}

@media (max-width: 420px) {
  .section-heading {
    align-items: flex-start;
  }

  .search-hint {
    padding: 16px;
  }
}
</style>
