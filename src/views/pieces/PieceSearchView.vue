
<template>
  <AppLayout>
    <div class="search-page">
      <RouterLink to="/orders" class="back">
        <span class="back-icon">←</span>
        Voltar para encomendas
      </RouterLink>

      <div class="page-head">
        <div class="page-icon">♡</div>

        <div>
          <span class="eyebrow">CONSULTA</span>
          <h2>Pesquisar peças</h2>
          <p>
            Encontre modelos e consulte as medidas utilizadas
            anteriormente em suas encomendas.
          </p>
        </div>
      </div>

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
          {{ loading ? "Pesquisando..." : "Pesquisar" }}
        </button>
      </form>

      <div
        v-if="searched && !loading && !pieces.length"
        class="empty"
      >
        <div class="empty-icon">♡</div>
        <h3>Nenhuma peça encontrada</h3>
        <p>
          Não encontramos resultados para essa pesquisa.
          Tente buscar por outro nome.
        </p>
      </div>

      <div v-if="pieces.length" class="results">
        <div class="results-heading">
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
        </RouterLink>
      </div>

      <div
        v-if="!searched && !pieces.length"
        class="search-hint"
      >
        <span class="hint-icon">♡</span>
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
  max-width: 1000px;
  margin: 0 auto;
  padding-bottom: 32px;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-brown-light);
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  transition: color 0.2s;
}

.back:hover {
  color: var(--color-pink-dark);
}

.back-icon {
  font-size: 18px;
}

.page-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 28px;
  margin-bottom: 26px;
}

.page-icon {
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 17px;
  background: var(--color-pink-soft);
  color: var(--color-pink-dark);
  font-size: 29px;
}

.eyebrow {
  display: block;
  color: var(--color-pink-dark);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.3px;
}

.page-head h2 {
  margin: 5px 0;
  color: var(--color-brown);
  font-size: 25px;
  font-weight: 700;
}

.page-head p {
  margin: 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.6;
}

/* Pesquisa */
.search-form {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
  padding: 0;
  background: transparent;
  border: none;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-pink-dark);
  font-size: 25px;
  pointer-events: none;
}

.search-form input {
  width: 100%;
  height: 46px;
  padding: 0 14px 0 43px;
  border: 1px solid var(--color-border);
  border-radius: 11px;
  outline: none;
  background: #fff;
  color: var(--color-text);
  font: inherit;
  font-size: 13px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-form input:focus {
  border-color: var(--color-pink);
  box-shadow: 0 0 0 2px rgba(213, 139, 164, 0.10);
}

.search-form input::placeholder {
  color: #b5a0a4;
}

.primary {
  min-width: 130px;
  min-height: 46px;
  padding: 0 22px;
  border: none;
  border-radius: 11px;
  background: var(--color-pink-dark);
  color: #fff;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.primary:hover:not(:disabled) {
  background: var(--color-dark-rose, #b96f89);
  transform: translateY(-1px);
}

.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Resultados */
.results {
  display: grid;
  gap: 16px;
}

.results-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 2px;
}

.results-heading h3 {
  margin: 5px 0 0;
  color: var(--color-brown);
  font-size: 17px;
}

.results-count {
  padding: 7px 12px;
  border-radius: 20px;
  background: var(--color-pink-soft);
  color: var(--color-pink-dark);
  font-size: 12px;
  font-weight: 700;
}

/* Card clicável */
.piece-card {
  display: block;
  padding: 22px;
  background: var(--color-cream);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  box-shadow: 0 3px 12px rgba(112, 77, 76, 0.035);
  color: inherit;
  text-decoration: none !important;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}

.piece-card,
.piece-card * {
  text-decoration: none !important;
}

.piece-card:hover {
  border-color: var(--color-pink);
  transform: translateY(-2px);
  box-shadow: 0 5px 16px rgba(112, 77, 76, 0.08);
}

.piece-card:focus-visible {
  outline: 2px solid var(--color-pink-dark);
  outline-offset: 3px;
}

.piece-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--color-border);
}

.piece-number {
  color: var(--color-pink-dark);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.piece-title h3 {
  margin: 5px 0 0;
  color: var(--color-brown);
  font-size: 19px;
}

.client {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.client span {
  color: var(--color-muted);
  font-size: 11px;
}

.client strong {
  color: var(--color-brown);
  font-size: 13px;
}

.parts-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  color: var(--color-brown);
  font-size: 13px;
  font-weight: 700;
}

.parts-count {
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 500;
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
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: #fffafb;
}

.part-name {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--color-brown);
  font-size: 13px;
}

.part-dot {
  width: 7px;
  height: 7px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--color-pink);
}

.part-item strong {
  color: var(--color-pink-dark);
  font-size: 13px;
  white-space: nowrap;
}

.no-parts {
  padding: 14px;
  border-radius: 10px;
  background: #fffafb;
  color: var(--color-muted);
  font-size: 12px;
}

/* Estados vazios */
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 42px 24px;
  border: 1px dashed var(--color-border);
  border-radius: 16px;
  background: var(--color-cream);
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  margin-bottom: 14px;
  border-radius: 50%;
  background: var(--color-pink-soft);
  color: var(--color-pink-dark);
  font-size: 27px;
}

.empty h3 {
  margin: 0 0 7px;
  color: var(--color-brown);
  font-size: 16px;
}

.empty p {
  max-width: 340px;
  margin: 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.6;
}

.search-hint {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-pink-bg);
}

.hint-icon {
  color: var(--color-pink-dark);
  font-size: 24px;
}

.search-hint strong {
  display: block;
  margin-bottom: 5px;
  color: var(--color-brown);
  font-size: 13px;
}

.search-hint p {
  margin: 0;
  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* Responsividade */
@media (max-width: 700px) {
  .page-head {
    align-items: flex-start;
  }

  .page-head h2 {
    font-size: 22px;
  }

  .search-form {
    flex-direction: column;
    align-items: stretch;
  }

  .search-form input {
    height: 44px;
  }

  .primary {
    min-height: 44px;
  }

  .piece-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }

  .client {
    align-items: flex-start;
  }

  .parts-list {
    grid-template-columns: 1fr;
  }

  .piece-card {
    padding: 17px;
  }
}
</style>
