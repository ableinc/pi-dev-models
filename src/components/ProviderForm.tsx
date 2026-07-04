import { createSignal, Show } from "solid-js";
import type { ProviderData } from "../store";
import {
	addModel,
	deleteProvider,
	models,
	renameProvider,
	setProviderData,
	updateProvider,
} from "../store";
import { JsonField, JsonPanel, SectionLabel, TextField } from "./Fields";

interface Props {
	providerName: string;
}

export default function ProviderForm(props: Props) {
	const provider = () => models.providers[props.providerName];

	const [jsonMode, setJsonMode] = createSignal(false);
	const [jsonText, setJsonText] = createSignal("");
	const [jsonError, setJsonError] = createSignal("");

	const [renaming, setRenaming] = createSignal(false);
	const [newName, setNewName] = createSignal("");

	const switchToJson = () => {
		setJsonText(JSON.stringify(provider(), null, 2));
		setJsonError("");
		setJsonMode(true);
	};

	const applyJson = () => {
		try {
			const parsed = JSON.parse(jsonText()) as ProviderData;
			setProviderData(props.providerName, parsed);
			setJsonMode(false);
			setJsonError("");
		} catch (e) {
			setJsonError(`Invalid JSON: ${(e as Error).message}`);
		}
	};

	const startRename = () => {
		setNewName(props.providerName);
		setRenaming(true);
	};

	const confirmRename = () => {
		renameProvider(props.providerName, newName().trim());
		setRenaming(false);
	};

	const handleRenameKey = (e: KeyboardEvent) => {
		if (e.key === "Enter") confirmRename();
		if (e.key === "Escape") setRenaming(false);
	};

	return (
		<div class="max-w-2xl">
			{/* Header */}
			<div class="flex items-start justify-between mb-5">
				<div class="flex-1 min-w-0">
					<Show
						when={renaming()}
						fallback={
							<div class="flex items-center gap-2">
								<h2 class="text-xl font-semibold text-[#2D1F14] truncate">
									{props.providerName}
								</h2>
								<button
									type="button"
									onClick={startRename}
									class="text-xs px-2 py-0.5 border border-[#D9BDA5] rounded text-[#9A8070] hover:border-[#8B6348] hover:text-[#8B6348] transition-colors"
								>
									Rename
								</button>
							</div>
						}
					>
						<div class="flex items-center gap-2">
							<input
								type="text"
								class="text-xl font-semibold border border-[#8B6348] rounded px-2 py-0.5 focus:outline-none bg-white text-[#2D1F14]"
								value={newName()}
								onInput={(e) => setNewName(e.currentTarget.value)}
								onKeyDown={handleRenameKey}
								autofocus
							/>
							<button
								type="button"
								onClick={confirmRename}
								class="text-xs px-2.5 py-1 bg-[#8B6348] text-white rounded transition-colors hover:bg-[#6E4C35]"
							>
								OK
							</button>
							<button
								type="button"
								onClick={() => setRenaming(false)}
								class="text-xs px-2.5 py-1 border border-[#D9BDA5] rounded text-[#7A6050] hover:bg-[#E5DECF] transition-colors"
							>
								Cancel
							</button>
						</div>
					</Show>
					<p class="text-xs text-[#9A8070] mt-0.5">Provider</p>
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
					<SectionLabel>Connection</SectionLabel>

					<TextField
						label="Base URL"
						value={provider()?.baseUrl ?? ""}
						placeholder="https://api.example.com/v1"
						onInput={(v) => updateProvider(props.providerName, { baseUrl: v })}
					/>
					<TextField
						label="API"
						value={provider()?.api ?? ""}
						placeholder="openai-completions"
						onInput={(v) => updateProvider(props.providerName, { api: v })}
					/>
					<TextField
						label="API Key"
						value={provider()?.apiKey ?? ""}
						placeholder="sk-..."
						onInput={(v) => updateProvider(props.providerName, { apiKey: v })}
					/>

					<SectionLabel>Compatibility</SectionLabel>

					<JsonField
						label="Compat"
						value={provider()?.compat}
						onChange={(v) =>
							updateProvider(props.providerName, {
								compat: v as Record<string, unknown> | undefined,
							})
						}
						hint='e.g. {"supportsDeveloperRole": false}'
					/>
				</div>

				{/* Actions */}
				<div class="flex items-center justify-between mt-8 pt-5 border-t border-[#D9BDA5]">
					<button
						type="button"
						onClick={() => {
							if (confirm(`Delete provider "${props.providerName}"?`))
								deleteProvider(props.providerName);
						}}
						class="text-sm px-4 py-1.5 border border-red-200 text-red-500 rounded-md hover:bg-red-50 transition-colors"
					>
						Delete Provider
					</button>
					<button
						type="button"
						onClick={() => addModel(props.providerName)}
						class="text-sm px-4 py-1.5 bg-[#8B6348] text-white rounded-md hover:bg-[#6E4C35] transition-colors"
					>
						+ Add Model
					</button>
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
