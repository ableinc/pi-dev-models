export default function EmptyState() {
	return (
		<div class="flex flex-col items-center justify-center h-full text-center select-none">
			<div class="text-5xl mb-4 opacity-40">🗂</div>
			<h2 class="text-base font-medium text-[#4A5A7A] mb-1">
				Nothing selected
			</h2>
			<p class="text-sm text-[#8A9AB5]">
				Choose a provider or model from the sidebar.
			</p>
		</div>
	);
}
