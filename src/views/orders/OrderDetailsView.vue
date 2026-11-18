
<template>
  <AppLayout>
    <div v-if="order" class="details">
      <RouterLink to="/orders" class="back">
        <span>←</span>
        Voltar para encomendas
      </RouterLink>

      <!-- CABEÇALHO DA ENCOMENDA -->
      <section class="detail-head">
        <div class="detail-main">
          <span class="eyebrow">
            Encomenda #{{ String(order.orderNumber).padStart(4, "0") }}
          </span>

          <h2>{{ order.clientName }}</h2>

          <p>{{ order.description || "Sem descrição" }}</p>

          <div class="delivery-date">
            <span class="delivery-symbol">♡</span>
            <span>Data de entrega:</span>
            <strong>
              {{
                order.deliveryDate
                  ? order.deliveryDate.split("-").reverse().join("/")
                  : "Não definida"
              }}
            </strong>
          </div>
        </div>

        <div class="action-group">
          <button
            v-if="order.status === 'COMPLETED'"
            class="secondary"
            :disabled="reopeningOrder"
            @click="openReopenModal"
          >
            <span>↶</span>
            Reabrir como pendente
          </button>

          <button class="secondary" @click="openEditOrder">
            <span>✎</span>
            Editar
          </button>

          <button
            class="danger-outline"
            :disabled="deletingOrder"
            @click="openDeleteModal"
          >
            <span>×</span>
            Excluir
          </button>
        </div>
      </section>

      <!-- RESUMO FINANCEIRO -->
      <section class="finance-section">
        <div class="section-head">
          <div>
            <span class="section-eyebrow">Acompanhamento</span>
            <h2>Financeiro da encomenda</h2>
            <p>Valores e pagamentos desta encomenda.</p>
          </div>

          <button
            v-if="order.status !== 'COMPLETED'"
            class="secondary"
            @click="openEditFinance"
          >
            <span>✎</span>
            Editar valores
          </button>
        </div>

        <div class="finance-cards">
          <article class="finance-card">
            <span class="finance-card-icon">♡</span>
            <span class="finance-label">Valor total</span>
            <strong>{{ formatCurrency(order.totalAmount) }}</strong>
          </article>

          <article class="finance-card">
            <span class="finance-card-icon">✿</span>
            <span class="finance-label">Valor pago</span>
            <strong>{{ formatCurrency(order.paidAmount) }}</strong>
          </article>

          <article
            class="finance-card"
            :class="
              remainingAmount !== null
                ? remainingAmount > 0
                  ? 'finance-pending'
                  : 'finance-paid'
                : 'finance-unknown'
            "
          >
            <span class="finance-card-icon">♡</span>
            <span class="finance-label">Saldo restante</span>

            <strong>{{ formatCurrency(remainingAmount) }}</strong>

            <small v-if="remainingAmount !== null">
              {{
                remainingAmount > 0 ? "Valor a receber" : "Encomenda quitada"
              }}
            </small>

            <small v-else>Informe o valor total para calcular o saldo.</small>
          </article>
        </div>
      </section>

      <!-- PEÇAS -->
      <section class="pieces-section">
        <div class="section-head">
          <div>
            <span class="section-eyebrow">Produção</span>
            <h2>Peças</h2>
            <p>Modelos utilizados nesta encomenda.</p>
          </div>

          <button class="primary" @click="openCreatePiece">
            <span>+</span>
            Adicionar peça
          </button>
        </div>

        <!-- NENHUMA PEÇA -->
        <div v-if="!order.pieces?.length" class="empty">
          <div class="empty-icon">♡</div>
          <strong>Nenhuma peça cadastrada</strong>
          <span>Adicione a primeira peça desta encomenda para começar.</span>
        </div>

        <!-- LISTA DE PEÇAS -->
        <div v-else class="piece-list">
          <article
            v-for="piece in order.pieces"
            :key="piece.id"
            class="piece-card"
          >
            <div class="piece-info">
              <div class="piece-heading">
                <div>
                  <span class="piece-number">Peça #{{ piece.id }}</span>
                  <h3>{{ piece.name }}</h3>
                </div>

                <div class="piece-actions">
                  <button
                    class="small-button"
                    @click="openEditPiece(piece.id, piece.name)"
                  >
                    Editar peça
                  </button>

                  <button
                    class="small-danger"
                    @click="removePiece(piece.id)"
                  >
                    Excluir
                  </button>
                </div>
              </div>

              <!-- PARTES -->
              <div class="parts">
                <div class="parts-heading">
                  <div>
                    <span class="section-eyebrow">
                      Componentes da peça
                    </span>
                    <h4>
                      {{ piece.parts?.length ?? 0 }}
                      {{ piece.parts?.length === 1 ? "parte" : "partes" }}
                    </h4>
                  </div>
                </div>

                <div v-if="piece.parts?.length" class="parts-list">
                  <div
                    v-for="part in piece.parts"
                    :key="part.id"
                    class="part-item"
                  >
                    <div class="part-info">
                      <span class="part-dot"></span>
                      <span>{{ part.name }}</span>
                      <strong>{{ part.weight }}g</strong>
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

                      <button
                        class="small-danger"
                        @click="removePart(part.id)"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>

                <div v-else class="no-parts">
                  Nenhuma parte cadastrada nesta peça.
                </div>

                <button class="add-part-button" @click="openCreatePart(piece.id)">
                  <span>+</span>
                  Adicionar parte
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- MODAL REABRIR ENCOMENDA -->
      
<!-- MODAL DE CONFIRMAÇÃO DE REABERTURA -->
<div
  v-if="showReopenModal"
  class="reopen-modal-backdrop"
  @click.self="closeReopenModal"
>
  <section
    class="reopen-modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="reopen-modal-title"
  >
    <div class="reopen-modal-icon">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
      </svg>
    </div>

    <span class="section-eyebrow">Atenção</span>

    <h3 id="reopen-modal-title">Reabrir encomenda?</h3>

    <p class="reopen-modal-description">
      Você está prestes a voltar a encomenda
      <strong>
        #{{ String(order.orderNumber).padStart(4, "0") }}
        — {{ order.clientName }}
      </strong>
      para o status pendente.
    </p>

    <div class="reopen-modal-warning">
      <strong>O que vai acontecer:</strong>
      <ul>
        <li>O pagamento final será removido do financeiro.</li>
        <li>O sinal recebido será preservado.</li>
        <li>A encomenda voltará para a lista de pendentes.</li>
      </ul>
    </div>

    <p v-if="reopenError" class="alert">
      {{ reopenError }}
    </p>

    <div class="reopen-modal-actions">
      <button
        type="button"
        class="reopen-cancel-button"
        :disabled="reopeningOrder"
        @click="closeReopenModal"
      >
        Cancelar
      </button>

      <button
        type="button"
        class="reopen-confirm-button"
        :disabled="reopeningOrder"
        @click="reopenCompletedOrder"
      >
        {{ reopeningOrder ? "Reabrindo..." : "Sim, reabrir encomenda" }}
      </button>
    </div>
  </section>
</div>


      <!-- MODAL EXCLUIR ENCOMENDA -->
      <div
        v-if="showDeleteModal"
        class="modal-backdrop"
        @click.self="closeDeleteModal"
      >
        <div
          class="modal delete-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-order-title"
        >
          <div class="modal-heading">
            <div>
              <span class="section-eyebrow">Excluir encomenda</span>
              <h2 id="delete-order-title">Houve devolução do dinheiro?</h2>
            </div>

            <button
              class="modal-close"
              type="button"
              aria-label="Fechar"
              :disabled="deletingOrder"
              @click="closeDeleteModal"
            >
              ×
            </button>
          </div>

          <p class="delete-description">
            Você está excluindo a encomenda
            <strong>
              #{{ String(order.orderNumber).padStart(4, "0") }}
              — {{ order.clientName }}
            </strong>.
          </p>

          <p class="delete-description">
            Se o dinheiro recebido foi devolvido à cliente, escolha a primeira
            opção para registrar o estorno no financeiro. Caso contrário,
            escolha a segunda opção.
          </p>

          <div class="delete-options">
            <button
              class="refund-option"
              :disabled="deletingOrder"
              @click="removeOrder(true)"
            >
              <span class="refund-option-title">
                Sim, houve devolução
              </span>
              <span class="refund-option-description">
                Registrar o estorno e excluir a encomenda.
              </span>
            </button>

            <button
              class="no-refund-option"
              :disabled="deletingOrder"
              @click="removeOrder(false)"
            >
              <span class="refund-option-title">
                Não houve devolução
              </span>
              <span class="refund-option-description">
                Excluir a encomenda sem registrar estorno.
              </span>
            </button>
          </div>

          <p v-if="deleteError" class="alert">
            {{ deleteError }}
          </p>

          <div class="modal-actions">
            <button
              type="button"
              class="secondary"
              :disabled="deletingOrder"
              @click="closeDeleteModal"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <!-- MODAL EDITAR DADOS DA ENCOMENDA -->
      <div
        v-if="showOrderModal"
        class="modal-backdrop"
        @click.self="closeOrderModal"
      >
        <div
          class="modal order-edit-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-order-title"
        >
          <div class="modal-heading">
            <div>
              <span class="section-eyebrow">Informações</span>
              <h2 id="edit-order-title">Editar encomenda</h2>
            </div>

            <button
              class="modal-close"
              type="button"
              aria-label="Fechar"
              :disabled="savingOrder"
              @click="closeOrderModal"
            >
              ×
            </button>
          </div>

          <form @submit.prevent="updateOrderData">
            <label>
              Nome da cliente

              <input
                v-model="editClientName"
                type="text"
                maxlength="150"
                placeholder="Nome da cliente"
                required
              />
            </label>

            <label>
              Descrição

              <textarea
                v-model="editDescription"
                rows="4"
                placeholder="Descrição da encomenda"
              ></textarea>
            </label>

            <label>
              Data de entrega

              <input v-model="editDeliveryDate" type="date" />

              <small>
                Deixe em branco se a data ainda não estiver definida.
              </small>
            </label>

            <label>
              Status da encomenda

              <select
                v-model="editStatus"
                :disabled="order.status === 'COMPLETED'"
              >
                <option value="PENDING">Pendente</option>
                <option value="IN_PRODUCTION">Em produção</option>
                <option value="COMPLETED">Concluída</option>
              </select>

              <small v-if="order.status === 'COMPLETED'">
                Para reabrir uma encomenda concluída por engano, utilize o
                botão "Reabrir como pendente" na tela da encomenda.
              </small>

              <small v-else>
                Selecione a situação atual da encomenda.
              </small>
            </label>

            <p v-if="orderError" class="alert">
              {{ orderError }}
            </p>

            <div class="modal-actions">
              <button
                type="button"
                class="secondary"
                :disabled="savingOrder"
                @click="closeOrderModal"
              >
                Cancelar
              </button>

              <button
                class="primary"
                type="submit"
                :disabled="savingOrder || !editClientName.trim()"
              >
                {{ savingOrder ? "Salvando..." : "Salvar alterações" }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL EDITAR VALORES -->
      <div
        v-if="showFinanceModal"
        class="modal-backdrop"
        @click.self="closeFinanceModal"
      >
        <div
          class="modal finance-edit-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-finance-title"
        >
          <div class="modal-heading">
            <div>
              <span class="section-eyebrow">Financeiro</span>
              <h2 id="edit-finance-title">Editar valores</h2>
            </div>

            <button
              class="modal-close"
              type="button"
              aria-label="Fechar"
              :disabled="savingFinancial"
              @click="closeFinanceModal"
            >
              ×
            </button>
          </div>

          <p class="finance-modal-description">
            Atualize o valor da encomenda e os pagamentos recebidos.
          </p>

          <form @submit.prevent="updateOrderFinancialData">
            <label>
              Valor total (R$)

              <input
                v-model="editTotalAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="Ex.: 150.50"
              />
            </label>

            <label>
              Valor pago (R$)

              <input
                v-model="editPaidAmount"
                type="number"
                min="0"
                step="0.01"
                :disabled="editTotalAmount === ''"
                placeholder="Ex.: 50.00"
              />

              <small>Se ainda não houve pagamento, informe 0.</small>
            </label>

            <div
              v-if="editTotalAmount !== '' && !financialError"
              class="remaining-preview"
            >
              <span>Saldo restante após salvar</span>

              <strong>
                {{ formatCurrency(previewRemainingAmount) }}
              </strong>
            </div>

            <p v-if="financialError" class="alert">
              {{ financialError }}
            </p>

            <p v-if="financeError" class="alert">
              {{ financeError }}
            </p>

            <div class="modal-actions">
              <button
                type="button"
                class="secondary"
                :disabled="savingFinancial"
                @click="closeFinanceModal"
              >
                Cancelar
              </button>

              <button
                class="primary"
                type="submit"
                :disabled="savingFinancial || Boolean(financialError)"
              >
                {{ savingFinancial ? "Salvando..." : "Salvar valores" }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL PEÇA -->
      <div
        v-if="showPieceModal"
        class="modal-backdrop"
        @click.self="showPieceModal = false"
      >
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal-heading">
            <div>
              <span class="section-eyebrow">Produção</span>
              <h2>
                {{ editingPieceId ? "Editar peça" : "Adicionar peça" }}
              </h2>
            </div>

            <button
              class="modal-close"
              type="button"
              aria-label="Fechar"
              @click="showPieceModal = false"
            >
              ×
            </button>
          </div>

          <form @submit.prevent="savePiece">
            <label>
              Nome da peça

              <input
                v-model="pieceName"
                type="text"
                placeholder="Ex.: Leão Safari"
                required
              />
            </label>

            <p v-if="pieceError" class="alert">
              {{ pieceError }}
            </p>

            <div class="modal-actions">
              <button
                type="button"
                class="secondary"
                @click="showPieceModal = false"
              >
                Cancelar
              </button>

              <button
                class="primary"
                type="submit"
                :disabled="savingPiece || !pieceName.trim()"
              >
                {{ savingPiece ? "Salvando..." : "Salvar" }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL PARTE -->
      <div
        v-if="showPartModal"
        class="modal-backdrop"
        @click.self="showPartModal = false"
      >
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal-heading">
            <div>
              <span class="section-eyebrow">Componentes</span>
              <h2>
                {{ editingPartId ? "Editar parte" : "Adicionar parte" }}
              </h2>
            </div>

            <button
              class="modal-close"
              type="button"
              aria-label="Fechar"
              @click="showPartModal = false"
            >
              ×
            </button>
          </div>

          <form @submit.prevent="savePart">
            <label>
              Nome da parte

              <input
                v-model="partName"
                type="text"
                placeholder="Ex.: Cabeça"
                required
              />
            </label>

            <label>
              Peso

              <input
                v-model.number="partWeight"
                type="number"
                min="0"
                step="0.01"
                placeholder="Ex.: 19"
                required
              />
            </label>

            <p v-if="partError" class="alert">
              {{ partError }}
            </p>

            <div class="modal-actions">
              <button
                type="button"
                class="secondary"
                @click="showPartModal = false"
              >
                Cancelar
              </button>

              <button
                class="primary"
                type="submit"
                :disabled="savingPart || !partName.trim() || partWeight === null"
              >
                {{ savingPart ? "Salvando..." : "Salvar" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div v-else class="empty loading-state">
      <span class="loading-decoration">✿</span>
      Carregando encomenda...
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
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

// FORMATAÇÃO FINANCEIRA

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) {
    return "Não informado";
  }

  return currencyFormatter.format(amount / 100);
}

// SALDO RESTANTE

const remainingAmount = computed<number | null>(() => {
  if (
    !order.value ||
    order.value.totalAmount === null ||
    order.value.totalAmount === undefined
  ) {
    return null;
  }

  const paidAmount = order.value.paidAmount ?? 0;

  return order.value.totalAmount - paidAmount;
});

// MODAL DE EDIÇÃO DOS DADOS DA ENCOMENDA

const showOrderModal = ref(false);

const editClientName = ref("");
const editDescription = ref("");
const editDeliveryDate = ref("");
const editStatus = ref<Order["status"]>("PENDING");

const savingOrder = ref(false);
const orderError = ref("");

// MODAL DE REABERTURA

const showReopenModal = ref(false);
const reopeningOrder = ref(false);
const reopenError = ref("");

function openReopenModal() {
  if (!order.value || order.value.status !== "COMPLETED") return;
  if (reopeningOrder.value) return;

  reopenError.value = "";
  showReopenModal.value = true;
}

function closeReopenModal() {
  if (reopeningOrder.value) return;

  showReopenModal.value = false;
  reopenError.value = "";
}

async function reopenCompletedOrder() {
  if (!order.value || order.value.status !== "COMPLETED") return;
  if (reopeningOrder.value) return;

  reopeningOrder.value = true;
  reopenError.value = "";

  try {
    await updateOrder(order.value.id, {
      status: "PENDING",
      reopenMistake: true,
    });

    showReopenModal.value = false;

    await loadOrder();

    alert("A encomenda foi reaberta como pendente.");
  } catch (e: any) {
    reopenError.value =
      e.response?.data?.message ||
      "Não foi possível reabrir a encomenda.";
  } finally {
    reopeningOrder.value = false;
  }
}

// MODAL DE EXCLUSÃO

const showDeleteModal = ref(false);
const deletingOrder = ref(false);
const deleteError = ref("");

function openDeleteModal() {
  deleteError.value = "";
  showDeleteModal.value = true;
}

function closeDeleteModal() {
  if (deletingOrder.value) return;

  showDeleteModal.value = false;
  deleteError.value = "";
}

// MODAL DE EDIÇÃO FINANCEIRA

const showFinanceModal = ref(false);

const editTotalAmount = ref("");
const editPaidAmount = ref("");

const savingFinancial = ref(false);
const financeError = ref("");

// VALIDAÇÃO FINANCEIRA

const financialError = computed(() => {
  if (editTotalAmount.value === "") {
    if (editPaidAmount.value !== "") {
      return "Informe o valor total antes de registrar um pagamento.";
    }

    return "";
  }

  const total = Number(editTotalAmount.value);

  const paid = editPaidAmount.value === "" ? 0 : Number(editPaidAmount.value);

  if (!Number.isFinite(total) || total < 0) {
    return "Informe um valor total válido.";
  }

  if (!Number.isFinite(paid) || paid < 0) {
    return "Informe um valor pago válido.";
  }

  if (paid > total) {
    return "O valor pago não pode ser maior que o valor total.";
  }

  return "";
});

const previewRemainingAmount = computed<number | null>(() => {
  if (editTotalAmount.value === "") {
    return null;
  }

  const total = Math.round(Number(editTotalAmount.value) * 100);

  const paid =
    editPaidAmount.value === ""
      ? 0
      : Math.round(Number(editPaidAmount.value) * 100);

  return total - paid;
});

// PEÇA

const showPieceModal = ref(false);

const pieceName = ref("");

const editingPieceId = ref<number | null>(null);

const savingPiece = ref(false);
const pieceError = ref("");

// PARTE

const showPartModal = ref(false);

const partName = ref("");
const partWeight = ref<number | null>(null);

const selectedPieceId = ref<number | null>(null);
const editingPartId = ref<number | null>(null);

const savingPart = ref(false);
const partError = ref("");

// CARREGAR ENCOMENDA

async function loadOrder() {
  order.value = await getOrder(Number(route.params.id));
}

onMounted(() => {
  loadOrder();
});

// EDITAR DADOS DA ENCOMENDA

function openEditOrder() {
  if (!order.value) return;

  editClientName.value = order.value.clientName;
  editDescription.value = order.value.description || "";

  editDeliveryDate.value = order.value.deliveryDate
    ? order.value.deliveryDate.slice(0, 10)
    : "";

  editStatus.value = order.value.status;

  orderError.value = "";

  showOrderModal.value = true;
}

function closeOrderModal() {
  if (savingOrder.value) return;

  showOrderModal.value = false;
}

// EDITAR VALORES DA ENCOMENDA

function openEditFinance() {
  if (!order.value || order.value.status === "COMPLETED") return;

  editTotalAmount.value =
    order.value.totalAmount === null || order.value.totalAmount === undefined
      ? ""
      : (order.value.totalAmount / 100).toFixed(2);

  editPaidAmount.value =
    order.value.paidAmount === null || order.value.paidAmount === undefined
      ? ""
      : (order.value.paidAmount / 100).toFixed(2);

  financeError.value = "";

  showFinanceModal.value = true;
}

function closeFinanceModal() {
  if (savingFinancial.value) return;

  showFinanceModal.value = false;
}

function toCents(value: string): number | undefined {
  if (value === "") return undefined;

  return Math.round(Number(value) * 100);
}

// SALVAR DADOS DA ENCOMENDA

async function updateOrderData() {
  if (!order.value || !editClientName.value.trim() || savingOrder.value) {
    return;
  }

  savingOrder.value = true;
  orderError.value = "";

  try {
    await updateOrder(order.value.id, {
      clientName: editClientName.value.trim(),
      description: editDescription.value.trim(),
      deliveryDate: editDeliveryDate.value || null,
      status: editStatus.value,
    });

    showOrderModal.value = false;

    await loadOrder();
  } catch (e: any) {
    orderError.value =
      e.response?.data?.message || "Não foi possível atualizar a encomenda.";
  } finally {
    savingOrder.value = false;
  }
}

// SALVAR VALORES DA ENCOMENDA

async function updateOrderFinancialData() {
  if (
    !order.value ||
    order.value.status === "COMPLETED" ||
    financialError.value ||
    savingFinancial.value
  ) {
    return;
  }

  savingFinancial.value = true;
  financeError.value = "";

  try {
    const totalInCents = toCents(editTotalAmount.value);
    const paidInCents = toCents(editPaidAmount.value);

    await updateOrder(order.value.id, {
      totalAmount: totalInCents,
      paidAmount: paidInCents,
    });

    showFinanceModal.value = false;

    await loadOrder();
  } catch (e: any) {
    financeError.value =
      e.response?.data?.message || "Não foi possível atualizar os valores.";
  } finally {
    savingFinancial.value = false;
  }
}

// EXCLUIR ENCOMENDA

async function removeOrder(refunded: boolean) {
  if (!order.value || deletingOrder.value) return;

  deletingOrder.value = true;
  deleteError.value = "";

  try {
    await deleteOrder(order.value.id, refunded);

    showDeleteModal.value = false;

    await router.push("/orders");
  } catch (e: any) {
    deleteError.value =
      e.response?.data?.message || "Não foi possível excluir a encomenda.";
  } finally {
    deletingOrder.value = false;
  }
}

// ADICIONAR PEÇA

function openCreatePiece() {
  editingPieceId.value = null;
  pieceName.value = "";
  pieceError.value = "";

  showPieceModal.value = true;
}

// EDITAR PEÇA

function openEditPiece(id: number, name: string) {
  editingPieceId.value = id;
  pieceName.value = name;
  pieceError.value = "";

  showPieceModal.value = true;
}

// SALVAR PEÇA

async function savePiece() {
  if (!pieceName.value.trim() || savingPiece.value) return;

  savingPiece.value = true;
  pieceError.value = "";

  try {
    if (editingPieceId.value !== null) {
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
  } catch (e: any) {
    pieceError.value =
      e.response?.data?.message || "Não foi possível salvar a peça.";
  } finally {
    savingPiece.value = false;
  }
}

// EXCLUIR PEÇA

async function removePiece(pieceId: number) {
  if (
    !confirm(
      "Excluir esta peça? As partes relacionadas também serão excluídas.",
    )
  ) {
    return;
  }

  try {
    await deletePiece(pieceId);

    await loadOrder();
  } catch (e: any) {
    alert(e.response?.data?.message || "Não foi possível excluir a peça.");
  }
}

// ADICIONAR PARTE

function openCreatePart(pieceId: number) {
  selectedPieceId.value = pieceId;

  editingPartId.value = null;

  partName.value = "";
  partWeight.value = null;
  partError.value = "";

  showPartModal.value = true;
}

// EDITAR PARTE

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
  partError.value = "";

  showPartModal.value = true;
}

// SALVAR PARTE

async function savePart() {
  if (!partName.value.trim() || partWeight.value === null || savingPart.value) {
    return;
  }

  savingPart.value = true;
  partError.value = "";

  try {
    if (editingPartId.value !== null) {
      await updatePart(editingPartId.value, {
        name: partName.value.trim(),
        weight: partWeight.value,
      });
    } else {
      if (selectedPieceId.value === null) return;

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
  } catch (e: any) {
    partError.value =
      e.response?.data?.message || "Não foi possível salvar a parte.";
  } finally {
    savingPart.value = false;
  }
}

// EXCLUIR PARTE

async function removePart(partId: number) {
  if (!confirm("Excluir esta parte?")) return;

  try {
    await deletePart(partId);

    await loadOrder();
  } catch (e: any) {
    alert(e.response?.data?.message || "Não foi possível excluir a parte.");
  }
}
</script>

<style scoped>
.details {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-bottom: 32px;
  color: var(--text, #704D4C);
}

/* VOLTAR */

.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  color: var(--pink-dark, #B96F89);
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
  transition: color 0.2s;
}

.back span {
  font-size: 1.15rem;
  transition: transform 0.2s;
}

.back:hover {
  color: var(--pink-deep, #92536B);
}

.back:hover span {
  transform: translateX(-3px);
}

/* CABEÇALHO */

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 27px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 21px;
  background: var(--surface, #FFFAFB);
  box-shadow: 0 4px 14px rgba(185, 111, 137, 0.055);
}

.detail-main {
  min-width: 0;
}

.eyebrow,
.section-eyebrow {
  display: inline-block;
  margin-bottom: 8px;
  color: var(--pink-dark, #B96F89);
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.detail-head h2 {
  margin: 0;
  color: var(--text, #704D4C);
  font-size: 1.7rem;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.detail-head p {
  margin: 8px 0 0;
  color: var(--text-muted, #987777);
  font-size: 0.92rem;
  line-height: 1.5;
}

.delivery-date {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 18px;
  color: var(--text-muted, #987777);
  font-size: 0.86rem;
}

.delivery-symbol {
  color: var(--pink-dark, #B96F89);
}

.delivery-date strong {
  color: var(--pink-dark, #9A6478);
  font-weight: 750;
}

.action-group {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

/* BOTÕES */

.primary,
.secondary,
.danger-outline,
.small-button,
.small-danger {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  min-height: 40px;
  padding: 9px 16px;
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.primary {
  border: 1px solid transparent;
  background: linear-gradient(135deg, var(--pink, #D58BA4), var(--pink-dark, #B96F89));
  color: #fff;
  box-shadow: 0 4px 11px rgba(185, 111, 137, 0.17);
}

.primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 7px 15px rgba(185, 111, 137, 0.24);
}

.primary span {
  font-size: 1.15rem;
  line-height: 1;
}

.secondary {
  border: 1px solid var(--border, #EACBD5);
  background: var(--surface, #FFFAFB);
  color: var(--pink-dark, #A7637E);
}

.secondary:hover:not(:disabled) {
  border-color: var(--pink, #D58BA4);
  background: var(--pink-light, #F9E5EC);
}

.danger-outline {
  border: 1px solid #EDC4C4;
  background: #FFFAFA;
  color: #BD7474;
}

.danger-outline:hover:not(:disabled) {
  border-color: #D99B9B;
  background: #FFF0F0;
}

.primary:disabled,
.secondary:disabled,
.danger-outline:disabled,
.small-button:disabled,
.small-danger:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* TÍTULOS DAS SEÇÕES */

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 17px;
}

.section-head h2 {
  margin: 0;
  color: var(--text, #704D4C);
  font-size: 1.2rem;
  font-weight: 800;
}

.section-head p {
  margin: 5px 0 0;
  color: var(--text-muted, #987777);
  font-size: 0.85rem;
}

.section-eyebrow {
  margin-bottom: 5px;
  font-size: 0.65rem;
}

/* FINANCEIRO */

.finance-section {
  padding: 23px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 20px;
  background: var(--surface, #FFFAFB);
  box-shadow: 0 3px 12px rgba(150, 95, 110, 0.04);
}

.finance-section .section-head {
  margin-bottom: 20px;
}

.finance-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
}

.finance-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  padding: 19px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 16px;
  background: var(--pink-bg, #FDF6F8);
}

.finance-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  margin-bottom: 3px;
  border-radius: 11px;
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #B96F89);
  font-size: 1rem;
}

.finance-label {
  color: var(--text-muted, #987777);
  font-size: 0.83rem;
  font-weight: 600;
}

.finance-card strong {
  overflow-wrap: anywhere;
  color: var(--text, #704D4C);
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.finance-card small {
  font-size: 0.78rem;
  line-height: 1.4;
}

.finance-pending {
  border-color: #EACBD5;
  background: #FDF0F4;
}

.finance-pending .finance-card-icon {
  background: #F9E0E8;
  color: #B96F89;
}

.finance-pending strong,
.finance-pending small {
  color: #B96F89;
}

.finance-paid {
  border-color: #CDE5D6;
  background: #F0F8F2;
}

.finance-paid .finance-card-icon {
  background: #E0F0E4;
  color: #56866A;
}

.finance-paid strong,
.finance-paid small {
  color: #56866A;
}

.finance-unknown {
  border-color: #E9DCE0;
  background: #FAF5F6;
}

.finance-unknown strong,
.finance-unknown small {
  color: var(--text-muted, #927B7B);
}

/* PEÇAS */

.pieces-section {
  display: flex;
  flex-direction: column;
}

.piece-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.piece-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 22px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 19px;
  background: var(--surface, #FFFAFB);
  box-shadow: 0 3px 12px rgba(185, 111, 137, 0.045);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.piece-card:hover {
  border-color: #DDB0BF;
  box-shadow: 0 6px 17px rgba(185, 111, 137, 0.085);
}

.piece-info {
  flex: 1;
  min-width: 0;
}

.piece-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  margin-bottom: 19px;
}

.piece-number {
  display: inline-block;
  margin-bottom: 5px;
  color: var(--pink-dark, #B96F89);
  font-size: 0.7rem;
  font-weight: 750;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.piece-info h3 {
  margin: 0;
  color: var(--text, #704D4C);
  font-size: 1.12rem;
  font-weight: 800;
}

.piece-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* PARTES */

.parts {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--border, #F0DDE3);
}

.parts-heading h4 {
  margin: 0;
  color: var(--text, #704D4C);
  font-size: 0.9rem;
  font-weight: 750;
}

.parts-heading .section-eyebrow {
  margin-bottom: 4px;
}

.parts-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.part-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--border, #F0DDE3);
  border-radius: 12px;
  background: var(--pink-bg, #FDF6F8);
}

.part-info {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--text-muted, #876D70);
  font-size: 0.88rem;
}

.part-dot {
  width: 7px;
  height: 7px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--pink, #D58BA4);
}

.part-info strong {
  color: var(--text, #704D4C);
  font-weight: 750;
}

.part-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.small-button,
.small-danger {
  min-height: 32px;
  padding: 6px 11px;
  border-radius: 9px;
  font-size: 0.77rem;
}

.small-button {
  border: 1px solid var(--border, #EACBD5);
  background: var(--surface, #fff);
  color: var(--pink-dark, #A7637E);
}

.small-button:hover {
  border-color: var(--pink, #D58BA4);
  background: var(--pink-light, #F9E5EC);
}

.small-danger {
  border: 1px solid #EDC4C4;
  background: #FFFAFA;
  color: #BD7474;
}

.small-danger:hover {
  background: #FFF0F0;
}

.no-parts {
  padding: 13px;
  border: 1px dashed var(--border, #EACBD5);
  border-radius: 11px;
  background: var(--pink-bg, #FDF6F8);
  color: var(--text-muted, #A18A8A);
  font-size: 0.83rem;
}

.add-part-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: fit-content;
  min-height: 35px;
  padding: 7px 12px;
  border: 1px dashed var(--pink, #D58BA4);
  border-radius: 10px;
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #A7637E);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.add-part-button:hover {
  border-style: solid;
  background: var(--pink-soft, #F1D9E1);
}

.add-part-button span {
  font-size: 1.1rem;
  line-height: 1;
}

/* ESTADO VAZIO */

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 32px 20px;
  border: 1px dashed var(--border, #EACBD5);
  border-radius: 17px;
  background: var(--surface, #FFFAFB);
  color: var(--text-muted, #A18A8A);
  font-size: 0.88rem;
  text-align: center;
}

.empty strong {
  color: var(--text, #704D4C);
  font-size: 0.95rem;
}

.empty > span:not(.loading-decoration) {
  font-size: 0.82rem;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  margin-bottom: 3px;
  border-radius: 15px;
  background: var(--pink-light, #F9E5EC);
  color: var(--pink-dark, #B96F89);
  font-size: 1.45rem;
}

.loading-decoration {
  color: var(--pink, #D58BA4);
  font-size: 1.5rem;
}

/* MODAIS */

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow-y: auto;
  background: rgba(75, 48, 56, 0.42);
  backdrop-filter: blur(4px);
}

.modal {
  width: min(100%, 460px);
  max-height: calc(100vh - 40px);
  padding: 25px;
  overflow-y: auto;
  overscroll-behavior: contain;
  box-sizing: border-box;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 21px;
  background: var(--surface, #FFFAFB);
  box-shadow: 0 18px 50px rgba(80, 45, 57, 0.18);
  scrollbar-width: thin;
  scrollbar-color: var(--pink, #D58BA4) transparent;
}

.modal-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 19px;
}

.modal-heading h2 {
  margin: 0;
  color: var(--text, #704D4C);
  font-size: 1.3rem;
  font-weight: 800;
}

.modal-heading .section-eyebrow {
  margin-bottom: 5px;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 31px;
  height: 31px;
  flex-shrink: 0;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 10px;
  background: var(--pink-bg, #FDF6F8);
  color: var(--pink-dark, #A7637E);
  font-size: 1.3rem;
  cursor: pointer;
  transition: background 0.2s;
}

.modal-close:hover:not(:disabled) {
  background: var(--pink-light, #F9E5EC);
}

.modal-close:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal label {
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: var(--text, #795B60);
  font-size: 0.86rem;
  font-weight: 700;
}

.modal input,
.modal textarea,
.modal select {
  width: 100%;
  min-height: 43px;
  padding: 10px 12px;
  box-sizing: border-box;
  border: 1px solid var(--border, #E7CBD4);
  border-radius: 11px;
  outline: none;
  background: #fff;
  color: var(--text, #704D4C);
  font-family: inherit;
  font-size: 0.9rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.modal textarea {
  resize: vertical;
}

.modal input:focus,
.modal textarea:focus,
.modal select:focus {
  border-color: var(--pink, #D58BA4);
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.15);
}

.modal input:disabled,
.modal select:disabled {
  background: var(--pink-bg, #F7EFF2);
  color: var(--text-light, #AD9A9E);
  cursor: not-allowed;
}

.modal label small {
  color: var(--text-muted, #A18A8A);
  font-size: 0.77rem;
  font-weight: 400;
  line-height: 1.4;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

.order-edit-modal {
  width: min(100%, 560px);
}

.finance-edit-modal {
  width: min(100%, 460px);
}

.finance-modal-description {
  margin: -7px 0 18px;
  color: var(--text-muted, #987B83);
  font-size: 0.88rem;
  line-height: 1.5;
}

/* MODAL DE REABERTURA */

/* MODAL DE REABERTURA — MESMO VISUAL DO DASHBOARD */

.reopen-modal-backdrop {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(65, 39, 52, 0.48);
  backdrop-filter: blur(4px);
}

.reopen-modal {
  width: 100%;
  max-width: 440px;
  padding: 28px;
  border: 1px solid #f2dce5;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 20px 60px rgba(65, 39, 52, 0.2);
  animation: reopen-modal-enter 0.2s ease-out;
}

@keyframes reopen-modal-enter {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.reopen-modal-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 18px;
  border: 1px solid #f2dce5;
  border-radius: 17px;
  background: #fff2f6;
  color: #c96f94;
}

.reopen-modal-icon svg {
  width: 25px;
  height: 25px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.reopen-modal h3 {
  margin: 0;
  color: #604653;
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.reopen-modal-description {
  margin: 10px 0 18px;
  color: #9a7d8a;
  font-size: 0.86rem;
  line-height: 1.6;
}

.reopen-modal-description strong {
  color: #604653;
}

.reopen-modal-warning {
  padding: 15px 16px;
  border: 1px solid #f2dce5;
  border-radius: 15px;
  background: #fff8fa;
  color: #765969;
  font-size: 0.8rem;
  line-height: 1.6;
}

.reopen-modal-warning strong {
  color: #604653;
}

.reopen-modal-warning ul {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 8px 0 0;
  padding-left: 19px;
}

.reopen-modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 22px;
}

.reopen-modal-actions button {
  min-height: 44px;
  border-radius: 12px;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 750;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s, opacity 0.2s;
}

.reopen-modal-actions button:active:not(:disabled) {
  transform: scale(0.97);
}

.reopen-modal-actions button:disabled {
  opacity: 0.55;
  cursor: wait;
}

.reopen-cancel-button {
  flex: 1;
  border: 1px solid #ead9e0;
  background: #ffffff;
  color: #806b76;
}

.reopen-cancel-button:hover:not(:disabled) {
  background: #fff7fa;
}

.reopen-confirm-button {
  flex: 1.5;
  border: 1px solid #c96f94;
  background: linear-gradient(135deg, #e99bb7, #d77d9f);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(201, 111, 148, 0.18);
}

.reopen-confirm-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #e38eae, #cd7095);
}


/* MODAL DE EXCLUSÃO E ESTORNO */

.delete-modal {
  width: min(100%, 490px);
}

.delete-description {
  margin: 0 0 13px;
  color: var(--text-muted, #987777);
  font-size: 0.88rem;
  line-height: 1.6;
}

.delete-description strong {
  color: var(--text, #704D4C);
}

.delete-options {
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin-top: 19px;
}

.refund-option,
.no-refund-option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  width: 100%;
  padding: 15px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 13px;
  background: var(--pink-bg, #FDF6F8);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.refund-option {
  border-color: #E7C4CF;
  background: #FDF0F4;
}

.refund-option:hover:not(:disabled) {
  border-color: var(--pink, #D58BA4);
  background: #F9E5EC;
}

.no-refund-option:hover:not(:disabled) {
  border-color: var(--pink, #D58BA4);
  background: var(--pink-light, #F9E5EC);
}

.refund-option:disabled,
.no-refund-option:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.refund-option-title {
  color: var(--pink-dark, #A7637E);
  font-size: 0.9rem;
  font-weight: 750;
}

.refund-option-description {
  color: var(--text-muted, #987777);
  font-size: 0.8rem;
  line-height: 1.4;
}

/* PRÉVIA DO SALDO */

.remaining-preview {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 15px;
  border: 1px solid var(--border, #EACBD5);
  border-radius: 13px;
  background: var(--pink-light, #FDF0F4);
  color: var(--pink-dark, #A7637E);
}

.remaining-preview span {
  font-size: 0.82rem;
}

.remaining-preview strong {
  color: var(--pink-dark, #B96F89);
  font-size: 1.25rem;
  font-weight: 800;
}

/* MENSAGENS */

.alert {
  margin: 0;
  padding: 11px 13px;
  border: 1px solid #EFCACA;
  border-radius: 11px;
  background: #FFF2F2;
  color: #B65F5F;
  font-size: 0.84rem;
  line-height: 1.45;
}

/* ACESSIBILIDADE */

.primary:focus-visible,
.secondary:focus-visible,
.danger-outline:focus-visible,
.small-button:focus-visible,
.small-danger:focus-visible,
.add-part-button:focus-visible,
.modal-close:focus-visible,
.back:focus-visible,
.refund-option:focus-visible,
.no-refund-option:focus-visible {
  outline: 3px solid rgba(213, 139, 164, 0.35);
  outline-offset: 2px;
}

/* RESPONSIVIDADE */

@media (max-width: 850px) {
  .finance-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .finance-card:last-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 650px) {
  .details {
    gap: 19px;
  }

  .detail-head {
    flex-direction: column;
    padding: 21px;
  }

  .detail-head h2 {
    font-size: 1.45rem;
  }

  .action-group {
    width: 100%;
  }

  .action-group button {
    flex: 1;
  }

  .section-head {
    align-items: flex-start;
  }

  .section-head h2 {
    font-size: 1.08rem;
  }

  .section-head > .primary {
    flex-shrink: 0;
    padding: 9px 11px;
    font-size: 0.78rem;
  }

  .finance-section {
    padding: 18px;
  }

  .finance-section .section-head {
    flex-direction: column;
  }

  .finance-cards {
    grid-template-columns: 1fr;
  }

  .finance-card:last-child {
    grid-column: auto;
  }

  .piece-card {
    padding: 18px;
  }

  .piece-heading {
    flex-direction: column;
  }

  .piece-actions {
    width: 100%;
  }

  .piece-actions button {
    flex: 1;
  }

  .part-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .part-actions {
    width: 100%;
  }

  .part-actions button {
    flex: 1;
  }

  .modal {
    padding: 21px;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions button {
    width: 100%;
  }
}

@media (max-width: 380px) {
  .section-head {
    flex-direction: column;
  }

  .section-head > .primary {
    width: 100%;
  }

  .delivery-date {
    align-items: flex-start;
  }

  .action-group {
    flex-direction: column;
  }

  .action-group button {
    width: 100%;
  }
}

@media (max-height: 700px) {
  .modal {
    max-height: calc(100vh - 20px);
  }
}
</style>
