import { useEffect, useState } from "react";
import { useDropZone } from "../../../components/useDropZone";
import { pickImageFile } from "../../../components/fileUtils";

/**
 * Component (Dashboard, detail side). The banner at the top of the project: a dark header with the project title, and an optional cover image.
 *
 * @remarks
 * ### Description
 * - By default it is dark and shows only the title.
 * - Dropping an image on it sets the cover.
 *
 * ### Props
 * - `title`: the project name.
 *
 * ### Implementation Logic
 * - `coverUrl` state: an object URL for the dropped image, or null.
 * - `handleFiles()`: picks the first image with `pickImageFile()` and stores a URL for it.
 * - An effect revokes the previous URL when the cover changes and when the banner unmounts, so the browser does not keep old images in memory.
 * - `useDropZone()` supplies `isDragging` (used for the outline and the hint) and the drop handlers.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `useDropZone`, `pickImageFile`
 *
 * ### Current limitations
 * - The cover is not saved. It is lost when the page unmounts or another project is selected (the parent gives the banner a new key per project).
 * - There is no click-to-choose alternative, so people who cannot drag cannot set a cover yet.
 * - Drop events depend on the Tauri drag-and-drop setting (see `useDropZone`).
 */
export default function ProjectBanner({ title }: { title: string }) {
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  function handleFiles(files: File[]) {
    const image = pickImageFile(files);
    if (image) setCoverUrl(URL.createObjectURL(image));
  }

  useEffect(() => {
    return () => {
      if (coverUrl) URL.revokeObjectURL(coverUrl);
    };
  }, [coverUrl]);

  const { isDragging, dropProps } = useDropZone(handleFiles);

  const style = coverUrl
    ? { backgroundImage: `url(${coverUrl})` }
    : undefined;

  return (
    <header
      {...dropProps}
      className={`relative h-48 bg-(--bg-dark) bg-cover bg-center flex items-end ${
        isDragging ? "outline outline-2 outline-dashed outline-(color:--primary)" : ""
      }`}
      style={style}
    >
      {isDragging && (
        <span className="absolute inset-0 flex items-center justify-center text-(color:--primary)">
          Drop an image to set the cover
        </span>
      )}
      <div
        className={`w-full p-4 ${
          coverUrl ? "bg-(--bg-dark)/60" : ""
        }`}
        style={{ fontFamily: "var(--font-header)" }}
      >
        <span className="text-3xl">{title}</span>
      </div>
    </header>
  );
}
