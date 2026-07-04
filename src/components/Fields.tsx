import type { JSX } from "solid-js";
import { createEffect, createSignal, Show } from "solid-js";

// ─── Text input ──────────────────────────────────────────────────────────────

interface TextFieldProps {
	label: string;
	value: string;
	onInput: (v: string) => void;
	placeholder?: string;
	type?: string;
}

export function TextField(props: TextFieldProps) {
	const id = `field-${props.label.toLowerCase().replace(/\s+/g, "-")}`;
	return (
		<div>
			<label
				for={id}
				class="block text-xs font-semibold uppercase tracking-wide text-[#8B6348] mb-1"
			>
				{props.label}
			</label>
			<input
				id={id}
				type={props.type ?? "text"}
				class="w-full text-sm p-2 bg-white border border-[#D9BDA5] rounded-md focus:outline-none focus:border-[#8B6348] transition-colors"
				value={props.value}
				placeholder={props.placeholder}
				onInput={(e) => props.onInput(e.currentTarget.value)}
			/>
		</div>
	);
}

// ─── Number input ─────────────────────────────────────────────────────────────

interface NumberFieldProps {
	label: string;
	value: number;
	onInput: (v: number) => void;
	step?: number;
}

export function NumberField(props: NumberFieldProps) {
	const id = `field-${props.label.toLowerCase().replace(/\s+/g, "-")}`;
	return (
		<div>
			<label
				for={id}
				class="block text-xs font-semibold uppercase tracking-wide text-[#8B6348] mb-1"
			>
				{props.label}
			</label>
			<input
				id={id}
				type="number"
				class="w-full text-sm p-2 bg-white border border-[#D9BDA5] rounded-md focus:outline-none focus:border-[#8B6348] transition-colors"
				value={props.value}
				step={props.step ?? 1}
				onInput={(e) => props.onInput(Number(e.currentTarget.value))}
			/>
		</div>
	);
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

interface ToggleProps {
	label: string;
	checked: boolean;
	onChange: (v: boolean) => void;
}

export function Toggle(props: ToggleProps) {
	return (
		<div class="flex items-center gap-3">
			<span class="text-xs font-semibold uppercase tracking-wide text-[#8B6348]">
				{props.label}
			</span>
			<button
				type="button"
				onClick={() => props.onChange(!props.checked)}
				class={`relative w-9 h-5 rounded-full transition-colors focus:outline-none ${
					props.checked ? "bg-[#8B6348]" : "bg-[#D9BDA5]"
				}`}
				aria-checked={props.checked}
				aria-label={props.label}
				role="switch"
			>
				<span
					class={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-150 ease-in-out ${
						props.checked ? "left-[18px]" : "left-0.5"
					}`}
				/>
			</button>
			<span class="text-sm text-[#7A6050]">{props.checked ? "Yes" : "No"}</span>
		</div>
	);
}

// ─── JSON sub-field ────────────────────────────────────────────────────────────

interface JsonFieldProps {
	label: string;
	value: unknown;
	onChange: (v: unknown) => void;
	rows?: number;
	hint?: string;
}

export function JsonField(props: JsonFieldProps) {
	const id = `json-field-${props.label.toLowerCase().replace(/\s+/g, "-")}`;
	const serialize = (v: unknown) =>
		v !== undefined && v !== null ? JSON.stringify(v, null, 2) : "";

	const [text, setText] = createSignal(serialize(props.value));
	const [focused, setFocused] = createSignal(false);
	const [error, setError] = createSignal("");

	createEffect(() => {
		if (!focused()) {
			setText(serialize(props.value));
		}
	});

	const handleBlur = () => {
		setFocused(false);
		const val = text().trim();
		if (!val || val === "null") {
			props.onChange(undefined);
			setError("");
			return;
		}
		try {
			props.onChange(JSON.parse(val));
			setError("");
		} catch {
			setError("Invalid JSON");
		}
	};

	return (
		<div>
			<div class="flex items-baseline justify-between mb-1">
				<label
					for={id}
					class="text-xs font-semibold uppercase tracking-wide text-[#8B6348]"
				>
					{props.label}
				</label>
				<Show when={error()}>
					<span class="text-xs text-red-500">{error()}</span>
				</Show>
			</div>
			<Show when={props.hint}>
				<p class="text-xs text-[#9A8070] mb-1">{props.hint}</p>
			</Show>
			<textarea
				id={id}
				class={`w-full text-xs font-mono p-2 bg-white border rounded-md resize-none focus:outline-none transition-colors ${
					error()
						? "border-red-300 focus:border-red-400"
						: "border-[#D9BDA5] focus:border-[#8B6348]"
				}`}
				rows={props.rows ?? 4}
				value={text()}
				placeholder="null"
				onInput={(e) => setText(e.currentTarget.value)}
				onFocus={() => setFocused(true)}
				onBlur={handleBlur}
			/>
		</div>
	);
}

// ─── Section divider ─────────────────────────────────────────────────────────

export function SectionLabel(props: { children: JSX.Element }) {
	return (
		<p class="text-xs font-semibold uppercase tracking-wider text-[#9A8070] mt-6 mb-3 border-b border-[#D9BDA5] pb-1">
			{props.children}
		</p>
	);
}

// ─── JSON edit panel (full-object mode) ──────────────────────────────────────

interface JsonPanelProps {
	value: string;
	onInput: (v: string) => void;
	error: string;
	onApply: () => void;
	onCancel: () => void;
}

export function JsonPanel(props: JsonPanelProps) {
	return (
		<div class="space-y-3">
			<Show when={props.error}>
				<p class="text-sm text-red-500 bg-red-50 border border-red-200 rounded px-3 py-2">
					{props.error}
				</p>
			</Show>
			<textarea
				class="w-full text-xs font-mono p-3 bg-white border border-[#D9BDA5] rounded-md resize-y focus:outline-none focus:border-[#8B6348] transition-colors"
				style="min-height: 360px"
				value={props.value}
				onInput={(e) => props.onInput(e.currentTarget.value)}
			/>
			<div class="flex gap-2">
				<button
					type="button"
					onClick={props.onApply}
					class="text-sm px-4 py-1.5 bg-[#8B6348] text-white rounded-md hover:bg-[#6E4C35] transition-colors"
				>
					Apply JSON
				</button>
				<button
					type="button"
					onClick={props.onCancel}
					class="text-sm px-4 py-1.5 border border-[#D9BDA5] rounded-md hover:bg-[#E5DECF] transition-colors text-[#7A6050]"
				>
					Cancel
				</button>
			</div>
		</div>
	);
}
