```vue
<template>
  <AppLayout>
    <div v-if="order" class="details">
      <!-- VOLTAR -->
      <RouterLink to="/orders" class="back">
        ← Voltar para encomendas
      </RouterLink>

      <!-- CABEÇALHO DA ENCOMENDA -->
      <div class="detail-head">
        <div>
          <span class="eyebrow"> Encomenda #{{ order.id }} </span>

          <h2>
            {{ order.clientName }}
          </h2>

          <p>
            {{ order.description || "Sem descrição" }}
          </p>
        </div>

        <div class="action-group">
          <button class="secondary" @click="openEditOrder">Editar</button>

          <button class="danger-outline" @click="removeOrder">Excluir</button>
        </div>
      </div>

      <!-- PEÇAS -->
      <div class="section-head">
        <div>
          <h2>Peças</h2>

          <p>Modelos utilizados nesta encomenda.</p>
        </div>

        <button class="primary" @click="openCreatePiece">
          + Adicionar peça
        </button>
      </div>

      <!-- NENHUMA PEÇA -->
      <div v-if="!order.pieces?.length" class="empty">
        Nenhuma peça cadastrada nesta encomenda.
      </div>

      <!-- LISTA DE PEÇAS -->
      <div v-else class="piece-list">
        <div v-for="piece in order.pieces" :key="piece.id" class="piece-card">
          <!-- INFORMAÇÕES DA PEÇA -->
          <div class="piece-info">
            <span class="eyebrow"> Peça #{{ piece.id }} </span>

            <h3>
              {{ piece.name }}
            </h3>

            <!-- PARTES -->
            <div class="parts">
              <span class="eyebrow">
                {{ piece.parts?.length ?? 0 }} partes
              </span>

              <div v-if="piece.parts?.length" class="parts-list">
                <div
                  v-for="part in piece.parts"
                  :key="part.id"
                  class="part-item"
                >
                  <div class="part-info">
                    <span>
                      {{ part.name }} : 
                    </span>

                    <strong> {{ part.weight }}g </strong>
                  </div>

                  <div class="part-actions">
                    <button
                      class="small-button"
                      @click="
                        openEditPart(part.id, part.name, part.weight, piece.id)
                      "
                    >
                      Editar
                    </button>

                    <button class="small-danger" @click="removePart(part.id)">
                      Excluir
                    </button>
                  </div>
                </div>
              </div>

              <span v-else> Nenhuma parte cadastrada. </span>

              <button class="secondary" @click="openCreatePart(piece.id)">
                + Adicionar parte
              </button>
            </div>
          </div>

          <!-- AÇÕES DA PEÇA -->
          <div class="piece-actions">
            <button
              class="secondary"
              @click="openEditPiece(piece.id, piece.name)"
            >
              Editar peça
            </button>

            <button class="danger-outline" @click="removePiece(piece.id)">
              Excluir
            </button>
          </div>
        </div>
      </div>

      <!-- ========================= -->
      <!-- MODAL ENCOMENDA -->
      <!-- ========================= -->

      <div v-if="showOrderModal" class="modal-backdrop">
        <div class="modal">
          <h2>Editar encomenda</h2>

          <label>
            Nome do cliente

            <input
              v-model="editClientName"
              type="text"
              placeholder="Nome do cliente"
            />
          </label>

          <label>
            Descrição

            <textarea
              v-model="editDescription"
              rows="4"
              placeholder="Descrição da encomenda"
            />
          </label>

          <div class="modal-actions">
            <button @click="showOrderModal = false">Cancelar</button>

            <button class="primary" @click="updateOrderData">Salvar</button>
          </div>
        </div>
      </div>

      <!-- ========================= -->
      <!-- MODAL PEÇA -->
      <!-- ========================= -->

      <div v-if="showPieceModal" class="modal-backdrop">
        <div class="modal">
          <h2>
            {{ editingPieceId ? "Editar peça" : "Adicionar peça" }}
          </h2>

          <label>
            Nome da peça

            <input
              v-model="pieceName"
              type="text"
              placeholder="Ex.: Leão Safari"
            />
          </label>

          <div class="modal-actions">
            <button @click="showPieceModal = false">Cancelar</button>

            <button class="primary" @click="savePiece">Salvar</button>
          </div>
        </div>
      </div>

      <!-- ========================= -->
      <!-- MODAL PARTE -->
      <!-- ========================= -->

      <div v-if="showPartModal" class="modal-backdrop">
        <div class="modal">
          <h2>
            {{ editingPartId ? "Editar parte" : "Adicionar parte" }}
          </h2>

          <label>
            Nome da parte

            <input v-model="partName" type="text" placeholder="Ex.: Cabeça" />
          </label>

          <label>
            Peso

            <input
              v-model.number="partWeight"
              type="number"
              min="0"
              step="0.01"
              placeholder="Ex.: 19"
            />
          </label>

          <div class="modal-actions">
            <button @click="showPartModal = false">Cancelar</button>

            <button class="primary" @click="savePart">Salvar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty">Carregando...</div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";

import { useRoute, useRouter, RouterLink } from "vue-router";

import AppLayout from "../../layouts/AppLayout.vue";

import {
  getOrder,
  updateOrder,
  deleteOrder,
} from "../../services/orders.service";

import {
  createPiece,
  updatePiece,
  deletePiece,
} from "../../services/pieces.service";

import {
  createPart,
  updatePart,
  deletePart,
} from "../../services/parts.service";

import type { Order } from "../../types";

const route = useRoute();

const router = useRouter();

const order = ref<Order | null>(null);

// ================================
// ENCOMENDA
// ================================

const showOrderModal = ref(false);

const editClientName = ref("");

const editDescription = ref("");

// ================================
// PEÇA
// ================================

const showPieceModal = ref(false);

const pieceName = ref("");

const editingPieceId = ref<number | null>(null);

// ================================
// PARTE
// ================================

const showPartModal = ref(false);

const partName = ref("");

const partWeight = ref<number | null>(null);

const selectedPieceId = ref<number | null>(null);

const editingPartId = ref<number | null>(null);

// ================================
// CARREGAR ENCOMENDA
// ================================

async function loadOrder() {
  order.value = await getOrder(Number(route.params.id));
}

// ================================
// ON MOUNTED
// ================================

onMounted(() => {
  loadOrder();
});

// ================================
// EDITAR ENCOMENDA
// ================================

function openEditOrder() {
  if (!order.value) {
    return;
  }

  editClientName.value = order.value.clientName;

  editDescription.value = order.value.description || "";

  showOrderModal.value = true;
}

async function updateOrderData() {
  if (!order.value) {
    return;
  }

  if (!editClientName.value.trim()) {
    return;
  }

  await updateOrder(order.value.id, {
    clientName: editClientName.value.trim(),

    description: editDescription.value.trim(),
  });

  showOrderModal.value = false;

  await loadOrder();
}

// ================================
// EXCLUIR ENCOMENDA
// ================================

async function removeOrder() {
  if (
    !confirm(
      "Excluir esta encomenda? Todas as peças relacionadas também serão excluídas.",
    )
  ) {
    return;
  }

  if (!order.value) {
    return;
  }

  await deleteOrder(order.value.id);

  router.push("/orders");
}

// ================================
// ADICIONAR PEÇA
// ================================

function openCreatePiece() {
  editingPieceId.value = null;

  pieceName.value = "";

  showPieceModal.value = true;
}

// ================================
// EDITAR PEÇA
// ================================

function openEditPiece(id: number, name: string) {
  editingPieceId.value = id;

  pieceName.value = name;

  showPieceModal.value = true;
}

// ================================
// SALVAR PEÇA
// ================================

async function savePiece() {
  if (!pieceName.value.trim()) {
    return;
  }

  if (editingPieceId.value) {
    await updatePiece(editingPieceId.value, {
      name: pieceName.value.trim(),
    });
  } else {
    await createPiece({
      name: pieceName.value.trim(),
      orderId: Number(route.params.id),
    });
  }

  showPieceModal.value = false;

  pieceName.value = "";

  editingPieceId.value = null;

  await loadOrder();
}

// ================================
// EXCLUIR PEÇA
// ================================

async function removePiece(pieceId: number) {
  if (
    !confirm(
      "Excluir esta peça? As partes relacionadas também serão excluídas.",
    )
  ) {
    return;
  }

  await deletePiece(pieceId);

  await loadOrder();
}

// ================================
// ADICIONAR PARTE
// ================================

function openCreatePart(pieceId: number) {
  selectedPieceId.value = pieceId;

  editingPartId.value = null;

  partName.value = "";

  partWeight.value = null;

  showPartModal.value = true;
}

// ================================
// EDITAR PARTE
// ================================

function openEditPart(
  id: number,
  name: string,
  weight: number,
  pieceId: number,
) {
  editingPartId.value = id;

  selectedPieceId.value = pieceId;

  partName.value = name;

  partWeight.value = Number(weight);

  showPartModal.value = true;
}

// ================================
// SALVAR PARTE
// ================================

async function savePart() {
  if (!partName.value.trim() || partWeight.value === null) {
    return;
  }

  if (editingPartId.value) {
    await updatePart(editingPartId.value, {
      name: partName.value.trim(),
      weight: partWeight.value,
    });
  } else {
    if (selectedPieceId.value === null) {
      return;
    }

    await createPart({
      name: partName.value.trim(),
      weight: partWeight.value,
      pieceId: selectedPieceId.value,
    });
  }

  showPartModal.value = false;

  partName.value = "";

  partWeight.value = null;

  selectedPieceId.value = null;

  editingPartId.value = null;

  await loadOrder();
}

// ================================
// EXCLUIR PARTE
// ================================

async function removePart(partId: number) {
  if (!confirm("Excluir esta parte?")) {
    return;
  }

  await deletePart(partId);

  await loadOrder();
}
</script>
```
