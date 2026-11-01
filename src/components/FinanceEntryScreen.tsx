import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  createFinanceEntry,
  deleteFinanceEntry,
  listFinanceEntries,
  updateFinanceEntry,
} from '../mocks/financeEntries';
import type { FinanceEntry, FinanceEntryInput, FinanceEntryKind } from '../types/finance';
import { colors } from '../theme';

type Props = { kind: FinanceEntryKind };
type FormValues = { description: string; amount: string; date: string; category: string };

const titles: Record<FinanceEntryKind, string> = { income: 'Receitas', expense: 'Despesas' };
const emptyForm = (): FormValues => ({ description: '', amount: '', date: todayAsText(), category: '' });

function todayAsText(): string {
  const today = new Date();
  return `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
}

function formatDate(date: string): string {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

function parseDate(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return null;

  return `${yearText}-${monthText}-${dayText}`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
}

function validateForm(form: FormValues): { input?: FinanceEntryInput; message?: string } {
  const description = form.description.trim();
  const category = form.category.trim();
  if (!description || !category || !form.date.trim() || !form.amount.trim()) {
    return { message: 'Preencha descrição, valor, data e categoria.' };
  }

  const normalizedAmount = form.amount.trim().replace(',', '.');
  const amount = Number(normalizedAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { message: 'Informe um valor numérico maior que zero.' };
  }

  const date = parseDate(form.date);
  if (!date) return { message: 'Informe uma data válida no formato DD/MM/AAAA.' };

  return { input: { description, amount, date, category } };
}

export function FinanceEntryScreen({ kind }: Props) {
  const [entries, setEntries] = useState<FinanceEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [operationErrorMessage, setOperationErrorMessage] = useState<string | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    void listFinanceEntries(kind)
      .then((result) => {
        if (active) setEntries(result);
      })
      .catch(() => {
        if (active) setErrorMessage('Não foi possível carregar os lançamentos. Tente novamente.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [kind, reloadToken]);

  function updateField(field: keyof FormValues, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setValidationMessage(null);
    setSuccessMessage(null);
    setOperationErrorMessage(null);
  }

  function startEditing(entry: FinanceEntry) {
    setEditingId(entry.id);
    setForm({
      description: entry.description,
      amount: String(entry.amount).replace('.', ','),
      date: formatDate(entry.date),
      category: entry.category,
    });
    setValidationMessage(null);
    setSuccessMessage(null);
    setOperationErrorMessage(null);
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm());
    setValidationMessage(null);
  }

  async function handleSave() {
    const result = validateForm(form);
    if (!result.input) {
      setValidationMessage(result.message ?? 'Confira os dados informados.');
      setSuccessMessage(null);
      return;
    }

    setIsSaving(true);
    setValidationMessage(null);
    setSuccessMessage(null);
    setOperationErrorMessage(null);
    try {
      const saved = editingId
        ? await updateFinanceEntry(kind, editingId, result.input)
        : await createFinanceEntry(kind, result.input);
      setEntries((current) => {
        const updated = editingId
          ? current.map((entry) => entry.id === saved.id ? saved : entry)
          : [saved, ...current];
        return updated.sort((first, second) => second.date.localeCompare(first.date));
      });
      setSuccessMessage(editingId ? 'Lançamento atualizado com sucesso.' : 'Lançamento cadastrado com sucesso.');
      setEditingId(null);
      setForm(emptyForm());
    } catch (error) {
      setOperationErrorMessage(error instanceof Error ? error.message : 'Não foi possível salvar o lançamento.');
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDelete(entry: FinanceEntry) {
    setPendingDeleteId(entry.id);
    setOperationErrorMessage(null);
    try {
      await deleteFinanceEntry(kind, entry.id);
      setEntries((current) => current.filter((item) => item.id !== entry.id));
      setSuccessMessage('Lançamento excluído com sucesso.');
      if (editingId === entry.id) cancelEditing();
    } catch (error) {
      setOperationErrorMessage(error instanceof Error ? error.message : 'Não foi possível excluir o lançamento.');
    } finally {
      setPendingDeleteId(null);
    }
  }

  function askDeleteConfirmation(entry: FinanceEntry) {
    Alert.alert(
      'Excluir lançamento',
      `Deseja excluir "${entry.description}"? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => { void confirmDelete(entry); } },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>{titles[kind]}</Text>
          <Text style={styles.subtitle}>Cadastre e acompanhe seus lançamentos.</Text>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>{editingId ? 'Editar lançamento' : 'Novo lançamento'}</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Descrição</Text>
              <TextInput
                accessibilityLabel="Descrição"
                maxLength={100}
                onChangeText={(value) => updateField('description', value)}
                placeholder="Ex.: Salário"
                placeholderTextColor={colors.muted}
                style={styles.input}
                value={form.description}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={styles.label}>Valor (R$)</Text>
                <TextInput
                  accessibilityLabel="Valor em reais"
                  keyboardType="decimal-pad"
                  onChangeText={(value) => updateField('amount', value)}
                  placeholder="0,00"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  value={form.amount}
                />
              </View>
              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={styles.label}>Data</Text>
                <TextInput
                  accessibilityLabel="Data"
                  keyboardType="numbers-and-punctuation"
                  onChangeText={(value) => updateField('date', value)}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                  value={form.date}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Categoria</Text>
              <TextInput
                accessibilityLabel="Categoria"
                maxLength={60}
                onChangeText={(value) => updateField('category', value)}
                placeholder="Ex.: Moradia"
                placeholderTextColor={colors.muted}
                style={styles.input}
                value={form.category}
              />
            </View>

            {validationMessage ? (
              <View accessibilityRole="alert" style={styles.errorBox}>
                <Text style={styles.errorText}>{validationMessage}</Text>
              </View>
            ) : null}
            {operationErrorMessage ? (
              <View accessibilityRole="alert" style={styles.errorBox}>
                <Text style={styles.errorText}>{operationErrorMessage}</Text>
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              disabled={isSaving || pendingDeleteId !== null}
              onPress={() => { void handleSave(); }}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed, (isSaving || pendingDeleteId !== null) && styles.disabled]}
            >
              {isSaving ? <ActivityIndicator color="#FFFFFF" /> : (
                <Text style={styles.primaryButtonText}>{editingId ? 'Salvar alterações' : 'Cadastrar lançamento'}</Text>
              )}
            </Pressable>
            {editingId ? (
              <Pressable accessibilityRole="button" onPress={cancelEditing} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancelar edição</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.listHeading}>
            <Text style={styles.sectionTitle}>Lançamentos</Text>
            {!isLoading && !errorMessage ? (
              <Text style={styles.count}>{entries.length} {entries.length === 1 ? 'registro' : 'registros'}</Text>
            ) : null}
          </View>

          {errorMessage ? (
            <View accessibilityRole="alert" style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
              <Pressable accessibilityRole="button" onPress={() => setReloadToken((current) => current + 1)}>
                <Text style={styles.retryText}>Tentar novamente</Text>
              </Pressable>
            </View>
          ) : null}

          {successMessage && !errorMessage ? (
            <View accessibilityRole="text" style={styles.successBox}>
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          {isLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.stateText}>Carregando lançamentos...</Text>
            </View>
          ) : errorMessage ? null : entries.length === 0 ? (
            <View style={styles.stateCard}>
              <Text style={styles.emptyTitle}>Nenhum lançamento por aqui</Text>
              <Text style={styles.stateText}>Use o formulário acima para cadastrar o primeiro.</Text>
            </View>
          ) : entries.map((entry) => (
            <View key={entry.id} style={styles.entryCard}>
              <View style={styles.entryDetails}>
                <Text style={styles.entryDescription}>{entry.description}</Text>
                <Text style={styles.entryMetadata}>{entry.category} · {formatDate(entry.date)}</Text>
              </View>
              <Text style={[styles.entryAmount, kind === 'income' ? styles.incomeAmount : styles.expenseAmount]}>
                {formatCurrency(entry.amount)}
              </Text>
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Editar ${entry.description}`}
                  disabled={pendingDeleteId !== null || isSaving}
                  onPress={() => startEditing(entry)}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                >
                  <Text style={styles.editText}>Editar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Excluir ${entry.description}`}
                  disabled={pendingDeleteId !== null || isSaving}
                  onPress={() => askDeleteConfirmation(entry)}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                >
                  <Text style={styles.deleteText}>{pendingDeleteId === entry.id ? 'Excluindo...' : 'Excluir'}</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 32, gap: 14 },
  title: { color: colors.text, fontSize: 28, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: 15, marginTop: -10, marginBottom: 2 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, gap: 14, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '700' },
  fieldGroup: { flex: 1, gap: 7 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600' },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: '#FFFFFF', color: colors.text, paddingHorizontal: 12, fontSize: 15 },
  row: { flexDirection: 'row', gap: 10 },
  halfField: { minWidth: 0 },
  primaryButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.primary, paddingHorizontal: 12 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  cancelButton: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  cancelButtonText: { color: colors.muted, fontWeight: '600' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.65 },
  listHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  count: { color: colors.muted, fontSize: 13 },
  entryCard: { backgroundColor: colors.surface, borderRadius: 14, padding: 14, gap: 10, borderWidth: 1, borderColor: colors.border },
  entryDetails: { gap: 4 },
  entryDescription: { color: colors.text, fontSize: 16, fontWeight: '700' },
  entryMetadata: { color: colors.muted, fontSize: 13 },
  entryAmount: { fontSize: 17, fontWeight: '700' },
  incomeAmount: { color: '#16803C' },
  expenseAmount: { color: '#B42318' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  actionButton: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 10 },
  editText: { color: colors.primary, fontWeight: '700' },
  deleteText: { color: '#B42318', fontWeight: '700' },
  errorBox: { borderRadius: 10, backgroundColor: '#FEE4E2', padding: 12, gap: 8 },
  errorText: { color: '#B42318', lineHeight: 20 },
  retryText: { color: '#B42318', fontWeight: '700', paddingVertical: 4 },
  successBox: { borderRadius: 10, backgroundColor: '#E8F5EC', padding: 12 },
  successText: { color: '#166534', fontWeight: '600' },
  stateCard: { minHeight: 92, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.border },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  stateText: { color: colors.muted, textAlign: 'center', lineHeight: 20 },
});
