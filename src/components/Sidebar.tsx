import { createSignal, For, Show } from "solid-js";
import {
	addProvider,
	isModelChanged,
	models,
	selection,
	setSelection,
} from "../store";

export default function Sidebar() {
	const providerNames = () => Object.keys(models.providers);
	const [collapsed, setCollapsed] = createSignal<Set<string>>(new Set());

	const isExpanded = (name: string) => !collapsed().has(name);

	const toggleExpand = (name: string, e: MouseEvent) => {
		e.stopPropagation();
		setCollapsed((prev) => {
			const next = new Set(prev);
			next.has(name) ? next.delete(name) : next.add(name);
			return next;
		});
	};

	const handleAddProvider = () => {
		let name = "new-provider";
		let i = 1;
		while (models.providers[name]) name = `new-provider-${i++}`;
		addProvider(name);
	};

	const isProviderActive = (name: string) => {
		const sel = selection();
		return sel?.type === "provider" && sel.name === name;
	};

	const isModelActive = (providerName: string, index: number) => {
		const sel = selection();
		return (
			sel?.type === "model" &&
			sel.providerName === providerName &&
			sel.modelIndex === index
		);
	};

	return (
		<aside class="w-56 shrink-0 flex flex-col bg-[#EEE7D7] border-r border-[#D9BDA5] overflow-hidden">
			<div class="flex-1 overflow-y-auto py-1">
				<For each={providerNames()}>
					{(name) => (
						<div>
							{/* Provider row — chevron and label are siblings, not nested buttons */}
							<div
								class={`flex items-center gap-1.5 px-2 transition-colors ${
									isProviderActive(name)
										? "bg-[#E5CBBA] text-[#3D2010] font-medium"
										: "hover:bg-[#E5DECF] text-[#2D1F14]"
								}`}
							>
								<button
									type="button"
									class="w-4 h-4 flex items-center justify-center text-[10px] text-[#9A8070] hover:text-[#2D1F14] transition-colors shrink-0 py-2"
									onClick={(e) => toggleExpand(name, e)}
									aria-label={isExpanded(name) ? "Collapse" : "Expand"}
								>
									{isExpanded(name) ? "▼" : "▶"}
								</button>
								<button
									type="button"
									class="flex-1 flex items-center gap-1.5 py-2 text-left select-none min-w-0"
									onClick={() => setSelection({ type: "provider", name })}
								>
									<span class="text-sm truncate flex-1">{name}</span>
									<span class="text-[11px] text-[#9A8070] shrink-0">
										{models.providers[name]?.models?.length ?? 0}
									</span>
								</button>
							</div>

							{/* Models list */}
							<Show when={isExpanded(name)}>
								<For each={models.providers[name]?.models}>
									{(model, index) => (
										<button
											type="button"
											class={`w-full flex items-center gap-1.5 pl-7 pr-3 py-1.5 text-sm transition-colors text-left ${
												isModelActive(name, index())
													? "bg-[#E5CBBA] text-[#3D2010] font-medium"
													: "hover:bg-[#E5DECF] text-[#7A6050]"
											}`}
											onClick={() =>
												setSelection({
													type: "model",
													providerName: name,
													modelIndex: index(),
												})
											}
										>
											<span class="truncate flex-1">
												{model.name || model.id}
											</span>
											<Show when={isModelChanged(name, index())}>
												<span
													class="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"
													title="Unsaved changes"
												/>
											</Show>
										</button>
									)}
								</For>
							</Show>
						</div>
					)}
				</For>
			</div>

			{/* Add Provider button */}
			<div class="p-3 border-t border-[#D9BDA5] shrink-0">
				<button
					type="button"
					onClick={handleAddProvider}
					class="w-full text-xs py-1.5 px-3 rounded border border-dashed border-[#C4A988] text-[#7A6050] hover:border-[#8B6348] hover:text-[#8B6348] transition-colors"
				>
					+ Add Provider
				</button>
			</div>
		</aside>
	);
}
