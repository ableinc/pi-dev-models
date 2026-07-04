import { createSignal, Show } from "solid-js";
import type { ModelEntry } from "../store";
import {
	clearModelChanges,
	deleteModel,
	isModelChanged,
	models,
	replaceModel,
	updateModelField,
} from "../store";
import {
	JsonField,
	JsonPanel,
	NumberField,
	SectionLabel,
	TextField,
	Toggle,
} from "./Fields";

interface Props {
	providerName: string;
	modelIndex: number;
}

export default function ModelForm(props: Props) {
	const model = () =>
		models.providers[props.providerName]?.models[props.modelIndex];

	const update = (field: keyof ModelEntry, value: unknown) =>
		updateModelField(props.providerName, props.modelIndex, field, value);

	const [jsonMode, setJsonMode] = createSignal(false);
	const [jsonText, setJsonText] = createSignal("");
	const [jsonError, setJsonError] = createSignal("");

	const switchToJson = () => {
		setJsonText(JSON.stringify(model(), null, 2));
		setJsonError("");
		setJsonMode(true);
	};

	const applyJson = () => {
		try {
			const parsed = JSON.parse(jsonText()) as ModelEntry;
			replaceModel(props.providerName, props.modelIndex, parsed);
			setJsonMode(false);
			setJsonError("");
		} catch (e) {
			setJsonError(`Invalid JSON: ${(e as Error).message}`);
		}
	};

	return (
		<div class="max-w-2xl">
			{/* Header */}
			<div class="flex items-start justify-between mb-5">
				<div>
					<h2 class="text-xl font-semibold text-[#2D1F14]">
						{model()?.name || model()?.id || "Model"}
					</h2>
					<p class="text-xs text-[#9A8070] mt-0.5">
						Model in <span class="font-medium">{props.providerName}</span>
					</p>
				</div>
				<button
					type="button"
					onClick={() => (jsonMode() ? setJsonMode(false) : switchToJson())}
					class="ml-4 text-xs px-3 py-1.5 border border-[#D9BDA5] rounded text-[#8B6348] hover:bg-[#E5DECF] transition-colors shrink-0"
				>
					{jsonMode() ? "← Form" : "{ } JSON"}
				</button>
			</div>

			{/* Form mode */}
			<Show when={!jsonMode()}>
				<div class="space-y-4">
					<SectionLabel>Identity</SectionLabel>

					<TextField
						label="ID"
						value={model()?.id ?? ""}
						placeholder="provider-model-name"
						onInput={(v) => update("id", v)}
					/>
					<TextField
						label="Name"
						value={model()?.name ?? ""}
						placeholder="Human-readable name"
						onInput={(v) => update("name", v)}
					/>
					<Toggle
						label="Reasoning"
						checked={model()?.reasoning ?? false}
						onChange={(v) => update("reasoning", v)}
					/>

					<SectionLabel>Capabilities</SectionLabel>

					<div>
						<label
							for="field-input-modalities"
							class="block text-xs font-semibold uppercase tracking-wide text-[#8B6348] mb-1"
						>
							Input Modalities
						</label>
						<input
							id="field-input-modalities"
							type="text"
							class="w-full text-sm p-2 bg-white border border-[#D9BDA5] rounded-md focus:outline-none focus:border-[#8B6348] transition-colors"
							value={(model()?.input ?? []).join(", ")}
							placeholder="text, image, audio"
							onBlur={(e) => {
								const val = e.currentTarget.value
									.split(",")
									.map((s) => s.trim())
									.filter(Boolean);
								update("input", val);
							}}
						/>
						<p class="text-xs text-[#9A8070] mt-1">
							Comma-separated: text, image, audio, video
						</p>
					</div>

					<div class="grid grid-cols-2 gap-4">
						<NumberField
							label="Context Window"
							value={model()?.contextWindow ?? 0}
							onInput={(v) => update("contextWindow", v)}
						/>
						<NumberField
							label="Max Tokens"
							value={model()?.maxTokens ?? 0}
							onInput={(v) => update("maxTokens", v)}
						/>
					</div>

					<SectionLabel>Compatibility</SectionLabel>

					<JsonField
						label="Compat"
						value={model()?.compat}
						onChange={(v) =>
							update("compat", v as Record<string, unknown> | undefined)
						}
						hint='e.g. {"thinkingFormat": "qwen"}'
					/>

					<JsonField
						label="Thinking Level Map"
						value={model()?.thinkingLevelMap}
						onChange={(v) =>
							update(
								"thinkingLevelMap",
								v as Record<string, string | null> | undefined,
							)
						}
						hint='Maps level names to values: {"low": "low", "off": null}'
						rows={5}
					/>

					<Show when={model()?.cost !== undefined}>
						<SectionLabel>Cost (per token)</SectionLabel>

						<div class="grid grid-cols-2 gap-3 p-3 bg-white border border-[#D9BDA5] rounded-md">
							<NumberField
								label="Input"
								value={model()?.cost?.input ?? 0}
								step={0.000001}
								onInput={(v) => update("cost", { ...model()?.cost, input: v })}
							/>
							<NumberField
								label="Output"
								value={model()?.cost?.output ?? 0}
								step={0.000001}
								onInput={(v) => update("cost", { ...model()?.cost, output: v })}
							/>
							<NumberField
								label="Cache Read"
								value={model()?.cost?.cacheRead ?? 0}
								step={0.000001}
								onInput={(v) =>
									update("cost", { ...model()?.cost, cacheRead: v })
								}
							/>
							<NumberField
								label="Cache Write"
								value={model()?.cost?.cacheWrite ?? 0}
								step={0.000001}
								onInput={(v) =>
									update("cost", { ...model()?.cost, cacheWrite: v })
								}
							/>
						</div>
					</Show>
				</div>

				{/* Actions */}
				<div class="flex items-center justify-between mt-8 pt-5 border-t border-[#D9BDA5]">
					<button
						type="button"
						onClick={() => {
							if (
								confirm(
									`Delete "${model()?.name || model()?.id}"? This cannot be undone.`,
								)
							)
								deleteModel(props.providerName, props.modelIndex);
						}}
						class="text-sm px-4 py-1.5 border border-red-200 text-red-500 rounded-md hover:bg-red-50 transition-colors"
					>
						Delete Model
					</button>
					<Show when={isModelChanged(props.providerName, props.modelIndex)}>
						<button
							type="button"
							onClick={() => {
								if (confirm("Revert this model to its last saved state?"))
									clearModelChanges(props.providerName, props.modelIndex);
							}}
							class="text-sm px-4 py-1.5 border border-[#D9BDA5] text-[#7A6050] rounded-md hover:bg-[#E5DECF] transition-colors"
						>
							Clear Changes
						</button>
					</Show>
				</div>
			</Show>

			{/* JSON mode */}
			<Show when={jsonMode()}>
				<JsonPanel
					value={jsonText()}
					onInput={setJsonText}
					error={jsonError()}
					onApply={applyJson}
					onCancel={() => {
						setJsonMode(false);
						setJsonError("");
					}}
				/>
			</Show>
		</div>
	);
}
