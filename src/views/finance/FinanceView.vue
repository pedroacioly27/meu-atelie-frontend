
<template>
  <AppLayout>
    <div class="finance-page">
      <div class="page-heading">
        <div>
          <span class="eyebrow">Organização financeira</span>
          <h2>Seu dinheiro em ordem</h2>
          <p>Acompanhe suas entradas, saídas e saldo em um só lugar.</p>
        </div>
      </div>

      <!-- Abas do financeiro -->
      <nav class="finance-tabs">
        <button
          type="button"
          class="finance-tab"
          :class="{ active: activeTab === 'transactions' }"
          @click="activeTab = 'transactions'"
        >
          <span>↕</span>
          Movimentações
        </button>

        <button
          type="button"
          class="finance-tab"
          :class="{ active: activeTab === 'categories' }"
          @click="activeTab = 'categories'"
        >
          <span>▦</span>
          Categorias
          <span class="tab-count">{{ categories.length }}</span>
        </button>
      </nav>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <div v-if="success" class="success-message">
        {{ success }}
      </div>

      <!-- ABA: MOVIMENTAÇÕES -->
      <template v-if="activeTab === 'transactions'">
        <!-- Filtro de período -->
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

        <div v-if="loading && !summary" class="loading-message">
          Carregando resumo financeiro...
        </div>

        <!-- Resumo financeiro -->
        <section v-else class="summary-grid">
          <article class="summary-card income-card">
            <span class="card-label">Total de entradas</span>

            <strong class="card-value">
              {{ formatCurrency(summary?.totalIncome ?? 0) }}
            </strong>

            <span class="card-description">Dinheiro que entrou</span>
          </article>

          <article class="summary-card expense-card">
            <span class="card-label">Total de saídas</span>

            <strong class="card-value">
              {{ formatCurrency(summary?.totalExpense ?? 0) }}
            </strong>

            <span class="card-description">Dinheiro que saiu</span>
          </article>

          <article class="summary-card balance-card">
            <span class="card-label">Saldo do período</span>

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
              <p>Registre o dinheiro que entrou ou saiu do seu ateliê.</p>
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
              <button class="save-button" type="submit" :disabled="saving">
                {{ saving ? "Salvando..." : "Salvar lançamento" }}
              </button>
            </div>
          </form>
        </section>

        <!-- Histórico de movimentações -->
        <section class="transactions-card">
          <div class="section-heading transactions-heading">
            <div>
              <span class="eyebrow">Histórico financeiro</span>
              <h3>Movimentações</h3>
              <p>Confira os lançamentos registrados no seu ateliê.</p>
            </div>

            <span class="transaction-count">
              {{ filteredTransactions.length }}
              {{ filteredTransactions.length === 1 ? "lançamento" : "lançamentos" }}
            </span>
          </div>

          <div
            v-if="!transactionsLoading && !transactionsError && transactions.length > 0"
            class="transaction-filters"
          >
            <div class="transaction-filter-field">
              <label for="typeFilter">Tipo de movimentação</label>
              <select id="typeFilter" v-model="typeFilter">
                <option value="ALL">Todas</option>
                <option :value="TransactionType.INCOME">Entradas</option>
                <option :value="TransactionType.EXPENSE">Saídas</option>
              </select>
            </div>

            <div class="transaction-filter-field">
              <label for="categoryFilter">Categoria</label>
              <select id="categoryFilter" v-model="categoryFilter">
                <option value="ALL">Todas as categorias</option>
                <option value="NONE">Sem categoria</option>
                <option
                  v-for="category in categories"
                  :key="category.id"
                  :value="String(category.id)"
                >
                  {{ category.name }}
                </option>
              </select>
            </div>

            <button
              v-if="typeFilter !== 'ALL' || categoryFilter !== 'ALL'"
              class="clear-filters-button"
              type="button"
              @click="clearTransactionFilters"
            >
              Limpar filtros
            </button>
          </div>

          <!-- Resumo dinâmico da categoria selecionada -->
          <div
            v-if="categoryTransactionSummary"
            class="category-summary"
          >
            <div class="category-summary-heading">
              <span
                class="category-summary-icon"
                :class="{
                  'summary-income-icon':
                    categoryTransactionSummary.hasIncome &&
                    !categoryTransactionSummary.hasExpense,
                  'summary-expense-icon':
                    categoryTransactionSummary.hasExpense &&
                    !categoryTransactionSummary.hasIncome,
                  'summary-both-icon':
                    categoryTransactionSummary.hasIncome &&
                    categoryTransactionSummary.hasExpense,
                }"
              >
                {{
                  categoryTransactionSummary.hasIncome &&
                  categoryTransactionSummary.hasExpense
                    ? "↕"
                    : categoryTransactionSummary.hasIncome
                      ? "↑"
                      : "↓"
                }}
              </span>

              <div>
                <strong>{{ categoryTransactionSummary.name }}</strong>
                <span>Resumo das movimentações desta categoria</span>
              </div>
            </div>

            <div
              class="category-summary-stats"
              :class="{
                'single-summary-stat':
                  categoryTransactionSummary.hasIncome !==
                  categoryTransactionSummary.hasExpense,
                'multiple-summary-stats':
                  categoryTransactionSummary.hasIncome &&
                  categoryTransactionSummary.hasExpense,
              }"
            >
              <!-- Entradas: aparece somente quando existem entradas -->
              <div
                v-if="categoryTransactionSummary.hasIncome"
                class="category-summary-stat income-summary-stat"
              >
                <span>Total de entradas</span>
                <strong>
                  {{ formatCurrency(categoryTransactionSummary.totalIncome) }}
                </strong>
                <small>
                  {{ categoryTransactionSummary.incomeCount }}
                  {{
                    categoryTransactionSummary.incomeCount === 1
                      ? "entrada registrada"
                      : "entradas registradas"
                  }}
                </small>
              </div>

              <!-- Saídas: aparece somente quando existem saídas -->
              <div
                v-if="categoryTransactionSummary.hasExpense"
                class="category-summary-stat expense-summary-stat"
              >
                <span>Total de saídas</span>
                <strong>
                  {{ formatCurrency(categoryTransactionSummary.totalExpense) }}
                </strong>
                <small>
                  {{ categoryTransactionSummary.expenseCount }}
                  {{
                    categoryTransactionSummary.expenseCount === 1
                      ? "saída registrada"
                      : "saídas registradas"
                  }}
                </small>
              </div>

              <!-- Saldo: aparece somente quando existem os dois tipos -->
              <div
                v-if="
                  categoryTransactionSummary.hasIncome &&
                  categoryTransactionSummary.hasExpense
                "
                class="category-summary-stat total-summary-stat"
              >
                <span>Saldo total</span>
                <strong>
                  {{ formatCurrency(categoryTransactionSummary.balance) }}
                </strong>
                <small>Entradas menos saídas</small>
              </div>
            </div>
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
            <p>Os lançamentos que você cadastrar aparecerão aqui.</p>
          </div>

          <div v-else-if="filteredTransactions.length === 0" class="empty-state">
            <div class="empty-icon">⌕</div>
            <h4>Nenhuma movimentação encontrada</h4>
            <p>Não existem lançamentos com os filtros selecionados.</p>

            <button
              class="clear-filters-button empty-clear-button"
              type="button"
              @click="clearTransactionFilters"
            >
              Limpar filtros
            </button>
          </div>

          <div v-else class="transactions-list">
            <article
              v-for="transaction in filteredTransactions"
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

              <div v-if="!transaction.order" class="transaction-actions">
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
      </template>

      <!-- ABA: CATEGORIAS -->
      <template v-else>
        <section class="categories-card">
          <div class="section-heading categories-heading">
            <div>
              <span class="eyebrow">Organização</span>
              <h3>Minhas categorias</h3>
              <p>
                Organize suas entradas e saídas para identificar melhor
                para onde seu dinheiro está indo.
              </p>
            </div>

            <span class="category-count">
              {{ categories.length }}
              {{ categories.length === 1 ? "categoria" : "categorias" }}
            </span>
          </div>

          <form class="category-form" @submit.prevent="handleSaveCategory">
            <div class="form-field">
              <label for="newCategory">Nome da categoria</label>
              <input
                id="newCategory"
                v-model.trim="newCategoryName"
                type="text"
                maxlength="100"
                placeholder="Ex.: Ingredientes, Embalagens..."
                required
                :disabled="categorySaving"
              />
            </div>

            <button
              class="save-button category-save-button"
              type="submit"
              :disabled="categorySaving || !newCategoryName.trim()"
            >
              {{ categorySaving ? "Salvando..." : "Adicionar categoria" }}
            </button>
          </form>

          <p v-if="categoryManagementError" class="field-hint error-text">
            {{ categoryManagementError }}
          </p>

          <div v-if="categoriesError" class="list-message error-text">
            {{ categoriesError }}
            <button
              class="retry-button"
              type="button"
              @click="loadCategories"
            >
              Tentar novamente
            </button>
          </div>

          <div v-else-if="categories.length === 0" class="category-empty">
            <div class="empty-icon">+</div>
            <h4>Nenhuma categoria cadastrada</h4>
            <p>
              Crie categorias para organizar melhor suas movimentações.
            </p>
          </div>

          <div v-else class="categories-list">
            <div
              v-for="category in categories"
              :key="category.id"
              class="category-item"
            >
              <template v-if="editingCategoryId === category.id">
                <form
                  class="category-edit-form"
                  @submit.prevent="handleUpdateCategory"
                >
                  <input
                    v-model.trim="editingCategoryName"
                    type="text"
                    maxlength="100"
                    required
                    autofocus
                    aria-label="Nome da categoria"
                    :disabled="categorySaving"
                  />

                  <button
                    class="category-action save-category-edit"
                    type="submit"
                    :disabled="categorySaving || !editingCategoryName.trim()"
                  >
                    {{ categorySaving ? "Salvando..." : "Salvar" }}
                  </button>

                  <button
                    class="category-action cancel-category-edit"
                    type="button"
                    :disabled="categorySaving"
                    @click="cancelEditCategory"
                  >
                    Cancelar
                  </button>
                </form>
              </template>

              <template v-else>
                <div class="category-info">
                  <span class="category-dot"></span>
                  <strong>{{ category.name }}</strong>
                </div>

                <div class="category-actions">
                  <button
                    class="edit-button"
                    type="button"
                    :disabled="categorySaving || deletingCategoryId !== null"
                    @click="startEditCategory(category)"
                  >
                    Editar
                  </button>

                  <button
                    class="delete-button"
                    type="button"
                    :disabled="categorySaving || deletingCategoryId !== null"
                    @click="handleDeleteCategory(category)"
                  >
                    {{
                      deletingCategoryId === category.id
                        ? "Excluindo..."
                        : "Excluir"
                    }}
                  </button>
                </div>
              </template>
            </div>
          </div>

          <p class="category-footnote">
            Ao excluir uma categoria, os lançamentos associados serão
            preservados e ficarão sem categoria.
          </p>
        </section>
      </template>

      <!-- Modal de edição de lançamento -->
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

              <button class="save-button" type="submit" :disabled="saving">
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
import { computed, onMounted, ref } from "vue";
import AppLayout from "../../layouts/AppLayout.vue";

import {
  getTransactionSummary,
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../../services/transactions.service";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categories.service";

import {
  TransactionType,
  type Category,
  type Transaction,
  type TransactionSummary,
} from "../../types";

const activeTab = ref<"transactions" | "categories">("transactions");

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

// Filtros do histórico
const typeFilter = ref<"ALL" | TransactionType>("ALL");
const categoryFilter = ref("ALL");

const today = new Date();

const startDate = ref(
  getLocalDate(new Date(today.getFullYear(), today.getMonth(), 1)),
);

const endDate = ref(
  getLocalDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
);

// Período efetivamente aplicado pelo botão Filtrar
const appliedStartDate = ref(startDate.value);
const appliedEndDate = ref(endDate.value);

// Movimentações dentro do período aplicado
const periodTransactions = computed(() => {
  return transactions.value.filter((transaction) => {
    const matchesStartDate =
      !appliedStartDate.value ||
      transaction.date >= appliedStartDate.value;

    const matchesEndDate =
      !appliedEndDate.value ||
      transaction.date <= appliedEndDate.value;

    return matchesStartDate && matchesEndDate;
  });
});

// Histórico com filtros de tipo e categoria
const filteredTransactions = computed(() => {
  return periodTransactions.value.filter((transaction) => {
    const matchesType =
      typeFilter.value === "ALL" ||
      transaction.type === typeFilter.value;

    const matchesCategory =
      categoryFilter.value === "ALL" ||
      (categoryFilter.value === "NONE" && !transaction.category) ||
      transaction.category?.id === Number(categoryFilter.value);

    return matchesType && matchesCategory;
  });
});

// Resumo dinâmico da categoria selecionada
const categoryTransactionSummary = computed(() => {
  if (categoryFilter.value === "ALL") {
    return null;
  }

  const selectedTransactions = periodTransactions.value.filter((transaction) => {
    if (categoryFilter.value === "NONE") {
      return !transaction.category;
    }

    return transaction.category?.id === Number(categoryFilter.value);
  });

  const incomes = selectedTransactions.filter(
    (transaction) => transaction.type === TransactionType.INCOME,
  );

  const expenses = selectedTransactions.filter(
    (transaction) => transaction.type === TransactionType.EXPENSE,
  );

  // Não exibe resumo quando a categoria não possui movimentações.
  if (incomes.length === 0 && expenses.length === 0) {
    return null;
  }

  const totalIncomeInCents = incomes.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  const totalExpenseInCents = expenses.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  let categoryName = "Sem categoria";

  if (categoryFilter.value !== "NONE") {
    const selectedCategory = categories.value.find(
      (category) => category.id === Number(categoryFilter.value),
    );

    categoryName = selectedCategory?.name || "Categoria";
  }

  return {
    name: categoryName,
    hasIncome: incomes.length > 0,
    hasExpense: expenses.length > 0,
    totalIncome: totalIncomeInCents / 100,
    totalExpense: totalExpenseInCents / 100,
    balance: (totalIncomeInCents - totalExpenseInCents) / 100,
    incomeCount: incomes.length,
    expenseCount: expenses.length,
  };
});

function clearTransactionFilters() {
  typeFilter.value = "ALL";
  categoryFilter.value = "ALL";
}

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

/* Gerenciamento de categorias */
const newCategoryName = ref("");
const categorySaving = ref(false);
const categoryManagementError = ref("");
const editingCategoryId = ref<number | null>(null);
const editingCategoryName = ref("");
const deletingCategoryId = ref<number | null>(null);

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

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
    const result = await getTransactionSummary({
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined,
    });

    summary.value = result;

    // Atualiza o período do histórico somente após a consulta funcionar.
    appliedStartDate.value = startDate.value;
    appliedEndDate.value = endDate.value;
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

/* Cadastro de categoria */
async function handleSaveCategory() {
  categoryManagementError.value = "";
  error.value = "";
  success.value = "";

  const name = newCategoryName.value.trim();

  if (!name) {
    categoryManagementError.value = "Informe o nome da categoria.";
    return;
  }

  categorySaving.value = true;

  try {
    await createCategory({ name });

    newCategoryName.value = "";

    await loadCategories();

    success.value = "Categoria cadastrada com sucesso!";
  } catch (err) {
    console.error("Error creating category:", err);
    categoryManagementError.value =
      "Não foi possível cadastrar a categoria.";
  } finally {
    categorySaving.value = false;
  }
}

/* Edição de categoria */
function startEditCategory(category: Category) {
  categoryManagementError.value = "";
  editingCategoryId.value = category.id;
  editingCategoryName.value = category.name;
}

function cancelEditCategory() {
  editingCategoryId.value = null;
  editingCategoryName.value = "";
}

async function handleUpdateCategory() {
  categoryManagementError.value = "";
  error.value = "";
  success.value = "";

  if (editingCategoryId.value === null) {
    categoryManagementError.value =
      "Não foi possível identificar a categoria.";
    return;
  }

  const name = editingCategoryName.value.trim();

  if (!name) {
    categoryManagementError.value = "Informe o nome da categoria.";
    return;
  }

  categorySaving.value = true;

  try {
    await updateCategory(editingCategoryId.value, { name });

    cancelEditCategory();

    await Promise.all([
      loadCategories(),
      loadTransactions(),
    ]);

    success.value = "Categoria atualizada com sucesso!";
  } catch (err) {
    console.error("Error updating category:", err);
    categoryManagementError.value =
      "Não foi possível atualizar a categoria.";
  } finally {
    categorySaving.value = false;
  }
}

/* Exclusão de categoria */
async function handleDeleteCategory(category: Category) {
  const confirmed = window.confirm(
    `Deseja realmente excluir a categoria "${category.name}"?\n\nOs lançamentos associados serão preservados, mas ficarão sem categoria.`,
  );

  if (!confirmed) return;

  categoryManagementError.value = "";
  error.value = "";
  success.value = "";
  deletingCategoryId.value = category.id;

  try {
    await deleteCategory(category.id);

    if (categoryId.value === String(category.id)) {
      categoryId.value = "";
    }

    if (editCategoryId.value === String(category.id)) {
      editCategoryId.value = "";
    }

    if (categoryFilter.value === String(category.id)) {
      categoryFilter.value = "NONE";
    }

    if (editingCategoryId.value === category.id) {
      cancelEditCategory();
    }

    await Promise.all([
      loadCategories(),
      loadTransactions(),
    ]);

    success.value =
      "Categoria excluída. Os lançamentos associados foram preservados.";
  } catch (err) {
    console.error("Error deleting category:", err);
    categoryManagementError.value =
      "Não foi possível excluir a categoria.";
  } finally {
    deletingCategoryId.value = null;
  }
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

  if (!confirmed) return;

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

/* Abas */

.finance-tabs {
  display: flex;
  gap: 8px;
  padding: 6px;
  background: #fff5f8;
  border: 1px solid #f1dce4;
  border-radius: 13px;
}

.finance-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 43px;
  padding: 0 19px;
  color: #9b7b7c;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 9px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.finance-tab:hover {
  color: #a65f7b;
  background: #fff;
}

.finance-tab.active {
  color: #a65f7b;
  background: #fff;
  border-color: #edcfda;
  box-shadow: 0 2px 7px rgba(112, 77, 76, 0.05);
}

.finance-tab > span:first-child {
  font-size: 17px;
}

.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 21px;
  height: 21px;
  padding: 0 5px;
  color: #a65f7b;
  background: #f8e8ee;
  border-radius: 20px;
  font-size: 10px;
}

/* Cards e filtros */

.filters-card,
.form-card,
.transactions-card,
.categories-card {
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

/* Cards do resumo: mesmo padrão visual do Dashboard */

.summary-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 18px;
}

.summary-card {
  position: relative;
  display: flex;
  flex-direction: column;
  grid-column: span 2;
  min-width: 0;
  min-height: 155px;
  padding: 22px;
  overflow: hidden;
  background: #fff;
  border: 1px solid #f0dce4;
  border-top: 3px solid var(--stat-border);
  border-radius: 21px;
  box-shadow: 0 4px 14px rgba(112, 77, 76, 0.045);
  transition: transform 0.2s, box-shadow 0.2s;
}

.summary-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(112, 77, 76, 0.075);
}

.summary-card::before {
  position: absolute;
  top: -27px;
  right: -22px;
  width: 105px;
  height: 105px;
  content: "";
  background: var(--stat-decoration);
  border-radius: 50%;
  opacity: 0.75;
}

.income-card {
  --stat-color: #559b78;
  --stat-decoration: #ddf4e7;
  --stat-border: #9bd5b1;
}

.expense-card {
  --stat-color: #d4778d;
  --stat-decoration: #fce3ea;
  --stat-border: #eba9bc;
}

.balance-card {
  --stat-color: #b56f9a;
  --stat-decoration: #f4dff0;
  --stat-border: #ddb1d5;
}

.card-label {
  position: relative;
  z-index: 1;
  color: #8f7272;
  font-size: 13px;
  font-weight: 600;
}

.card-value {
  position: relative;
  z-index: 1;
  margin-top: 22px;
  color: var(--stat-color);
  font-size: 25px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.card-description {
  position: relative;
  z-index: 1;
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

/* Mensagens */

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

/* Categorias */

.categories-card {
  display: flex;
  flex-direction: column;
}

.categories-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
}

.category-count {
  padding: 7px 12px;
  color: #b96f89;
  background: #f8e8ee;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.category-form {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  margin-bottom: 20px;
}

.category-save-button {
  flex-shrink: 0;
}

.categories-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid #f1e1e6;
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: 65px;
  padding: 12px 0;
  border-bottom: 1px solid #f1e1e6;
}

.category-item:last-child {
  border-bottom: none;
}

.category-info {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.category-info strong {
  overflow-wrap: anywhere;
  color: #704d4c;
  font-size: 14px;
  font-weight: 600;
}

.category-dot {
  width: 10px;
  height: 10px;
  flex-shrink: 0;
  background: #d58ba4;
  border-radius: 50%;
}

.category-actions {
  display: flex;
  flex-shrink: 0;
  gap: 7px;
}

.category-edit-form {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.category-edit-form input {
  flex: 1;
  min-width: 0;
  min-height: 38px;
  padding: 8px 11px;
  color: #704d4c;
  background: #fff;
  border: 1px solid #d58ba4;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13px;
  outline: none;
}

.category-action {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, opacity 0.2s;
}

.save-category-edit {
  color: #568866;
  background: #edf6ef;
  border: 1px solid #c6dfcb;
}

.save-category-edit:hover:not(:disabled) {
  background: #dcefe0;
}

.cancel-category-edit {
  color: #9b7b7c;
  background: #fff;
  border: 1px solid #eacbd5;
}

.cancel-category-edit:hover:not(:disabled) {
  background: #fff3f6;
}

.category-action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.category-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 25px 15px;
  text-align: center;
  border-top: 1px solid #f1e1e6;
}

.category-empty h4 {
  margin: 0 0 7px;
  color: #704d4c;
  font-size: 14px;
}

.category-empty p {
  margin: 0;
  color: #a58b8b;
  font-size: 12px;
}

.category-footnote {
  margin: 16px 0 0;
  padding: 11px 13px;
  color: #9b7b7c;
  background: #fff5f8;
  border-radius: 9px;
  font-size: 11px;
  line-height: 1.5;
}

/* Filtros do histórico */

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

.transaction-filters {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  margin: -4px 0 12px;
  padding: 15px;
  background: #fff5f8;
  border: 1px solid #f1dce4;
  border-radius: 12px;
}

.transaction-filter-field {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.transaction-filter-field label {
  color: #704d4c;
  font-size: 12px;
  font-weight: 600;
}

.transaction-filter-field select {
  width: 100%;
  min-height: 40px;
  padding: 8px 11px;
  color: #704d4c;
  background: #fff;
  border: 1px solid #eacbd5;
  border-radius: 9px;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.transaction-filter-field select:focus {
  border-color: #d58ba4;
  box-shadow: 0 0 0 3px rgba(213, 139, 164, 0.12);
}

.clear-filters-button {
  min-height: 40px;
  padding: 0 14px;
  color: #a65f7b;
  background: #f8e8ee;
  border: 1px solid #edcfda;
  border-radius: 9px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}

.clear-filters-button:hover {
  background: #f2dce5;
}

.empty-clear-button {
  margin-top: 15px;
}

/* Resumo dinâmico por categoria */

.category-summary {
  margin: 12px 0 18px;
  padding: 16px;
  background: #fff7f9;
  border: 1px solid #f0dce4;
  border-radius: 12px;
}

.category-summary-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 15px;
}

.category-summary-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  color: #bd747e;
  background: #fae9ec;
  border-radius: 10px;
  font-size: 19px;
  font-weight: 700;
}

.category-summary-icon.summary-income-icon {
  color: #568866;
  background: #edf6ef;
}

.category-summary-icon.summary-expense-icon {
  color: #bd747e;
  background: #fae9ec;
}

.category-summary-icon.summary-both-icon {
  color: #a65f7b;
  background: #f8e8ee;
}

.category-summary-heading div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.category-summary-heading strong {
  color: #704d4c;
  font-size: 13px;
}

.category-summary-heading span:not(.category-summary-icon) {
  color: #a58b8b;
  font-size: 11px;
}

.category-summary-stats {
  display: grid;
  gap: 12px;
  padding-top: 13px;
  border-top: 1px solid #f0dce4;
}

.category-summary-stats.single-summary-stat {
  grid-template-columns: minmax(0, 1fr);
}

.category-summary-stats.multiple-summary-stats {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.category-summary-stat {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.category-summary-stat > span {
  color: #9b7b7c;
  font-size: 11px;
}

.category-summary-stat strong {
  font-size: 17px;
  overflow-wrap: anywhere;
}

.category-summary-stat small {
  color: #a58b8b;
  font-size: 10px;
}

.income-summary-stat strong {
  color: #568866;
}

.expense-summary-stat strong {
  color: #bd747e;
}

.total-summary-stat strong {
  color: #a65f7b;
}

/* Lista de movimentações */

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

/* Estados vazios */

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

  .category-summary-stats.multiple-summary-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .total-summary-stat {
    grid-column: span 2;
    padding-top: 10px;
    border-top: 1px solid #f0dce4;
  }
}

@media (max-width: 620px) {
  .finance-page {
    gap: 18px;
  }

  .page-heading h2 {
    font-size: 21px;
  }

  .finance-tabs {
    width: 100%;
  }

  .finance-tab {
    flex: 1;
    padding: 0 9px;
    font-size: 12px;
  }

  .filters-card,
  .form-card,
  .transactions-card,
  .categories-card {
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
    min-height: 135px;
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

  .category-form {
    flex-direction: column;
    align-items: stretch;
  }

  .category-save-button {
    width: 100%;
  }

  .categories-heading {
    flex-direction: column;
  }

  .category-item {
    align-items: flex-start;
  }

  .category-actions {
    gap: 5px;
  }

  .category-edit-form {
    flex-wrap: wrap;
  }

  .category-edit-form input {
    flex-basis: 100%;
  }

  .category-edit-form .category-action {
    flex: 1;
  }

  .transactions-heading {
    align-items: flex-start;
  }

  .transaction-filters {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .category-summary-stats.multiple-summary-stats {
    grid-template-columns: 1fr;
  }

  .total-summary-stat {
    grid-column: auto;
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
