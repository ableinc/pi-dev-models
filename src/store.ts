import { invoke } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { createStore, produce } from "solid-js/store";

export type CostData = {
	input: number;
	output: number;
	cacheRead: number;
	cacheWrite: number;
};

export type ModelEntry = {
	id: string;
	name: string;
	reasoning: boolean;
	input: string[];
	contextWindow: number;
	maxTokens: number;
	compat?: Record<string, unknown>;
	thinkingLevelMap?: Record<string, string | null>;
	cost?: CostData;
};

export type ProviderData = {
	baseUrl: string;
	api: string;
	apiKey: string;
	compat?: Record<string, unknown>;
	models: ModelEntry[];
};

export type ModelsFile = {
	providers: Record<string, ProviderData>;
};

export type Selection =
	| { type: "provider"; name: string }
	| { type: "model"; providerName: string; modelIndex: number }
	| null;

const [models, setModels] = createStore<ModelsFile>({ providers: {} });
const [selection, setSelection] = createSignal<Selection>(null);
const [dirty, setDirty] = createSignal(false);
const [loading, setLoading] = createSignal(false);
const [appError, setAppError] = createSignal<string | null>(null);

// Tracks which models have unsaved edits as "providerName::index" keys
const [changedModels, setChangedModels] = createSignal<Set<string>>(new Set());

// Snapshot of data at last load/save — used by clearModelChanges
let originalModelsJson = "";

export {
	appError,
	changedModels,
	dirty,
	loading,
	models,
	selection,
	setSelection,
};

function markDirty() {
	setDirty(true);
}

function modelKey(providerName: string, index: number) {
	return `${providerName}::${index}`;
}

function markModelChanged(providerName: string, index: number) {
	setChangedModels((prev) => new Set([...prev, modelKey(providerName, index)]));
}

function clearAllModelChanges() {
	setChangedModels(new Set<string>());
}

export function isModelChanged(providerName: string, index: number): boolean {
	return changedModels().has(modelKey(providerName, index));
}

export async function loadModels() {
	setLoading(true);
	setAppError(null);
	try {
		const content = await invoke<string>("read_models");
		const data = JSON.parse(content) as ModelsFile;
		setModels(data);
		originalModelsJson = content;
		setDirty(false);
		clearAllModelChanges();
	} catch (e) {
		setAppError(String(e));
	} finally {
		setLoading(false);
	}
}

export async function saveModels() {
	setLoading(true);
	setAppError(null);
	try {
		const content = JSON.stringify(models, null, "\t");
		await invoke("write_models", { content });
		originalModelsJson = content;
		setDirty(false);
		clearAllModelChanges();
	} catch (e) {
		setAppError(String(e));
	} finally {
		setLoading(false);
	}
}

export function clearModelChanges(providerName: string, index: number) {
	if (!originalModelsJson) return;
	try {
		const original = JSON.parse(originalModelsJson) as ModelsFile;
		const originalModel = original.providers[providerName]?.models[index];
		if (originalModel) {
			setModels(
				produce((s) => {
					s.providers[providerName].models[index] = originalModel;
				}),
			);
		}
	} catch {
		// ignore parse errors
	}
	setChangedModels((prev) => {
		const next = new Set(prev);
		next.delete(modelKey(providerName, index));
		return next;
	});
}

export function updateProvider(name: string, fields: Partial<ProviderData>) {
	setModels("providers", name, fields as Partial<ProviderData>);
	markDirty();
}

export function setProviderData(name: string, data: ProviderData) {
	setModels(
		produce((s) => {
			s.providers[name] = data;
		}),
	);
	markDirty();
}

export function renameProvider(oldName: string, newName: string) {
	if (oldName === newName || !newName.trim()) return;
	setModels(
		produce((s) => {
			s.providers[newName] = s.providers[oldName];
			delete s.providers[oldName];
		}),
	);
	setSelection({ type: "provider", name: newName });
	clearAllModelChanges();
	markDirty();
}

export function addProvider(name: string) {
	setModels("providers", name, {
		baseUrl: "",
		api: "openai-completions",
		apiKey: "",
		models: [],
	});
	setSelection({ type: "provider", name });
	markDirty();
}

export function deleteProvider(name: string) {
	setModels(
		produce((s) => {
			delete s.providers[name];
		}),
	);
	setSelection(null);
	clearAllModelChanges();
	markDirty();
}

export function addModel(providerName: string) {
	const newModel: ModelEntry = {
		id: "new-model",
		name: "New Model",
		reasoning: false,
		input: ["text"],
		contextWindow: 4096,
		maxTokens: 1024,
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	};
	setModels(
		produce((s) => {
			s.providers[providerName].models.push(newModel);
		}),
	);
	const idx = models.providers[providerName].models.length - 1;
	setSelection({ type: "model", providerName, modelIndex: idx });
	// New models start as changed (they don't exist in the saved snapshot)
	markModelChanged(providerName, idx);
	markDirty();
}

export function updateModelField(
	providerName: string,
	index: number,
	field: keyof ModelEntry,
	value: unknown,
) {
	setModels(
		produce((s) => {
			// biome-ignore lint/suspicious/noExplicitAny: dynamic field assignment
			(s.providers[providerName].models[index] as any)[field] = value;
		}),
	);
	markModelChanged(providerName, index);
	markDirty();
}

export function replaceModel(
	providerName: string,
	index: number,
	data: ModelEntry,
) {
	setModels(
		produce((s) => {
			s.providers[providerName].models[index] = data;
		}),
	);
	markModelChanged(providerName, index);
	markDirty();
}

export function deleteModel(providerName: string, index: number) {
	setModels(
		produce((s) => {
			s.providers[providerName].models.splice(index, 1);
		}),
	);
	setSelection({ type: "provider", name: providerName });
	// Indices shift after delete — safest to clear all tracking for this provider
	setChangedModels((prev) => {
		const next = new Set(prev);
		for (const key of next) {
			if (key.startsWith(`${providerName}::`)) next.delete(key);
		}
		return next;
	});
	markDirty();
}
