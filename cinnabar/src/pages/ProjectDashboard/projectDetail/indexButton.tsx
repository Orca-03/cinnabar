/**
 * Component (Dashboard, detail side). The large "Index" button that leads on to indexing the project.
 *
 * @remarks
 * ### Props
 * - `onClick`: function called when the button is clicked. The button does not know where it leads.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 */
export default function IndexButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex justify-center py-8">
      <button
        type="button"
        onClick={onClick}
        className="text-4xl px-6 py-2 rounded cursor-pointer hover:bg-(--bg-light) hover:text-(color:--primary)"
      >
        Index
      </button>
    </div>
  );
}
