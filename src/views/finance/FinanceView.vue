
<template>
  <AppLayout>
    <div class="finance-page">
      <div class="page-heading">
        <div>
          <span class="eyebrow">Organização financeira</span>
          <h2>Seu dinheiro em ordem</h2>
          <p>
            Acompanhe suas entradas, saídas e saldo em um só lugar.
          </p>
        </div>
      </div>

      <!-- Resumo financeiro -->
      <section class="filters-card">
        <div class="filters-heading">
          <div>
            <h3>Período</h3>
            <p>Selecione as datas para consultar seu resumo.</p>
          </div>
        </div>

        <form class="filters-form" @submit.prevent="loadSummary">
          <div class="filter-field">
            <label for="startDate">Data inicial</label>
            <input id="startDate" v-model="startDate" type="date" />
          </div>

          <div class="filter-field">
            <label for="endDate">Data final</label>
            <input id="endDate" v-model="endDate" type="date" />
          </div>

          <button class="filter-button" type="submit" :disabled="loading">
            {{ loading ? "Consultando..." : "Filtrar" }}
          </button>
        </form>
      </section>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <div v-if="success" class="success-message">
        {{ success }}
      </div>

      <div v-if="loading && !summary" class="loading-message">
        Carregando resumo financeiro...
      </div>

      <section v-else class="summary-grid">
        <article class="summary-card income-card">
          <div class="card-top">
            <span class="card-label">Total de entradas</span>
            <div class="card-icon income-icon">↑</div>
          </div>

          <strong class="card-value">
            {{ formatCurrency(summary?.totalIncome ?? 0) }}
          </strong>

          <span class="card-description">Dinheiro que entrou</span>
        </article>

        <article class="summary-card expense-card">
          <div class="card-top">
            <span class="card-label">Total de saídas</span>
            <div class="card-icon expense-icon">↓</div>
          </div>

          <strong class="card-value">
            {{ formatCurrency(summary?.totalExpense ?? 0) }}
          </strong>

          <span class="card-description">Dinheiro que saiu</span>
        </article>

        <article class="summary-card balance-card">
          <div class="card-top">
            <span class="card-label">Saldo do período</span>
            <div class="card-icon balance-icon">R$</div>
          </div>

          <strong class="card-value">
            {{ formatCurrency(summary?.balance ?? 0) }}
          </strong>

          <span class="card-description">Entradas menos saídas</span>
        </article>
      </section>

      <!-- Cadastro de lançamento -->
      <section class="form-card">
        <div class="section-heading">
          <div>
            <span class="eyebrow">Novo registro</span>
            <h3>Adicionar lançamento</h3>
            <p>
              Registre o dinheiro que entrou ou saiu do seu ateliê.
            </p>
          </div>
        </div>

        <form class="transaction-form" @submit.prevent="handleSaveTransaction">
          <div class="type-selector">
            <button
              type="button"
              class="type-option income-option"
              :class="{ selected: transactionType === TransactionType.INCOME }"
              @click="transactionType = TransactionType.INCOME"
            >
              <span>↑</span>
              Entrada
            </button>

            <button
              type="button"
              class="type-option expense-option"
              :class="{ selected: transactionType === TransactionType.EXPENSE }"
              @click="transactionType = TransactionType.EXPENSE"
            >
              <span>↓</span>
              Saída
            </button>
          </div>

          <div class="form-grid">
            <div class="form-field description-field">
              <label for="description">Descrição</label>
              <input
                id="description"
                v-model.trim="description"
                type="text"
                maxlength="150"
                placeholder="Ex.: Venda de encomenda"
                required
              />
            </div>

            <div class="form-field">
              <label for="amount">Valor (R$)</label>
              <input
                id="amount"
                v-model="amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0,00"
                required
              />
            </div>

            <div class="form-field">
              <label for="transactionDate">Data</label>
              <input
                id="transactionDate"
                v-model="transactionDate"
                type="date"
                required
              />
            </div>

            <div class="form-field">
              <label for="category">Categoria</label>
              <select id="category" v-model="categoryId">
                <option value="">Sem categoria</option>
                <option
                  v-for="category in categories"
                  :key="category.id"
                  :value="String(category.id)"
                >
                  {{ category.name }}
                </option>
              </select>
            </div>
          </div>

          <p v-if="categoriesError" class="field-hint error-text">
            {{ categoriesError }}
          </p>

          <div class="form-actions">
            <button
              class="save-button"
              type="submit"
              :disabled="saving"
            >
              {{ saving ? "Salvando..." : "Salvar lançamento" }}
            </button>
          </div>
        </form>
      </section>

      <!-- Lista de movimentações -->
      <section class="transactions-card">
        <div class="section-heading transactions-heading">
          <div>
            <span class="eyebrow">Histórico financeiro</span>
            <h3>Movimentações</h3>
            <p>Confira os lançamentos registrados no seu ateliê.</p>
          </div>

          <span class="transaction-count">
            {{ transactions.length }}
            {{ transactions.length === 1 ? "lançamento" : "lançamentos" }}
          </span>
        </div>

        <div v-if="transactionsLoading" class="list-message">
          Carregando movimentações...
        </div>

        <div v-else-if="transactionsError" class="list-message error-text">
          {{ transactionsError }}
          <button class="retry-button" type="button" @click="loadTransactions">
            Tentar novamente
          </button>
        </div>

        <div v-else-if="transactions.length === 0" class="empty-state">
          <div class="empty-icon">R$</div>
          <h4>Nenhuma movimentação ainda</h4>
          <p>
            Os lançamentos que você cadastrar aparecerão aqui.
          </p>
        </div>

        <div v-else class="transactions-list">
          <article
            v-for="transaction in transactions"
            :key="transaction.id"
            class="transaction-item"
          >
            <div
              class="transaction-icon"
              :class="
                transaction.type === TransactionType.INCOME
                  ? 'transaction-income-icon'
                  : 'transaction-expense-icon'
              "
            >
              {{ transaction.type === TransactionType.INCOME ? "↑" : "↓" }}
            </div>

            <div class="transaction-info">
              <strong>{{ transaction.description }}</strong>

              <div class="transaction-meta">
                <span>{{ formatDate(transaction.date) }}</span>
                <span class="meta-separator">·</span>
                <span>{{ transaction.category?.name || "Sem categoria" }}</span>
              </div>
            </div>

            <div
              class="transaction-amount"
              :class="
                transaction.type === TransactionType.INCOME
                  ? 'income-amount'
                  : 'expense-amount'
              "
            >
              {{ transaction.type === TransactionType.INCOME ? "+" : "-" }}
              {{ formatCurrency(transaction.amount / 100) }}
            </div>

            <div
              v-if="!transaction.order"
              class="transaction-actions"
            >
              <button
                class="edit-button"
                type="button"
                :disabled="saving || editingTransactionId !== null || deletingTransactionId !== null"
                @click="startEditTransaction(transaction)"
              >
                Editar
              </button>

              <button
                class="delete-button"
                type="button"
                :disabled="deletingTransactionId === transaction.id || saving || editingTransactionId !== null"
                @click="handleDeleteTransaction(transaction)"
              >
                {{
                  deletingTransactionId === transaction.id
                    ? "Excluindo..."
                    : "Excluir"
                }}
              </button>
            </div>

            <span
              v-else
              class="automatic-label"
              title="Movimentação vinculada a uma encomenda"
            >
              Automático
            </span>
          </article>
        </div>
      </section>

      <!-- Modal de edição -->
      <div
        v-if="showEditModal"
        class="modal-overlay"
        @click.self="cancelEdit"
        @keydown.esc="cancelEdit"
      >
        <section
          class="edit-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editModalTitle"
        >
          <div class="modal-heading">
            <div>
              <span class="eyebrow">Editar registro</span>
              <h3 id="editModalTitle">Editar lançamento</h3>
              <p>Atualize as informações desta movimentação.</p>
            </div>

            <button
              class="modal-close"
              type="button"
              aria-label="Fechar modal"
              :disabled="saving"
              @click="cancelEdit"
            >
              ×
            </button>
          </div>

          <form class="transaction-form" @submit.prevent="handleUpdateTransaction">
            <div class="type-selector">
              <button
                type="button"
                class="type-option income-option"
                :class="{ selected: editTransactionType === TransactionType.INCOME }"
                @click="editTransactionType = TransactionType.INCOME"
              >
                <span>↑</span>
                Entrada
              </button>

              <button
                type="button"
                class="type-option expense-option"
                :class="{ selected: editTransactionType === TransactionType.EXPENSE }"
                @click="editTransactionType = TransactionType.EXPENSE"
              >
                <span>↓</span>
                Saída
              </button>
            </div>

            <div class="form-grid">
              <div class="form-field description-field">
                <label for="editDescription">Descrição</label>
                <input
                  id="editDescription"
                  v-model.trim="editDescription"
                  type="text"
                  maxlength="150"
                  placeholder="Ex.: Compra de materiais"
                  required
                />
              </div>

              <div class="form-field">
                <label for="editAmount">Valor (R$)</label>
                <input
                  id="editAmount"
                  v-model="editAmount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0,00"
                  required
                />
              </div>

              <div class="form-field">
                <label for="editTransactionDate">Data</label>
                <input
                  id="editTransactionDate"
                  v-model="editTransactionDate"
                  type="date"
                  required
                />
              </div>

              <div class="form-field">
                <label for="editCategory">Categoria</label>
                <select id="editCategory" v-model="editCategoryId">
                  <option value="">Sem categoria</option>
                  <option
                    v-for="category in categories"
                    :key="category.id"
                    :value="String(category.id)"
                  >
                    {{ category.name }}
                  </option>
                </select>
              </div>
            </div>

            <p v-if="editError" class="field-hint error-text">
              {{ editError }}
            </p>

            <div class="modal-actions">
              <button
                class="cancel-button"
                type="button"
                :disabled="saving"
                @click="cancelEdit"
              >
                Cancelar
              </button>

              <button
                class="save-button"
                type="submit"
                :disabled="saving"
              >
                {{ saving ? "Salvando..." : "Salvar alterações" }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import AppLayout from "../../layouts/AppLayout.vue";

import {
  getTransactionSummary,
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../../services/transactions.service";

import { getCategories } from "../../services/categories.service";

import {
  TransactionType,
  type Category,
  type Transaction,
  type TransactionSummary,
} from "../../types";

const summary = ref<TransactionSummary | null>(null);
const categories = ref<Category[]>([]);
const transactions = ref<Transaction[]>([]);

const loading = ref(false);
const saving = ref(false);
const transactionsLoading = ref(false);
const deletingTransactionId = ref<number | null>(null);

const error = ref("");
const success = ref("");
const categoriesError = ref("");
const transactionsError = ref("");

/* Campos do formulário de cadastro */
const description = ref("");
const amount = ref("");
const transactionType = ref<TransactionType>(TransactionType.INCOME);
const categoryId = ref("");
const transactionDate = ref(getLocalDate(new Date()));

/* Campos do modal de edição */
const showEditModal = ref(false);
const editingTransactionId = ref<number | null>(null);
const editDescription = ref("");
const editAmount = ref("");
const editTransactionType = ref<TransactionType>(TransactionType.INCOME);
const editCategoryId = ref("");
const editTransactionDate = ref(getLocalDate(new Date()));
const editError = ref("");

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const today = new Date();

const startDate = ref(
  getLocalDate(new Date(today.getFullYear(), today.getMonth(), 1)),
);

const endDate = ref(
  getLocalDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
);

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  return new Intl.DateTimeFormat("pt-BR").format(
    new Date(year, month - 1, day),
  );
}

async function loadSummary() {
  error.value = "";

  if (startDate.value && endDate.value && startDate.value > endDate.value) {
    error.value = "A data inicial não pode ser posterior à data final.";
    return;
  }

  loading.value = true;

  try {
    summary.value = await getTransactionSummary({
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined,
    });
  } catch (err) {
    console.error("Error loading financial summary:", err);
    error.value = "Não foi possível carregar o resumo financeiro.";
  } finally {
    loading.value = false;
  }
}

async function loadCategories() {
  categoriesError.value = "";

  try {
    categories.value = await getCategories();
  } catch (err) {
    console.error("Error loading categories:", err);
    categoriesError.value =
      "Não foi possível carregar as categorias. Você ainda pode cadastrar sem categoria.";
  }
}

async function loadTransactions() {
  transactionsLoading.value = true;
  transactionsError.value = "";

  try {
    transactions.value = await getTransactions();
  } catch (err) {
    console.error("Error loading transactions:", err);
    transactionsError.value =
      "Não foi possível carregar as movimentações.";
  } finally {
    transactionsLoading.value = false;
  }
}

function resetForm() {
  description.value = "";
  amount.value = "";
  transactionType.value = TransactionType.INCOME;
  categoryId.value = "";
  transactionDate.value = getLocalDate(new Date());
}

function cancelEdit() {
  if (saving.value) return;

  showEditModal.value = false;
  editingTransactionId.value = null;
  editDescription.value = "";
  editAmount.value = "";
  editTransactionType.value = TransactionType.INCOME;
  editCategoryId.value = "";
  editTransactionDate.value = getLocalDate(new Date());
  editError.value = "";
}

function startEditTransaction(transaction: Transaction) {
  error.value = "";
  success.value = "";
  editError.value = "";

  editingTransactionId.value = transaction.id;
  editDescription.value = transaction.description;
  editAmount.value = (transaction.amount / 100).toFixed(2);
  editTransactionType.value = transaction.type;
  editCategoryId.value = transaction.category
    ? String(transaction.category.id)
    : "";
  editTransactionDate.value = transaction.date;

  showEditModal.value = true;
}

function validateAmount(value: string): number | null {
  const numericAmount = Number(value);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return null;
  }

  const amountInCents = Math.round(numericAmount * 100);

  if (!Number.isSafeInteger(amountInCents) || amountInCents <= 0) {
    return null;
  }

  return amountInCents;
}

async function handleSaveTransaction() {
  error.value = "";
  success.value = "";

  if (!description.value.trim()) {
    error.value = "Informe uma descrição para o lançamento.";
    return;
  }

  const amountInCents = validateAmount(amount.value);

  if (amountInCents === null) {
    error.value = "Informe um valor válido maior que zero.";
    return;
  }

  if (!transactionDate.value) {
    error.value = "Informe uma data para o lançamento.";
    return;
  }

  saving.value = true;

  const payload = {
    description: description.value,
    amount: amountInCents,
    type: transactionType.value,
    date: transactionDate.value,
    categoryId: categoryId.value ? Number(categoryId.value) : null,
  };

  try {
    await createTransaction(payload);

    resetForm();
    success.value = "Lançamento cadastrado com sucesso!";

    await Promise.all([
      loadSummary(),
      loadTransactions(),
    ]);
  } catch (err) {
    console.error("Error creating transaction:", err);
    error.value = "Não foi possível cadastrar o lançamento.";
  } finally {
    saving.value = false;
  }
}

async function handleUpdateTransaction() {
  editError.value = "";

  if (editingTransactionId.value === null) {
    editError.value = "Não foi possível identificar o lançamento.";
    return;
  }

  if (!editDescription.value.trim()) {
    editError.value = "Informe uma descrição para o lançamento.";
    return;
  }

  const amountInCents = validateAmount(editAmount.value);

  if (amountInCents === null) {
    editError.value = "Informe um valor válido maior que zero.";
    return;
  }

  if (!editTransactionDate.value) {
    editError.value = "Informe uma data para o lançamento.";
    return;
  }

  saving.value = true;

  const payload = {
    description: editDescription.value,
    amount: amountInCents,
    type: editTransactionType.value,
    date: editTransactionDate.value,
    categoryId: editCategoryId.value
      ? Number(editCategoryId.value)
      : null,
  };

  try {
    await updateTransaction(editingTransactionId.value, payload);

    showEditModal.value = false;
    editingTransactionId.value = null;

    success.value = "Lançamento atualizado com sucesso!";

    await Promise.all([
      loadSummary(),
      loadTransactions(),
    ]);
  } catch (err) {
    console.error("Error updating transaction:", err);
    editError.value = "Não foi possível atualizar o lançamento.";
  } finally {
    saving.value = false;
  }
}

async function handleDeleteTransaction(transaction: Transaction) {
  const confirmed = window.confirm(
    `Deseja realmente excluir o lançamento "${transaction.description}"? Esta ação não poderá ser desfeita.`,
  );

  if (!confirmed) {
    return;
  }

  error.value = "";
  success.value = "";
  deletingTransactionId.value = transaction.id;

  try {
    await deleteTransaction(transaction.id);

    success.value = "Lançamento excluído com sucesso!";

    await Promise.all([
      loadSummary(),
      loadTransactions(),
    ]);
  } catch (err) {
    console.error("Error deleting transaction:", err);
    error.value = "Não foi possível excluir o lançamento.";
  } finally {
    deletingTransactionId.value = null;
  }
}

onMounted(() => {
  loadSummary();
  loadCategories();
  loadTransactions();
});
</script>

<style scoped>
.finance-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-heading h2 {
  margin: 5px 0 6px;
  color: #704d4c;
  font-size: 24px;
  font-weight: 700;
}

.page-heading p,
.filters-heading p,
.section-heading p {
  margin: 0;
  color: #9b7b7c;
  font-size: 14px;
}

.eyebrow {
  color: #b96f89;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.filters-card,
.form-card,
.transactions-card {
  padding: 22px;
  background: #ffFAFB;
  border: 1px solid #eacbd5;
  border-radius: 16px;
}

.filters-heading h3,
.section-heading h3 {
  margin: 0 0 5px;
  color: #704d4c;
  font-size: 18px;
}

.filters-form {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  margin-top: 20px;
}

.filter-field,
.form-field {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.filter-field label,
.form-field label {
  color: #704d4c;
  font-size: 13px;
  font-weight: 600;
}

.filter-field input,
.form-field input,
.form-field select {
  width: 100%;
  min-height: 43px;
  padding: 9px 12px;
  color: #704d4c;
  background: #fff;
  border: 1px solid #eacbd5;
  border-radius: 9px;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.filter-field input:focus,
.form-field input:focus,
.form-field select:focus {
  border-color: #d58ba4;
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.12);
}

.filter-button,
.save-button {
  min-height: 43px;
  padding: 0 24px;
  color: #fff;
  background: #d58ba4;
  border: none;
  border-radius: 9px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.filter-button:hover:not(:disabled),
.save-button:hover:not(:disabled) {
  background: #b96f89;
  transform: translateY(-1px);
}

.filter-button:disabled,
.save-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.summary-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 22px;
  background: #ffFAFB;
  border: 1px solid #eacbd5;
  border-radius: 16px;
  box-shadow: 0 3px 12px rgba(112, 77, 76, 0.035);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.card-label {
  color: #8f7272;
  font-size: 13px;
  font-weight: 600;
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  font-size: 21px;
  font-weight: 700;
}

.income-icon {
  color: #659b78;
  background: #eaf4ec;
}

.expense-icon {
  color: #c27b83;
  background: #fae9ec;
}

.balance-icon {
  color: #b96f89;
  background: #f8e8ee;
  font-size: 13px;
}

.card-value {
  margin-top: 22px;
  color: #704d4c;
  font-size: 25px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.card-description {
  margin-top: 7px;
  color: #a58b8b;
  font-size: 12px;
}

/* Formulário de lançamento */

.section-heading {
  margin-bottom: 22px;
}

.transaction-form {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.type-selector {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 180px));
  gap: 12px;
}

.type-option {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 44px;
  color: #8f7272;
  background: #fff;
  border: 1px solid #eacbd5;
  border-radius: 10px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.type-option span {
  font-size: 18px;
  font-weight: 700;
}

.income-option.selected {
  color: #568866;
  background: #edf6ef;
  border-color: #a9cfb1;
}

.expense-option.selected {
  color: #bd747e;
  background: #fff0f1;
  border-color: #e6b9c0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.description-field {
  grid-column: span 2;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.save-button {
  min-width: 190px;
}

.field-hint {
  margin: -10px 0 0;
  font-size: 12px;
}

.error-text {
  color: #a34e5b;
}

.loading-message,
.error-message,
.success-message {
  padding: 15px 18px;
  border-radius: 12px;
  font-size: 14px;
  text-align: center;
}

.loading-message {
  color: #9b7b7c;
  background: #fffafb;
  border: 1px solid #eacbd5;
}

.error-message {
  color: #a34e5b;
  background: #fff0f1;
  border: 1px solid #f0cbd0;
}

.success-message {
  color: #568866;
  background: #edf6ef;
  border: 1px solid #c6dfcb;
}

/* Histórico de movimentações */

.transactions-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.transaction-count {
  padding: 7px 12px;
  color: #b96f89;
  background: #f8e8ee;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.transactions-list {
  display: flex;
  flex-direction: column;
}

.transaction-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid #f1e1e6;
}

.transaction-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.transaction-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  font-size: 21px;
  font-weight: 700;
}

.transaction-income-icon {
  color: #568866;
  background: #edf6ef;
}

.transaction-expense-icon {
  color: #bd747e;
  background: #fff0f1;
}

.transaction-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.transaction-info strong {
  overflow: hidden;
  color: #704d4c;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.transaction-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  color: #a58b8b;
  font-size: 12px;
}

.meta-separator {
  color: #d5b7c0;
}

.transaction-amount {
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 700;
  text-align: right;
}

.income-amount {
  color: #568866;
}

.expense-amount {
  color: #bd747e;
}

.transaction-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 7px;
}

.edit-button,
.delete-button {
  padding: 7px 11px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, opacity 0.2s;
}

.edit-button {
  color: #a65f7b;
  background: #f8e8ee;
  border: 1px solid #edcfda;
}

.edit-button:hover:not(:disabled) {
  background: #f2dce5;
}

.delete-button {
  color: #a34e5b;
  background: #fff0f1;
  border: 1px solid #f0cbd0;
}

.delete-button:hover:not(:disabled) {
  background: #fbe1e4;
}

.edit-button:disabled,
.delete-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.automatic-label {
  flex-shrink: 0;
  padding: 6px 9px;
  color: #9b7b7c;
  background: #f8f1f3;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.list-message {
  padding: 24px 12px;
  color: #9b7b7c;
  font-size: 13px;
  text-align: center;
}

.retry-button {
  display: block;
  margin: 12px auto 0;
  padding: 8px 14px;
  color: #b96f89;
  background: #f8e8ee;
  border: none;
  border-radius: 8px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 15px;
  text-align: center;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 14px;
  color: #b96f89;
  background: #f8e8ee;
  border-radius: 15px;
  font-size: 17px;
  font-weight: 700;
}

.empty-state h4 {
  margin: 0 0 7px;
  color: #704d4c;
  font-size: 15px;
}

.empty-state p {
  margin: 0;
  color: #a58b8b;
  font-size: 13px;
}

/* Modal de edição */

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(65, 43, 46, 0.48);
  backdrop-filter: blur(3px);
  overflow-y: auto;
}

.edit-modal {
  width: 100%;
  max-width: 620px;
  max-height: calc(100vh - 40px);
  padding: 26px;
  background: #ffFAFB;
  border: 1px solid #eacbd5;
  border-radius: 18px;
  box-shadow: 0 18px 55px rgba(65, 43, 46, 0.2);
  overflow-y: auto;
  animation: modal-appear 0.2s ease-out;
}

@keyframes modal-appear {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 24px;
}

.modal-heading h3 {
  margin: 5px 0 6px;
  color: #704d4c;
  font-size: 20px;
}

.modal-heading p {
  margin: 0;
  color: #9b7b7c;
  font-size: 13px;
}

.modal-close {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: #9b7b7c;
  background: #f8e8ee;
  border: none;
  border-radius: 9px;
  font-size: 25px;
  line-height: 1;
  cursor: pointer;
}

.modal-close:hover:not(:disabled) {
  color: #704d4c;
  background: #f2dce5;
}

.modal-close:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 5px;
}

.cancel-button {
  min-height: 43px;
  padding: 0 20px;
  color: #9b7b7c;
  background: #fff;
  border: 1px solid #eacbd5;
  border-radius: 9px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.cancel-button:hover:not(:disabled) {
  background: #fff3f6;
}

.cancel-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* Responsividade */

@media (max-width: 900px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .balance-card {
    grid-column: span 2;
  }

  .transaction-item {
    flex-wrap: wrap;
  }

  .transaction-actions,
  .automatic-label {
    margin-left: auto;
  }
}

@media (max-width: 620px) {
  .finance-page {
    gap: 18px;
  }

  .page-heading h2 {
    font-size: 21px;
  }

  .filters-card,
  .form-card,
  .transactions-card {
    padding: 17px;
  }

  .filters-form {
    flex-direction: column;
    align-items: stretch;
    gap: 13px;
  }

  .filter-button,
  .save-button {
    width: 100%;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .balance-card {
    grid-column: auto;
  }

  .summary-card {
    padding: 18px;
  }

  .card-value {
    margin-top: 15px;
    font-size: 23px;
  }

  .type-selector {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .description-field {
    grid-column: auto;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions .save-button {
    width: 100%;
  }

  .transactions-heading {
    align-items: flex-start;
  }

  .transaction-item {
    gap: 10px;
  }

  .transaction-icon {
    width: 36px;
    height: 36px;
  }

  .transaction-info {
    flex-basis: calc(100% - 50px);
  }

  .transaction-info strong {
    font-size: 13px;
  }

  .transaction-meta {
    font-size: 11px;
  }

  .transaction-amount {
    margin-left: 46px;
    font-size: 12px;
  }

  .transaction-actions {
    margin-left: auto;
  }

  .edit-modal {
    padding: 20px 17px;
  }

  .modal-heading h3 {
    font-size: 18px;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions .cancel-button,
  .modal-actions .save-button {
    width: 100%;
  }
}
</style>
