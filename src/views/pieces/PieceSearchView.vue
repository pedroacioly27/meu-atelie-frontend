<template>
  <AppLayout>
    <div class="search-page">
      <RouterLink to="/orders" class="back">
        ← Voltar para encomendas
      </RouterLink>

      <div class="page-head">
        <div>
          <span class="eyebrow"> Consulta </span>

          <h2>Pesquisar peças</h2>

          <p>Encontre modelos e veja as medidas utilizadas anteriormente.</p>
        </div>
      </div>

      <form class="search-form" @submit.prevent="search">
        <input v-model="pieceName" type="text" placeholder="Ex.: leao" />

        <button type="submit" class="primary" :disabled="loading">
          {{ loading ? "Pesquisando..." : "Pesquisar" }}
        </button>
      </form>

      <div v-if="searched && !loading && !pieces.length" class="empty">
        Nenhuma peça encontrada.
      </div>

      <div v-if="pieces.length" class="results">
        <div v-for="piece in pieces" :key="piece.id" class="piece-card">
          <div class="piece-header">
            <div>
              <span class="eyebrow"> Peça #{{ piece.id }} </span>

              <h3>
                {{ piece.name }}
              </h3>
            </div>

            <div class="client">
              <span> Cliente </span>

              <strong>
                {{ piece.order?.clientName ?? "Não informado" }}
              </strong>
            </div>
          </div>

          <div class="parts">
            <div v-if="piece.parts?.length" class="parts-list">
              <div v-for="part in piece.parts" :key="part.id" class="part-item">
                <span>
                  {{ part.name }}
                </span>
                <strong> {{ part.weight }}g </strong>
              </div>
            </div>

            <span v-else> Nenhuma parte cadastrada. </span>
          </div>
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
}

.page-head {
  margin-top: 24px;
  margin-bottom: 24px;
}

.page-head h2 {
  margin: 6px 0;
}

.page-head p {
  margin: 0;
}

.search-form {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
}

.search-form input {
  flex: 1;
}

.results {
  display: grid;
  gap: 16px;
}

.piece-card {
  padding: 20px;
}

.piece-header {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
}

.client {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.client span {
  font-size: 13px;
}

.parts-list {
  display: grid;
  gap: 8px;
}

.part-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 12px;
}

.empty {
  margin-top: 20px;
}

@media (max-width: 700px) {
  .search-form {
    flex-direction: column;
  }

  .piece-header {
    flex-direction: column;
  }

  .client {
    align-items: flex-start;
  }
}
</style>
