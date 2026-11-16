<template>
  <AppLayout>
    <div v-if="order" class="details">
      <RouterLink to="/orders" class="back">
        ← Voltar para encomendas
      </RouterLink>

      <!-- CABEÇALHO DA ENCOMENDA -->
      <div class="detail-head">
        <div>
          <span class="eyebrow">
            Encomenda #{{ String(order.orderNumber).padStart(4, "0") }}
          </span>

          <h2>{{ order.clientName }}</h2>

          <p>{{ order.description || "Sem descrição" }}</p>

          <p class="delivery-date">
            <strong>Data de entrega:</strong>
            {{
              order.deliveryDate
                ? order.deliveryDate.split("-").reverse().join("/")
                : "Não definida"
            }}
          </p>
        </div>

        <div class="action-group">
          <button class="secondary" @click="openEditOrder">Editar</button>

          <button class="danger-outline" @click="removeOrder">Excluir</button>
        </div>
      </div>

      <!-- RESUMO FINANCEIRO -->
      <section class="finance-section">
        <div class="section-head">
          <div>
            <h2>Financeiro da encomenda</h2>
            <p>Valores e pagamentos desta encomenda.</p>
          </div>

          <button class="secondary" @click="openEditFinance">
            Editar valores
          </button>
        </div>

        <div class="finance-cards">
          <article class="finance-card">
            <span>Valor total</span>
            <strong>{{ formatCurrency(order.totalAmount) }}</strong>
          </article>

          <article class="finance-card">
            <span>Valor pago</span>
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
            <span>Saldo restante</span>

            <strong>{{ formatCurrency(remainingAmount) }}</strong>

            <small v-if="remainingAmount !== null">
              {{
                remainingAmount > 0 ? "Valor a receber" : "Encomenda quitada"
              }}
            </small>

            <small v-else> Informe o valor total para calcular o saldo. </small>
          </article>
        </div>
      </section>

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
          <div class="piece-info">
            <span class="eyebrow">Peça #{{ piece.id }}</span>

            <h3>{{ piece.name }}</h3>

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
                    <span>{{ part.name }}: </span>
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

                    <button class="small-danger" @click="removePart(part.id)">
                      Excluir
                    </button>
                  </div>
                </div>
              </div>

              <span v-else>Nenhuma parte cadastrada.</span>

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
          <h2 id="edit-order-title">Editar encomenda</h2>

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

            <!-- STATUS DA ENCOMENDA -->
            <label>
              Status da encomenda

              <select v-model="editStatus">
                <option value="PENDING">Pendente</option>
                <option value="IN_PRODUCTION">Em produção</option>
                <option value="COMPLETED">Concluída</option>
              </select>

              <small> Selecione a situação atual da encomenda. </small>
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
          <h2 id="edit-finance-title">Editar valores</h2>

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

              <small> Se ainda não houve pagamento, informe 0. </small>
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
            <button class="secondary" @click="showPieceModal = false">
              Cancelar
            </button>

            <button
              class="primary"
              :disabled="savingPiece || !pieceName.trim()"
              @click="savePiece"
            >
              {{ savingPiece ? "Salvando..." : "Salvar" }}
            </button>
          </div>

          <p v-if="pieceError" class="alert">
            {{ pieceError }}
          </p>
        </div>
      </div>

      <!-- MODAL PARTE -->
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
            <button class="secondary" @click="showPartModal = false">
              Cancelar
            </button>

            <button
              class="primary"
              :disabled="savingPart || !partName.trim() || partWeight === null"
              @click="savePart"
            >
              {{ savingPart ? "Salvando..." : "Salvar" }}
            </button>
          </div>

          <p v-if="partError" class="alert">
            {{ partError }}
          </p>
        </div>
      </div>
    </div>

    <div v-else class="empty">Carregando...</div>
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
  if (!order.value) return;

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
  if (!order.value || financialError.value || savingFinancial.value) {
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

async function removeOrder() {
  if (
    !confirm(
      "Excluir esta encomenda? Todas as peças relacionadas também serão excluídas.",
    )
  ) {
    return;
  }

  if (!order.value) return;

  try {
    await deleteOrder(order.value.id);

    router.push("/orders");
  } catch (e: any) {
    alert(e.response?.data?.message || "Não foi possível excluir a encomenda.");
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
  color: #704d4c;
}

/* VOLTAR */

.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  color: #b96f89;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s;
}

.back:hover {
  color: #96566f;
}

/* CABEÇALHO */

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 28px;
  border: 1px solid #eacbd5;
  border-radius: 20px;
  background: #fffbfc;
  box-shadow: 0 4px 14px rgba(185, 111, 137, 0.06);
}

.eyebrow {
  display: inline-block;
  margin-bottom: 8px;
  color: #b96f89;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.detail-head h2 {
  margin: 0;
  color: #704d4c;
  font-size: 1.7rem;
  font-weight: 700;
}

.detail-head p {
  margin: 8px 0 0;
  color: #927b7b;
  font-size: 0.95rem;
  line-height: 1.5;
}

.detail-head .delivery-date {
  margin-top: 18px;
  color: #704d4c;
  font-size: 0.9rem;
}

.delivery-date strong {
  color: #9a6478;
}

.action-group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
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
  gap: 6px;
  min-height: 40px;
  padding: 9px 16px;
  border-radius: 11px;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s,
    color 0.2s,
    transform 0.2s;
}

.primary {
  border: 1px solid #d58ba4;
  background: #d58ba4;
  color: #fff;
}

.primary:hover:not(:disabled) {
  border-color: #b96f89;
  background: #b96f89;
  transform: translateY(-1px);
}

.secondary {
  border: 1px solid #eacbd5;
  background: #fff7f9;
  color: #a7637e;
}

.secondary:hover:not(:disabled) {
  border-color: #dba3b7;
  background: #f9e8ee;
}

.danger-outline {
  border: 1px solid #edc4c4;
  background: #fffafa;
  color: #bd7474;
}

.danger-outline:hover {
  border-color: #d99b9b;
  background: #fff0f0;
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
  margin-bottom: 16px;
}

.section-head h2 {
  margin: 0;
  color: #704d4c;
  font-size: 1.2rem;
  font-weight: 700;
}

.section-head p {
  margin: 5px 0 0;
  color: #a18a8a;
  font-size: 0.88rem;
}

/* FINANCEIRO */

.finance-section {
  margin: 0;
  padding: 24px;
  border: 1px solid #eacbd5;
  border-radius: 18px;
  background: #fffafb;
}

.finance-section .section-head {
  margin-bottom: 20px;
}

.finance-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.finance-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 20px;
  border: 1px solid #efdce2;
  border-radius: 15px;
  background: #fff5f8;
}

.finance-card > span {
  color: #987b83;
  font-size: 0.88rem;
  font-weight: 500;
}

.finance-card strong {
  color: #704d4c;
  font-size: 1.35rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.finance-card small {
  font-size: 0.8rem;
  line-height: 1.4;
}

.finance-pending {
  border-color: #eacbd5;
  background: #fdf0f4;
}

.finance-pending strong,
.finance-pending small {
  color: #b96f89;
}

.finance-paid {
  border-color: #cde5d6;
  background: #f0f8f2;
}

.finance-paid strong,
.finance-paid small {
  color: #56866a;
}

.finance-unknown {
  border-color: #e9dce0;
  background: #faf5f6;
}

.finance-unknown strong,
.finance-unknown small {
  color: #927b7b;
}

/* PEÇAS */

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
  border: 1px solid #eacbd5;
  border-radius: 17px;
  background: #fffbfc;
  box-shadow: 0 3px 12px rgba(185, 111, 137, 0.05);
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.piece-card:hover {
  border-color: #ddb0bf;
  box-shadow: 0 5px 16px rgba(185, 111, 137, 0.09);
}

.piece-info {
  flex: 1;
  min-width: 0;
}

.piece-info h3 {
  margin: 0 0 18px;
  color: #704d4c;
  font-size: 1.15rem;
  font-weight: 700;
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
  padding-top: 15px;
  border-top: 1px solid #f0dfe4;
}

.parts > span:not(.eyebrow) {
  color: #a18a8a;
  font-size: 0.86rem;
}

.parts .eyebrow {
  margin-bottom: 0;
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
  border: 1px solid #f0dfe4;
  border-radius: 11px;
  background: #fff7f9;
}

.part-info {
  color: #876d70;
  font-size: 0.9rem;
}

.part-info strong {
  color: #704d4c;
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
  border-radius: 8px;
  font-size: 0.8rem;
}

.small-button {
  border: 1px solid #eacbd5;
  background: #fff;
  color: #a7637e;
}

.small-button:hover {
  background: #f9e8ee;
}

.small-danger {
  border: 1px solid #edc4c4;
  background: #fffafa;
  color: #bd7474;
}

.small-danger:hover {
  background: #fff0f0;
}

.parts > .secondary {
  width: fit-content;
}

/* ESTADO VAZIO */

.empty {
  padding: 32px 20px;
  border: 1px dashed #dfb9c6;
  border-radius: 16px;
  background: #fff8fa;
  color: #a18a8a;
  font-size: 0.92rem;
  text-align: center;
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
  backdrop-filter: blur(3px);
}

.modal {
  width: min(100%, 460px);
  max-height: calc(100vh - 40px);
  padding: 26px;
  overflow-y: auto;
  overscroll-behavior: contain;
  box-sizing: border-box;
  border: 1px solid #eacbd5;
  border-radius: 20px;
  background: #fffbfc;
  box-shadow: 0 18px 50px rgba(80, 45, 57, 0.18);
  scrollbar-width: thin;
  scrollbar-color: #dba3b7 transparent;
}

.modal h2 {
  margin: 0 0 20px;
  color: #704d4c;
  font-size: 1.35rem;
}

.modal label {
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: #795b60;
  font-size: 0.88rem;
  font-weight: 600;
}

.modal form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal input,
.modal textarea,
.modal select {
  width: 100%;
  min-height: 42px;
  padding: 10px 12px;
  box-sizing: border-box;
  border: 1px solid #e7cbd4;
  border-radius: 10px;
  outline: none;
  background: #fff;
  color: #704d4c;
  font-family: inherit;
  font-size: 0.92rem;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.modal textarea {
  resize: vertical;
}

.modal input:focus,
.modal textarea:focus,
.modal select:focus {
  border-color: #d58ba4;
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.15);
}

.modal input:disabled {
  background: #f7eff2;
  color: #ad9a9e;
  cursor: not-allowed;
}

.modal label small {
  color: #a18a8a;
  font-size: 0.78rem;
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
  margin: -8px 0 18px;
  color: #987b83;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* PRÉVIA DO SALDO */

.remaining-preview {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 15px;
  border: 1px solid #eacbd5;
  border-radius: 12px;
  background: #fdf0f4;
  color: #a7637e;
}

.remaining-preview span {
  font-size: 0.84rem;
}

.remaining-preview strong {
  color: #b96f89;
  font-size: 1.25rem;
}

/* MENSAGENS */

.alert {
  margin: 0;
  padding: 11px 13px;
  border: 1px solid #efcaca;
  border-radius: 10px;
  background: #fff2f2;
  color: #b65f5f;
  font-size: 0.86rem;
  line-height: 1.4;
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
    gap: 18px;
  }

  .detail-head {
    flex-direction: column;
    padding: 21px;
  }

  .detail-head h2 {
    font-size: 1.4rem;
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

  .section-head .primary {
    flex-shrink: 0;
    padding: 9px 11px;
    font-size: 0.8rem;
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
    flex-direction: column;
    padding: 18px;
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

  .section-head .primary {
    width: 100%;
  }
}

@media (max-height: 700px) {
  .modal {
    max-height: calc(100vh - 20px);
  }
}
</style>
