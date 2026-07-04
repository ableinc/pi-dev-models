import { onMount, Show } from "solid-js";
import EmptyState from "./components/EmptyState";
import ModelForm from "./components/ModelForm";
import ProviderForm from "./components/ProviderForm";
import Sidebar from "./components/Sidebar";
import {
	appError,
	dirty,
	loading,
	loadModels,
	saveModels,
	selection,
} from "./store";
import "./App.css";

function App() {
	onMount(() => loadModels());

	const renderPanel = () => {
		const sel = selection();
		if (!sel) return <EmptyState />;
		if (sel.type === "provider")
			return <ProviderForm providerName={sel.name} />;
		return (
			<ModelForm providerName={sel.providerName} modelIndex={sel.modelIndex} />
		);
	};

	return (
		<div class="flex flex-col h-screen bg-[#F6EEE3] text-[#2D1F14]">
			{/* Header */}
			<header class="flex items-center justify-between px-5 py-2.5 bg-[#EEE7D7] border-b border-[#D9BDA5] shrink-0">
				<div class="flex items-center gap-3">
					<h1 class="text-base font-semibold tracking-tight">Pi Models</h1>
					<Show when={appError()}>
						<span class="text-xs text-red-500 truncate max-w-xs">
							{appError()}
						</span>
					</Show>
				</div>

				<div class="flex items-center gap-3">
					<Show when={dirty() && !loading()}>
						<span class="text-xs text-[#9A8070]">Unsaved changes</span>
					</Show>
					<button
						type="button"
						onClick={saveModels}
						disabled={!dirty() || loading()}
						class="flex items-center gap-1.5 px-4 py-1.5 text-sm rounded-md font-medium bg-[#8B6348] text-white hover:bg-[#6E4C35] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
					>
						<Show when={dirty() && !loading()}>
							<span class="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block" />
						</Show>
						{loading() ? "Saving…" : "Save"}
					</button>
				</div>
			</header>

			{/* Body */}
			<div class="flex flex-1 min-h-0">
				<Sidebar />
				<main class="flex-1 overflow-y-auto p-7">
					<Show when={loading() && !selection()} fallback={renderPanel()}>
						<div class="flex items-center justify-center h-full text-[#8A9AB5] text-sm">
							Loading…
						</div>
					</Show>
				</main>
			</div>
		</div>
	);
}

export default App;
