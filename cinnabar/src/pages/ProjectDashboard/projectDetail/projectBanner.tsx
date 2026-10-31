import { useEffect, useState } from "react";
import { useDropZone } from "../../../components/useDropZone";
import { pickImagePath } from "../../../components/fileUtils";
import { loadImageUrl } from "../../../components/loadImageUrl";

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
 * - `handlePaths()`: picks the first image path with `pickImagePath()`, loads it with `loadImageUrl()` and stores the URL. If loading fails, the current cover is kept.
 * - An effect revokes the previous URL when the cover changes and when the banner unmounts, so the browser does not keep old images in memory.
 * - `useDropZone()` supplies `isDragging` (used for the outline and the hint) and the `ref` that tells it where the banner is.
 *
 * ### Relationships
 * - Used by: `ProjectsPage`
 * - Uses: `useDropZone`, `pickImagePath`, `loadImageUrl`
 *
 * ### Current limitations
 * - The cover is not saved. It is lost when the page unmounts or another project is selected (the parent gives the banner a new key per project).
 * - There is no click-to-choose alternative, so people who cannot drag cannot set a cover yet.
 * - Only images up to 10 MB with a known image extension can be loaded.
 */
export default function ProjectBanner({ title }: { title: string }) {
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  async function handlePaths(paths: string[]) {
    const path = pickImagePath(paths);
    if (!path) return;
    try {
      const url = await loadImageUrl(path);
      setCoverUrl(url);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    return () => {
      if (coverUrl) URL.revokeObjectURL(coverUrl);
    };
  }, [coverUrl]);

  const { isDragging, dropProps } = useDropZone<HTMLElement>(handlePaths);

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
